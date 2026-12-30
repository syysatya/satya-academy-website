// Weighted grades, certificates and practice labs (cloudflare/grade-rules.ts, course-work.ts, labs.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { gradeOf, classify, typedNumber } = await import("../cloudflare/grade-rules.ts");
const { handleCourseWork } = await import("../cloudflare/course-work.ts");
const { handleLabs } = await import("../cloudflare/labs.ts");
const { handlePlatform, storeUpload, EXCEL_TYPES } = await import("../cloudflare/platform.ts");
const { handleStudy } = await import("../cloudflare/study.ts");
const RULES = { weights: { quiz: 10, assignment: 20, project: 20, midterm: 10, capstone: 25, final: 15 }, pass: 70, merit: 75, distinction: 85, minAttendance: 80 };
const item = (component, score, maxScore = 100, submitted = score !== null, required = true) => ({ component, score, maxScore, submitted, required });
const full = (x) => ({ quizzes: { total: 2, taken: 2, sum: 2 * x }, items: ["assignment", "project", "midterm", "capstone", "final"].map((c) => item(c, x)), attendance: 80, participationOk: false });

test("the parts add up with their weights; missing work counts as 0 only in the final score", () => {
  let g = gradeOf(RULES, { quizzes: { total: 4, taken: 2, sum: 180 }, items: [item("assignment", 15, 20), item("assignment", null, 20), item("capstone", null), item("final", null)], attendance: null, participationOk: false });
  assert.equal(g.score, 12); // 180/4*.10 + 15/40*20
  assert.equal(g.soFar, 80); // (90*10 + 75*20) / 30
  assert.equal(g.eligible, false); assert.equal(g.classification, "");
  g = gradeOf(RULES, { ...full(90), items: [...full(90).items, item("project", null, 50, false, false)] }); assert.equal(g.score, 90); // optional work that was not done is left out
  assert.equal(gradeOf(RULES, { quizzes: { total: 0, taken: 0, sum: 0 }, items: [], attendance: null, participationOk: false }).soFar, null);
});
test("each certificate condition is needed; 69.99 is not 70", () => {
  assert.deepEqual([70, 74.9, 75, 84.9, 85].map((s) => classify(s, RULES)), ["Pass", "Pass", "Merit", "Merit", "Distinction"]);
  assert.equal(gradeOf(RULES, full(70)).classification, "Pass"); assert.equal(gradeOf(RULES, full(85)).classification, "Distinction");
  assert.equal(gradeOf(RULES, full(69.99)).score, 69.9); assert.equal(gradeOf(RULES, full(69.99)).eligible, false);
  const failing = (f) => gradeOf(RULES, f).checks.filter((c) => !c.ok).map((c) => c.key), but = (c, x) => full(95).items.map((i) => (i.component === c ? { ...i, ...x } : i));
  assert.deepEqual(failing({ ...full(95), attendance: 79 }), ["attendance"]); assert.deepEqual(failing({ ...full(95), attendance: null }), ["attendance"]); assert.deepEqual(failing({ ...full(95), attendance: 10, participationOk: true }), []);
  assert.deepEqual(failing({ ...full(95), items: but("capstone", { score: null }) }), ["capstone"]); assert.deepEqual(failing({ ...full(95), items: but("final", { score: null }) }), ["final"]);
  assert.deepEqual(failing({ ...full(95), items: [...full(95).items, item("assignment", null, 1, false)] }), ["work"]);
});
test("typed results: Indian and western commas, rupee signs, percent and minus; nothing else", () => {
  assert.deepEqual(["₹ 1,24,500.50", "124,500.5", "Rs. 12", "12.4 %", "−3", "-₹3", ".5"].map(typedNumber), [124500.5, 124500.5, 12, 12.4, -3, -3, .5]);
  for (const bad of ["", "abc", "1 or 2", "1.2.3", "=1+1", "12/4", null]) assert.equal(typedNumber(bad), null, String(bad));
});

