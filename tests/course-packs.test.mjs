// Course packs (cloudflare/course-packs.ts) and AI-marked free response (cloudflare/learn.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleCoursePacks } = await import("../cloudflare/course-packs.ts");
const { handleLearn } = await import("../cloudflare/learn.ts");
const { readMarks } = await import("../cloudflare/practice.ts");
const read = (f) => JSON.parse(readFileSync(new URL("../content/ap-precalculus/" + f, import.meta.url), "utf8"));
const FILES = ["unit-1-polynomial-and-rational-functions", "unit-2-exponential-and-logarithmic-functions", "unit-3-trigonometric-and-polar-functions", "unit-4-parameters-vectors-and-matrices"];
const base = FILES.flatMap((f) => read(f + ".json")), packs = [1, 2, 3, 4].map((n) => read(`packs/unit-${n}.json`)), pack = { topics: packs.flatMap((p) => p.topics) };

const ADM = "a".repeat(64), STU = "b".repeat(64), OUT = "c".repeat(64), hash = (t) => createHash("sha256").update(t).digest("hex");
function setup(AI) {
  const DB = makeD1(), run = (sql, ...a) => DB.raw.prepare(sql).run(...a);
  [[1, "satya", "admin", ADM], [2, "asha", "student", STU], [3, "ravi", "student", OUT]].forEach(([id, n, role, t]) => {
    run("INSERT INTO users (id,username,display_name,role,password_hash,password_salt) VALUES (?,?,?,?,'x','y')", id, n, n, role);
    run("INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,datetime('now','+1 day'))", hash(t), id);
  });
  run("INSERT INTO courses (id,title,published) VALUES (8,'AP Precalculus',1)"); run("INSERT INTO enrollments (user_id,course_id) VALUES (2,8)");
  base.forEach((l, i) => {
    run("INSERT INTO lessons (id,course_id,position,title,unit_title,content,published) VALUES (?,8,?,?,?,?,1)", 100 + i, i + 1, l.title, l.unit, l.content);
    l.questions.forEach((q, k) => run("INSERT INTO lesson_questions (lesson_id,position,stem,choices,correct_index,explanation) VALUES (?,?,?,?,?,?)", 100 + i, k, q.stem, JSON.stringify(q.choices), q.correctIndex, q.explanation));
  });
  const env = { DB, AI };
  const call = async (fn, path, body, who = STU) => { const r = await fn(new Request("https://satyaacademy.org" + path, { method: body ? "POST" : "GET", headers: { Cookie: "sa_session=" + who, "Content-Type": "application/json" }, body: body && JSON.stringify(body) }), env); return { status: r.status, body: await r.json() }; };
  const one = (sql) => Object.values(DB.raw.prepare(sql).get())[0];
  return { DB, call, one };
}
const reply = (n) => ({ choices: [{ message: { content: JSON.stringify({ criteria: Array.from({ length: 6 }, (_, i) => ({ index: i + 1, earned_points: i < n ? 5 : 0, reason: "r", evidence: "" })), overall_feedback: "Good" }) } }] });

test("the pack: 15 questions and one 6-point free response per topic, valid answers, tagged", () => {
  assert.deepEqual(pack.topics.map((t) => t.lesson), base.map((l) => l.title));
  const seen = new Set();
  for (const t of pack.topics) {
    assert.equal(t.existing.length + t.questions.length, 15, t.lesson);
    assert.ok(t.questions.some((q) => q.calculator), t.lesson);
    for (const q of t.questions) { assert.equal(new Set(q.choices).size, 4); assert.ok(q.choices[q.correctIndex] && q.explanation); assert.ok(!seen.has(q.stem), q.stem); seen.add(q.stem); }
    assert.equal(t.frqs.length, 1); assert.equal(t.frqs[0].rubric.reduce((s, r) => s + r.points, 0), 6);
  }
});

