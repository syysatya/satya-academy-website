// Quiz builder (students, logged in): pick skills, counts, difficulty and calculator use; take the quiz in
// practice mode (check each answer) or mini-midterm mode (timed, marked at the end); resume saved quizzes.
// Routes: /api/quiz/*. Table: cloudflare/migrations/0016_quizzes.sql. Questions come from bank_questions (status 'live').
import type { Env } from "./worker";
import { currentUser, fail, int, json, readJson, text, type User } from "./platform";

type Db = D1Database;
type Row = Record<string, unknown>;
export const LIMITS = { mcq: 40, frq: 6, skills: 200, openQuizzes: 20, minutes: 240 };
const DIFFS = ["any", "easy", "medium", "hard"];
const CALCS = ["any", "no", "yes"];
const GRACE_SECONDS = 60; // a midterm save or submit this late after the time limit is still accepted

interface Resp { c?: number | null; t?: string; sec?: number; done?: number; self?: number }
interface QuizRow {
  id: number; user_id: number; course_id: number; title: string; mode: "practice" | "midterm"; settings: string;
  question_ids: string; responses: string; time_limit_minutes: number; status: "open" | "submitted";
  score: number; max_score: number; started_at: string; submitted_at: string; updated_at: string;
}
interface QRow {
  id: number; skill_id: number; type: "mcq" | "frq"; difficulty: string; calculator: number; stem: string; choices: string;
  correct_index: number | null; explanation: string; rubric: string; max_points: number; estimated_minutes: number; graph: string;
  skill: string;
}

