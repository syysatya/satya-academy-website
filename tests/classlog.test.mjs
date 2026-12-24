// Class logs / glimpses (cloudflare/classlog.ts, 0020_class_logs.sql). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleClassLog } = await import("../cloudflare/classlog.ts");
const { handleTeachers } = await import("../cloudflare/teachers.ts");
const { handleClasses } = await import("../cloudflare/classes.ts");

const ADMIN = "a".repeat(64), STU = "b".repeat(64), STU2 = "d".repeat(64);
const sha = (s) => createHash("sha256").update(s).digest("hex");
const iso = (h) => new Date(Date.now() + h * 3600e3).toISOString();
function setup() {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'satya', 'Satya', 'admin', 'x', 'y'), (2, 'asha', 'Asha', 'student', 'x', 'y'), (3, 'ravi', 'Ravi', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 1, datetime('now', '+1 day')), ('${sha(STU)}', 2, datetime('now', '+1 day')), ('${sha(STU2)}', 3, datetime('now', '+1 day'));
    INSERT INTO teachers (display_name, user_id, must_change_password) VALUES ('Satya', 1, 0);
    INSERT INTO courses (id, title, published) VALUES (2, 'AP Calculus AB', 1);
    INSERT INTO course_units (id, course_id, position, title) VALUES (1, 2, 1, 'Unit 1');
    INSERT INTO bank_skills (id, course_id, unit_id, title) VALUES (5, 2, 1, '1.6 Limits'), (6, 2, 1, '1.13 Continuity');
    INSERT INTO bank_questions (skill_id, type, stem, choices, correct_index, status) VALUES (5, 'mcq', 'Q1', '["a","b","c","d"]', 0, 'live'), (5, 'mcq', 'Q2', '["a","b","c","d"]', 1, 'live'), (6, 'mcq', 'Q3', '["a","b","c","d"]', 2, 'live');
    INSERT INTO enrollments (user_id, course_id) VALUES (2, 2);
    INSERT INTO course_units (id, course_id, position, title) VALUES (9, 2, 2, 'Unit 2 (not in the plan)');
    INSERT INTO bank_skills (id, course_id, unit_id, title) VALUES (7, 2, 9, '2.1 Derivatives');
    INSERT INTO student_plans (user_id, course_id, units) VALUES (2, 2, '[{"unitId":1,"include":true},{"unitId":9,"include":false}]');
    INSERT INTO calendar_sources (calendar_id, name) VALUES ('calA', 'Asha Math'), ('calR', 'Ravi Math');
    INSERT INTO calendar_students (calendar_id, user_id) VALUES ('calA', 2), ('calR', 3);
    INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at) VALUES
      (10, 'calA', 'e1', 'Asha class', '${iso(-26)}', '${iso(-25)}'), (11, 'calA', 'e2', 'Later', '${iso(5)}', '${iso(6)}');`);
  return DB;
}
const env = (DB) => ({ DB, FILES: { put: async () => {}, delete: async () => {}, get: async () => ({ body: "PDF", httpMetadata: { contentType: "application/pdf" }, customMetadata: {} }) } });
async function call(DB, fn, method, path, body, token = ADMIN) {
  const init = { method, headers: { Cookie: `sa_session=${token}` } };
  if (body instanceof FormData) init.body = body; else if (body !== undefined) { init.headers["Content-Type"] = "application/json"; init.body = JSON.stringify(body); }
  const res = await fn(new Request("https://satyaacademy.org" + path, init), env(DB));
  return { status: res.status, body: res.headers.get("Content-Type")?.includes("json") ? await res.json() : await res.text() };
}
const form = (o) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f; };

test("teacher writes a glimpse; the student sees it without the private note", async () => {
  const DB = setup();
  const g = await call(DB, handleClassLog, "GET", "/api/teach/glimpse/10");
  assert.equal(g.status, 200); assert.equal(g.body.log, null);
  assert.deepEqual(g.body.courses[0].skills.map((k) => k.id), [5, 6]);
  assert.equal((await call(DB, handleClassLog, "POST", "/api/teach/glimpse/10", form({ kind: "topic", summary: "" }))).status, 400);
  assert.equal((await call(DB, handleClassLog, "POST", "/api/teach/glimpse/10", form({ kind: "topic", summary: "Good" }))).status, 400, "topics needed");
  assert.equal((await call(DB, handleClassLog, "POST", "/api/teach/glimpse/11", form({ kind: "random", summary: "x" }))).status, 400, "class not started");
  const notes = new File(["%PDF"], "notes.pdf", { type: "application/pdf" });
  const ok = await call(DB, handleClassLog, "POST", "/api/teach/glimpse/10", form({ kind: "test", skillIds: "[5, 99]", summary: "Did limits well", homework: "WS 3", privateNote: "needs focus", score: "8", maxScore: "10", notes }));
  assert.equal(ok.status, 200, JSON.stringify(ok.body));
  const t = await call(DB, handleTeachers, "GET", "/api/teach/classes");
  assert.equal(t.body.classes.find((c) => c.id === 10).hasLog, true);
  const st = await call(DB, handleClasses, "GET", "/api/student/classes", undefined, STU);
  const log = st.body.classes.find((c) => c.id === 10).log;
  assert.deepEqual(log.skills, ["1.6 Limits"]); assert.equal(log.score, 8); assert.equal(log.homework, "WS 3");
  assert.equal(log.privateNote, undefined);
  assert.equal(log.hasNotes, true);
  assert.equal((await call(DB, handleClassLog, "GET", "/api/classlog/10/notes", undefined, STU)).status, 200);
  assert.equal((await call(DB, handleClassLog, "GET", "/api/classlog/10/notes", undefined, STU2)).status, 404, "other student");
  assert.equal((await call(DB, handleClassLog, "GET", "/api/teach/glimpse/10", undefined, STU)).status, 401, "students cannot write");
});

test("a homework quiz is made once per class for each student, with a notification", async () => {
  const DB = setup();
  const save = () => call(DB, handleClassLog, "POST", "/api/teach/glimpse/10", form({ kind: "topic", skillIds: "[5]", summary: "Limits", quiz: "1", quizCount: "5" }));
  assert.equal((await save()).status, 200);
  assert.equal((await save()).status, 200, "saving again does not make a second quiz");
  const q = DB.raw.prepare("SELECT user_id, mode, question_ids, json_extract(settings, '$.assignedBy') AS by FROM bank_quizzes").all();
  assert.equal(q.length, 1); assert.equal(q[0].user_id, 2); assert.equal(q[0].mode, "practice"); assert.equal(JSON.parse(q[0].question_ids).length, 2); assert.equal(q[0].by, "Satya");
  assert.ok(DB.raw.prepare("SELECT 1 FROM notifications WHERE user_id = 2 AND title LIKE 'New homework quiz%'").get());
  const g = await call(DB, handleClassLog, "GET", "/api/teach/glimpse/10");
  assert.equal(g.body.quizzes.length, 1); assert.equal(g.body.quizzes[0].student, "Asha");
});

test("teacher assigns a quiz with a due date to their own students only", async () => {
  const DB = setup();
  const g = await call(DB, handleClassLog, "GET", "/api/teach/assign");
  assert.deepEqual(g.body.students.map((s) => s.name).sort(), ["Asha", "Ravi"]);
  assert.equal(g.body.courses[0].skills.length, 2);
  const r = await call(DB, handleClassLog, "POST", "/api/teach/assign", { studentIds: [2, 99], courseId: 2, skillIds: [5, 6], count: 5, dueDate: "2026-12-20", title: "Unit 1" });
  assert.equal(r.status, 201, JSON.stringify(r.body)); assert.equal(r.body.made, 1);
  assert.equal(DB.raw.prepare("SELECT due_date FROM bank_quizzes WHERE user_id = 2").get().due_date, "2026-12-20");
  assert.ok(DB.raw.prepare("SELECT 1 FROM notifications WHERE user_id = 2 AND title = 'New assignment: Unit 1'").get());
  assert.equal((await call(DB, handleClassLog, "GET", "/api/teach/assign")).body.assigned.length, 1);
  assert.equal((await call(DB, handleClassLog, "POST", "/api/teach/assign", { studentIds: [2], courseId: 2, skillIds: [5] }, STU)).status, 401);
});

test("a worksheet reaches a student with no live course, and shows on their portal", async () => {
  const DB = setup();
  DB.raw.exec(`INSERT INTO courses (id, title, published) VALUES (30, 'Hidden', 0); INSERT INTO enrollments (user_id, course_id) VALUES (3, 30);
    INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at) VALUES (12, 'calR', 'e3', 'Ravi class', '${iso(-3)}', '${iso(-2)}'), (13, 'calR', 'e4', 'Ravi class', '${iso(-2)}', '${iso(-1)}');`);
  for (const id of [12, 13]) {
    const worksheet = new File(["%PDF"], "ws.pdf", { type: "application/pdf" });
    const r = await call(DB, handleClassLog, "POST", `/api/teach/glimpse/${id}`, form({ kind: "random", topics: "Vocab", summary: "Sight words", worksheet }));
    assert.equal(r.status, 200, JSON.stringify(r.body));
  }
  assert.equal(DB.raw.prepare("SELECT COUNT(*) AS n FROM courses WHERE title = 'General homework'").get().n, 1, "one shared course");
  const seen = DB.raw.prepare(`SELECT a.file_name FROM assignments a JOIN enrollments e ON e.course_id = a.course_id AND e.user_id = 3
    JOIN courses c ON c.id = a.course_id AND c.published = 1 AND c.visibility = 'private' WHERE a.user_id = 3`).all();
  assert.equal(seen.length, 2);
});