const T = { adm: "a".repeat(64), asha: "b".repeat(64), ravi: "c".repeat(64), out: "d".repeat(64) }, TT = { mine: "e".repeat(64), other: "f".repeat(64) }, hash = (t) => createHash("sha256").update(t).digest("hex");
function setup() {
  const DB = makeD1(), run = (s, ...a) => DB.raw.prepare(s).run(...a), one = (s) => Object.values(DB.raw.prepare(s).get() || { x: null })[0];
  [[1, "satya", "admin", T.adm], [2, "asha", "student", T.asha], [3, "ravi", "student", T.ravi], [4, "omar", "student", T.out]].forEach(([id, n, role, t]) => { run("INSERT INTO users (id,username,display_name,role,password_hash,password_salt) VALUES (?,?,?,?,'x','y')", id, n, n[0].toUpperCase() + n.slice(1), role); run("INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,datetime('now','+1 day'))", hash(t), id); });
  [[11, "Mohana", "mohana", TT.mine], [12, "Hina", "hina", TT.other]].forEach(([id, n, u, t]) => { run("INSERT INTO teachers (id,display_name,username,must_change_password) VALUES (?,?,?,0)", id, n, u); run("INSERT INTO teacher_sessions (token_hash,teacher_id,expires_at) VALUES (?,?,datetime('now','+1 day'))", hash(t), id); });
  run("INSERT INTO courses (id,title,published) VALUES (8,'Power BI',1),(9,'Other',1)"); run("INSERT INTO enrollments (user_id,course_id,enrolled_at) VALUES (2,8,'2026-01-10 00:00:00'),(3,8,'2026-01-10 00:00:00'),(4,9,'2026-01-10 00:00:00')");
  run("INSERT INTO course_grading (course_id,weights) VALUES (8,?)", JSON.stringify(RULES.weights));
  [[1, "assignment", 20, 1], [2, "project", 50, 1], [3, "midterm", 100, 1], [4, "capstone", 100, 1], [5, "final", 100, 0]].forEach(([id, c, max, open]) => { run("INSERT INTO assignments (id,course_id,title,instructions,max_score) VALUES (?,8,?,?,?)", id, c + " title", "secret " + c, max); run("INSERT INTO course_assessments (assignment_id,component,position,is_open) VALUES (?,?,?,?)", id, c, id, open); });
  run("INSERT INTO lessons (id,course_id,position,title,published) VALUES (1,8,1,'1.1',1),(2,8,2,'1.2',1)"); run("INSERT INTO lesson_questions (lesson_id,stem,choices,correct_index) VALUES (1,'q','[]',0)"); run("INSERT INTO lesson_quiz_results (user_id,lesson_id,attempts,best_score,last_score) VALUES (2,1,1,80,80)");
  // Mohana teaches Asha this course; Hina teaches Ravi another one.
  run("INSERT INTO calendar_sources (calendar_id,name,teacher_id,course_id) VALUES ('c1','Asha',11,8),('c2','Ravi',12,9)"); run("INSERT INTO calendar_students (calendar_id,user_id) VALUES ('c1',2),('c2',3)");
  [["2026-01-05", "confirmed"], ["2026-02-01", "confirmed"], ["2026-02-02", "confirmed"], ["2026-02-03", "confirmed"], ["2026-02-04", "confirmed"], ["2026-02-05", "cancelled"], ["2099-01-01", "confirmed"]].forEach(([d, s], i) => run("INSERT INTO class_sessions (id,calendar_id,event_id,start_at,end_at,gcal_status) VALUES (?,'c1',?,?,?,?)", i + 1, "e" + i, d + "T10:00:00.000Z", d + "T11:00:00.000Z", s));
  run("INSERT INTO class_attendance (session_id,user_id,mark) VALUES (2,2,'no_show')");
  run("INSERT INTO lab_challenges (id,course_id,lab,code,category,position,difficulty,title,problem,dataset,expected,checkpoint,answer,tolerance,solution,explanation) VALUES (1,8,'dax','D-001','Aggregation',1,'easy','Net','p','/x','e','c',1234.5,1,'SECRETCODE','why')");
  const call = async (path, body, who = T.asha, fn, headers = {}) => { const cookie = Object.values(TT).includes(who) ? "sa_teacher=" + who : who ? "sa_session=" + who : ""; fn = fn || (path.startsWith("/api/labs") ? handleLabs : handleCourseWork);
    const r = await fn(new Request("https://satyaacademy.org" + path, { method: body ? "POST" : "GET", headers: { ...(cookie ? { Cookie: cookie } : {}), "Content-Type": "application/json", ...headers }, body: body && JSON.stringify(body) }), { DB }); return { status: r.status, body: await r.json() }; };
  return { DB, run, one, call };
}
const P = "/api/course-work/8";
test("a student sees only their own work; closed exams show no text and cannot be handed in", async () => {
  const { call, DB } = setup(), r = (await call(P)).body;
  assert.equal(r.role, "student"); assert.equal(r.grade.parts[0].percent, 80); assert.deepEqual([r.attendance.held, r.attendance.missed, r.attendance.percent], [4, 1, 75]); // not before joining, not cancelled, not in the future
  assert.equal(r.work[4].instructions, ""); assert.equal(r.work[3].instructions, "secret capstone"); assert.ok(!JSON.stringify(r).includes("secret final"));
  for (const p of [P + "/students/3", P + "/students/2"]) assert.equal((await call(p)).status, 404);
  for (const a of ["mark", "standing", "certificate", "open", "revoke"]) assert.equal((await call(`${P}/${a}`, { userId: 2, assignmentId: 1, score: 20 })).status, 404, a);
  assert.equal((await call(P, null, T.out)).status, 404); assert.equal((await call(P, null, null)).status, 401);
  const course = await call("/api/student/courses/8", null, T.asha, handlePlatform); assert.deepEqual(course.body.assignments, []); assert.ok(!JSON.stringify(course.body).includes("secret"));
  const hand = async (id) => { const form = new FormData(); form.append("answer", "my work"); return (await handlePlatform(new Request(`https://satyaacademy.org/api/student/assignments/${id}/submit`, { method: "POST", headers: { Cookie: "sa_session=" + T.asha }, body: form }), { DB })).status; };
  assert.equal(await hand(5), 409); assert.equal(await hand(1), 201); assert.equal((await call(P)).body.work[0].mine.answer, "my work");
  DB.raw.exec("UPDATE courses SET published=0 WHERE id=8"); assert.equal((await call(P)).status, 404);
});
test("a teacher reaches only their own students of this course", async () => {
  const { call, one } = setup();
  assert.deepEqual((await call(P, null, TT.mine)).body.students.map((s) => s.name), ["Asha"]); assert.equal((await call(P, null, TT.other)).status, 404); assert.deepEqual((await call(P, null, T.adm)).body.students.map((s) => s.name), ["Asha", "Ravi"]);
  assert.equal((await call(P + "/students/3", null, TT.mine)).status, 404); assert.equal((await call(P + "/mark", { userId: 3, assignmentId: 1, score: 5 }, TT.mine)).status, 404);
  for (const score of [21, -1, 1.5, "", null, "x"]) assert.equal((await call(P + "/mark", { userId: 2, assignmentId: 1, score }, TT.mine)).status, 400, String(score));
  assert.equal((await call(P + "/mark", { userId: 2, assignmentId: 1, score: 18, feedback: "Good" }, TT.mine)).status, 200); // also without a hand-in, e.g. a viva
  assert.equal((await call(P)).body.work[0].mine.feedback, "Good"); assert.equal(one("SELECT COUNT(*) FROM notifications WHERE user_id=2"), 1);
  assert.equal((await call(P + "/open", { assignmentId: 5, open: true }, TT.mine)).status, 403); assert.equal((await call(P + "/certificate", { userId: 2 }, TT.mine)).status, 403);
  assert.equal((await call(P + "/mark", { userId: 2, assignmentId: 1, score: 1 }, TT.mine, undefined, { Origin: "https://evil.example" })).status, 403);
});
test("a certificate needs every condition, is issued once, can be checked by anyone and withdrawn", async () => {
  const { call, one } = setup(), adm = (a, b) => call(`${P}/${a}`, { userId: 2, ...b }, T.adm);
  let r = await adm("certificate"); assert.equal(r.status, 409); assert.match(r.body.error, /Attendance/);
  for (const [id, s] of [[1, 18], [2, 45], [3, 90], [4, 90]]) await adm("mark", { assignmentId: id, score: s });
  assert.equal((await adm("standing", { participationOk: true })).status, 400); assert.equal((await adm("standing", { attendance: 101, note: "x" })).status, 400); assert.equal((await adm("standing", { participationOk: true, note: "Watched the recordings" })).status, 200);
  r = await adm("certificate"); assert.equal(r.status, 409); assert.match(r.body.error, /viva/); await adm("mark", { assignmentId: 5, score: 88 });
  r = await adm("certificate"); assert.equal(r.status, 201); const code = r.body.code; assert.match(code, /^SA(-[A-HJ-NP-Z2-9]{4}){3}$/);
  assert.equal((await adm("certificate")).body.code, code); assert.equal(one("SELECT COUNT(*) FROM course_certificates"), 1);
  const c = (await call("/api/certificates/" + code.toLowerCase(), null, null)).body; assert.deepEqual([c.name, c.course, c.classification, c.valid], ["Asha", "Power BI", "Distinction", true]); assert.ok(!("score" in c));
  assert.equal((await adm("revoke", { reason: "" })).status, 400); await adm("revoke", { reason: "Wrong name" }); assert.deepEqual((await call("/api/certificates/" + code, null, null)).body, { code, valid: false });
  assert.notEqual((await adm("certificate")).body.code, code); assert.equal((await call("/api/certificates/SA-NOPE", null, null)).status, 404);
});
test("labs: the solution opens after a try, the number is checked, the teacher reviews", async () => {
  const { call } = setup(), c = "/api/labs/challenges/1";
  let r = await call(c); assert.equal(r.body.solution, null); assert.ok(!/SECRETCODE|1234/.test(JSON.stringify(r.body))); assert.ok(!/SECRETCODE|1234/.test(JSON.stringify((await call("/api/labs/8")).body)));
  assert.equal((await call(c, { code: "x = 1", result: "many" })).status, 400); assert.equal((await call(c, { code: "", result: "1" })).status, 400);
  r = await call(c, { code: "Net = SUM()", result: "99" }); assert.equal(r.body.tries[0].resultOk, 0); assert.equal(r.body.solution.code, "SECRETCODE");
  r = await call(c, { code: "Net = SUMX()", result: "₹1,235" }); assert.equal(r.body.tries[0].resultOk, 1);
  assert.equal((await call(c, null, T.out)).status, 404); assert.equal((await call(c, { code: "x = 1", result: "1" }, T.adm)).status, 403); assert.equal((await call("/api/labs/8/reviews")).status, 404);
  const list = (await call("/api/labs/8/reviews", null, TT.mine)).body.answers; assert.equal(list.length, 1); assert.equal(list[0].code, "Net = SUMX()");
  const rev = "/api/labs/reviews/" + list[0].id; assert.equal((await call(rev, { review: "approved" })).status, 404); assert.equal((await call(rev, { review: "approved" }, TT.other)).status, 404); assert.equal((await call(rev, { review: "redo" }, TT.mine)).status, 400);
  assert.equal((await call(rev, { review: "approved", feedback: "Clean" }, TT.mine)).status, 200); assert.equal((await call("/api/labs/8")).body.challenges[0].review, "approved"); assert.equal((await call("/api/labs/8/reviews", null, TT.mine)).body.answers.length, 0);
});
test("without migration 0083 the student's course, hand-in and study tools still work", async () => {
  const { call, DB } = setup(); DB.raw.exec("DROP TABLE lab_answers; DROP TABLE lab_challenges; DROP TABLE course_certificates; DROP TABLE course_standing; DROP TABLE course_assessments; DROP TABLE course_grading");
  assert.equal((await call("/api/student/courses/8", null, T.asha, handlePlatform)).body.assignments.length, 5); assert.equal((await call("/api/study/courses/8", null, T.asha, handleStudy)).body.courseWork, false); assert.equal((await call("/api/admin/courses/8", null, T.adm, handlePlatform)).body.courseWork, false); assert.equal((await call(P)).status, 404);
});
test("Power BI files can be handed in, fakes cannot", async () => {
  const env = { FILES: { put: async () => {} } }; assert.equal((await storeUpload(env, new File([new Uint8Array([0x50, 0x4b, 3, 4])], "my report.pbix"), EXCEL_TYPES)).name, "my report.pbix");
  assert.match(await storeUpload(env, new File(["<html>"], "x.pbix"), EXCEL_TYPES), /not a real \.pbix/);
});