test("loading adds everything once, keeps the teacher's text and stays the same when repeated", async () => {
  const { DB, call, one } = setup();
  DB.raw.exec("UPDATE lessons SET content='My own text' WHERE id=100");
  assert.equal((await call(handleCoursePacks, "/api/course-packs/8", {}, STU)).status, 404);
  let r = await call(handleCoursePacks, "/api/course-packs/8", null, ADM);
  assert.deepEqual(r.body.packs.map((p) => [p.found, p.newQuestions, p.newFrqs]), [[14, 140, 14], [15, 150, 15], [15, 150, 15], [14, 140, 14]]);
  for (let i = 0; i < 2; i++) {
    r = await call(handleCoursePacks, "/api/course-packs/8", {}, ADM);
    assert.equal(r.status, 200); assert.ok(r.body.packs.every((p) => p.newQuestions === 0 && p.newFrqs === 0));
    assert.equal(one("SELECT COUNT(*) FROM lesson_questions"), 870);
    assert.equal(one("SELECT COUNT(*) FROM lesson_questions WHERE stem LIKE '**%alculator** · %'"), 870);
    assert.equal(one("SELECT COUNT(*) FROM bank_questions WHERE type='mcq'"), 580);
    assert.equal(one("SELECT COUNT(*) FROM bank_questions WHERE type='frq'"), 58);
  }
  const text = one("SELECT content FROM lessons WHERE id=100");
  assert.ok(text.startsWith("My own text\n\n## AP exam focus")); assert.equal(text.split("## AP exam focus").length, 2);
  assert.equal(one("SELECT COUNT(*) FROM bank_questions b JOIN lesson_questions q ON q.id=b.legacy_lesson_question_id WHERE b.correct_index<>q.correct_index OR b.choices<>q.choices"), 0);
});

test("free response: marked, capped at the rubric, saved, and hidden until an answer is given", async () => {
  let asked = "";
  const { DB, call, one } = setup({ run: async (_m, b) => { asked = b.messages[1].content; return reply(4); } });
  await call(handleCoursePacks, "/api/course-packs/8", {}, ADM);
  let l = (await call(handleLearn, "/api/learn/lessons/100")).body;
  assert.equal(l.questions.length, 15); assert.equal(l.frqs.length, 1); assert.equal(l.frqs[0].last, null);
  assert.ok(!JSON.stringify(l.frqs).includes("rubric") && !("solution" in l.frqs[0]));
  const path = `/api/learn/frq/${l.frqs[0].id}/mark`;
  assert.equal((await call(handleLearn, path, { answer: "Part A:\n" })).status, 400);
  assert.equal((await call(handleLearn, path, { answer: "2<x<6" }, OUT)).status, 404); // not enrolled
  const r = await call(handleLearn, path, { answer: "Part A:\n2 < x < 6" });
  assert.equal(r.body.points, 4); assert.equal(r.body.ai.items[0].earned, 1); assert.ok(asked.includes("2 < x < 6")); assert.ok(!asked.includes("asha"));
  l = (await call(handleLearn, "/api/learn/lessons/100")).body; assert.equal(l.frqs[0].last.points, 4); assert.ok(l.frqs[0].last.solution);
  for (let i = 0; i < 9; i++) await call(handleLearn, path, { answer: "again" });
  const over = await call(handleLearn, path, { answer: "again" }); assert.equal(over.body.ai, null); assert.match(over.body.message, /today's 10/);
  await call(handleLearn, path, { answer: "teacher try" }, ADM); assert.equal(one("SELECT COUNT(*) FROM bank_answers"), 11);
});

test("free response: the answer is saved and the solution shown when AI marking fails", async () => {
  const { call } = setup({ run: async () => { throw new Error("4006 daily free allocation"); } });
  await call(handleCoursePacks, "/api/course-packs/8", {}, ADM);
  const id = (await call(handleLearn, "/api/learn/lessons/100")).body.frqs[0].id;
  const r = await call(handleLearn, `/api/learn/frq/${id}/mark`, { answer: "2 < x < 6" });
  assert.equal(r.body.ai, null); assert.match(r.body.message, /busy/); assert.equal(r.body.rubric.length, 6); assert.equal(r.body.saved, true);
});

test("AI replies are read in every format, with LaTeX kept intact", () => {
  const t = String.raw`{"criteria":[],"overall_feedback":"Use $\frac{1}{2}$, $\times$ and $x \ne 2$.\nWell done \(ok\)"}`;
  for (const r of [{ response: t }, { choices: [{ message: { content: "```json\n" + t + "\n```" } }] }, { output: [{ type: "reasoning", content: [{ text: "{x}" }] }, { type: "message", content: [{ text: t }] }] }])
    assert.equal(readMarks(r).overall_feedback, String.raw`Use $\frac{1}{2}$, $\times$ and $x \ne 2$.` + "\nWell done " + String.raw`\(ok\)`);
  assert.equal(readMarks({ response: "sorry" }), undefined);
});
