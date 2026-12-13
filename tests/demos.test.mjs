// Demo classes (cloudflare/trials.ts, 0041_demo_classes.sql). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleTrials, isDemoTitle } = await import("../cloudflare/trials.ts");
const { handleTeachers } = await import("../cloudflare/teachers.ts");

const ADMIN = "a".repeat(64), HINA = "c".repeat(64);
const sha = (s) => createHash("sha256").update(s).digest("hex");
const ago = (h) => new Date(Date.now() - h * 3600e3).toISOString();
function setup() {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'satya', 'Satya', 'admin', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 1, datetime('now', '+1 day'));
    INSERT INTO teachers (id, username, display_name, password_hash, password_salt, pay_per_class, pay_currency) VALUES (5, 'hina', 'Hina', 'x', 'y', 500, 'INR');
    INSERT INTO teacher_sessions (token_hash, teacher_id, expires_at) VALUES ('${sha(HINA)}', 5, datetime('now', '+1 day'));
    INSERT INTO trial_requests (id, parent_name, email, phone, student_name, grade, subject, curriculum) VALUES (7, 'Parent', 'p@x.com', '+1 555', 'Aarav', 'Grade 11', 'SAT Math', 'US');`);
  return DB;
}
async function call(DB, method, path, body, cookie) {
  const init = { method, headers: cookie ? { Cookie: cookie } : {} };
  if (body !== undefined) { init.headers["Content-Type"] = "application/json"; init.body = JSON.stringify(body); }
  const fn = path.startsWith("/api/teach/earnings") ? handleTeachers : handleTrials;
  const res = await fn(new Request("https://satyaacademy.org" + path, init), { DB });
  return { status: res.status, body: await res.json() };
}
const admin = `sa_session=${ADMIN}`, hina = `sa_teacher=${HINA}`;

test("demo titles are recognised", () => {
  assert.ok(isDemoTitle("DEMO – SAT Math – Aarav")); assert.ok(isDemoTitle("demo class")); assert.ok(!isDemoTitle("Aarav SAT Math")); assert.ok(!isDemoTitle("Demonstration")); 
});

test("assign → feedback → convert; teacher paid one full class only after convert", async () => {
  const DB = setup(), at = ago(2);
  assert.equal((await call(DB, "POST", "/api/admin/trials/7", { teacherId: 5, demoAt: at, demoMinutes: 30 }, admin)).status, 200);
  let list = await call(DB, "GET", "/api/admin/trials", undefined, admin);
  assert.equal(list.body.trials[0].status, "booked"); assert.equal(list.body.trials[0].demoMinutes, 30); assert.equal(list.body.trials[0].teacherName, "Hina");
  const mine = await call(DB, "GET", "/api/teach/demos", undefined, hina);
  assert.equal(mine.body.demos.length, 1); assert.equal(mine.body.demos[0].email, undefined, "teacher doesn't see parent contacts");
  assert.equal((await call(DB, "POST", "/api/teach/demos/7/feedback", { level: "" , plan: "x" }, hina)).status, 400);
  assert.equal((await call(DB, "POST", "/api/teach/demos/7/feedback", { level: "Grade 11, ~600", plan: "SAT Math, 2/week", interest: "high" }, hina)).status, 200);
  const month = at.slice(0, 7);
  let earn = await call(DB, "GET", "/api/teach/earnings?month=" + month, undefined, hina);
  assert.equal(earn.body.completed, 0, "not paid before convert");
  assert.equal((await call(DB, "POST", "/api/admin/trials/7", { status: "enrolled" }, admin)).status, 400, "convert only via Convert");
  const cv = await call(DB, "POST", "/api/admin/trials/7/convert", { username: "aarav", password: "temp12345" }, admin);
  assert.equal(cv.status, 200);
  assert.equal((await call(DB, "POST", "/api/admin/trials/7/convert", { username: "aarav2", password: "temp12345" }, admin)).status, 409);
  earn = await call(DB, "GET", "/api/teach/earnings?month=" + month, undefined, hina);
  assert.equal(earn.body.completed, 1); assert.equal(earn.body.total, 500, "full class pay even for a 30-min demo");
  list = await call(DB, "GET", "/api/admin/trials", undefined, admin);
  assert.equal(list.body.trials[0].status, "enrolled"); assert.equal(list.body.trials[0].userId, cv.body.userId);
  await call(DB, "POST", "/api/admin/trials/7", { status: "closed" }, admin);
  earn = await call(DB, "GET", "/api/teach/earnings?month=" + month, undefined, hina);
  assert.equal(earn.body.completed, 0, "un-converting removes the pay");
});

test("another teacher can't send feedback for Hina's demo", async () => {
  const DB = setup();
  DB.raw.exec(`INSERT INTO teachers (id, username, display_name, password_hash, password_salt) VALUES (6, 'other', 'Other', 'x', 'y');
    INSERT INTO teacher_sessions (token_hash, teacher_id, expires_at) VALUES ('${sha("d".repeat(64))}', 6, datetime('now', '+1 day'));`);
  await call(DB, "POST", "/api/admin/trials/7", { teacherId: 5, demoAt: ago(1), demoMinutes: 60 }, admin);
  assert.equal((await call(DB, "POST", "/api/teach/demos/7/feedback", { level: "a", plan: "b" }, `sa_teacher=${"d".repeat(64)}`)).status, 404);
});

test("demo class board: assigned teacher and admin can open it, other teachers can't", async () => {
  const { demoFor, DEMO_BOARD } = await import("../cloudflare/trials.ts");
  const DB = setup();
  DB.raw.exec(`INSERT INTO teachers (id, username, display_name, password_hash, password_salt) VALUES (6, 'other', 'Other', 'x', 'y');
    INSERT INTO teacher_sessions (token_hash, teacher_id, expires_at) VALUES ('${sha("d".repeat(64))}', 6, datetime('now', '+1 day'));`);
  await call(DB, "POST", "/api/admin/trials/7", { teacherId: 5, demoAt: new Date(Date.now() + 3600e3).toISOString(), demoMinutes: 45, meetUrl: "https://meet.google.com/abc" }, admin);
  const id = DEMO_BOARD + 7;
  const s = await demoFor({ DB }, id, 5, null);
  assert.match(s.title, /Aarav/); assert.equal(s.meet_url, "https://meet.google.com/abc"); assert.equal(Date.parse(s.end_at) - Date.parse(s.start_at), 45 * 60000);
  assert.ok(await demoFor({ DB }, id, null, { id: 1, role: "admin" }), "admin");
  assert.equal(await demoFor({ DB }, id, 6, null), null, "other teacher");
  assert.equal(await demoFor({ DB }, id, null, { id: 9, role: "student" }), null, "unlinked student");
});
