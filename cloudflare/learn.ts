// Khan Academy-style learning: lesson pages (explanation + worked examples) with a mastery quiz for every topic.
// Builds on the existing courses, lessons, enrolments and lesson_progress records.
import { finishTopicHomework, hasTopicHomework } from "./topic-homework";
import type { Env } from "./worker";
import { currentUser, fail, int, json, readJson, text, type User } from "./platform";
import { aiGrade, canMark } from "./practice";
import { lessonSheetStatus, redoLessonSheets, sheetsOn, sheetsOpen } from "./learn-sheets";

type Row = Record<string, unknown>;
const MAX_QUESTIONS = 50;
const PASS = 70; // percent: reaches "Familiar"
export const DONE = 80; // percent: marks the topic as done (students cannot mark a topic with a quiz themselves)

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
  const open = await db.prepare(`SELECT ${cols} FROM lessons l JOIN courses c ON c.id=l.course_id AND c.published=1
    WHERE l.id=?2 AND l.published=1 AND (c.visibility='public' OR EXISTS (SELECT 1 FROM enrollments e WHERE e.course_id=c.id AND e.user_id=?1))`).bind(user.id, lessonId).first<Row>();
  if (open || !user.id || !(await hasTopicHomework(db, user.id, lessonId))) return open;
  // Given as homework: this one topic opens, even if the student is not in the course.
  return await db.prepare(`SELECT ${cols} FROM lessons l JOIN courses c ON c.id=l.course_id AND c.published=1 WHERE l.id=? AND l.published=1`).bind(lessonId).first<Row>();
}
async function courseFor(db: D1Database, user: User, courseId: number): Promise<Row | null> {
  if (user.role === "admin")
    return await db.prepare("SELECT id,title,description,grade,published FROM courses WHERE id=?").bind(courseId).first<Row>();
  return await db.prepare(`SELECT c.id,c.title,c.description,c.grade,c.published FROM courses c
    WHERE c.id=?2 AND c.published=1 AND (c.visibility='public' OR EXISTS (SELECT 1 FROM enrollments e WHERE e.course_id=c.id AND e.user_id=?1))`).bind(user.id, courseId).first<Row>();
}
// Lessons that are locked for this student. A course is gated once any of its lessons has class-notes or practice sheets:
// then each lesson opens only when the one before it is complete (or the teacher opened it). Lessons with neither a quiz nor sheets never hold anyone up.
async function lockedLessons(db: D1Database, userId: number, courseId: number): Promise<Set<number>> {
  const withSheets = await db.prepare("SELECT DISTINCT s.lesson_id AS id FROM lesson_sheets s JOIN lessons l ON l.id = s.lesson_id WHERE l.course_id = ? AND s.kind IN ('notes','practice')").bind(courseId).all<Row>().catch(() => ({ results: [] as Row[] }));
  if (!withSheets.results.length) return new Set();
  const [ls, done, un] = await Promise.all([
    db.prepare("SELECT l.id, (SELECT COUNT(*) FROM lesson_questions q WHERE q.lesson_id = l.id) AS qc FROM lessons l WHERE l.course_id = ? AND l.published = 1 ORDER BY l.position, l.id").bind(courseId).all<Row>(),
    db.prepare("SELECT lesson_id FROM lesson_progress WHERE user_id = ?").bind(userId).all<Row>(),
    db.prepare("SELECT lesson_id FROM lesson_unlocks WHERE user_id = ?").bind(userId).all<Row>().catch(() => ({ results: [] as Row[] })),
  ]);
  const gated = new Set(withSheets.results.map((r) => Number(r.id))), finished = new Set(done.results.map((r) => Number(r.lesson_id))), opened = new Set(un.results.map((r) => Number(r.lesson_id)));
  const locked = new Set<number>();
  let prevDone = true; // the first lesson is always open; an empty lesson (no quiz, no sheets) passes the student on only if it is open itself
  ls.results.forEach((l, i) => {
    const id = Number(l.id), isLocked = i > 0 && !opened.has(id) && !prevDone;
    if (isLocked) locked.add(id);
    prevDone = finished.has(id) || (!isLocked && !gated.has(id) && Number(l.qc) === 0);
  });
  return locked;
}
const FRQ_DAILY = 10; // AI markings per student per day on lesson pages (AI_DAILY_LIMIT changes it)
// The lesson's free-response questions, with the student's latest answer. The marking points and solution stay hidden until an answer is marked.
async function lessonFrqs(db: D1Database, userId: number, lessonId: number) {
  const { results } = await db.prepare(`SELECT q.id,q.stem,q.calculator,q.max_points AS maxPoints,q.estimated_minutes AS minutes,q.tags AS kind,q.rubric,q.explanation,
      a.answer_text AS answer,a.points,a.ai_graded AS graded,a.ai_feedback AS feedback
    FROM bank_questions q JOIN bank_skills s ON s.id=q.skill_id
    LEFT JOIN bank_answers a ON a.id=(SELECT MAX(x.id) FROM bank_answers x WHERE x.question_id=q.id AND x.user_id=?1 AND x.context='lesson')
    WHERE s.lesson_id=?2 AND q.type='frq' AND q.status='live' ORDER BY q.position,q.id`).bind(userId, lessonId).all<Row>();
  return results.map((r) => {
    const base = { id: r.id, stem: r.stem, calculator: r.calculator === 1, maxPoints: r.maxPoints, minutes: r.minutes, kind: r.kind };
    if (r.answer === null || r.answer === undefined) return { ...base, last: null };
    let ai: unknown = null; try { ai = r.graded ? JSON.parse(String(r.feedback)) : null; } catch { /* old or damaged feedback */ }
    return { ...base, last: { answer: r.answer, points: r.points, ai, rubric: JSON.parse(String(r.rubric || "[]")), solution: r.explanation } };
  });
}
function parseChoices(raw: unknown): string[] {
  try { const v = JSON.parse(String(raw || "[]")); return Array.isArray(v) ? v.map(String) : []; } catch { return []; }
}

