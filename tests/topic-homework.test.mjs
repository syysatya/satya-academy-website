// Homework from a course topic's quiz (cloudflare/topic-homework.ts), through the whole worker. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url); register("./helpers/cf-stub.mjs", import.meta.url);
const worker = (await import("../cloudflare/worker.ts")).default, { homeworkReminders } = await import("../cloudflare/notifications.ts");
const sha = (s) => createHash("sha256").update(s).digest("hex"), [ADMIN, ASHA, BEN, MOHANA] = ["a", "b", "c", "d"].map((x) => x.repeat(64));
function setup() {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt, must_change_password) VALUES (1,'satya','Satya','admin','x','y',0),(2,'asha','Asha','student','x','y',0),(3,'ben','Ben','student','x','y',0);
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}',1,datetime('now','+1 day')),('${sha(ASHA)}',2,datetime('now','+1 day')),('${sha(BEN)}',3,datetime('now','+1 day'));
    INSERT INTO teachers (id, display_name, username, user_id, must_change_password) VALUES (1,'Satya',NULL,1,0),(2,'Mohana','sa_mohana',NULL,0);
    INSERT INTO teacher_sessions (token_hash, teacher_id, expires_at) VALUES ('${sha(MOHANA)}',2,datetime('now','+1 day'));
    INSERT INTO calendar_sources (calendar_id, name, teacher_id) VALUES ('c1','Asha',1),('c2','Ben',2); INSERT INTO calendar_students (calendar_id, user_id) VALUES ('c1',2),('c2',3);
    INSERT INTO courses (id, title, published) VALUES (1,'AP Precalculus',1),(2,'Draft',0);
    INSERT INTO lessons (id, course_id, title, unit_title, position, published) VALUES (10,1,'1.1 Change','Unit 1',1,1),(11,1,'1.2 Rates','Unit 1',2,1),(12,1,'No quiz','Unit 1',3,1),(20,2,'Draft topic','',1,1);`);
  const q = DB.raw.prepare("INSERT INTO lesson_questions (lesson_id, position, stem, choices, correct_index) VALUES (?,?,?,?,0)");
  for (const l of [10, 11, 20]) for (let i = 0; i < 5; i++) q.run(l, i, "Q" + i, '["a","b"]');
  const call = async (path, tok, body, kind = "sa_session") => { const r = await worker.fetch(new Request("https://x" + path, { method: body ? "POST" : "GET", headers: { Cookie: `${kind}=${tok}`, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined }), { DB }, { waitUntil() {}, passThroughOnException() {} }); return { s: r.status, d: await r.json().catch(() => ({})) }; };
  const answer = (tok, lesson, right) => { const ids = DB.raw.prepare("SELECT id FROM lesson_questions WHERE lesson_id = ? ORDER BY id").all(lesson).map((x) => x.id); return call(`/api/learn/lessons/${lesson}/quiz`, tok, { answers: Object.fromEntries(ids.map((id, i) => [id, i < right ? 0 : 1])) }); };
  return { DB, call, answer };
}
const A = "/api/teach/topic-homework", MINE = "/api/student/topic-homework";
test("given, opened without being in the course, handed in by finishing, best score kept", async () => {
  const { DB, call, answer } = setup();
  assert.equal((await call("/api/learn/lessons/10", ASHA)).s, 404, "not in the course");
  assert.deepEqual((await call(A, ADMIN, { studentIds: [2], lessonIds: [10, 12, 20], dueDate: "2027-01-05" })).d, { ok: true, students: 1, topics: 1 }, "no-quiz and draft topics are left out");
  assert.equal((await call("/api/learn/lessons/10", ASHA)).s, 200); assert.equal((await call("/api/learn/lessons/11", ASHA)).s, 404, "only that topic"); assert.equal((await call("/api/learn/lessons/10", BEN)).s, 404);
  let h = (await call(MINE, ASHA)).d.homework; assert.equal(h.length, 1); assert.equal(h[0].due, "2027-01-05"); assert.equal(h[0].score, null);
  await answer(ASHA, 10, 3); await answer(ASHA, 10, 5); await answer(ASHA, 10, 1);
  h = (await call(MINE, ASHA)).d.homework[0]; assert.equal(h.score, 100); assert.ok(h.submittedAt);
  assert.match(DB.raw.prepare("SELECT link FROM notifications WHERE user_id = 2").get().link, /^\/learn#\/l\/10\/hw$/);
  const prof = (await call("/api/teach/students/2", ADMIN)).d.homework; assert.equal(prof[0].id, "t1"); assert.equal(prof[0].score, 100);
});
test("same topic again: an open one gets the new date; a finished one can be given again", async () => {
  const { call, answer } = setup(), give = (d) => call(A, ADMIN, { studentIds: [2], lessonIds: [10], dueDate: d });
  await give("2027-01-05"); await give("2027-01-09"); let h = (await call(MINE, ASHA)).d.homework; assert.deepEqual(h.map((x) => x.due), ["2027-01-09"]);
  await answer(ASHA, 10, 4); await give("2027-02-01"); h = (await call(MINE, ASHA)).d.homework; assert.deepEqual(h.map((x) => x.score), [null, 80]);
  await answer(ASHA, 10, 2); h = (await call(MINE, ASHA)).d.homework; assert.deepEqual(h.map((x) => x.score), [40, 80], "the older mark stays");
});
test("teachers reach only their own students; students cannot give homework; only open homework is taken back", async () => {
  const { call, answer } = setup(), T = (p, b) => call(p, MOHANA, b, "sa_teacher");
  const me = await T(A); assert.equal(me.s, 200, JSON.stringify(me.d)); assert.deepEqual(me.d.students.map((x) => x.name), ["Ben"]); assert.deepEqual(me.d.courses.map((c) => c.title), ["AP Precalculus"]);
  assert.equal((await T(A, { studentIds: [2], lessonIds: [10] })).s, 400); assert.equal((await call(A, ASHA, { studentIds: [2], lessonIds: [10] })).s, 401);
  await T(A, { studentIds: [2, 3], lessonIds: [10, 11] }); assert.equal((await call(MINE, ASHA)).d.homework.length, 0); assert.equal((await call(MINE, BEN)).d.homework.length, 2);
  await answer(BEN, 10, 5); assert.equal((await T(A + "/1/delete", {})).s, 409); assert.equal((await T(A + "/2/delete", {})).s, 200); assert.equal((await call(MINE, BEN)).d.homework.length, 1);
  assert.equal((await T(A, { studentIds: [3], lessonIds: [10], dueDate: "soon" })).s, 400);
});
test("reminder the day before; and everything still works before the table exists", async () => {
  const { DB, call, answer } = setup(), tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  await call(A, ADMIN, { studentIds: [2], lessonIds: [10, 11], dueDate: tomorrow }); await answer(ASHA, 10, 5); await homeworkReminders(DB);
  assert.deepEqual(DB.raw.prepare("SELECT title FROM notifications WHERE title LIKE 'Homework due%'").all().map((r) => r.title), ["Homework due tomorrow: 1.2 Rates"]);
  DB.raw.exec("DROP TABLE topic_homework; INSERT INTO enrollments (user_id, course_id) VALUES (2,1)");
  assert.equal((await answer(ASHA, 10, 5)).s, 200); assert.equal((await call(MINE, ASHA)).d.homework.length, 0); assert.equal((await call("/api/teach/students/2", ADMIN)).s, 200); await homeworkReminders(DB);
});
