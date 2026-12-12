// Khan Academy-style learning: lesson pages (explanation + worked examples) with a mastery quiz for every topic.
// Builds on the existing courses, lessons, enrolments and lesson_progress records.
import type { Env } from "./worker";
import { currentUser, fail, int, json, readJson, text, type User } from "./platform";

type Row = Record<string, unknown>;
const MAX_QUESTIONS = 50;
const PASS = 70; // percent: counts the topic as done and reaches "Familiar"

export function masteryFor(best: number, perfectCount: number): string {
  if (perfectCount >= 2) return "mastered";
  if (perfectCount >= 1) return "proficient";
  if (best >= PASS) return "familiar";
  return "attempted";
}

// Students reach published lessons of published courses they are enrolled in; the teacher reaches every lesson.
async function lessonFor(db: D1Database, user: User, lessonId: number): Promise<Row | null> {
  const cols = `l.id,l.course_id AS courseId,l.position,l.title,l.content,l.video_url AS videoUrl,l.file_key AS fileKey,l.file_name AS fileName,
    l.unit_title AS unitTitle,l.objectives,l.estimated_minutes AS estimatedMinutes,l.published,c.title AS courseTitle`;
  if (user.role === "admin")
    return await db.prepare(`SELECT ${cols} FROM lessons l JOIN courses c ON c.id=l.course_id WHERE l.id=?`).bind(lessonId).first<Row>();
  return await db.prepare(`SELECT ${cols} FROM lessons l JOIN courses c ON c.id=l.course_id AND c.published=1
    WHERE l.id=?2 AND l.published=1 AND (c.visibility='public' OR EXISTS (SELECT 1 FROM enrollments e WHERE e.course_id=c.id AND e.user_id=?1))`).bind(user.id, lessonId).first<Row>();
}
async function courseFor(db: D1Database, user: User, courseId: number): Promise<Row | null> {
  if (user.role === "admin")
    return await db.prepare("SELECT id,title,description,grade,published FROM courses WHERE id=?").bind(courseId).first<Row>();
  return await db.prepare(`SELECT c.id,c.title,c.description,c.grade,c.published FROM courses c
    WHERE c.id=?2 AND c.published=1 AND (c.visibility='public' OR EXISTS (SELECT 1 FROM enrollments e WHERE e.course_id=c.id AND e.user_id=?1))`).bind(user.id, courseId).first<Row>();
}
function parseChoices(raw: unknown): string[] {
  try { const v = JSON.parse(String(raw || "[]")); return Array.isArray(v) ? v.map(String) : []; } catch { return []; }
}

