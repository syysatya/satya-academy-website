// Tests for the teacher question bank API (cloudflare/bank.ts) against a scratch database.
// Run with: node --test tests/*.test.mjs   (no network; Node's built-in SQLite stands in for D1)
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";

register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleBank } = await import("../cloudflare/bank.ts");

const TEACHER = "a".repeat(64), STUDENT = "b".repeat(64);
const sha = (s) => createHash("sha256").update(s).digest("hex");

function setup() {
  const DB = makeD1();
  DB.raw.exec(`
    INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'teacher', 'Teacher', 'admin', 'x', 'y'), (2, 'stu', 'Student', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(TEACHER)}', 1, datetime('now', '+1 day')), ('${sha(STUDENT)}', 2, datetime('now', '+1 day'));
    INSERT INTO courses (id, title, published) VALUES (2, 'AP Calculus AB', 1);
    INSERT INTO lessons (id, course_id, position, title, unit_title) VALUES (11, 2, 6, '1.6 Determining Limits Using Algebraic Manipulation', 'Unit 1: Limits and Continuity');
    INSERT OR IGNORE INTO course_units (course_id, position, title) VALUES (2, 1, 'Unit 1: Limits and Continuity'), (2, 2, 'Unit 2: Differentiation');
    INSERT INTO lesson_questions (id, lesson_id, position, stem, choices, correct_index, explanation) VALUES
      (100, 11, 1, 'Find the limit of $\\dfrac{x^2-9}{x-3}$ as $x \\to 3$.', '["6","0","3","DNE"]', 0, 'Factor.');
  `);
  // Re-run the bank migration so it copies the seeded lesson question, as it did in production.
  DB.raw.exec((await_read()));
  return DB;
}
import { readFileSync } from "node:fs";
function await_read() { return readFileSync(new URL("../cloudflare/migrations/0010_question_bank.sql", import.meta.url), "utf8"); }

