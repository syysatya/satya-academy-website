// Work handed in goes only to the teacher who gave the homework, and the "Homework given" list (cloudflare/homework.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url); register("./helpers/cf-stub.mjs", import.meta.url);
const worker = (await import("../cloudflare/worker.ts")).default;
const sha = (s) => createHash("sha256").update(s).digest("hex"), [ADMIN, STU, GHA, MOH] = ["a", "b", "c", "d"].map((x) => x.repeat(64));
// Asha: English with Gita (course 9), maths with the admin (calendar without a course). Mona also teaches her, in course 5.
function setup() {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt, must_change_password) VALUES (1,'satya','Satya','admin','x','y',0),(2,'asha','Asha','student','x','y',0);
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}',1,datetime('now','+1 day')),('${sha(STU)}',2,datetime('now','+1 day'));
    INSERT INTO teachers (id, display_name, username, user_id, must_change_password) VALUES (1,'Satya',NULL,1,0),(2,'Mona','mona',NULL,0),(3,'Gita','gita',NULL,0);
    INSERT INTO teacher_sessions (token_hash, teacher_id, expires_at) VALUES ('${sha(MOH)}',2,datetime('now','+1 day')),('${sha(GHA)}',3,datetime('now','+1 day'));
    INSERT INTO courses (id, title, published) VALUES (2,'AP Calculus AB',1),(5,'Physics',1),(9,'SAT English',1);
    INSERT INTO enrollments (user_id, course_id) VALUES (2,2),(2,5),(2,9);
    INSERT INTO calendar_sources (calendar_id, name, teacher_id, course_id) VALUES ('m','Maths',NULL,NULL),('p','Physics',2,5),('e','English',3,9);
    INSERT INTO calendar_students (calendar_id, user_id) VALUES ('m',2),('p',2),('e',2);
    INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at) VALUES (70,'e','ev','English','${new Date(Date.now() - 7200e3).toISOString()}','${new Date(Date.now() - 3600e3).toISOString()}');`);
  const call = async (path, tok, body, kind = "sa_teacher") => {
    const form = body instanceof FormData;
    const r = await worker.fetch(new Request("https://x" + path, { method: body ? "POST" : "GET", headers: { Cookie: `${kind}=${tok}`, ...(form ? {} : { "Content-Type": "application/json" }) }, body: form ? body : body ? JSON.stringify(body) : undefined }),
      { DB, FILES: { put: async () => {}, get: async () => ({ body: "x" }), delete: async () => {} } }, { waitUntil() {}, passThroughOnException() {} });
    return { s: r.status, d: await r.json().catch(() => ({})) }; };
  return { DB, call };
}
const form = (o) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f; };
const toMark = async (call, tok, kind) => (await call("/api/teach/classes", tok, null, kind)).d.toMark.map((h) => h.title);
const answer = (call, id) => call(`/api/student/assignments/${id}/submit`, STU, form({ answer: "Done" }), "sa_session");

test("handed-in work goes only to the teacher who gave it, whatever course it is filed under", async () => {
  const { DB, call } = setup();
  assert.equal((await call("/api/teach/students/2/homework", GHA, form({ courseId: "2", title: "Commas", dueDate: "2026-01-05" }))).s, 201);
  assert.equal((await call("/api/teach/students/2/homework", ADMIN, form({ courseId: "9", title: "Limits" }), "sa_session")).s, 201);
  const id = (t) => DB.raw.prepare("SELECT id FROM assignments WHERE title = ?").get(t).id;
  assert.equal((await answer(call, id("Commas"))).s, 201); assert.equal((await answer(call, id("Limits"))).s, 201);
  assert.deepEqual(await toMark(call, GHA), ["Commas"]); assert.deepEqual(await toMark(call, ADMIN, "sa_session"), ["Limits"]); assert.deepEqual(await toMark(call, MOH), []);
  assert.deepEqual(DB.raw.prepare("SELECT teacher_id AS t, body FROM teacher_notifications").all().map((r) => [r.t, r.body]), [[3, '"Commas" is ready to mark.']]);
  assert.deepEqual(DB.raw.prepare("SELECT body FROM notifications WHERE user_id = 1").all().map((r) => r.body), ['"Limits" is ready to mark.']);
  // The student page: each teacher sees and marks only their own; the admin sees all.
  assert.deepEqual((await call("/api/teach/students/2", GHA)).d.homework.map((h) => h.title), ["Commas"]);
  assert.equal((await call("/api/teach/students/2", ADMIN, null, "sa_session")).d.homework.length, 2);
  assert.equal((await call("/api/teach/students/2/mark", MOH, { assignmentId: id("Commas"), score: 5 })).s, 404);
  assert.equal((await call(`/api/teach/students/2/file/${id("Commas")}?f=answer`, MOH)).s, 404);
  assert.equal((await call("/api/teach/students/2/mark", GHA, { assignmentId: id("Commas"), score: 8, feedback: "Good" })).s, 200);
  assert.deepEqual(await toMark(call, GHA), []);
  const names = (await call("/api/admin/submissions?status=all", ADMIN, null, "sa_session")).d.submissions.map((s) => [s.assignmentTitle, s.teacherName]).sort();
  assert.deepEqual(names, [["Commas", "Gita"], ["Limits", "Satya"]]);
});

test("a worksheet given in a glimpse belongs to that teacher and is filed in the class's course", async () => {
  const { DB, call } = setup();
  const r = await call("/api/teach/glimpse/70", GHA, form({ kind: "random", topics: "Commas", summary: "Commas", homework: "Comma sheet", worksheet: new File(["%PDF"], "w.pdf", { type: "application/pdf" }) }));
  assert.equal(r.s, 200, JSON.stringify(r.d));
  assert.deepEqual({ ...DB.raw.prepare("SELECT teacher_id, course_id FROM assignments").get() }, { teacher_id: 3, course_id: 9 });
  assert.equal((await call("/api/teach/hw-students", GHA)).d.students[0].courses[0].title, "SAT English", "the teacher's own course comes first");
});

test("no teacher recorded, or the teacher left: the course's teacher, else the admin", async () => {
  const { DB, call } = setup();
  DB.raw.exec(`INSERT INTO assignments (id, course_id, user_id, title, teacher_id) VALUES (1,9,2,'Old English',NULL),(2,2,2,'Old maths',NULL),(3,5,2,'Moved',3);
    INSERT INTO submissions (assignment_id, user_id, text_answer) VALUES (1,2,'x'),(2,2,'x'),(3,2,'x')`);
  assert.deepEqual(await toMark(call, GHA), ["Old English", "Moved"]); assert.deepEqual(await toMark(call, ADMIN, "sa_session"), ["Old maths"]);
  DB.raw.exec("DELETE FROM calendar_students WHERE calendar_id = 'e'");
  assert.deepEqual(await toMark(call, GHA), []); assert.deepEqual(await toMark(call, MOH), ["Moved"]); assert.deepEqual(await toMark(call, ADMIN, "sa_session"), ["Old English", "Old maths"]);
});

test("homework given: every kind, with due date, status and mark; all teachers for the admin only", async () => {
  const { DB, call } = setup();
  DB.raw.exec(`INSERT INTO assignments (id, course_id, user_id, title, teacher_id, due_date) VALUES (1,9,2,'A',3,'2026-01-01'),(2,9,2,'B',3,''),(3,9,2,'C',3,''),(4,2,2,'Mine',1,'');
    INSERT INTO submissions (assignment_id, user_id, text_answer, score, graded_at) VALUES (2,2,'x',NULL,NULL),(3,2,'x',9,datetime('now'));
    INSERT INTO lessons (id, course_id, title, published) VALUES (10,9,'Verbs',1); INSERT INTO topic_homework (user_id, lesson_id, teacher_id, done_at, score) VALUES (2,10,3,datetime('now'),80);
    INSERT INTO bank_quizzes (user_id, course_id, title, settings, due_date) VALUES (2,9,'Quiz 1','{"assignedById":3}','2027-01-01'),(2,9,'Own practice','{}','');
    INSERT INTO lesson_sheets (id, teacher_id, token, title, source, kind, scored) VALUES (5,1,'tok','Sheet','x','homework',2); INSERT INTO sheet_assignments (sheet_id, user_id, teacher_id) VALUES (5,2,3);
    INSERT INTO lesson_sheet_progress (sheet_id, user_id, blank_id, solved) VALUES (5,2,'a',1)`);
  const list = (await call("/api/teach/homework", GHA)).d.homework, by = Object.fromEntries(list.map((h) => [h.title, h]));
  assert.deepEqual(Object.keys(by).sort(), ["A", "B", "C", "Quiz 1", "Sheet", "Verbs"]);
  assert.deepEqual(["A", "B", "C", "Verbs", "Quiz 1", "Sheet"].map((k) => by[k].status), ["waiting", "tomark", "done", "done", "waiting", "waiting"]);
  assert.equal(by.A.due, "2026-01-01"); assert.equal(by.C.score, 9); assert.equal(by.Sheet.progress, "1/2");
  assert.equal((await call("/api/teach/homework?all=1", MOH)).d.homework.length, 0, "only the admin sees everyone's");
  assert.deepEqual((await call("/api/teach/homework", ADMIN, null, "sa_session")).d.homework.map((h) => h.title), ["Mine"]);
  assert.equal((await call("/api/teach/homework?all=1", ADMIN, null, "sa_session")).d.homework.length, 7);
  assert.equal((await call("/api/teach/homework", STU, null, "sa_session")).s, 401);
});

test("migration: old homework gets the teacher of the glimpse saved with it, and its copies too", () => {
  const { DB } = setup();
  DB.raw.exec(`ALTER TABLE assignments DROP COLUMN teacher_id;
    INSERT INTO class_logs (session_id, teacher_id, kind, summary, created_at, updated_at) VALUES (70,3,'topic','s','2026-12-28 02:03:26','2026-12-29 00:15:20');
    INSERT INTO assignments (id, course_id, user_id, title, created_at) VALUES (1,2,2,'Ex','2026-12-28 02:03:27'),(2,2,2,'Ex','2026-12-29 00:06:20'),(3,2,2,'Other','2026-12-20 10:00:00')`);
  DB.raw.exec(readFileSync(new URL("../cloudflare/migrations/0082_homework_teacher.sql", import.meta.url), "utf8"));
  assert.deepEqual(DB.raw.prepare("SELECT teacher_id AS t FROM assignments ORDER BY id").all().map((r) => r.t), [3, 3, null]);
});
