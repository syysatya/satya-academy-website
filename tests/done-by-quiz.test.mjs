// A topic with a quiz is done only by scoring 80% or more (cloudflare/learn.ts, platform.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handlePlatform } = await import("../cloudflare/platform.ts");
const { handleLearn } = await import("../cloudflare/learn.ts");
const { handleCurriculum } = await import("../cloudflare/curriculum.ts");

const STU = "b".repeat(64);
function setup() {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (2, 'asha', 'Asha', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${createHash("sha256").update(STU).digest("hex")}', 2, datetime('now', '+1 day'));
    INSERT INTO courses (id, title, published) VALUES (900, 'Class 10', 1); INSERT INTO enrollments (user_id, course_id) VALUES (2, 900);
    INSERT INTO lessons (id, course_id, position, title) VALUES (901, 900, 1, 'With quiz'), (902, 900, 2, 'No quiz');`);
  for (let i = 1; i <= 15; i++) DB.raw.prepare("INSERT INTO lesson_questions (id, lesson_id, position, stem, choices, correct_index) VALUES (?, 901, ?, 'q', '[\"a\",\"b\"]', 1)").run(9000 + i, i);
  const call = async (fn, path, body) => { const r = await fn(new Request("https://satyaacademy.org" + path, { method: body ? "POST" : "GET", headers: { Cookie: `sa_session=${STU}`, "Content-Type": "application/json" }, body: body && JSON.stringify(body) }), { DB }); return { status: r.status, body: await r.json() }; };
  const quiz = (right) => call(handleLearn, "/api/learn/lessons/901/quiz", { answers: Object.fromEntries(Array.from({ length: 15 }, (_, i) => [9001 + i, i < right ? 1 : 0])) });
  const lessons = async () => (await call(handlePlatform, "/api/student/courses/900")).body.lessons;
  return { call, quiz, lessons };
}

test("11 of 15 is not enough, 12 of 15 finishes the topic, and a later low score keeps it", async () => {
  const { call, quiz, lessons } = setup();
  assert.equal((await quiz(11)).status, 200); assert.deepEqual((await lessons()).map((l) => [l.completed, l.questionCount, l.quizBest]), [[0, 15, 73], [0, 0, null]]);
  await quiz(12); assert.equal((await lessons())[0].completed, 1);
  await quiz(3); assert.equal((await lessons())[0].completed, 1); assert.equal((await lessons())[0].quizBest, 80);
  assert.deepEqual((await call(handleCurriculum, "/api/curriculum/student/courses/900")).body.lessons.map((l) => [l.completed, l.questionCount]), [[1, 15], [0, 0]]);
});

test("a student cannot mark or unmark a topic that has a quiz; a topic without one keeps its button", async () => {
  const { call, quiz, lessons } = setup();
  const mark = (id, completed) => call(handlePlatform, `/api/student/lessons/${id}/complete`, { completed });
  assert.equal((await mark(901, true)).status, 409); assert.equal((await lessons())[0].completed, 0);
  await quiz(15); assert.equal((await mark(901, false)).status, 409); assert.equal((await lessons())[0].completed, 1);
  assert.equal((await mark(902, true)).status, 200); assert.equal((await lessons())[1].completed, 1);
  assert.equal((await mark(902, false)).status, 200); assert.equal((await lessons())[1].completed, 0);
});
