// Study tools for course lessons: the student's notes, bookmarks, quiz history, "continue where you stopped" and course search.
// Shown by public/lesson-study.js. Notes are kept in lesson_reflections.student_note, which the teacher's Curriculum page already shows.
// Routes (a course or lesson opens here only if learn.ts would open it for this person):
//   GET  /api/study/courses/<id>            bookmarks, latest quiz tries, the lesson to continue with
//   GET  /api/study/courses/<id>/search?q=  lessons whose title, objectives or text contain every word
//   GET  /api/study/lessons/<id>            note, bookmark, tries at this quiz
//   POST /api/study/lessons/<id>            { note } and/or { bookmarked }  (students only)
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, type User } from "./platform";
import { courseFor, lessonFor } from "./learn";

type Row = Record<string, unknown>;
const NOTE_MAX = 4000;
// Until migration 0081 has been run the new tables are missing: show nothing instead of an error.
const rows = async (q: D1PreparedStatement) => (await q.all<Row>().catch(() => ({ results: [] as Row[] }))).results;

// Words around the first match, without Markdown signs.
export function snippet(content: string, word: string): string {
  const plain = content.replace(/!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\]\([^)]*\)/g, " ").replace(/^:::\s*\w*|[#*`|[\]]|-{3,}/gm, " ").replace(/\s+/g, " ").trim();
  const at = plain.toLowerCase().indexOf(word.toLowerCase()); if (at < 0) return plain.slice(0, 120);
  const from = Math.max(0, at - 50), cut = plain.slice(from, at + word.length + 70);
  return (from ? "…" : "") + cut + (from + cut.length < plain.length ? "…" : "");
}

export async function handleStudy(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), m = url.pathname.match(/^\/api\/study\/(courses|lessons)\/(\d+)(\/search)?$/), method = request.method;
  if (!m) return null;
  const db = env.DB, id = Number(m[2]), user = (await currentUser(request, env)) || (method === "GET" ? ({ id: 0, username: "", display_name: "Guest", role: "student", must_change_password: 0 } as User) : null);
  if (!user) return fail("Please log in.", 401, "login_required");
  if (user.must_change_password === 1) return fail("Please set a new password first.", 403, "must_change_password");
  const shown = user.role === "admin" ? "" : "AND l.published=1";

  if (m[1] === "courses") {
    if (method !== "GET") return fail("Method not allowed.", 405);
    if (!(await courseFor(db, user, id))) return fail("Course not found.", 404);
    if (m[3]) {
      const words = [...new Set((url.searchParams.get("q") || "").slice(0, 80).split(/\s+/).filter(Boolean))].slice(0, 6);
      if (words.join("").length < 2) return json({ results: [] });
      const like = words.map((w) => `%${w.replace(/[\\%_]/g, "\\$&")}%`), text = "(l.title||' '||l.objectives||' '||l.content)";
      const { results } = await db.prepare(`SELECT l.id,l.title,l.unit_title AS unitTitle,l.content FROM lessons l WHERE l.course_id=? ${shown} AND (l.content<>'' OR l.file_key<>'' OR l.video_url<>'') AND ${like.map(() => `${text} LIKE ? ESCAPE '\\'`).join(" AND ")}
        ORDER BY CASE WHEN l.title LIKE ? ESCAPE '\\' THEN 0 ELSE 1 END,l.position,l.id LIMIT 20`).bind(id, ...like, like[0]).all<Row>();
      return json({ results: results.map((r) => ({ id: r.id, title: r.title, unitTitle: r.unitTitle, snippet: snippet(String(r.content), words[0]) })) });
    }
    if (!user.id) return json({ bookmarks: [], attempts: [], resume: null, guest: true });
    const [graded, bookmarks, attempts, lessons] = await Promise.all([
      rows(db.prepare("SELECT 1 AS ok FROM course_grading g WHERE g.course_id=?2 AND (?3=1 OR EXISTS (SELECT 1 FROM enrollments e WHERE e.course_id=g.course_id AND e.user_id=?1))").bind(user.id, id, user.role === "admin" ? 1 : 0)), // the course has graded work (course-work.ts)
      rows(db.prepare(`SELECT l.id,l.title FROM lesson_bookmarks b JOIN lessons l ON l.id=b.lesson_id WHERE b.user_id=? AND l.course_id=? ${shown} ORDER BY l.position,l.id`).bind(user.id, id)),
      rows(db.prepare("SELECT l.id AS lessonId,l.title,a.correct,a.total,a.score,a.taken_at AS at FROM lesson_quiz_attempts a JOIN lessons l ON l.id=a.lesson_id WHERE a.user_id=? AND l.course_id=? ORDER BY a.id DESC LIMIT 30").bind(user.id, id)),
      rows(db.prepare(`SELECT l.id,l.title,(l.content<>'' OR l.file_key<>'' OR l.video_url<>'') AS ready,p.completed_at AS doneAt FROM lessons l
        LEFT JOIN lesson_progress p ON p.lesson_id=l.id AND p.user_id=? WHERE l.course_id=? ${shown} ORDER BY l.position,l.id`).bind(user.id, id)),
    ]);
    // Continue: the first unfinished lesson after the one finished last; if there is none, the first unfinished lesson.
    let last = -1; lessons.forEach((l, i) => { if (l.doneAt && (last < 0 || String(l.doneAt) >= String(lessons[last].doneAt))) last = i; });
    const open = (l: Row) => !l.doneAt && !!l.ready, next = lessons.slice(last + 1).find(open) || lessons.find(open);
    return json({ courseWork: graded.length > 0, bookmarks, attempts, resume: next ? { id: next.id, title: next.title, started: last >= 0 } : null });
  }

  if (m[3]) return fail("Not found.", 404);
  if (!(await lessonFor(db, user, id))) return fail("Lesson not found.", 404);
  if (method === "GET") {
    if (!user.id) return json({ note: "", bookmarked: false, attempts: [], canSave: false });
    const [note, mark, attempts] = await Promise.all([
      rows(db.prepare("SELECT student_note AS note,teacher_note AS teacherNote FROM lesson_reflections WHERE user_id=? AND lesson_id=?").bind(user.id, id)),
      rows(db.prepare("SELECT 1 AS ok FROM lesson_bookmarks WHERE user_id=? AND lesson_id=?").bind(user.id, id)),
      rows(db.prepare("SELECT correct,total,score,taken_at AS at FROM lesson_quiz_attempts WHERE user_id=? AND lesson_id=? ORDER BY id DESC LIMIT 10").bind(user.id, id)),
    ]);
    return json({ note: note[0]?.note || "", teacherNote: note[0]?.teacherNote || "", bookmarked: mark.length > 0, attempts, canSave: user.role === "student" });
  }
  if (method !== "POST") return fail("Method not allowed.", 405);
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  if (user.role !== "student") return fail("Notes and bookmarks are for students.", 403);
  const b = await readJson(request);
  if (typeof b.note === "string") {
    const note = b.note.trim(); if (note.length > NOTE_MAX) return fail(`Notes can have up to ${NOTE_MAX} characters.`);
    await db.prepare(`INSERT INTO lesson_reflections (user_id,lesson_id,mastery_level,student_note) VALUES (?,?,'starting',?)
      ON CONFLICT(user_id,lesson_id) DO UPDATE SET student_note=excluded.student_note,updated_at=datetime('now')`).bind(user.id, id, note).run();
  }
  if (typeof b.bookmarked === "boolean")
    await db.prepare(b.bookmarked ? "INSERT OR IGNORE INTO lesson_bookmarks (user_id,lesson_id) VALUES (?,?)" : "DELETE FROM lesson_bookmarks WHERE user_id=? AND lesson_id=?").bind(user.id, id).run();
  return json({ ok: true });
}
