// A teacher sees only the course they teach each student, never another teacher's. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
register("./helpers/cf-stub.mjs", import.meta.url);
const { handleClassLog } = await import("../cloudflare/classlog.ts");
const { handleTeachers } = await import("../cloudflare/teachers.ts");
const { handleWorksheets } = await import("../cloudflare/worksheets.ts");
const { handleNotebook } = await import("../cloudflare/notebook.ts");
const { handlePlanTemplates } = await import("../cloudflare/plan-templates.ts");
const { handleClassBoard } = await import("../cloudflare/class-board.ts");

const sha = (s) => createHash("sha256").update(s).digest("hex"), ADMIN = "a".repeat(64), ENG = "c".repeat(64);
const iso = (h) => new Date(Date.now() + h * 3600e3).toISOString();
const admin = `sa_session=${ADMIN}`, eng = `sa_teacher=${ENG}`;
function setup() {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'satya', 'Satya', 'admin', 'x', 'y'), (2, 'asha', 'Asha', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 1, datetime('now', '+1 day'));
    INSERT INTO teachers (id, display_name, user_id, must_change_password) VALUES (50, 'Satya', 1, 0);
    INSERT INTO teachers (id, display_name, username, password_hash) VALUES (51, 'English teacher', 'eng', 'x');
    INSERT INTO teacher_sessions (token_hash, teacher_id, expires_at) VALUES ('${sha(ENG)}', 51, datetime('now', '+1 day'));
    INSERT INTO courses (id, title, published) VALUES (102, 'Calculus II', 1), (109, 'SAT Reading and Writing', 1);
    INSERT INTO course_units (id, course_id, position, title) VALUES (201, 102, 1, 'Integration'), (209, 109, 1, 'Punctuation');
    INSERT INTO bank_skills (id, course_id, unit_id, title) VALUES (301, 102, 201, 'By parts'), (309, 109, 209, 'Commas');
    INSERT INTO bank_questions (skill_id, type, stem, choices, correct_index, status) VALUES (301, 'mcq', 'Q1', '["a","b"]', 0, 'live'), (309, 'mcq', 'Q2', '["a","b"]', 1, 'live');
    INSERT INTO enrollments (user_id, course_id) VALUES (2, 102), (2, 109);
    INSERT INTO student_plans (user_id, course_id, units) VALUES (2, 102, '[{"unitId":201,"include":true}]'), (2, 109, '[{"unitId":209,"include":true}]');
    INSERT INTO course_plan_templates (course_id, name, units, extras) VALUES (102, 'Calc plan', '[]', '[]'), (109, 'SAT plan', '[]', '[]');
    INSERT INTO calendar_sources (calendar_id, name, teacher_id, course_id) VALUES ('m', 'Asha Math', NULL, 102), ('e', 'Asha English', 51, 109);
    INSERT INTO calendar_students (calendar_id, user_id) VALUES ('m', 2), ('e', 2);
    INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at) VALUES (10, 'm', 'e1', 'Math', '${iso(-3)}', '${iso(-2)}'), (11, 'e', 'e2', 'English', '${iso(-3)}', '${iso(-2)}');
    INSERT INTO assignments (id, course_id, user_id, title) VALUES (401, 102, 2, 'Math hw'), (409, 109, 2, 'English hw');
    INSERT INTO submissions (assignment_id, user_id, text_answer) VALUES (401, 2, 'x'), (409, 2, 'y');`);
  return DB;
}
async function call(DB, fn, method, path, body, Cookie) {
  const init = { method, headers: { Cookie } };
  if (body instanceof FormData) init.body = body; else if (body !== undefined) { init.headers["Content-Type"] = "application/json"; init.body = JSON.stringify(body); }
  const res = await fn(new Request("https://satyaacademy.org" + path, init), { DB, FILES: { put: async () => {}, delete: async () => {}, get: async () => null } });
  return { status: res.status, body: await res.json() };
}
const form = (o) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f; };

test("glimpse: only the class's own course; other courses' topics are not saved", async () => {
  const DB = setup();
  const g = await call(DB, handleClassLog, "GET", "/api/teach/glimpse/11", undefined, eng);
  assert.deepEqual(g.body.courses.map((c) => c.title), ["SAT Reading and Writing"]);
  const a = await call(DB, handleClassLog, "GET", "/api/teach/glimpse/10", undefined, admin);
  assert.deepEqual(a.body.courses.map((c) => c.title), ["Calculus II"], "the admin's maths class leaves out the English teacher's course");
  assert.equal((await call(DB, handleClassLog, "POST", "/api/teach/glimpse/11", form({ kind: "topic", skillIds: "[301,309]", summary: "ok" }), eng)).status, 200);
  assert.equal(DB.raw.prepare("SELECT skill_ids AS s FROM class_logs WHERE session_id = 11").get().s, "[309]");
  DB.raw.exec("UPDATE calendar_sources SET course_id = NULL WHERE calendar_id = 'e'");
  const n = await call(DB, handleClassLog, "GET", "/api/teach/glimpse/11", undefined, eng);
  assert.deepEqual(n.body.courses, []); assert.equal(n.body.noCourse, true);
});

test("a worksheet given without ticking topics goes to the class's course", async () => {
  const DB = setup();
  const worksheet = new File(["%PDF"], "ws.pdf", { type: "application/pdf" });
  assert.equal((await call(DB, handleClassLog, "POST", "/api/teach/glimpse/11", form({ kind: "random", topics: "Commas", summary: "ok", homework: "Comma", worksheet }), eng)).status, 200);
  assert.equal(DB.raw.prepare("SELECT course_id AS c FROM assignments WHERE title = 'Comma'").get().c, 109);
});

test("assign, next topic, homework to mark, student page, homework list, plans and notebook", async () => {
  const DB = setup();
  const as = await call(DB, handleClassLog, "GET", "/api/teach/assign", undefined, eng);
  assert.deepEqual(as.body.courses.map((c) => c.id), [109]); assert.deepEqual(as.body.students[0].courses, [109]);
  assert.equal((await call(DB, handleClassLog, "POST", "/api/teach/assign", { studentIds: [2], courseId: 102, skillIds: [301] }, eng)).status, 403);
  assert.equal((await call(DB, handleClassLog, "POST", "/api/teach/assign", { studentIds: [2], courseId: 109, skillIds: [309] }, eng)).status, 201);
  const cl = await call(DB, handleTeachers, "GET", "/api/teach/classes", undefined, eng);
  assert.deepEqual(cl.body.toMark.map((m) => m.title), ["English hw"]);
  assert.equal(cl.body.classes[0].planNext, "Punctuation");
  const sp = await call(DB, handleTeachers, "GET", "/api/teach/students/2", undefined, eng);
  assert.deepEqual(sp.body.courses, ["SAT Reading and Writing"]); assert.deepEqual(sp.body.homework.map((h) => h.title), ["English hw"]);
  assert.equal((await call(DB, handleTeachers, "POST", "/api/teach/students/2/mark", { assignmentId: 401, score: 5 }, eng)).status, 404);
  assert.equal((await call(DB, handleTeachers, "POST", "/api/teach/students/2/mark", { assignmentId: 409, score: 5 }, eng)).status, 200);
  assert.equal((await call(DB, handleTeachers, "POST", "/api/teach/students/2/homework", form({ courseId: "102", title: "x" }), eng)).status, 403);
  const hw = await call(DB, handleWorksheets, "GET", "/api/teach/hw-students", undefined, eng);
  assert.deepEqual(hw.body.students[0].courses.map((c) => c.id), [109]);
  const pl = await call(DB, handlePlanTemplates, "GET", "/api/teach/plans", undefined, eng);
  assert.deepEqual(pl.body.courses.map((c) => c.id), [109]); assert.deepEqual(pl.body.plans.map((p) => p.name), ["SAT plan"]);
  assert.ok((await call(DB, handlePlanTemplates, "GET", "/api/teach/plans", undefined, admin)).body.plans.length >= 2, "the admin sees all");
  const nb = await call(DB, handleNotebook, "GET", "/api/notebook?student=2", undefined, eng);
  assert.deepEqual(nb.body.sections.map((s) => s.course), ["SAT Reading and Writing"]);
});

test("class board: quiz search offers a teacher only the class's course", async () => {
  const DB = setup();
  const q = await call(DB, handleClassBoard, "GET", "/api/classboard/11/qbank?q=", undefined, eng);
  assert.equal(q.status, 200, JSON.stringify(q.body)); assert.deepEqual(q.body.questions.map((x) => x.course), ["SAT Reading and Writing"]);
  assert.equal((await call(DB, handleClassBoard, "GET", "/api/classboard/11/qsets", undefined, eng)).status, 200);
});