const parse = <T>(s: string, fallback: T): T => { try { return JSON.parse(s) as T; } catch { return fallback; } };
function shuffle<T>(a: T[]): T[] { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

export async function handleQuiz(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url);
  const p = url.pathname;
  if (!p.startsWith("/api/quiz/")) return null;
  const origin = request.headers.get("Origin");
  if (request.method !== "GET" && origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  try {
    const user = await currentUser(request, env);
    if (!user) return fail("Please log in to build a quiz.", 401, "login_required");
    const db = env.DB, m = request.method;
    if (p === "/api/quiz/courses" && m === "GET") return json({ courses: await courses(db, user) });
    let r = p.match(/^\/api\/quiz\/courses\/(\d+)\/skills$/);
    if (r && m === "GET") return await skills(db, user, Number(r[1]));
    if (p === "/api/quiz/build" && m === "POST") return await build(db, user, await readJson(request));
    if (p === "/api/quiz/mine" && m === "GET") return await mine(db, user);
    r = p.match(/^\/api\/quiz\/(\d+)(?:\/(save|check|selfscore|submit))?$/);
    if (r) {
      const quiz = await db.prepare("SELECT * FROM bank_quizzes WHERE id = ? AND user_id = ?").bind(Number(r[1]), user.id).first<QuizRow>();
      if (!quiz) return fail("That quiz was not found.", 404);
      const action = r[2] || "";
      if (!action && m === "GET") return await show(db, quiz);
      if (!action && m === "DELETE") {
        await db.prepare("DELETE FROM bank_quizzes WHERE id = ?").bind(quiz.id).run();
        return json({ ok: true });
      }
      if (m !== "POST") return fail("Not found.", 404);
      const body = await readJson(request);
      if (action === "save") return await save(db, quiz, body);
      if (action === "check") return await check(db, quiz, body);
      if (action === "selfscore") return await selfScore(db, quiz, body);
      if (action === "submit") return json(await submit(db, quiz, body));
    }
    return fail("Not found.", 404);
  } catch (error) {
    console.error("Quiz error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

// ---------- choosing ----------
async function courses(db: Db, user: User) {
  const rows = await db.prepare(`SELECT c.id, c.title, c.grade, COUNT(q.id) AS questions FROM courses c
    JOIN bank_skills s ON s.course_id = c.id JOIN bank_questions q ON q.skill_id = s.id AND q.status = 'live'
    WHERE c.published = 1 OR ? = 'admin' GROUP BY c.id ORDER BY c.title`).bind(user.role).all();
  return rows.results;
}

async function courseVisible(db: Db, user: User, courseId: number) {
  const c = await db.prepare("SELECT id, title, published FROM courses WHERE id = ?").bind(courseId).first<{ id: number; title: string; published: number }>();
  return c && (c.published === 1 || user.role === "admin") ? c : null;
}

// Units, then subtopic headings, then skills, each with how many live questions of each kind it has.
async function skills(db: Db, user: User, courseId: number) {
  const course = await courseVisible(db, user, courseId);
  if (!course) return fail("That course was not found.", 404);
  const rows = await db.prepare(`SELECT s.id, s.title, s.subtopic, s.ap_topic AS apTopic, COALESCE(u.title, '') AS unit,
      COALESCE(u.position, 9999) AS upos, s.position, q.type, q.difficulty, q.calculator, COUNT(q.id) AS n
    FROM bank_skills s JOIN bank_questions q ON q.skill_id = s.id AND q.status = 'live'
    LEFT JOIN course_units u ON u.id = s.unit_id
    WHERE s.course_id = ? GROUP BY s.id, q.type, q.difficulty, q.calculator ORDER BY upos, s.position, s.id`).bind(courseId).all<Row>();
  const map = new Map<number, Row & { counts: Row[] }>();
  for (const r of rows.results) {
    const id = Number(r.id);
    if (!map.has(id)) map.set(id, { id, title: r.title, subtopic: r.subtopic, apTopic: r.apTopic, unit: r.unit || "Other skills", counts: [] });
    map.get(id)!.counts.push({ type: r.type, difficulty: r.difficulty, calculator: r.calculator, n: r.n });
  }
  return json({ course: { id: course.id, title: course.title }, skills: [...map.values()], limits: LIMITS });
}

export interface BuildInput { skillIds: number[]; mcq: number; frq: number; difficulty: string; calculator: string }
// Picks questions: ones the student has never answered first, then ones they got wrong, then the rest;
// spread evenly over the chosen skills. Pure apart from Math.random, so tests can check the rules.
export function pick(cands: { id: number; skill_id: number; type: string; last: number | null }[], skillIds: number[], type: string, count: number) {
  const pool = cands.filter((q) => q.type === type);
  const rank = (q: { last: number | null }) => (q.last === null ? 0 : q.last === 0 ? 1 : 2);
  const bySkill = new Map<number, typeof pool>();
  for (const id of shuffle([...skillIds])) bySkill.set(id, []);
  for (const q of shuffle(pool)) bySkill.get(q.skill_id)?.push(q);
  for (const list of bySkill.values()) list.sort((a, b) => rank(a) - rank(b));
  const out: number[] = [];
  while (out.length < count) {
    let added = false;
    for (const list of bySkill.values()) {
      if (out.length >= count) break;
      const q = list.shift();
      if (q) { out.push(q.id); added = true; }
    }
    if (!added) break;
  }
  return out;
}

async function build(db: Db, user: User, b: Row) {
  const courseId = int(b.courseId);
  const course = courseId ? await courseVisible(db, user, courseId) : null;
  if (!course) return fail("Choose a course.");
  const skillIds = [...new Set((Array.isArray(b.skillIds) ? b.skillIds : []).map(Number).filter(Number.isInteger))].slice(0, LIMITS.skills);
  if (!skillIds.length) return fail("Tick at least one skill.");
  const mcq = int(b.mcq) ?? 0, frq = int(b.frq) ?? 0;
  if (mcq < 0 || mcq > LIMITS.mcq || frq < 0 || frq > LIMITS.frq) return fail(`Choose up to ${LIMITS.mcq} multiple-choice and ${LIMITS.frq} written questions.`);
  if (mcq + frq < 1) return fail("Ask for at least one question.");
  const difficulty = DIFFS.includes(String(b.difficulty)) ? String(b.difficulty) : "any";
  const calculator = CALCS.includes(String(b.calculator)) ? String(b.calculator) : "any";
  const mode = b.mode === "midterm" ? "midterm" : "practice";
  const open = await db.prepare("SELECT COUNT(*) AS n FROM bank_quizzes WHERE user_id = ? AND status = 'open'").bind(user.id).first<{ n: number }>();
  if ((open?.n ?? 0) >= LIMITS.openQuizzes) return fail(`You have ${LIMITS.openQuizzes} unfinished quizzes. Finish or delete one first.`, 409);

  const r = await createQuiz(db, { userId: user.id, courseId: courseId!, courseTitle: course.title, skillIds, mcq, frq, difficulty, calculator, mode,
    minutes: int(b.minutes) ?? 0, title: text(b.title, 80), createdBy: user.id });
  if ("error" in r) return fail(r.error, 404);
  return json(r, 201);
}

export interface QuizSpec { userId: number; courseId: number; courseTitle: string; skillIds: number[]; mcq: number; frq: number; difficulty: string; calculator: string;
  mode: string; minutes: number; title: string; createdBy: number | null; extra?: Record<string, unknown> }
// Picks the questions and saves the quiz for one student. Also used for homework quizzes a teacher assigns (classlog.ts).
export async function createQuiz(db: Db, q: QuizSpec): Promise<{ id: number; count: number; short: boolean } | { error: string }> {
  const { skillIds, mcq, frq, difficulty, calculator, mode } = q;
  const where = ["s.course_id = ?", "q.status = 'live'", `q.skill_id IN (${skillIds.map(() => "?").join(",")})`];
  const params: unknown[] = [q.userId, q.courseId, ...skillIds];
  if (difficulty !== "any") { where.push("q.difficulty = ?"); params.push(difficulty); }
  if (calculator !== "any") { where.push("q.calculator = ?"); params.push(calculator === "yes" ? 1 : 0); }
  const cands = await db.prepare(`SELECT q.id, q.skill_id, q.type, q.estimated_minutes AS mins, q.max_points AS pts,
      (SELECT a.is_correct FROM bank_answers a WHERE a.user_id = ? AND a.question_id = q.id ORDER BY a.id DESC LIMIT 1) AS last
    FROM bank_questions q JOIN bank_skills s ON s.id = q.skill_id WHERE ${where.join(" AND ")}`).bind(...params)
    .all<{ id: number; skill_id: number; type: string; mins: number; pts: number; last: number | null }>();
  const ids = [...pick(cands.results, skillIds, "mcq", mcq), ...pick(cands.results, skillIds, "frq", frq)];
  if (!ids.length) return { error: "No questions match those choices yet. Try more skills, or set difficulty and calculator to Any." };
  const info = new Map(cands.results.map((x) => [x.id, x]));
  const maxScore = ids.reduce((s2, id) => s2 + (info.get(id)?.pts ?? 1), 0);
  let minutes = 0;
  if (mode === "midterm") {
    const suggested = ids.reduce((s2, id) => s2 + (info.get(id)?.mins ?? 2), 0);
    minutes = Math.min(LIMITS.minutes, Math.max(1, q.minutes > 0 ? q.minutes : suggested));
  }
  const gotMcq = ids.filter((id) => info.get(id)?.type === "mcq").length;
  const title = q.title || `${q.courseTitle}: ${mode === "midterm" ? "mini-midterm" : "practice"} (${ids.length} questions)`;
  const settings = { skillIds, mcq, frq, difficulty, calculator, gotMcq, gotFrq: ids.length - gotMcq, ...(q.extra || {}) };
  const res = await db.prepare(`INSERT INTO bank_quizzes (user_id, course_id, title, mode, settings, question_ids, time_limit_minutes, max_score, created_by)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`).bind(q.userId, q.courseId, title, mode, JSON.stringify(settings), JSON.stringify(ids), minutes, maxScore, q.createdBy).run();
  return { id: Number(res.meta.last_row_id), count: ids.length, short: ids.length < mcq + frq };
}

async function mine(db: Db, user: User) {
  const rows = await db.prepare(`SELECT q.id, q.title, q.mode, q.status, q.score, q.max_score AS maxScore, q.time_limit_minutes AS minutes,
      q.question_ids, q.responses, json_extract(q.settings, '$.assignedBy') AS assignedBy, q.due_date AS dueDate, q.started_at AS startedAt, q.submitted_at AS submittedAt, q.updated_at AS updatedAt, c.title AS course
    FROM bank_quizzes q JOIN courses c ON c.id = q.course_id WHERE q.user_id = ? ORDER BY q.status = 'submitted', q.updated_at DESC LIMIT 100`)
    .bind(user.id).all<Row>();
  return json({ quizzes: rows.results.map((r) => {
    const ids = parse<number[]>(String(r.question_ids), []), resp = parse<Record<string, Resp>>(String(r.responses), {});
    const answered = ids.filter((id) => { const x = resp[id]; return x && (x.c != null || (x.t ?? "") !== ""); }).length;
    const { question_ids: _a, responses: _b, ...rest } = r;
    return { ...rest, questions: ids.length, answered };
  }) });
}

// ---------- taking ----------
function secondsLeft(quiz: QuizRow): number | null {
  if (quiz.mode !== "midterm" || !quiz.time_limit_minutes) return null;
  const start = Date.parse(quiz.started_at.replace(" ", "T") + "Z");
  return Math.round(start / 1000 + quiz.time_limit_minutes * 60 - Date.now() / 1000);
}

async function loadQuestions(db: Db, ids: number[]) {
  if (!ids.length) return new Map<number, QRow>();
  const rows = await db.prepare(`SELECT q.id, q.skill_id, q.type, q.difficulty, q.calculator, q.stem, q.choices, q.correct_index, q.explanation,
      q.rubric, q.max_points, q.estimated_minutes, q.graph, s.title AS skill
    FROM bank_questions q JOIN bank_skills s ON s.id = q.skill_id WHERE q.id IN (${ids.map(() => "?").join(",")})`).bind(...ids).all<QRow>();
  return new Map(rows.results.map((q) => [q.id, q]));
}

// What the student sees of one question. Answers, explanations and rubrics only once it is checked or the quiz is submitted.
function view(q: QRow, r: Resp | undefined, reveal: boolean) {
  const base = { id: q.id, type: q.type, difficulty: q.difficulty, calculator: q.calculator === 1, skill: q.skill, stem: q.stem,
    choices: q.type === "mcq" ? parse<string[]>(q.choices, []) : [], maxPoints: q.max_points, graph: q.graph, response: r ?? null };
  if (!reveal) return base;
  return { ...base, correctIndex: q.correct_index, explanation: q.explanation, rubric: q.type === "frq" ? parse(q.rubric, []) : [] };
}

async function show(db: Db, quiz: QuizRow) {
  if (quiz.status === "open" && (secondsLeft(quiz) ?? 1) < -GRACE_SECONDS) await submit(db, quiz, {});
  const fresh = await db.prepare("SELECT * FROM bank_quizzes WHERE id = ?").bind(quiz.id).first<QuizRow>() as QuizRow;
  const ids = parse<number[]>(fresh.question_ids, []), resp = parse<Record<string, Resp>>(fresh.responses, {});
  const qs = await loadQuestions(db, ids);
  const done = fresh.status === "submitted";
  return json({
    quiz: { id: fresh.id, title: fresh.title, mode: fresh.mode, status: fresh.status, score: fresh.score, maxScore: fresh.max_score,
      minutes: fresh.time_limit_minutes, secondsLeft: done ? null : secondsLeft(fresh), startedAt: fresh.started_at, submittedAt: fresh.submitted_at },
    questions: ids.filter((id) => qs.has(id)).map((id) => view(qs.get(id)!, resp[id], done || resp[id]?.done === 1)),
  });
}

// Keeps only answers to questions in this quiz, in the expected shape.
function cleanResponses(quiz: QuizRow, raw: unknown, old: Record<string, Resp>) {
  const ids = new Set(parse<number[]>(quiz.question_ids, []));
  const out: Record<string, Resp> = { ...old };
  if (!raw || typeof raw !== "object") return out;
  for (const [k, v] of Object.entries(raw as Record<string, Row>)) {
    const id = Number(k);
    if (!ids.has(id) || !v || typeof v !== "object" || out[id]?.done) continue; // a checked answer cannot change
    const c = v.c === null || v.c === undefined ? null : int(v.c);
    out[id] = { ...out[id], c: c !== null && c >= 0 && c < 5 ? c : null, t: text(v.t, 5000), sec: Math.min(36000, Math.max(0, int(v.sec) ?? 0)) };
  }
  return out;
}

async function save(db: Db, quiz: QuizRow, b: Row) {
  if (quiz.status !== "open") return fail("This quiz has already been submitted.", 409);
  if ((secondsLeft(quiz) ?? 1) < -GRACE_SECONDS) return json(await submit(db, quiz, {}));
  const resp = cleanResponses(quiz, b.responses, parse(quiz.responses, {}));
  await db.prepare("UPDATE bank_quizzes SET responses = ?, updated_at = datetime('now') WHERE id = ?").bind(JSON.stringify(resp), quiz.id).run();
  return json({ ok: true, secondsLeft: secondsLeft(quiz) });
}

function recordAnswer(db: Db, userId: number, quizId: number, q: QRow, r: Resp, correct: boolean, points: number) {
  return [
    db.prepare(`INSERT INTO bank_answers (user_id, question_id, quiz_id, context, chosen_index, answer_text, is_correct, points, max_points, seconds)
      VALUES (?, ?, ?, 'quiz', ?, ?, ?, ?, ?, ?)`).bind(userId, q.id, quizId, q.type === "mcq" ? r.c ?? null : null, r.t ?? "", correct ? 1 : 0, points, q.max_points, r.sec ?? 0),
    db.prepare(`INSERT INTO bank_question_stats (question_id, answered, correct, total_seconds) VALUES (?, 1, ?, ?)
      ON CONFLICT(question_id) DO UPDATE SET answered = answered + 1, correct = correct + excluded.correct,
      total_seconds = total_seconds + excluded.total_seconds, updated_at = datetime('now')`).bind(q.id, correct ? 1 : 0, r.sec ?? 0),
  ];
}

// Practice mode: check one answer now and show the explanation (written answers show the rubric).
async function check(db: Db, quiz: QuizRow, b: Row) {
  if (quiz.status !== "open") return fail("This quiz has already been submitted.", 409);
  if (quiz.mode !== "practice") return fail("Answers in a mini-midterm are marked when you submit it.", 409);
  const id = int(b.questionId);
  const resp = cleanResponses(quiz, { [String(id)]: b }, parse(quiz.responses, {}));
  const r = id ? resp[id] : undefined;
  if (!id || !r) return fail("That question is not in this quiz.", 404);
  if (r.done) return fail("You have already checked this answer.", 409);
  const q = (await loadQuestions(db, [id])).get(id);
  if (!q) return fail("That question is no longer available.", 404);
  if (q.type === "mcq" && r.c == null) return fail("Choose an answer first.");
  if (q.type === "frq" && (r.t ?? "").length < 2) return fail("Write your answer first.");
  const correct = q.type === "mcq" && r.c === q.correct_index;
  r.done = 1;
  const stmts = [db.prepare("UPDATE bank_quizzes SET responses = ?, updated_at = datetime('now') WHERE id = ?").bind(JSON.stringify(resp), quiz.id)];
  if (q.type === "mcq") stmts.push(...recordAnswer(db, quiz.user_id, quiz.id, q, r, correct, correct ? 1 : 0));
  await db.batch(stmts); // a written answer is recorded once the student marks it against the rubric
  return json({ question: view(q, r, true), correct });
}

// Written answers: the student ticks the rubric points they earned, once the rubric is showing.
async function selfScore(db: Db, quiz: QuizRow, b: Row) {
  const id = int(b.questionId), points = int(b.points);
  const resp = parse<Record<string, Resp>>(quiz.responses, {});
  if (!id || !parse<number[]>(quiz.question_ids, []).includes(id)) return fail("That question is not in this quiz.", 404);
  const r = (resp[id] ??= {});
  if (!(r.done || quiz.status === "submitted")) return fail("Check your answer first.", 409);
  if (r.self != null) return fail("You have already marked this answer.", 409);
  const q = (await loadQuestions(db, [id])).get(id);
  if (!q || q.type !== "frq") return fail("Only written answers are marked this way.");
  if (points === null || points < 0 || points > q.max_points) return fail(`Give 0 to ${q.max_points} points.`);
  r.self = points;
  const score = quiz.status === "submitted" ? quiz.score + points : quiz.score;
  await db.batch([
    db.prepare("UPDATE bank_quizzes SET responses = ?, score = ?, updated_at = datetime('now') WHERE id = ?").bind(JSON.stringify(resp), score, quiz.id),
    ...recordAnswer(db, quiz.user_id, quiz.id, q, r, points === q.max_points, points),
  ]);
  return json({ ok: true, score });
}

// Marks every multiple-choice answer, records answers not yet recorded, and closes the quiz.
// Written answers count once the student marks them against the rubric.
export async function submit(db: Db, quiz: QuizRow, b: Row) {
  if (quiz.status !== "open") return { ok: true, already: true, score: quiz.score, maxScore: quiz.max_score };
  const late = (secondsLeft(quiz) ?? 1) < -GRACE_SECONDS;
  const resp = late ? parse<Record<string, Resp>>(quiz.responses, {}) : cleanResponses(quiz, b.responses, parse(quiz.responses, {}));
  const ids = parse<number[]>(quiz.question_ids, []);
  const qs = await loadQuestions(db, ids);
  let score = 0;
  const stmts: D1PreparedStatement[] = [];
  for (const id of ids) {
    const q = qs.get(id), r = resp[id] ?? {};
    if (!q) continue;
    if (q.type === "mcq") {
      const correct = r.c != null && r.c === q.correct_index;
      if (correct) score += 1;
      if (!r.done && r.c != null) stmts.push(...recordAnswer(db, quiz.user_id, quiz.id, q, r, correct, correct ? 1 : 0));
    } else if (r.self != null) score += r.self;
  }
  stmts.unshift(db.prepare(`UPDATE bank_quizzes SET responses = ?, status = 'submitted', score = ?, submitted_at = datetime('now'),
    updated_at = datetime('now') WHERE id = ? AND status = 'open'`).bind(JSON.stringify(resp), score, quiz.id));
  await db.batch(stmts);
  return { ok: true, score, maxScore: quiz.max_score };
}