async function call(DB, method, path, body, token = TEACHER) {
  const headers = { Cookie: `sa_session=${token}` };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const req = new Request("https://satyaacademy.org" + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const res = await handleBank(req, { DB });
  return { status: res.status, body: await res.json() };
}
const mcq = (over = {}) => ({ type: "mcq", difficulty: "medium", calculator: "no", stem: "What is $\\lim_{x\\to 1} (2x+1)$?",
  choices: ["$3$", "$1$", "$2$", "DNE"], correctIndex: 0, explanation: "Substitute.", source: "original", status: "live", ...over });

test("only the teacher can use the bank; other paths are not handled", async () => {
  const DB = setup();
  assert.equal((await call(DB, "GET", "/api/admin/bank/overview", undefined, "c".repeat(64))).status, 401);
  assert.equal((await call(DB, "GET", "/api/admin/bank/overview", undefined, STUDENT)).status, 403);
  assert.equal(await handleBank(new Request("https://satyaacademy.org/api/practice/courses"), { DB }), null);
  const cross = await handleBank(new Request("https://satyaacademy.org/api/admin/bank/questions", { method: "POST", headers: { Cookie: `sa_session=${TEACHER}`, Origin: "https://evil.example" }, body: "{}" }), { DB });
  assert.equal(cross.status, 403);
});

test("overview lists courses, units and skills with coverage counts", async () => {
  const DB = setup();
  const { status, body } = await call(DB, "GET", "/api/admin/bank/overview");
  assert.equal(status, 200);
  assert.equal(body.courses[0].title, "AP Calculus AB");
  assert.equal(body.units.length, 2);
  const s = body.skills[0];
  assert.equal(s.title, "1.6 Determining Limits Using Algebraic Manipulation");
  assert.equal(s.live, 1); assert.equal(s.medium, 1); assert.equal(s.untagged, 1); assert.equal(s.level, "thin");
});

test("add, read, list with filters and search, edit in place", async () => {
  const DB = setup();
  const skillId = (await call(DB, "GET", "/api/admin/bank/overview")).body.skills[0].id;
  const bad = await call(DB, "POST", "/api/admin/bank/questions", { ...mcq(), skillId, correctIndex: 9 });
  assert.equal(bad.status, 400); assert.match(bad.body.error, /Correct/);
  const created = await call(DB, "POST", "/api/admin/bank/questions", { ...mcq(), skillId });
  assert.equal(created.status, 201); assert.match(created.body.code, /^Q-0000\d\d$/);
  const id = created.body.id;
  const one = await call(DB, "GET", `/api/admin/bank/questions/${id}`);
  assert.deepEqual(one.body.question.choices, ["$3$", "$1$", "$2$", "DNE"]);
  assert.equal(one.body.question.metadataReviewed, 1);
  assert.equal((await call(DB, "GET", "/api/admin/bank/questions?course=2&difficulty=medium")).body.total, 2);
  assert.equal((await call(DB, "GET", "/api/admin/bank/questions?untagged=1")).body.total, 1);
  assert.equal((await call(DB, "GET", "/api/admin/bank/questions?q=2x%2B1")).body.total, 1);
  assert.equal((await call(DB, "GET", `/api/admin/bank/questions?q=${created.body.code}`)).body.questions[0].id, id);
  assert.equal((await call(DB, "GET", "/api/admin/bank/questions?q=100%25")).body.total, 0, "% is searched as a character, not a wildcard");
  const edit = await call(DB, "POST", `/api/admin/bank/questions/${id}`, { ...mcq({ difficulty: "hard", explanation: "Plug in 1." }), skillId });
  assert.equal(edit.body.newVersion, false); assert.equal(edit.body.id, id);
  assert.equal((await call(DB, "GET", `/api/admin/bank/questions/${id}`)).body.question.difficulty, "hard");
});

test("editing the maths of an answered question makes a new version and retires the old one", async () => {
  const DB = setup();
  const q = (await call(DB, "GET", "/api/admin/bank/questions")).body.questions[0];
  DB.raw.exec(`INSERT INTO bank_answers (user_id, question_id, context, chosen_index, is_correct) VALUES (2, ${q.id}, 'lesson', 0, 1)`);
  const wording = await call(DB, "POST", `/api/admin/bank/questions/${q.id}`, { ...q, explanation: "Factor, then cancel." });
  assert.equal(wording.body.newVersion, false, "explanation-only edit stays in place");
  const res = await call(DB, "POST", `/api/admin/bank/questions/${q.id}`, { ...q, correctIndex: 2, explanation: "Changed." });
  assert.equal(res.body.newVersion, true);
  const old = (await call(DB, "GET", `/api/admin/bank/questions/${q.id}`)).body.question;
  const neu = (await call(DB, "GET", `/api/admin/bank/questions/${res.body.id}`)).body.question;
  assert.equal(old.status, "retired"); assert.equal(old.replacedBy, res.body.id);
  assert.equal(neu.version, 2); assert.equal(neu.replacesId, q.id); assert.equal(neu.correctIndex, 2);
  assert.equal(neu.versions.length, 2);
  assert.equal((await call(DB, "POST", `/api/admin/bank/questions/${q.id}`, { ...q })).status, 409, "a retired version cannot be edited");
  assert.equal(DB.raw.prepare("SELECT COUNT(*) n FROM bank_answers WHERE question_id = ?").get(q.id).n, 1, "history stays on the old version");
});

test("delete only drafts nobody has seen; everything else must be retired", async () => {
  const DB = setup();
  const copied = (await call(DB, "GET", "/api/admin/bank/questions")).body.questions[0];
  assert.equal((await call(DB, "POST", `/api/admin/bank/questions/${copied.id}/delete`)).status, 409, "copied lesson question");
  const skillId = copied.skillId;
  const draft = await call(DB, "POST", "/api/admin/bank/questions", { ...mcq({ status: "draft" }), skillId });
  assert.equal((await call(DB, "POST", `/api/admin/bank/questions/${draft.body.id}/delete`)).status, 200);
  assert.equal((await call(DB, "GET", `/api/admin/bank/questions/${draft.body.id}`)).status, 404);
  assert.equal((await call(DB, "POST", `/api/admin/bank/questions/${copied.id}/status`, { status: "retired" })).status, 200);
  assert.equal((await call(DB, "GET", "/api/admin/bank/questions")).body.total, 0, "retired questions are hidden by default");
  assert.equal((await call(DB, "GET", "/api/admin/bank/questions?status=all")).body.total, 1);
  assert.equal((await call(DB, "POST", `/api/admin/bank/questions/${copied.id}/status`, { status: "gone" })).status, 400);
});

test("skills: create in a unit, rename, set subtopic and AP topic", async () => {
  const DB = setup();
  const unit2 = (await call(DB, "GET", "/api/admin/bank/overview")).body.units.find((u) => u.title.startsWith("Unit 2")).id;
  const made = await call(DB, "POST", "/api/admin/bank/skills", { courseId: 2, unitId: unit2, title: "2.1 Defining Average and Instantaneous Rates of Change", apTopic: "2.1" });
  assert.equal(made.status, 201);
  assert.equal((await call(DB, "POST", "/api/admin/bank/skills", { courseId: 2, unitId: 999, title: "x" })).status, 400);
  assert.equal((await call(DB, "POST", "/api/admin/bank/skills", { courseId: 2, unitId: unit2, title: "2.1 Defining Average and Instantaneous Rates of Change" })).status, 409);
  const upd = await call(DB, "POST", `/api/admin/bank/skills/${made.body.id}`, { title: "2.1 Rates of change", subtopic: "Defining the derivative", apTopic: "2.1" });
  assert.equal(upd.status, 200);
  const s = (await call(DB, "GET", "/api/admin/bank/overview")).body.skills.find((x) => x.id === made.body.id);
  assert.equal(s.subtopic, "Defining the derivative"); assert.equal(s.level, "empty");
  assert.equal((await call(DB, "POST", `/api/admin/bank/skills/${made.body.id}`, { title: "x", apTopic: "two" })).status, 400);
});

const row = (over = {}) => ({ course: "AP Calculus AB", unit: "Unit 1: Limits and Continuity", subtopic: "Determining limits algebraically",
  skill: "1.6 Determining Limits Using Algebraic Manipulation", ap_topic: "'1.6", type: "mcq", difficulty: "easy", calculator: "no",
  stem: "What is $\\lim_{x \\to 2} (x+5)$?", choice_a: "$7$", choice_b: "$5$", choice_c: "$2$", choice_d: "DNE", correct: "A",
  explanation: "Substitute 2.", source: "claude-draft", status: "draft", ...over });

test("import: check first, report every problem, skip duplicates, then save all at once", async () => {
  const DB = setup();
  const rows = [
    { line: 2, ...row() },
    { line: 3, ...row({ stem: "Find the LIMIT of $\\frac{x^2-9}{x-3}$ as $x \\to 3$" }) },             // same as the copied lesson question
    { line: 4, ...row({ skill: "1.7 Selecting Procedures for Determining Limits", ap_topic: "1.7", stem: "Which procedure first?", subtopic: "Determining limits algebraically" }) },
    { line: 5, ...row({ skill: "1.7 Selecting Procedures for Determining Limits", stem: "Which procedure first?" }) },  // duplicate of row 4
    { line: 6, ...row({ type: "frq", stem: "Show that the limit is 5.", rubric: "1 | factors\n1 | limit is 5", max_points: "2", choice_a: "", choice_b: "", choice_c: "", choice_d: "", correct: "" }) },
  ];
  const check = await call(DB, "POST", "/api/admin/bank/import", { rows, commit: false });
  assert.equal(check.status, 200, JSON.stringify(check.body));
  assert.deepEqual(check.body.errors, []);
  assert.deepEqual(check.body.skipped.map((s) => s.line), [3, 5]);
  assert.match(check.body.skipped[0].duplicateOf, /^Q-/); assert.equal(check.body.skipped[1].duplicateOf, "row 4");
  assert.deepEqual(check.body.newSkills, ["1.7 Selecting Procedures for Determining Limits"]);
  assert.equal(check.body.toSave, 3);
  assert.equal(DB.raw.prepare("SELECT COUNT(*) n FROM bank_questions").get().n, 1, "checking saves nothing");

  const saved = await call(DB, "POST", "/api/admin/bank/import", { rows, commit: true });
  assert.equal(saved.status, 200, JSON.stringify(saved.body));
  assert.equal(saved.body.saved, 3); assert.equal(saved.body.newSkills, 1); assert.equal(saved.body.skipped, 2);
  const all = DB.raw.prepare("SELECT q.type, q.status, q.metadata_reviewed r, q.max_points mp, s.title, s.subtopic, s.ap_topic FROM bank_questions q JOIN bank_skills s ON s.id = q.skill_id ORDER BY q.id").all();
  assert.equal(all.length, 4);
  assert.equal(all[2].title, "1.7 Selecting Procedures for Determining Limits"); assert.equal(all[2].subtopic, "Determining limits algebraically"); assert.equal(all[2].ap_topic, "1.7");
  assert.equal(all[3].type, "frq"); assert.equal(all[3].mp, 2); assert.equal(all[3].status, "draft"); assert.equal(all[3].r, 0);
  assert.equal(DB.raw.prepare("SELECT COUNT(*) n FROM bank_question_stats").get().n, 4);

  const again = await call(DB, "POST", "/api/admin/bank/import", { rows, commit: true });
  assert.equal(again.status, 400, "importing the same file twice saves nothing");
});

test("import: unknown course or unit and bad values block saving; nothing is written", async () => {
  const DB = setup();
  const rows = [{ line: 2, ...row({ course: "AP Calc", difficulty: "tricky" }) }, { line: 3, ...row({ unit: "Unit 9" }) }, { line: 4, ...row({ stem: "Fine one?" }) }];
  const check = await call(DB, "POST", "/api/admin/bank/import", { rows, commit: false });
  assert.deepEqual(check.body.errors.map((e) => e.line), [2, 3]);
  assert.ok(check.body.errors[0].messages.some((m) => m.includes("AP Calc")));
  assert.ok(check.body.errors[0].messages.some((m) => m.includes("Difficulty")));
  assert.ok(check.body.errors[1].messages.some((m) => m.includes("Unit 9")));
  assert.equal((await call(DB, "POST", "/api/admin/bank/import", { rows, commit: true })).status, 400);
  assert.equal(DB.raw.prepare("SELECT COUNT(*) n FROM bank_questions").get().n, 1);
  assert.equal((await call(DB, "POST", "/api/admin/bank/import", { rows: Array.from({ length: 501 }, () => row()), commit: false })).status, 400);
});
