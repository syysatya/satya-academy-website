// Khan Academy-style learning: lesson pages (explanation + worked examples) with a mastery quiz for every topic.
// Builds on the existing courses, lessons, enrolments and lesson_progress records.
import { finishTopicHomework, hasTopicHomework } from "./topic-homework";
import type { Env } from "./worker";
import { currentUser, fail, int, json, readJson, text, type User } from "./platform";
import { aiGrade, canMark } from "./practice";
import { lessonSheetStatus, sheetsOn, sheetsOpen } from "./learn-sheets";
import { courseSheets } from "./sheet-state";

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
export async function lessonFor(db: D1Database, user: User, lessonId: number): Promise<Row | null> {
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
export async function courseFor(db: D1Database, user: User, courseId: number): Promise<Row | null> {
  if (user.role === "admin")
    return await db.prepare("SELECT id,title,description,grade,published FROM courses WHERE id=?").bind(courseId).first<Row>();
  return await db.prepare(`SELECT c.id,c.title,c.description,c.grade,c.published FROM courses c
    WHERE c.id=?2 AND c.published=1 AND (c.visibility='public' OR EXISTS (SELECT 1 FROM enrollments e WHERE e.course_id=c.id AND e.user_id=?1))`).bind(user.id, courseId).first<Row>();
}
const WEB_FRQ_DAILY = 3; // the same for website learners (free accounts)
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
    // Every try is kept for the student's quiz history (table from migration 0081; the score above counts even if it is missing).
    await db.prepare("INSERT INTO lesson_quiz_attempts (user_id,lesson_id,correct,total,score) VALUES (?,?,?,?,?)").bind(userId, lessonId, right, total, score).run().catch(() => null);
    if (100 * right >= DONE * total) await db.prepare("INSERT OR IGNORE INTO lesson_progress (user_id,lesson_id) VALUES (?,?)").bind(userId, lessonId).run();
  }
  return { score, bestScore: best, mastery, previousMastery: before?.mastery || "", attempts: (before?.attempts ?? 0) + 1 };
}
// Visitors who are not logged in all see the same public pages, so those are kept near the visitor for 5 minutes instead of asking the database each time.
// A topic is passed by its quiz, so topics without one are not counted and never offered as the next step: nobody could finish them.
const HAS_QUIZ = "EXISTS (SELECT 1 FROM lesson_questions q WHERE q.lesson_id=l.id)";
const WEAK_BELOW = 80; // the same pass mark that completes a topic
async function learnerHome(db: D1Database, me: User, sinceRaw: string) {
  const since = /^\d{4}-\d\d-\d\d \d\d:\d\d:\d\d$/.test(sinceRaw) ? sinceRaw : new Date().toISOString().slice(0, 10) + " 00:00:00", open = "c.published=1 AND c.visibility='public' AND c.archived_at='' AND l.published=1";
  const [courses, tried, today] = await Promise.all([
    db.prepare(`SELECT c.id,c.title,c.grade,COUNT(l.id) AS topics,SUM(lp.lesson_id IS NOT NULL OR ${HAS_QUIZ}) AS total,COUNT(DISTINCT NULLIF(l.unit_title,'')) AS units,COUNT(lp.lesson_id) AS done,COUNT(r.lesson_id) AS tried
      FROM courses c JOIN lessons l ON l.course_id=c.id LEFT JOIN lesson_progress lp ON lp.lesson_id=l.id AND lp.user_id=?1 LEFT JOIN lesson_quiz_results r ON r.lesson_id=l.id AND r.user_id=?1
      WHERE ${open} GROUP BY c.id ORDER BY c.title COLLATE NOCASE`).bind(me.id).all<Record<string, number | string>>(),
    db.prepare(`SELECT l.id,l.title,l.unit_title AS unit,l.position,c.id AS courseId,c.title AS course,r.last_score AS score,lp.lesson_id IS NOT NULL AS done,
        (SELECT SUM(a.correct) FROM lesson_quiz_attempts a WHERE a.user_id=?1 AND a.lesson_id=l.id) AS correct,(SELECT SUM(a.total) FROM lesson_quiz_attempts a WHERE a.user_id=?1 AND a.lesson_id=l.id) AS answered
      FROM lesson_quiz_results r JOIN lessons l ON l.id=r.lesson_id JOIN courses c ON c.id=l.course_id LEFT JOIN lesson_progress lp ON lp.lesson_id=l.id AND lp.user_id=?1
      WHERE r.user_id=?1 AND ${open} ORDER BY r.updated_at DESC, l.position DESC`).bind(me.id).all<Record<string, number | string | null>>(),
    db.prepare(`SELECT (SELECT COALESCE(SUM(total),0) FROM lesson_quiz_attempts WHERE user_id=?1 AND taken_at>=?2)+(SELECT COUNT(*) FROM bank_answers WHERE user_id=?1 AND created_at>=?2) AS answered,
      (SELECT COUNT(*) FROM bank_quizzes WHERE user_id=?1) AS quizzes`).bind(me.id, since).first<{ answered: number; quizzes: number }>(),
  ]);
  const rows = tried.results, last = rows[0], sum = (id: unknown, k: string) => rows.reduce((n, r) => n + (r.courseId === id ? Number(r[k] || 0) : 0), 0);
  // Carry on with the last topic until it is passed, then the next one in that course that is not done.
  let next: Record<string, unknown> | null = null;
  if (last && !last.done) next = { ...last, again: true };
  else if (last) next = await db.prepare(`SELECT l.id,l.title,l.unit_title AS unit,c.id AS courseId,c.title AS course FROM lessons l JOIN courses c ON c.id=l.course_id LEFT JOIN lesson_progress lp ON lp.lesson_id=l.id AND lp.user_id=?1
    WHERE l.course_id=?2 AND ${open} AND lp.lesson_id IS NULL AND ${HAS_QUIZ} ORDER BY (l.position,l.id)<=(?3,?4),l.position,l.id LIMIT 1`).bind(me.id, last.courseId, last.position, last.id).first<Record<string, unknown>>();
  return { name: me.display_name, web: me.web === 1, next, today: today?.answered ?? 0, quizzes: today?.quizzes ?? 0,
    weak: rows.filter((r) => Number(r.score) < WEAK_BELOW).sort((a, b) => Number(a.score) - Number(b.score)).map((r) => ({ id: r.id, title: r.title, course: r.course, score: r.score })),
    strong: rows.filter((r) => Number(r.score) >= WEAK_BELOW).length,
    courses: courses.results.map((c) => ({ ...c, correct: sum(c.id, "correct"), answered: sum(c.id, "answered") })) };
}
const GUEST_PAGES = /^\/api\/learn\/(public|courses\/\d+|lessons\/\d+)$/;
export async function handleLearn(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response | null> {
  const url = new URL(request.url), store = typeof caches === "undefined" ? null : (caches as unknown as { default: Cache }).default;
  if (!store || !ctx || request.method !== "GET" || !GUEST_PAGES.test(url.pathname) || /(?:^|;\s*)sa_session=/.test(request.headers.get("Cookie") || "")) return learnRoutes(request, env);
  const key = new Request(url.origin + url.pathname), hit = await store.match(key);
  const fresh = (r: Response) => new Response(r.body, { status: 200, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });
  if (hit) return fresh(hit);
  const res = await learnRoutes(request, env);
  if (res && res.status === 200) ctx.waitUntil(store.put(key, new Response(res.clone().body, { headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "public, max-age=300" } })).catch(() => {}));
  return res;
}
async function learnRoutes(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  if (!p.startsWith("/api/learn/")) return null;
  if (method !== "GET" && method !== "POST") return fail("Method not allowed.", 405);
  if (method === "POST") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  }
  // Public courses can be read without logging in (GET only); saving quiz results still needs a login.
  const me = await currentUser(request, env);
  if (method === "GET" && p === "/api/learn/public") // with the student's own progress when they are logged in
    return json({ courses: (await env.DB.prepare(`SELECT c.id,c.title,c.description,c.grade,(SELECT COUNT(*) FROM lessons l WHERE l.course_id=c.id AND l.published=1) AS total,
      (SELECT COUNT(*) FROM lesson_progress lp JOIN lessons l ON l.id=lp.lesson_id WHERE lp.user_id=?1 AND l.course_id=c.id AND l.published=1) AS done,
      (SELECT COUNT(*) FROM lesson_quiz_results r JOIN lessons l ON l.id=r.lesson_id WHERE r.user_id=?1 AND l.course_id=c.id) AS started
      FROM courses c WHERE c.published=1 AND c.visibility='public' AND c.archived_at='' ORDER BY c.title COLLATE NOCASE`).bind(me?.id ?? 0).all()).results, user: me ? { name: me.display_name, role: me.role, web: me.web === 1 } : null });
  // The learner's dashboard (public/learn-home.js): everything from answers already saved, nothing new is stored.
  //   since: the start of today where the student is, as UTC "YYYY-MM-DD HH:MM:SS".
  if (method === "GET" && p === "/api/learn/home") {
    if (!me || me.role !== "student") return fail("Please log in.", 401, "login_required");
    return json(await learnerHome(env.DB, me, url.searchParams.get("since") || ""));
  }
  const user = me || (method === "GET" ? ({ id: 0, username: "", display_name: "Guest", role: "student", must_change_password: 0 } as User) : null);
  if (!user) return fail("Please log in.", 401, "login_required");
  if (user.must_change_password === 1) return fail("Please set a new password first.", 403, "must_change_password");
  const db = env.DB, admin = user.role === "admin", SHEETS = sheetsOn(env); // course lessons are open to read; only worksheets are locked (sheet-state.ts)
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
    const sheets = await courseSheets(env, user, Number(course.id)).catch((e) => { console.error("Course worksheets", e); return new Map<number, Row[]>(); });
    return json({ course, lessons: (results as Row[]).map((l) => ({ ...l, sheets: sheets.get(Number(l.id)) || [] })), units: units.results, role: user.role });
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
    const st = SHEETS && user.id ? await lessonSheetStatus(db, user.id, Number(lesson.id), sheetsOpen(env), true).catch(() => null) : null;
    const finished = user.role === "student" && !!st?.learn?.complete; // also ticks lessons finished before worksheets lost their 80% score rule
    if (finished && !done) await db.prepare("INSERT OR IGNORE INTO lesson_progress (user_id, lesson_id) VALUES (?, ?)").bind(user.id, lesson.id).run();
    const frqs = await lessonFrqs(db, user.id, Number(lesson.id));
    const ids = sibs.results.map((r) => r.id), at = ids.indexOf(lesson.id as number);
    return json({
      sheets: st?.sheets || [], sheetScore: st?.learn || null,
      lesson: { ...lesson, completed: done || finished ? 1 : 0 },
      questions: qs.results.map((q) => ({ id: q.id, stem: q.stem, choices: parseChoices(q.choices) })),
      result: result || null, frqs,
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

  // ---- Free response: mark one written answer with AI, then show the marking points and solution ----
  if (method === "POST" && (m = p.match(/^\/api\/learn\/frq\/(\d+)\/mark$/))) {
    const q = await db.prepare(`SELECT q.id,q.stem,q.rubric,q.max_points,q.explanation,s.lesson_id AS lessonId FROM bank_questions q JOIN bank_skills s ON s.id=q.skill_id
      WHERE q.id=? AND q.type='frq' AND q.status='live' AND s.lesson_id IS NOT NULL`).bind(Number(m[1])).first<Row>();
    const lesson = q ? await lessonFor(db, user, Number(q.lessonId)) : null;
    if (!q || !lesson) return fail("Question not found.", 404);
    const answer = text((await readJson(request)).answer, 6000);
    if (answer.replace(/Part [A-D]:/g, "").trim().length < 2) return fail("Write your answer first.");
    const limit = user.web === 1 ? WEB_FRQ_DAILY : Number(env.AI_DAILY_LIMIT) > 0 ? Number(env.AI_DAILY_LIMIT) : FRQ_DAILY;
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