export async function handleLearn(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  if (!p.startsWith("/api/learn/")) return null;
  if (method !== "GET" && method !== "POST") return fail("Method not allowed.", 405);
  if (method === "POST") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  }
  // Public courses can be read without logging in (GET only); saving quiz results still needs a login.
  if (method === "GET" && p === "/api/learn/public")
    return json({ courses: (await env.DB.prepare("SELECT id,title,description,grade FROM courses WHERE published=1 AND visibility='public' AND archived_at='' ORDER BY title COLLATE NOCASE").all()).results });
  const user = (await currentUser(request, env)) || (method === "GET" ? ({ id: 0, username: "", display_name: "Guest", role: "student", must_change_password: 0 } as User) : null);
  if (!user) return fail("Please log in.", 401, "login_required");
  if (user.must_change_password === 1) return fail("Please set a new password first.", 403, "must_change_password");
  const db = env.DB, admin = user.role === "admin";
  let m: RegExpMatchArray | null;

  // ---- Course overview: units, topics, mastery ----
  if (method === "GET" && (m = p.match(/^\/api\/learn\/courses\/(\d+)$/))) {
    const course = await courseFor(db, user, Number(m[1]));
    if (!course) return fail("Course not found.", 404);
    const { results } = await db.prepare(`SELECT l.id,l.position,l.title,l.unit_title AS unitTitle,l.estimated_minutes AS estimatedMinutes,l.published,
        (SELECT COUNT(*) FROM lesson_questions q WHERE q.lesson_id=l.id) AS questionCount,
        CASE WHEN lp.user_id IS NULL THEN 0 ELSE 1 END AS completed,
        COALESCE(r.mastery,'') AS mastery, COALESCE(r.best_score,0) AS bestScore
      FROM lessons l LEFT JOIN lesson_progress lp ON lp.lesson_id=l.id AND lp.user_id=?1
      LEFT JOIN lesson_quiz_results r ON r.lesson_id=l.id AND r.user_id=?1
      WHERE l.course_id=?2 ${admin ? "" : "AND l.published=1"} ORDER BY l.position,l.id`).bind(user.id, course.id).all();
    const units = await db.prepare("SELECT title,description FROM course_units WHERE course_id=? ORDER BY position,id").bind(course.id).all().catch(() => ({ results: [] }));
    return json({ course, lessons: results, units: units.results, role: user.role });
  }

  // ---- One lesson: content, quiz questions (without answers), the student's result ----
  if (method === "GET" && (m = p.match(/^\/api\/learn\/lessons\/(\d+)$/))) {
    const lesson = await lessonFor(db, user, Number(m[1]));
    if (!lesson) return fail("Lesson not found.", 404);
    const [qs, result, done, sibs] = await Promise.all([
      db.prepare("SELECT id,stem,choices FROM lesson_questions WHERE lesson_id=? ORDER BY position,id").bind(lesson.id).all<Row>(),
      db.prepare("SELECT attempts,best_score AS bestScore,last_score AS lastScore,perfect_count AS perfectCount,mastery FROM lesson_quiz_results WHERE user_id=? AND lesson_id=?").bind(user.id, lesson.id).first(),
      db.prepare("SELECT 1 AS ok FROM lesson_progress WHERE user_id=? AND lesson_id=?").bind(user.id, lesson.id).first(),
      db.prepare(`SELECT id FROM lessons WHERE course_id=? ${admin ? "" : "AND published=1"} ORDER BY position,id`).bind(lesson.courseId).all<{ id: number }>(),
    ]);
    const ids = sibs.results.map((r) => r.id), at = ids.indexOf(lesson.id as number);
    return json({
      lesson: { ...lesson, completed: done ? 1 : 0 },
      questions: qs.results.map((q) => ({ id: q.id, stem: q.stem, choices: parseChoices(q.choices) })),
      result: result || null,
      prevId: at > 0 ? ids[at - 1] : null, nextId: at >= 0 && at < ids.length - 1 ? ids[at + 1] : null,
      role: user.role,
    });
  }

  // ---- Check one answer (instant feedback) ----
  if (method === "POST" && (m = p.match(/^\/api\/learn\/questions\/(\d+)\/check$/))) {
    const q = await db.prepare("SELECT id,lesson_id AS lessonId,correct_index AS correctIndex,explanation FROM lesson_questions WHERE id=?").bind(Number(m[1])).first<Row>();
    if (!q || !(await lessonFor(db, user, q.lessonId as number))) return fail("Question not found.", 404);
    const b = await readJson(request), choice = int(b.choice);
    return json({ correct: choice === q.correctIndex, correctIndex: q.correctIndex, explanation: q.explanation });
  }

  // ---- Finish the quiz: score it on the server and update mastery ----
  if (method === "POST" && (m = p.match(/^\/api\/learn\/lessons\/(\d+)\/quiz$/))) {
    const lesson = await lessonFor(db, user, Number(m[1]));
    if (!lesson) return fail("Lesson not found.", 404);
    const b = await readJson(request), answers = (b.answers && typeof b.answers === "object" ? b.answers : {}) as Record<string, unknown>;
    const { results } = await db.prepare("SELECT id,correct_index AS correctIndex FROM lesson_questions WHERE lesson_id=?").bind(lesson.id).all<{ id: number; correctIndex: number }>();
    if (!results.length) return fail("This topic has no quiz yet.");
    const right = results.filter((q) => int(answers[String(q.id)]) === q.correctIndex).length;
    const score = Math.round((100 * right) / results.length);
    const before = await db.prepare("SELECT best_score AS best,perfect_count AS perfect,mastery,attempts FROM lesson_quiz_results WHERE user_id=? AND lesson_id=?")
      .bind(user.id, lesson.id).first<{ best: number; perfect: number; mastery: string; attempts: number }>();
    const best = Math.max(before?.best ?? 0, score), perfect = (before?.perfect ?? 0) + (score === 100 ? 1 : 0);
    const mastery = masteryFor(best, perfect);
    if (!admin) {
      await db.prepare(`INSERT INTO lesson_quiz_results (user_id,lesson_id,attempts,best_score,last_score,perfect_count,mastery) VALUES (?1,?2,1,?3,?4,?5,?6)
        ON CONFLICT(user_id,lesson_id) DO UPDATE SET attempts=attempts+1,best_score=?3,last_score=?4,perfect_count=?5,mastery=?6,updated_at=datetime('now')`)
        .bind(user.id, lesson.id, best, score, perfect, mastery).run();
      if (score >= PASS) await db.prepare("INSERT OR IGNORE INTO lesson_progress (user_id,lesson_id) VALUES (?,?)").bind(user.id, lesson.id).run();
    }
    return json({ right, total: results.length, score, bestScore: best, mastery, previousMastery: before?.mastery || "", attempts: (before?.attempts ?? 0) + 1, saved: !admin });
  }

  if (!admin) return fail("Not found.", 404);

  // ---- Teacher: read and replace a topic's quiz ----
  if ((m = p.match(/^\/api\/learn\/admin\/lessons\/(\d+)\/questions$/))) {
    const lessonId = Number(m[1]);
    const lesson = await db.prepare("SELECT l.id,l.title,l.objectives,c.title AS courseTitle,c.id AS courseId FROM lessons l JOIN courses c ON c.id=l.course_id WHERE l.id=?").bind(lessonId).first();
    if (!lesson) return fail("Lesson not found.", 404);
    if (method === "GET") {
      const { results } = await db.prepare("SELECT id,stem,choices,correct_index AS correctIndex,explanation FROM lesson_questions WHERE lesson_id=? ORDER BY position,id").bind(lessonId).all<Row>();
      return json({ lesson, questions: results.map((q) => ({ ...q, choices: parseChoices(q.choices) })) });
    }
    const b = await readJson(request);
    const list = Array.isArray(b.questions) ? b.questions.slice(0, MAX_QUESTIONS) : null;
    if (!list) return fail("Send a list of questions.");
    const clean: { stem: string; choices: string[]; correct: number; explanation: string }[] = [];
    for (const [i, raw] of list.entries()) {
      const q = (raw || {}) as Row, stem = text(q.stem, 4000);
      const choices = (Array.isArray(q.choices) ? q.choices : []).map((c) => text(c, 1000)).filter(Boolean).slice(0, 5);
      const correct = int(q.correctIndex);
      if (!stem) return fail(`Question ${i + 1} needs a question.`);
      if (choices.length < 2) return fail(`Question ${i + 1} needs at least two answer choices.`);
      if (correct === null || correct < 0 || correct >= choices.length) return fail(`Question ${i + 1}: choose the correct answer.`);
      clean.push({ stem, choices, correct, explanation: text(q.explanation, 4000) });
    }
    await db.batch([
      db.prepare("DELETE FROM lesson_questions WHERE lesson_id=?").bind(lessonId),
      ...clean.map((q, i) => db.prepare("INSERT INTO lesson_questions (lesson_id,position,stem,choices,correct_index,explanation) VALUES (?,?,?,?,?,?)")
        .bind(lessonId, i + 1, q.stem, JSON.stringify(q.choices), q.correct, q.explanation)),
    ]);
    return json({ ok: true, count: clean.length });
  }
  return fail("Not found.", 404);
}
