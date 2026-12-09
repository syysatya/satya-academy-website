// Tests for the student quiz builder (cloudflare/quiz.ts, 0016_quizzes.sql).
// Run with: node --test tests/*.test.mjs   (scratch SQLite; no network)
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";

register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleQuiz, pick } = await import("../cloudflare/quiz.ts");

const STU = "b".repeat(64), STU2 = "d".repeat(64);
const sha = (s) => createHash("sha256").update(s).digest("hex");

function setup() {
  const DB = makeD1();
  DB.raw.exec(`
    INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES
      (2, 'asha', 'Asha', 'student', 'x', 'y'), (3, 'ravi', 'Ravi', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(STU)}', 2, datetime('now', '+1 day')), ('${sha(STU2)}', 3, datetime('now', '+1 day'));
    INSERT INTO courses (id, title, published) VALUES (2, 'AP Calculus AB', 1), (3, 'Hidden', 0);
    INSERT INTO course_units (id, course_id, position, title) VALUES (1, 2, 1, 'Unit 1: Limits');
    INSERT INTO bank_skills (id, course_id, unit_id, subtopic, title) VALUES (1, 2, 1, 'Limits', '1.6 Algebra'), (2, 2, 1, 'Limits', '1.13 Continuity'), (3, 3, NULL, '', 'Secret');
  `);
  let n = 0;
  const add = (skill, type, difficulty, calc, status = "live") => {
    n++;
    DB.raw.exec(`INSERT INTO bank_questions (id, skill_id, type, difficulty, calculator, stem, choices, correct_index, explanation, rubric, max_points, status)
      VALUES (${n}, ${skill}, '${type}', '${difficulty}', ${calc}, 'Q${n}', '["a","b","c","d"]', ${type === "mcq" ? 1 : "NULL"}, 'because',
      '${type === "frq" ? '[{"points":2,"criterion":"setup"},{"points":1,"criterion":"answer"}]' : "[]"}', ${type === "frq" ? 3 : 1}, '${status}')`);
  };
  for (let i = 0; i < 6; i++) add(1, "mcq", i < 3 ? "easy" : "hard", 0);
  for (let i = 0; i < 6; i++) add(2, "mcq", "medium", i % 2);
  add(1, "frq", "medium", 0);
  add(1, "mcq", "easy", 0, "draft");
  add(3, "mcq", "easy", 0);
  return DB;
}
async function call(DB, method, path, body, token = STU) {
  const init = { method, headers: { Cookie: `sa_session=${token}` } };
  if (body !== undefined) { init.headers["Content-Type"] = "application/json"; init.body = JSON.stringify(body); }
  const res = await handleQuiz(new Request("https://satyaacademy.org" + path, init), { DB });
  return { status: res.status, body: await res.json() };
}
const build = (DB, extra = {}) => call(DB, "POST", "/api/quiz/build", { courseId: 2, skillIds: [1, 2], mcq: 4, frq: 0, ...extra });

test("needs a login", async () => {
  const r = await call(setup(), "GET", "/api/quiz/courses", undefined, "nope");
  assert.equal(r.status, 401);
});

test("lists published courses and skills with live counts only", async () => {
  const DB = setup();
  const c = await call(DB, "GET", "/api/quiz/courses");
  assert.deepEqual(c.body.courses.map((x) => x.id), [2]);
  assert.equal(c.body.courses[0].questions, 13);
  const s = await call(DB, "GET", "/api/quiz/courses/2/skills");
  assert.equal(s.body.skills.length, 2);
  assert.equal(s.body.skills[0].unit, "Unit 1: Limits");
  assert.equal(s.body.skills[0].counts.reduce((n, x) => n + x.n, 0), 7);
  assert.equal((await call(DB, "GET", "/api/quiz/courses/3/skills")).status, 404);
});

test("pick spreads over skills and prefers unseen, then wrong", () => {
  const c = [
    { id: 1, skill_id: 1, type: "mcq", last: 1 }, { id: 2, skill_id: 1, type: "mcq", last: null },
    { id: 3, skill_id: 2, type: "mcq", last: 0 }, { id: 4, skill_id: 2, type: "mcq", last: 1 },
  ];
  for (let i = 0; i < 20; i++) assert.deepEqual(pick(c, [1, 2], "mcq", 2).sort(), [2, 3]);
  assert.equal(pick(c, [1, 2], "mcq", 10).length, 4);
});

test("build respects filters, skills from other courses and status", async () => {
  const DB = setup();
  const r = await build(DB, { mcq: 40, difficulty: "hard" });
  assert.equal(r.status, 201);
  assert.equal(r.body.count, 3);
  assert.equal(r.body.short, true);
  const calc = await build(DB, { mcq: 40, calculator: "yes" });
  assert.equal(calc.body.count, 3);
  const bad = await call(DB, "POST", "/api/quiz/build", { courseId: 2, skillIds: [3], mcq: 5 });
  assert.equal(bad.status, 404);
  assert.equal((await build(DB, { mcq: 0, frq: 0 })).status, 400);
  assert.equal((await build(DB, { mcq: 41 })).status, 400);
});

