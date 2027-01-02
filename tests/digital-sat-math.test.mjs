// Digital SAT Math Mastery: course content and the adaptive practice test. Run with: node --test tests/*.test.mjs
import { test, mock } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { loadPack } = await import("../cloudflare/course-packs.ts");
const { handleQuiz } = await import("../cloudflare/quiz.ts");
const { handleSat } = await import("../cloudflare/sat-api.ts");
const { pickModule, satInsights, BLUEPRINT, DOMAINS, MODULE } = await import("../cloudflare/sat-mock.ts");
const at = (f) => new URL("../" + f, import.meta.url), read = (f) => readFileSync(at(f), "utf8"), json = (f) => JSON.parse(read(f));
const done = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((n) => json(`content/digital-sat-math/packs/unit-${n}.json`)), ready = done.flatMap((u) => u.topics), N = ready.length, pool = json("content/digital-sat-math/packs/test-questions.json"), sql = read("content/digital-sat-math/course.sql");
const NAME = "Digital SAT Math Mastery", STU = "b".repeat(64), STU2 = "d".repeat(64), sha = (s) => createHash("sha256").update(s).digest("hex");
const mocks = pool.topics.flatMap((t) => t.bank);

async function setup() {
  const DB = makeD1();
  for (let i = 0; i < 2; i++) { DB.raw.exec(sql); const id = DB.raw.prepare("SELECT id FROM courses WHERE title=?").get(NAME).id; for (const u of done) await loadPack(DB, id, u); await loadPack(DB, id, pool); }
  const one = (s) => Object.values(DB.raw.prepare(s).get())[0], id = one(`SELECT id FROM courses WHERE title='${NAME}'`);
  DB.raw.exec(`INSERT INTO users (id,username,display_name,role,password_hash,password_salt) VALUES (2,'asha','Asha','student','x','y'),(3,'ravi','Ravi','student','x','y');
    INSERT INTO sessions (token_hash,user_id,expires_at) VALUES ('${sha(STU)}',2,datetime('now','+9 day')),('${sha(STU2)}',3,datetime('now','+9 day'));
    INSERT INTO enrollments (user_id,course_id) VALUES (2,${id});`);
  const call = async (method, path, body, token = STU) => {
    const req = new Request("https://satyaacademy.org" + path, { method, headers: { Cookie: `sa_session=${token}`, ...(body ? { "Content-Type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined });
    const res = await (path.startsWith("/api/sat/") ? handleSat : handleQuiz)(req, { DB }); return { status: res.status, ...(await res.json()) };
  };
  return { DB, one, id, call };
}
const key = (DB, id) => DB.raw.prepare("SELECT type,choices,correct_index AS c FROM bank_questions WHERE id=?").get(id);
const answers = (DB, qs, right) => Object.fromEntries(qs.map((q, i) => { const k = key(DB, q.id), ok = i < right; return [q.id, k.type === "numeric" ? { t: ok ? JSON.parse(k.choices)[0] : "987654", sec: 30 } : { c: ok ? k.c : (k.c + 1) % 4, sec: 30 }]; }));

test("13 units, 127 skills in 4 domains, and a 24-week plan; loading twice adds nothing", async () => {
  const { DB, one, id } = await setup();
  assert.equal(one("SELECT COUNT(*) FROM course_units"), 13); assert.equal(one("SELECT COUNT(*) FROM lessons"), 127); assert.equal(one("SELECT COUNT(DISTINCT lesson_id) FROM bank_skills WHERE unit_id IS NOT NULL"), 127);
  assert.deepEqual(DB.raw.prepare("SELECT COUNT(*) n FROM lessons GROUP BY unit_title ORDER BY MIN(position)").all().map((r) => r.n), [8, 10, 13, 6, 8, 10, 13, 6, 8, 10, 13, 6, 16]);
  assert.deepEqual(DB.raw.prepare("SELECT DISTINCT subtopic s FROM bank_skills ORDER BY s").all().map((r) => r.s), [...DOMAINS].sort());
  assert.equal(one(`SELECT published FROM courses WHERE id=${id}`), 0, "a draft until the admin publishes it");
  assert.equal(one("SELECT COUNT(*) FROM lessons WHERE content<>''"), N); assert.equal(one("SELECT COUNT(*) FROM lesson_questions"), 10 * N);
  assert.equal(one("SELECT COUNT(*) FROM bank_questions"), 12 * N + mocks.length); assert.equal(one("SELECT COUNT(*) FROM bank_questions WHERE calculator=0"), 0);
  const plan = DB.raw.prepare("SELECT units,extras FROM course_plan_templates").all(); assert.equal(plan.length, 1);
  const u = JSON.parse(plan[0].units), x = JSON.parse(plan[0].extras); assert.equal(u.length, 13);
  assert.equal(u.reduce((s, k) => s + k.weeks, 0) + x.length, 24); assert.equal(u.reduce((s, k) => s + k.classes, 0) + 3 * x.length, 72);
});
test("Finished units: every lesson part is there, pictures exist, questions are well formed", () => {
  const seen = new Set(), spot = [0, 0, 0, 0];
  for (const t of ready) { assert.ok(t.questions.length === 10 && t.bank.length === 2 && t.objectives.split("\n").length === 3, t.lesson); }
  for (const q of [...ready.flatMap((t) => [...t.questions, ...t.bank]), ...mocks]) {
    assert.ok(!seen.has(q.stem) && q.explanation.length > 15, q.stem); seen.add(q.stem);
    assert.ok(!/(^|[^\\])\$\d+(\.\d+)?\s+[a-z]/.test(q.stem.replace(/\$[^$\n]*\$/g, "")), "a price with a dollar sign would be read as maths: " + q.stem);
    if (q.type === "numeric") assert.ok(q.answers.length); else { assert.equal(new Set(q.choices).size, 4); spot[q.correctIndex]++; }
  }
  const n = spot.reduce((a, b) => a + b); assert.ok(spot.every((x) => x > n * .2 && x < n * .3), String(spot));
  for (const m of JSON.stringify([done, pool]).matchAll(/\((\/course-img\/[^)]+)\)/g)) assert.ok(existsSync(at("public" + m[1])), m[1]);
});
test("the pool fills any test completely: right domains, levels, no repeats, about a quarter typed", () => {
  const cands = pool.topics.flatMap((t) => t.bank.map((q) => ({ q, t }))).map(({ q, t }, id) => ({ id, domain: { 1: 0, 5: 0, 9: 0, 3: 1, 7: 1, 11: 1, 2: 2, 6: 2, 10: 2, 4: 3, 8: 3, 12: 3 }[parseInt(t.lesson)], difficulty: q.difficulty, seen: 0 })).map((c) => ({ ...c, domain: DOMAINS[c.domain] }));
  const count = (ids, f) => ids.reduce((o, i) => { const k = f(cands[i]); o[k] = (o[k] || 0) + 1; return o; }, {});
  for (let i = 0; i < 40; i++) for (const route of ["lower", "higher"]) {
    const m1 = pickModule(cands, BLUEPRINT.m1), m2 = pickModule(cands, BLUEPRINT[route], m1);
    assert.equal(new Set([...m1, ...m2]).size, 2 * MODULE);
    assert.deepEqual(count(m1, (c) => c.difficulty), { easy: 7, medium: 9, hard: 6 }); assert.deepEqual(count(m2, (c) => c.difficulty), route === "lower" ? { easy: 11, medium: 8, hard: 3 } : { easy: 1, medium: 6, hard: 15 });
    assert.deepEqual(count([...m1, ...m2], (c) => c.domain), { "Algebra": 15, "Advanced Math": 15, "Problem Solving and Data Analysis": 7, "Geometry and Trigonometry": 7 });
  }
  // Each set of 56 gives one more test without a repeated question, whichever Module 2 comes.
  for (let i = 0; i < 40; i++) { const seen = cands.map((c) => ({ ...c })); for (let t = 0; t < mocks.length / 56; t++) { const m1 = pickModule(seen, BLUEPRINT.m1), ids = [...m1, ...pickModule(seen, BLUEPRINT[(i >> t) % 2 ? "lower" : "higher"], m1)]; assert.ok(ids.every((id) => !seen[id].seen), "test " + (t + 1) + " repeats a question"); ids.forEach((id) => seen[id].seen++); } }
  const typed = mocks.filter((q) => q.type === "numeric").length / mocks.length; assert.ok(typed > .2 && typed < .35, String(typed));
});
test("access: guests, other students and drafts are refused", async () => {
  const { DB, id, call } = await setup();
  assert.equal((await call("GET", `/api/sat/courses/${id}`)).status, 404); // still a draft
  DB.raw.exec("UPDATE courses SET published=1");
  assert.equal((await call("GET", `/api/sat/courses/${id}`)).status, 200);
  assert.equal((await call("POST", `/api/sat/courses/${id}/test`, {}, STU2)).status, 404);
  assert.equal((await call("POST", `/api/sat/courses/${id}/test`, {}, "e".repeat(64))).status, 401);
});
for (const [name, right, route] of [["strong", 14, "higher"], ["weak", 13, "lower"]]) test(`a full practice test, ${name} Module 1`, async () => {
  const { DB, one, id, call } = await setup(); DB.raw.exec("UPDATE courses SET published=1");
  const { id: quiz } = await call("POST", `/api/sat/courses/${id}/test`, {}), P = `/api/quiz/${quiz}`;
  assert.deepEqual(await call("POST", `/api/sat/courses/${id}/test`, {}), { status: 200, id: quiz, resumed: true });
  let v = await call("GET", P); const m1 = v.questions;
  assert.ok(m1.length === 22 && v.quiz.sat.stage === "m1" && v.quiz.secondsLeft > 2090 && v.quiz.secondsLeft <= 2100);
  assert.ok(!/correctIndex|explanation|"answers"|"right"|"route"|m1Right/.test(JSON.stringify(v)), "no answers and no route while the test is open");
  assert.equal((await call("GET", P, undefined, STU2)).status, 404);
  const a1 = answers(DB, m1, right); await call("POST", P + "/save", { responses: a1 });
  assert.equal((await call("POST", P + "/check", { questionId: m1[0].id, c: 0 })).status, 409);
  assert.equal((await call("POST", P + "/begin", {})).status, 409);
  assert.ok((await call("POST", P + "/submit", { responses: {} })).moduleEnded);
  v = await call("GET", P); assert.ok(v.quiz.sat.stage === "break" && v.questions.length === 0 && v.quiz.secondsLeft === null && v.quiz.sat.route === undefined);
  assert.equal((await call("POST", P + "/submit", {})).status, 409);
  await call("POST", P + "/begin", {}); v = await call("GET", P); const m2 = v.questions;
  assert.ok(m2.length === 22 && !m2.some((q) => m1.some((p) => p.id === q.id)) && v.quiz.secondsLeft > 2090);
  // Module 1 is closed: a late change to it is ignored.
  await call("POST", P + "/save", { responses: Object.fromEntries(m1.map((q) => [q.id, { c: 0, t: "1" }])) });
  const r = await call("POST", P + "/submit", { responses: answers(DB, m2, 10) }); assert.deepEqual([r.score, r.maxScore], [right + 10, 44]);
  v = await call("GET", P); assert.ok(v.questions.length === 44 && v.quiz.sat.route === route && v.quiz.sat.m1Right === right && v.questions.every((q) => q.explanation && q.domain));
  assert.equal(v.questions.filter((q) => q.right).length, right + 10); assert.equal(one("SELECT COUNT(*) FROM bank_answers"), 44);
  const s = await satInsights(DB, 2); assert.equal(s.domains.reduce((n, d) => n + d.answered, 0), 44); assert.equal(s.domains.reduce((n, d) => n + d.right, 0), right + 10); assert.equal(s.domains[0].avgSeconds, 30);
  assert.equal(s.tests[0].score, right + 10); assert.equal(await satInsights(DB, 3), null);
  const g = await call("GET", `/api/sat/courses/${id}`); assert.equal(g.test.fresh, mocks.length - 44);
  assert.equal((await call("POST", `/api/sat/courses/${id}/test`, {})).status, 201);
});
test("time up: Module 1 closes by itself with the saved answers, Module 2 waits, then the test is submitted", async () => {
  const { DB, id, call } = await setup(); DB.raw.exec("UPDATE courses SET published=1");
  const { id: quiz } = await call("POST", `/api/sat/courses/${id}/test`, {}), P = `/api/quiz/${quiz}`, m1 = (await call("GET", P)).questions;
  await call("POST", P + "/save", { responses: answers(DB, m1, 5) });
  mock.timers.enable({ apis: ["Date"], now: Date.now() + 40 * 60000 });
  try {
    assert.ok((await call("POST", P + "/save", { responses: answers(DB, m1, 22) })).moduleEnded, "late answers do not count");
    assert.equal((await call("GET", P)).quiz.sat.stage, "break");
    mock.timers.tick(3 * 3600000); await call("POST", P + "/begin", {}); assert.ok((await call("GET", P)).quiz.secondsLeft > 2090);
    mock.timers.tick(40 * 60000); const v = await call("GET", P); assert.deepEqual([v.quiz.status, v.quiz.score, v.quiz.sat.m1Right], ["submitted", 5, 5]);
  } finally { mock.timers.reset(); }
});
test("quiz builder: type-in questions work, test questions stay out, insights follow the lesson quizzes", async () => {
  const { DB, id, call } = await setup(); DB.raw.exec("UPDATE courses SET published=1");
  const { skills } = await call("GET", `/api/quiz/courses/${id}/skills`); assert.equal(skills.length, N); assert.equal((await call("GET", "/api/quiz/courses")).courses[0].questions, 12 * N);
  const b = await call("POST", "/api/quiz/build", { courseId: id, skillIds: skills.map((s) => s.id), mcq: 2, num: 3 }); assert.equal(b.count, 5);
  const v = await call("GET", "/api/quiz/" + b.id), n = v.questions.find((q) => q.type === "numeric"); assert.ok(!("answers" in n) && n.choices.length === 0);
  assert.equal((await call("POST", `/api/quiz/${b.id}/check`, { questionId: n.id, t: "two" })).status, 400);
  const c = await call("POST", `/api/quiz/${b.id}/check`, { questionId: n.id, t: JSON.parse(key(DB, n.id).choices)[0] }); assert.ok(c.correct && c.question.right && c.question.answers.length);
  const l = DB.raw.prepare("SELECT id FROM lessons ORDER BY position LIMIT 2").all().map((r) => r.id);
  DB.raw.exec(`INSERT INTO lesson_quiz_results (user_id,lesson_id,attempts,best_score,last_score,perfect_count,mastery) VALUES (2,${l[0]},2,100,100,2,'mastered'),(2,${l[1]},1,50,50,0,'attempted'); INSERT INTO lesson_progress (user_id,lesson_id) VALUES (2,${l[0]})`);
  const s = await satInsights(DB, 2); assert.deepEqual([s.levels.mastered, s.levels.attempted, s.levels.notStarted, s.stage, s.skillsDone], [1, 1, 125, "Foundation", 1]);
  assert.equal(s.recommended[0].lessonId, l[1]); assert.match(s.recommended[0].why, /50%/); assert.equal(s.weak[0].percent, 50);
});
