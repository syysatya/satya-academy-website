// Calculus II lessons: activity of a student in a lesson, chapter progress, and the content status page for the admin.
// A lesson is matched to its textbook section by the number in front of its title ("11.5 Alternating Series" -> 11.5), so small differences in wording do not matter.
// Routes:
//   GET  /api/activity/lessons/<id>     this student's activity in the lesson, and the section number
//   POST /api/activity/lessons/<id>     { kind, done?, seconds? }   students only; for others nothing is saved
//   GET  /api/activity/courses/<id>     progress of the five textbook chapters, and topics to revise
//   GET  /api/studio/<courseId>         admin: status of every deliverable, use by students, hardest worksheet questions
//   POST /api/studio/<courseId>         admin: { lessonId, item, status }   ("" goes back to the automatic status)
//   GET  /api/studio/<courseId>/script/<section>   admin: video script, storyboard and captions
import type { Env } from "./worker";
import { currentUser, fail, int, json, readJson, text, type User } from "./platform";
import { courseFor, lessonFor } from "./learn";
import book from "../content/calculus-2/course.json" with { type: "json" };
import scripts from "../content/calculus-2/videos/index.json" with { type: "json" }; // made by scripts/calculus-2/build.py

type Row = Record<string, unknown>;
const KINDS = ["lesson", "video", "tool", "worksheet"];
const SCRIPTS = scripts as Record<string, unknown>;
export const CHOICES: Record<string, string[]> = {
  content: ["Pending", "Draft", "Published"], examples: ["Pending", "Draft", "Published"], worksheet: ["Pending", "Draft", "Published"], script: ["Pending", "Draft", "Approved"],
  video: ["Pending", "Processing", "Published"], tool: ["Not required", "Pending", "Published"], quiz: ["Pending", "Draft", "Published"], homework: ["Pending", "Draft", "Published"],
};
const SECTIONS = book.sections as Record<string, string>, CHAPTERS = book.chapters as Record<string, string>;
export const sectionOf = (course: unknown, title: unknown): string => {
  const no = String(course).trim().toLowerCase() === book.course.toLowerCase() ? (String(title).match(/^(\d+\.\d+)\s/) || [])[1] || "" : "";
  return SECTIONS[no] ? no : "";
};
const isBook = (title: unknown) => String(title).trim().toLowerCase() === book.course.toLowerCase();
const all = async (q: D1PreparedStatement) => (await q.all<Row>()).results;
// Until migration 0088 has been run its tables are missing: show nothing instead of an error.
const maybe = (q: D1PreparedStatement) => all(q).catch(() => [] as Row[]);

// What can be seen in the lesson decides; a choice made by a person is used only where the lesson cannot tell.
export function statusOf(l: Row, item: string, chosen: string, section: string): string {
  const live = Number(l.published) === 1, seen: Record<string, boolean> = { content: !!l.hasContent, examples: !!l.hasExamples, worksheet: Number(l.sheets) > 0, video: !!l.videoUrl, quiz: Number(l.questions) > 0, homework: Number(l.homework) > 0 };
  if (item === "tool") return chosen || (section ? "Published" : "Not required");
  if (item === "script") return chosen || (SCRIPTS[section] ? "Draft" : "Pending");
  if (seen[item]) return chosen === "Draft" || !live ? (item === "video" ? "Processing" : "Draft") : "Published";
  return chosen && chosen !== "Published" ? chosen : "Pending"; // "Published" is never shown for something that is not there
}