test("practice: answers hidden until checked; checking records the answer", async () => {
  const DB = setup();
  const { body: { id } } = await build(DB);
  let q = await call(DB, "GET", `/api/quiz/${id}`);
  assert.equal(q.body.questions.length, 4);
  assert.equal(q.body.questions[0].correctIndex, undefined);
  assert.equal(q.body.questions[0].explanation, undefined);
  const qid = q.body.questions[0].id;
  const ch = await call(DB, "POST", `/api/quiz/${id}/check`, { questionId: qid, c: 1, sec: 12 });
  assert.equal(ch.body.correct, true);
  assert.equal(ch.body.question.explanation, "because");
  assert.equal((await call(DB, "POST", `/api/quiz/${id}/check`, { questionId: qid, c: 2 })).status, 409);
  const a = DB.raw.prepare("SELECT * FROM bank_answers WHERE quiz_id = ?").all(id);
  assert.equal(a.length, 1);
  assert.equal(a[0].context, "quiz");
  assert.equal(DB.raw.prepare("SELECT answered, correct, total_seconds FROM bank_question_stats WHERE question_id = ?").get(qid).total_seconds, 12);
  // another student cannot see it
  assert.equal((await call(DB, "GET", `/api/quiz/${id}`, undefined, STU2)).status, 404);
});

test("midterm: saves, submits once, scores and records answers", async () => {
  const DB = setup();
  const { body: { id } } = await build(DB, { mode: "midterm" });
  const q = await call(DB, "GET", `/api/quiz/${id}`);
  assert.ok(q.body.quiz.secondsLeft > 0);
  const [a, b] = q.body.questions;
  assert.equal((await call(DB, "POST", `/api/quiz/${id}/check`, { questionId: a.id, c: 1 })).status, 409);
  await call(DB, "POST", `/api/quiz/${id}/save`, { responses: { [a.id]: { c: 1 }, 999: { c: 1 } } });
  const saved = await call(DB, "GET", `/api/quiz/${id}`);
  assert.equal(saved.body.questions[0].response.c, 1);
  const s = await call(DB, "POST", `/api/quiz/${id}/submit`, { responses: { [b.id]: { c: 0 } } });
  assert.equal(s.body.score, 1);
  assert.equal(s.body.maxScore, 4);
  assert.equal(DB.raw.prepare("SELECT COUNT(*) n FROM bank_answers WHERE quiz_id = ?").get(id).n, 2);
  const again = await call(DB, "POST", `/api/quiz/${id}/submit`, {});
  assert.equal(again.body.already, true);
  const r = await call(DB, "GET", `/api/quiz/${id}`);
  assert.equal(r.body.questions[0].correctIndex, 1);
  const mine = await call(DB, "GET", "/api/quiz/mine");
  assert.equal(mine.body.quizzes[0].status, "submitted");
});

test("midterm past its time limit is submitted on the next visit", async () => {
  const DB = setup();
  const { body: { id } } = await build(DB, { mode: "midterm", minutes: 1 });
  DB.raw.exec(`UPDATE bank_quizzes SET started_at = datetime('now', '-10 minutes') WHERE id = ${id}`);
  const r = await call(DB, "GET", `/api/quiz/${id}`);
  assert.equal(r.body.quiz.status, "submitted");
});

test("written answers are self-marked against the rubric", async () => {
  const DB = setup();
  const { body: { id } } = await build(DB, { mcq: 0, frq: 1 });
  const q = (await call(DB, "GET", `/api/quiz/${id}`)).body.questions[0];
  assert.equal(q.type, "frq");
  assert.equal((await call(DB, "POST", `/api/quiz/${id}/selfscore`, { questionId: q.id, points: 2 })).status, 409);
  const ch = await call(DB, "POST", `/api/quiz/${id}/check`, { questionId: q.id, t: "my working" });
  assert.equal(ch.body.question.rubric.length, 2);
  assert.equal((await call(DB, "POST", `/api/quiz/${id}/selfscore`, { questionId: q.id, points: 9 })).status, 400);
  assert.equal((await call(DB, "POST", `/api/quiz/${id}/selfscore`, { questionId: q.id, points: 2 })).status, 200);
  const s = await call(DB, "POST", `/api/quiz/${id}/submit`, {});
  assert.equal(s.body.score, 2);
  assert.equal(DB.raw.prepare("SELECT points FROM bank_answers WHERE quiz_id = ?").get(id).points, 2);
});

test("delete removes only your own quiz", async () => {
  const DB = setup();
  const { body: { id } } = await build(DB);
  assert.equal((await call(DB, "DELETE", `/api/quiz/${id}`, undefined, STU2)).status, 404);
  assert.equal((await call(DB, "DELETE", `/api/quiz/${id}`)).status, 200);
  assert.equal((await call(DB, "GET", `/api/quiz/${id}`)).status, 404);
});
