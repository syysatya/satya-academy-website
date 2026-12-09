// Tests for student question flags (cloudflare/flags.ts, 0011_question_flags.sql) and the teacher's Flags view (bank.ts).
// Run with: node --test tests/*.test.mjs   (scratch SQLite; no network)
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { makeD1 } from "./helpers/d1.mjs";

register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleFlags, MAX_FLAGS_PER_DAY } = await import("../cloudflare/flags.ts");
const { handleBank } = await import("../cloudflare/bank.ts");

const TEACHER = "a".repeat(64), STU = "b".repeat(64), STU2 = "d".repeat(64);
const sha = (s) => createHash("sha256").update(s).digest("hex");
const mig = (f) => readFileSync(new URL("../cloudflare/migrations/" + f, import.meta.url), "utf8");

function setup() {
  const DB = makeD1();
  DB.raw.exec(`
    INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES
      (1, 'teacher', 'Teacher', 'admin', 'x', 'y'), (2, 'asha', 'Asha', 'student', 'x', 'y'), (3, 'ravi', 'Ravi', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(TEACHER)}', 1, datetime('now', '+1 day')),
      ('${sha(STU)}', 2, datetime('now', '+1 day')), ('${sha(STU2)}', 3, datetime('now', '+1 day'));
    INSERT INTO courses (id, title, published) VALUES (2, 'AP Calculus AB', 1);
    INSERT INTO lessons (id, course_id, position, title, unit_title) VALUES (11, 2, 6, '1.6 Determining Limits Using Algebraic Manipulation', 'Unit 1: Limits and Continuity');
    INSERT OR IGNORE INTO course_units (course_id, position, title) VALUES (2, 1, 'Unit 1: Limits and Continuity');
    INSERT INTO lesson_questions (id, lesson_id, position, stem, choices, correct_index, explanation) VALUES
      (100, 11, 1, 'Find the limit as x goes to 3.', '["6","0","3","DNE"]', 0, 'Factor.');
    INSERT INTO practice_courses (id, slug, title) VALUES (1, 'calc', 'AP Calculus AB');
    INSERT INTO practice_units (id, course_id, title) VALUES (1, 1, 'Limits');
    INSERT INTO practice_topics (id, unit_id, title) VALUES (1, 1, 'Limits algebraically');
    INSERT INTO practice_questions (id, topic_id, type, stem, choices, correct_index, explanation) VALUES (50, 1, 'mcq', 'Practice stem', '["1","2","3","4"]', 0, 'e');
  `);
  DB.raw.exec(mig("0010_question_bank.sql"));
  // a lesson question added after the bank copy: not in the bank
  DB.raw.exec(`INSERT INTO lesson_questions (id, lesson_id, position, stem, choices, correct_index, explanation) VALUES (101, 11, 2, 'Newer question', '["a","b","c","d"]', 1, 'e')`);
  return DB;
}
async function flag(DB, body, token = STU) {
  const res = await handleFlags(new Request("https://satyaacademy.org/api/flags", { method: "POST",
    headers: { Cookie: `sa_session=${token}`, "Content-Type": "application/json" }, body: JSON.stringify(body) }), { DB });
  return { status: res.status, body: await res.json() };
}
async function teacher(DB, method, path, body) {
  const res = await handleBank(new Request("https://satyaacademy.org" + path, { method, headers: { Cookie: `sa_session=${TEACHER}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body) }), { DB });
  return { status: res.status, body: await res.json() };
}

test("the flags migration runs twice without error and leaves other tables alone", () => {
  const DB = setup();
  DB.raw.exec(mig("0011_question_flags.sql"));
  assert.equal(DB.raw.prepare("SELECT COUNT(*) n FROM lesson_questions").get().n, 2);
  assert.throws(() => DB.raw.exec("INSERT INTO bank_question_flags (user_id, context, source_question_id, reason) VALUES (2, 'lesson', 100, 'bad-reason')"));
});

test("only logged-in users can flag; other paths are not handled", async () => {
  const DB = setup();
  assert.equal((await flag(DB, { context: "lesson", questionId: 100, reason: "unclear" }, "c".repeat(64))).status, 401);
  assert.equal(await handleFlags(new Request("https://satyaacademy.org/api/learn/x"), { DB }), null);
  const cross = await handleFlags(new Request("https://satyaacademy.org/api/flags", { method: "POST", headers: { Cookie: `sa_session=${STU}`, Origin: "https://evil.example" }, body: "{}" }), { DB });
  assert.equal(cross.status, 403);
});

test("a lesson-quiz flag is linked to the bank question and keeps the text the student saw", async () => {
  const DB = setup();
  const r = await flag(DB, { context: "lesson", questionId: 100, reason: "wrong-answer", note: "I think it is C" });
  assert.equal(r.status, 201);
  const row = DB.raw.prepare("SELECT * FROM bank_question_flags").get();
  const bankId = DB.raw.prepare("SELECT id FROM bank_questions WHERE legacy_lesson_question_id = 100").get().id;
  assert.equal(row.question_id, bankId); assert.equal(row.stem_snapshot, "Find the limit as x goes to 3."); assert.equal(row.status, "open");
});

test("practice and not-yet-in-bank questions can be flagged; bad input is refused in plain words", async () => {
  const DB = setup();
  assert.equal((await flag(DB, { context: "practice", questionId: 50, reason: "display" })).status, 201);
  assert.equal((await flag(DB, { context: "lesson", questionId: 101, reason: "unclear" })).status, 201);
  assert.equal(DB.raw.prepare("SELECT question_id q FROM bank_question_flags WHERE source_question_id = 101").get().q, null);
  assert.equal((await flag(DB, { context: "lesson", questionId: 999, reason: "unclear" })).status, 404);
  assert.match((await flag(DB, { context: "lesson", questionId: 100, reason: "boring" })).body.error, /Choose/);
  assert.match((await flag(DB, { context: "lesson", questionId: 100, reason: "other" })).body.error, /note/);
  assert.equal((await flag(DB, { context: "exam", questionId: 100, reason: "unclear" })).status, 400);
});

test("flagging the same question again updates the note instead of adding a second flag", async () => {
  const DB = setup();
  await flag(DB, { context: "lesson", questionId: 100, reason: "unclear" });
  const again = await flag(DB, { context: "lesson", questionId: 100, reason: "mistake", note: "Choice B is missing a minus" });
  assert.equal(again.body.updated, true);
  const rows = DB.raw.prepare("SELECT reason, note FROM bank_question_flags").all();
  assert.equal(rows.length, 1); assert.equal(rows[0].reason, "mistake");
  await flag(DB, { context: "lesson", questionId: 100, reason: "unclear" }, STU2);
  assert.equal(DB.raw.prepare("SELECT COUNT(*) n FROM bank_question_flags").get().n, 2, "another student's flag is separate");
});

test("a student can send at most the daily limit of new flags", async () => {
  const DB = setup();
  DB.raw.exec(`INSERT INTO bank_question_flags (user_id, context, source_question_id, reason, status)
    SELECT 2, 'quiz', value, 'unclear', 'dismissed' FROM json_each('[${Array.from({ length: MAX_FLAGS_PER_DAY }, (_, i) => i + 1000).join(",")}]')`);
  assert.equal((await flag(DB, { context: "lesson", questionId: 100, reason: "unclear" })).status, 429);
  assert.equal((await flag(DB, { context: "lesson", questionId: 100, reason: "unclear" }, STU2)).status, 201);
});

test("teacher sees flags with counts, opens them by question, and marks them fixed, dismissed or open", async () => {
  const DB = setup();
  await flag(DB, { context: "lesson", questionId: 100, reason: "wrong-answer", note: "C?" });
  await flag(DB, { context: "lesson", questionId: 100, reason: "unclear" }, STU2);
  await flag(DB, { context: "lesson", questionId: 101, reason: "display" });
  const list = await teacher(DB, "GET", "/api/admin/bank/flags");
  assert.equal(list.body.flags.length, 3); assert.equal(list.body.counts.open, 3);
  const linked = list.body.flags.find((f) => f.note === "C?");
  assert.match(linked.code, /^Q-/); assert.equal(linked.student, "Asha"); assert.equal(linked.skill, "1.6 Determining Limits Using Algebraic Manipulation");
  assert.equal(list.body.flags.find((f) => f.sourceQuestionId === 101).code, null);

  const ov = await teacher(DB, "GET", "/api/admin/bank/overview");
  assert.equal(ov.body.openFlags, 3); assert.equal(ov.body.skills[0].flags, 2);
  const q = (await teacher(DB, "GET", "/api/admin/bank/questions?flagged=1")).body;
  assert.equal(q.total, 1); assert.equal(q.questions[0].openFlags, 2);
  assert.equal((await teacher(DB, "GET", `/api/admin/bank/flags?question=${linked.questionId}`)).body.flags.length, 2);

  assert.equal((await teacher(DB, "POST", `/api/admin/bank/flags/${linked.id}`, { status: "fixed" })).status, 200);
  const fixed = DB.raw.prepare("SELECT status, resolved_by, resolved_at FROM bank_question_flags WHERE id = ?").get(linked.id);
  assert.equal(fixed.status, "fixed"); assert.equal(fixed.resolved_by, 1); assert.ok(fixed.resolved_at);
  assert.equal((await teacher(DB, "GET", "/api/admin/bank/flags")).body.counts.fixed, 1);
  assert.equal((await teacher(DB, "GET", "/api/admin/bank/flags?status=fixed")).body.flags.length, 1);

  // after a fix the student may flag again; reopening the old flag would then clash
  await flag(DB, { context: "lesson", questionId: 100, reason: "unclear" });
  assert.equal((await teacher(DB, "POST", `/api/admin/bank/flags/${linked.id}`, { status: "open" })).status, 409);
  assert.equal((await teacher(DB, "POST", `/api/admin/bank/flags/${linked.id}`, { status: "maybe" })).status, 400);
  assert.equal((await teacher(DB, "POST", "/api/admin/bank/flags/9999", { status: "fixed" })).status, 404);
});

test("students cannot read or close flags", async () => {
  const DB = setup();
  const res = await handleBank(new Request("https://satyaacademy.org/api/admin/bank/flags", { headers: { Cookie: `sa_session=${STU}` } }), { DB });
  assert.equal(res.status, 403);
});