export async function handleLessonActivity(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  const act = p.match(/^\/api\/activity\/(lessons|courses)\/(\d+)$/), studio = p.match(/^\/api\/studio\/(\d+)(?:\/script\/(\d+\.\d+))?$/);
  if (!act && !studio) return null;
  if (method !== "GET" && method !== "POST") return fail("Method not allowed.", 405);
  if (method === "POST") { const origin = request.headers.get("Origin"); if (origin && origin !== url.origin) return fail("Origin not allowed.", 403); }
  const db = env.DB, user = (await currentUser(request, env)) || (method === "GET" && act ? ({ id: 0, username: "", display_name: "Guest", role: "student", must_change_password: 0 } as User) : null);
  if (!user) return fail("Please log in.", 401, "login_required");
  if (user.must_change_password === 1) return fail("Please set a new password first.", 403, "must_change_password");

  if (act && act[1] === "lessons") {
    const lesson = await lessonFor(db, user, Number(act[2])); if (!lesson) return fail("Lesson not found.", 404);
    const section = sectionOf(lesson.courseTitle, lesson.title);
    if (method === "POST") {
      const b = await readJson(request), kind = text(b.kind, 20), seconds = Math.max(0, Math.min(90, int(b.seconds) ?? 0)); // the page reports about once a minute
      if (!KINDS.includes(kind)) return fail("Unknown activity.");
      if (user.role !== "student" || !user.id) return json({ ok: true, saved: false });
      await db.prepare(`INSERT INTO lesson_activity (user_id,lesson_id,kind,done_at,seconds) VALUES (?1,?2,?3,CASE WHEN ?4=1 THEN datetime('now') ELSE '' END,?5)
        ON CONFLICT(user_id,lesson_id,kind) DO UPDATE SET done_at=CASE WHEN done_at='' AND ?4=1 THEN datetime('now') ELSE done_at END, seconds=seconds+?5, updated_at=datetime('now')`)
        .bind(user.id, lesson.id, kind, b.done === true ? 1 : 0, seconds).run();
      return json({ ok: true, saved: true });
    }
    const rows = user.id ? await maybe(db.prepare("SELECT kind,done_at<>'' AS done,seconds FROM lesson_activity WHERE user_id=? AND lesson_id=?").bind(user.id, lesson.id)) : [];
    const hw = user.id ? await maybe(db.prepare("SELECT COUNT(*) AS n FROM lesson_sheets WHERE lesson_id=? AND kind='homework' AND status='live'").bind(lesson.id)) : [];
    return json({ section, bookTitle: section ? SECTIONS[section] : "", chapter: section ? CHAPTERS[section.split(".")[0]] : "", activity: Object.fromEntries(rows.map((r) => [r.kind, { done: !!r.done, seconds: r.seconds }])), homework: Number(hw[0]?.n || 0) });
  }

  if (act) {
    if (method !== "GET") return fail("Method not allowed.", 405);
    const course = await courseFor(db, user, Number(act[2])); if (!course) return fail("Course not found.", 404);
    if (!isBook(course.title)) return json({ chapters: [], revise: [] });
    const rows = await all(db.prepare(`SELECT l.id,l.title,p.user_id IS NOT NULL AS done,r.best_score AS quiz,
        (SELECT COUNT(*) FROM lesson_sheet_progress x JOIN lesson_sheets s ON s.id=x.sheet_id WHERE s.lesson_id=l.id AND x.user_id=?1) AS tried,
        (SELECT COUNT(*) FROM lesson_sheet_progress x JOIN lesson_sheets s ON s.id=x.sheet_id WHERE s.lesson_id=l.id AND x.user_id=?1 AND x.first_try=1) AS first
      FROM lessons l LEFT JOIN lesson_progress p ON p.lesson_id=l.id AND p.user_id=?1 LEFT JOIN lesson_quiz_results r ON r.lesson_id=l.id AND r.user_id=?1
      WHERE l.course_id=?2 AND l.published=1 ORDER BY l.position,l.id`).bind(user.id, course.id));
    const chapters = Object.entries(CHAPTERS).map(([no, title]) => { const ls = rows.filter((r) => sectionOf(course.title, r.title).split(".")[0] === no); return { no: Number(no), title, total: ls.length, done: ls.filter((r) => r.done).length }; });
    // Revise: a quiz below 80%, or (after at least 10 worksheet answers) fewer than 60% right at the first try.
    const revise = rows.filter((r) => (r.quiz !== null && Number(r.quiz) < 80) || (Number(r.tried) >= 10 && Number(r.first) / Number(r.tried) < 0.6))
      .map((r) => ({ id: r.id, title: r.title, quiz: r.quiz, firstTry: Number(r.tried) >= 10 ? Math.round((100 * Number(r.first)) / Number(r.tried)) : null }));
    return json({ chapters, revise });
  }

  // ---- Content status page (admin only) ----
  if (user.role !== "admin") return fail("Not found.", 404);
  const courseId = Number(studio![1]), course = await db.prepare("SELECT id,title FROM courses WHERE id=?").bind(courseId).first<Row>();
  if (!course || !isBook(course.title)) return fail("This course has no content status page.", 404);
  if (studio![2]) return SCRIPTS[studio![2]] ? json(SCRIPTS[studio![2]]) : fail("There is no script for this section yet.", 404);
  if (method === "POST") {
    const b = await readJson(request), item = text(b.item, 20), status = text(b.status, 20), lessonId = int(b.lessonId) ?? 0;
    if (!CHOICES[item] || (status && !CHOICES[item].includes(status))) return fail("Unknown status.");
    if (!(await db.prepare("SELECT 1 AS ok FROM lessons WHERE id=? AND course_id=?").bind(lessonId, courseId).first())) return fail("Lesson not found.", 404);
    if (!status) await db.prepare("DELETE FROM lesson_production WHERE lesson_id=? AND item=?").bind(lessonId, item).run();
    else await db.prepare(`INSERT INTO lesson_production (lesson_id,item,status,updated_by) VALUES (?,?,?,?)
      ON CONFLICT(lesson_id,item) DO UPDATE SET status=excluded.status,updated_by=excluded.updated_by,updated_at=datetime('now')`).bind(lessonId, item, status, user.id).run();
  }
  const [lessons, chosen, use, hard] = await Promise.all([
    all(db.prepare(`SELECT l.id,l.title,l.published,l.content<>'' AS hasContent,INSTR(l.content,':::example')>0 AS hasExamples,l.video_url AS videoUrl,
        (SELECT COUNT(*) FROM lesson_questions q WHERE q.lesson_id=l.id) AS questions,
        (SELECT COUNT(*) FROM lesson_sheets s WHERE s.lesson_id=l.id AND s.status='live' AND s.kind<>'homework') AS sheets,
        (SELECT COUNT(*) FROM lesson_sheets s WHERE s.lesson_id=l.id AND s.status='live' AND s.kind='homework') AS homework
      FROM lessons l WHERE l.course_id=? ORDER BY l.position,l.id`).bind(courseId)),
    maybe(db.prepare("SELECT p.lesson_id AS id,p.item,p.status FROM lesson_production p JOIN lessons l ON l.id=p.lesson_id WHERE l.course_id=?").bind(courseId)),
    maybe(db.prepare("SELECT a.lesson_id AS id,a.kind,COUNT(*) AS started,SUM(a.done_at<>'') AS done,ROUND(SUM(a.seconds)/60.0) AS minutes FROM lesson_activity a JOIN lessons l ON l.id=a.lesson_id WHERE l.course_id=? GROUP BY a.lesson_id,a.kind").bind(courseId)),
    all(db.prepare(`SELECT s.title,s.token,x.blank_id AS blank,COUNT(*) AS students,ROUND(AVG(x.tries),1) AS tries,SUM(x.solved=0) AS unsolved FROM lesson_sheet_progress x JOIN lesson_sheets s ON s.id=x.sheet_id JOIN lessons l ON l.id=s.lesson_id
      WHERE l.course_id=? AND x.user_id>0 GROUP BY x.sheet_id,x.blank_id HAVING AVG(x.tries)>=2 ORDER BY AVG(x.tries) DESC,students DESC LIMIT 12`).bind(courseId)),
  ]);
  const pick = new Map(chosen.map((c) => [`${c.id} ${c.item}`, String(c.status)])), used = new Map<number, Row>();
  for (const u of use) used.set(Number(u.id), { ...(used.get(Number(u.id)) || {}), [String(u.kind)]: { started: u.started, done: u.done, minutes: u.minutes } });
  const byNo = new Map(lessons.map((l) => [sectionOf(course.title, l.title), l]));
  const sections = Object.entries(SECTIONS).map(([no, title]) => {
    const l = byNo.get(no);
    if (!l) return { no, title, chapter: Number(no.split(".")[0]), lessonId: null, items: {} };
    const items = Object.fromEntries(Object.keys(CHOICES).map((k) => [k, { status: statusOf(l, k, pick.get(`${l.id} ${k}`) || "", no), set: pick.has(`${l.id} ${k}`) }]));
    return { no, title, chapter: Number(no.split(".")[0]), lessonId: l.id, lessonTitle: l.title, sameTitle: l.title === `${no} ${title}`, hidden: Number(l.published) !== 1, script: !!SCRIPTS[no], use: used.get(Number(l.id)) || {}, items };
  });
  return json({ course, chapters: CHAPTERS, choices: CHOICES, sections, hard });
}