// One finished try at a topic's quiz: score, best score and mastery; 80% finishes the topic. Also used by the live class board.
export async function scoreLessonQuiz(db: D1Database, userId: number, lessonId: number, right: number, total: number, save: boolean) {
  const score = Math.round((100 * right) / total);
  const before = await db.prepare("SELECT best_score AS best,perfect_count AS perfect,mastery,attempts FROM lesson_quiz_results WHERE user_id=? AND lesson_id=?")
    .bind(userId, lessonId).first<{ best: number; perfect: number; mastery: string; attempts: number }>();
  const best = Math.max(before?.best ?? 0, score), perfect = (before?.perfect ?? 0) + (score === 100 ? 1 : 0), mastery = masteryFor(best, perfect);
  if (save) {
    await finishTopicHomework(db, userId, lessonId, score);
    await db.prepare(`INSERT INTO lesson_quiz_results (user_id,lesson_id,attempts,best_score,last_score,perfect_count,mastery) VALUES (?1,?2,1,?3,?4,?5,?6)
      ON CONFLICT(user_id,lesson_id) DO UPDATE SET attempts=attempts+1,best_score=?3,last_score=?4,perfect_count=?5,mastery=?6,updated_at=datetime('now')`)
      .bind(userId, lessonId, best, score, perfect, mastery).run();
    if (100 * right >= DONE * total) await db.prepare("INSERT OR IGNORE INTO lesson_progress (user_id,lesson_id) VALUES (?,?)").bind(userId, lessonId).run();
  }
  return { score, bestScore: best, mastery, previousMastery: before?.mastery || "", attempts: (before?.attempts ?? 0) + 1 };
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
  const db = env.DB, admin = user.role === "admin", SHEETS = sheetsOn(env), LOCKS = SHEETS && !sheetsOpen(env); // testing mode (SHEETS_OPEN): no lesson is locked
  let m: RegExpMatchArray | null;

  // ---- Course overview: units, topics, mastery ----
  if (method === "GET" && (m = p.match(/^\/api\/learn\/courses\/(\d+)$/))) {
    const course = await courseFor(db, user, Number(m[1]));
    if (!course) return fail("Course not found.", 404);
    const { results } = await db.prepare(`SELECT l.id,l.position,l.title,l.unit_title AS unitTitle,l.estimated_minutes AS estimatedMinutes,l.published,
        l.content<>'' AS hasContent,l.file_key AS fileKey,l.video_url AS videoUrl,
        (SELECT COUNT(*) FROM lesson_questions q WHERE q.lesson_id=l.id) AS questionCount,
        CASE WHEN lp.user_id IS NULL THEN 0 ELSE 1 END AS completed,
        COALESCE(r.mastery,'') AS mastery, COALESCE(r.best_score,0) AS bestScore
      FROM lessons l LEFT JOIN lesson_progress lp ON lp.lesson_id=l.id AND lp.user_id=?1
      LEFT JOIN lesson_quiz_results r ON r.lesson_id=l.id AND r.user_id=?1
      WHERE l.course_id=?2 ${admin ? "" : "AND l.published=1"} ORDER BY l.position,l.id`).bind(user.id, course.id).all();
    const units = await db.prepare("SELECT title,description FROM course_units WHERE course_id=? ORDER BY position,id").bind(course.id).all().catch(() => ({ results: [] }));
    const locks = admin || !user.id || !LOCKS ? new Set<number>() : await lockedLessons(db, user.id, course.id as number);
    const sheetCounts = new Map<number, number>(!SHEETS ? [] : (await db.prepare("SELECT s.lesson_id AS id, COUNT(*) AS n FROM lesson_sheets s JOIN lessons l ON l.id = s.lesson_id WHERE l.course_id = ? GROUP BY s.lesson_id").bind(course.id).all<Row>().catch(() => ({ results: [] as Row[] }))).results.map((r) => [Number(r.id), Number(r.n)]));
    return json({ course, lessons: (results as Row[]).map((l) => ({ ...l, locked: locks.has(Number(l.id)), sheetCount: sheetCounts.get(Number(l.id)) || 0 })), units: units.results, role: user.role });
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
    if (LOCKS && !admin && user.id && (await lockedLessons(db, user.id, lesson.courseId as number)).has(Number(lesson.id))) return fail("This lesson opens when you finish the one before it (class notes and practice sheets, 80% right the first time). Your teacher can also open it.", 403, "locked");
    const st = SHEETS && user.id ? await lessonSheetStatus(db, user.id, Number(lesson.id), sheetsOpen(env)).catch(() => null) : null;
    const frqs = await lessonFrqs(db, user.id, Number(lesson.id));
    const ids = sibs.results.map((r) => r.id), at = ids.indexOf(lesson.id as number);
    return json({
      sheets: st?.sheets || [], sheetScore: st?.learn || null,
      lesson: { ...lesson, completed: done ? 1 : 0 },
      questions: qs.results.map((q) => ({ id: q.id, stem: q.stem, choices: parseChoices(q.choices) })),
      result: result || null, frqs,
      prevId: at > 0 ? ids[at - 1] : null, nextId: at >= 0 && at < ids.length - 1 ? ids[at + 1] : null,
      role: user.role,
    });
  }

  // ---- A student starts the lesson's notes and practice sheets over (finished, but under 80%) ----
  if (method === "POST" && (m = p.match(/^\/api\/learn\/lessons\/(\d+)\/sheets\/redo$/))) {
    if (!SHEETS) return fail("Not found.", 404);
    if (!user.id || admin) return fail("Log in as a student to do this.", 403);
    const lesson = await lessonFor(db, user, Number(m[1]));
    if (!lesson) return fail("Lesson not found.", 404);
    return (await redoLessonSheets(db, user.id, Number(lesson.id))) ? json({ ok: true }) : fail("Finish every blank first, or you already passed.");
  }

  // ---- Check one answer (instant feedback) ----
  if (method === "POST" && (m = p.match(/^\/api\/learn\/questions\/(\d+)\/check$/))) {
    const q = await db.prepare("SELECT id,lesson_id AS lessonId,correct_index AS correctIndex,explanation FROM lesson_questions WHERE id=?").bind(Number(m[1])).first<Row>();
    if (!q || !(await lessonFor(db, user, q.lessonId as number))) return fail("Question not found.", 404);
    const b = await readJson(request), choice = int(b.choice);
    return json({ correct: choice === q.correctIndex, correctIndex: q.correctIndex, explanation: q.explanation });
  }

  // ---- Free response: mark one written answer with AI, then show the marking points and solution ----
  if (method === "POST" && (m = p.match(/^\/api\/learn\/frq\/(\d+)\/mark$/))) {
    const q = await db.prepare(`SELECT q.id,q.stem,q.rubric,q.max_points,q.explanation,s.lesson_id AS lessonId FROM bank_questions q JOIN bank_skills s ON s.id=q.skill_id
      WHERE q.id=? AND q.type='frq' AND q.status='live' AND s.lesson_id IS NOT NULL`).bind(Number(m[1])).first<Row>();
    const lesson = q ? await lessonFor(db, user, Number(q.lessonId)) : null;
    if (!q || !lesson) return fail("Question not found.", 404);
    if (LOCKS && !admin && (await lockedLessons(db, user.id, lesson.courseId as number)).has(Number(lesson.id))) return fail("This lesson is still locked.", 403, "locked");
    const answer = text((await readJson(request)).answer, 6000);
    if (answer.replace(/Part [A-D]:/g, "").trim().length < 2) return fail("Write your answer first.");
    const limit = Number(env.AI_DAILY_LIMIT) > 0 ? Number(env.AI_DAILY_LIMIT) : FRQ_DAILY;
    const used = admin ? 0 : (await db.prepare("SELECT COUNT(*) AS n FROM bank_answers WHERE user_id=? AND ai_graded=1 AND created_at>datetime('now','-1 day')").bind(user.id).first<number>("n")) ?? 0;
    let ai = null, message = "";
    if (!canMark(env)) message = "AI marking is not switched on. Compare your work with the marking points below.";
    else if (used >= limit) message = `You have used today's ${limit} AI markings. Compare your work with the marking points below, or try again tomorrow.`;
    else {
      ai = await aiGrade(env, { stem: String(q.stem), rubric: String(q.rubric), max_points: Number(q.max_points), explanation: String(q.explanation) }, answer);
      if (!ai) message = "AI marking is busy right now. Your answer is saved. Compare it with the marking points below, or try again in a few minutes.";
    }
    const points = ai ? ai.points : 0;
    if (!admin) await db.prepare("INSERT INTO bank_answers (user_id,question_id,context,answer_text,is_correct,points,max_points,ai_feedback,ai_graded) VALUES (?,?,'lesson',?,?,?,?,?,?)")
      .bind(user.id, q.id, answer, ai && points === q.max_points ? 1 : 0, points, q.max_points, ai ? JSON.stringify(ai) : "", ai ? 1 : 0).run();
    return json({ answer, points, ai, message, rubric: JSON.parse(String(q.rubric || "[]")), solution: q.explanation, saved: !admin });
  }

  // ---- Finish the quiz: score it on the server and update mastery ----
  if (method === "POST" && (m = p.match(/^\/api\/learn\/lessons\/(\d+)\/quiz$/))) {
    const lesson = await lessonFor(db, user, Number(m[1]));
    if (!lesson) return fail("Lesson not found.", 404);
    if (LOCKS && !admin && user.id && (await lockedLessons(db, user.id, lesson.courseId as number)).has(Number(lesson.id))) return fail("This lesson is still locked.", 403, "locked");
    const b = await readJson(request), answers = (b.answers && typeof b.answers === "object" ? b.answers : {}) as Record<string, unknown>;
    const { results } = await db.prepare("SELECT id,correct_index AS correctIndex FROM lesson_questions WHERE lesson_id=?").bind(lesson.id).all<{ id: number; correctIndex: number }>();
    if (!results.length) return fail("This topic has no quiz yet.");
    const right = results.filter((q) => int(answers[String(q.id)]) === q.correctIndex).length;
    return json({ right, total: results.length, ...(await scoreLessonQuiz(db, user.id, Number(lesson.id), right, results.length, !admin)), saved: !admin });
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
