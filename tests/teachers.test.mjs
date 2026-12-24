// Teacher accounts (cloudflare/teachers.ts, 0019_teachers.sql). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleTeachers } = await import("../cloudflare/teachers.ts");
const { handlePlatform } = await import("../cloudflare/platform.ts");

const ADMIN = "a".repeat(64), STU = "b".repeat(64);
const sha = (s) => createHash("sha256").update(s).digest("hex");
function setup() {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'satya', 'Satya', 'admin', 'x', 'y'), (2, 'asha', 'Asha', 'student', 'x', 'y'), (3, 'ravi', 'Ravi', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 1, datetime('now', '+1 day')), ('${sha(STU)}', 2, datetime('now', '+1 day'));
    INSERT INTO calendar_sources (calendar_id, name) VALUES ('calA', 'Asha Math'), ('calR', 'Ravi Math');
    INSERT INTO calendar_students (calendar_id, user_id) VALUES ('calA', 2), ('calR', 3);
    INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at) VALUES
      (10, 'calA', 'e1', 'Asha class', '${new Date(Date.now() + 3600e3).toISOString()}', '${new Date(Date.now() + 7200e3).toISOString()}'),
      (11, 'calR', 'e2', 'Ravi class', '${new Date(Date.now() + 3600e3).toISOString()}', '${new Date(Date.now() + 7200e3).toISOString()}');`);
  DB.raw.exec(`INSERT INTO teachers (display_name, user_id, must_change_password) SELECT display_name, id, 0 FROM users WHERE role = 'admin'
    AND id NOT IN (SELECT user_id FROM teachers WHERE user_id IS NOT NULL)`); // the migration ran before the admin existed
  return DB;
}
const env = (DB) => ({ DB });
async function call(DB, fn, method, path, body, cookie) {
  const init = { method, headers: cookie ? { Cookie: cookie } : {} };
  if (body !== undefined) { init.headers["Content-Type"] = "application/json"; init.body = JSON.stringify(body); }
  const res = await fn(new Request("https://satyaacademy.org" + path, init), env(DB));
  return { status: res.status, body: await res.json(), cookie: res.headers.get("Set-Cookie") || "" };
}
const admin = `sa_session=${ADMIN}`;

test("admin adds a teacher, assigns a calendar; the teacher logs in and sees only that class", async () => {
  const DB = setup();
  const add = await call(DB, handleTeachers, "POST", "/api/admin/teachers", { name: "Priya", username: "priya", password: "secret123", pay: 300 }, admin);
  assert.equal(add.status, 201);
  assert.equal((await call(DB, handleTeachers, "POST", "/api/admin/teachers", { name: "X", username: "asha", password: "secret123" }, admin)).status, 409, "username taken by a student");
  assert.equal((await call(DB, handleTeachers, "POST", "/api/admin/teachers/calendar", { calendarId: "calR", teacherId: add.body.id }, admin)).status, 200);
  const login = await call(DB, handlePlatform, "POST", "/api/auth/login", { username: "priya", password: "secret123" });
  assert.equal(login.status, 200); assert.equal(login.body.user.role, "teacher"); assert.equal(login.body.user.mustChangePassword, true);
  const cookie = login.cookie.split(";")[0];
  const cls = await call(DB, handleTeachers, "GET", "/api/teach/classes", undefined, cookie);
  assert.deepEqual(cls.body.classes.map((c) => c.id), [11]);
  assert.equal(cls.body.classes[0].students, "Ravi");
  // the admin teaches everything not given to another teacher
  const mine = await call(DB, handleTeachers, "GET", "/api/teach/classes", undefined, admin);
  assert.deepEqual(mine.body.classes.map((c) => c.id), [10]);
  // a teacher is not an admin
  assert.equal((await call(DB, handleTeachers, "GET", "/api/admin/teachers", undefined, cookie)).status, 403);
  assert.equal((await call(DB, handleTeachers, "GET", "/api/teach/me", undefined, `sa_session=${STU}`)).status, 401);
  // password change, then switch off
  assert.equal((await call(DB, handleTeachers, "POST", "/api/teach/password", { password: "newpass123" }, cookie)).status, 200);
  assert.equal((await call(DB, handleTeachers, "GET", "/api/teach/me", undefined, cookie)).body.teacher.mustChangePassword, false);
  await call(DB, handleTeachers, "POST", `/api/admin/teachers/${add.body.id}`, { active: false }, admin);
  assert.equal((await call(DB, handleTeachers, "GET", "/api/teach/me", undefined, cookie)).status, 401);
  assert.equal((await call(DB, handlePlatform, "POST", "/api/auth/login", { username: "priya", password: "newpass123" })).status, 401);
});

test("wrong teacher password is refused", async () => {
  const DB = setup();
  await call(DB, handleTeachers, "POST", "/api/admin/teachers", { name: "Priya", username: "priya", password: "secret123" }, admin);
  assert.equal((await call(DB, handlePlatform, "POST", "/api/auth/login", { username: "priya", password: "wrongpass" })).status, 401);
  assert.equal((await call(DB, handlePlatform, "POST", "/api/auth/login", { username: "nobody", password: "wrongpass" })).status, 401);
});

test("a class can have its own pay; empty uses the teacher's usual pay; a new teacher starts at theirs", async () => {
  const { handleReports } = await import("../cloudflare/reports.ts");
  const DB = setup(), IST = 330 * 60000, now = new Date(Date.now() + IST), start = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1) - IST;
  DB.raw.exec("UPDATE teachers SET pay_per_class = 650");
  const add = (id, cal) => DB.raw.prepare("INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at) VALUES (?,?,?,'Math',?,?)").run(id, cal, "p" + id, new Date(start).toISOString(), new Date(start + 1000).toISOString());
  add(20, "calA"); add(21, "calA"); add(22, "calR");
  const set = (body) => call(DB, handleTeachers, "POST", "/api/admin/teachers/calendar", body, admin), rate = (id) => DB.raw.prepare("SELECT pay_rate AS r FROM calendar_sources WHERE calendar_id = ?").get(id).r;
  const earn = async () => (await call(DB, handleTeachers, "GET", "/api/teach/earnings", undefined, admin)).body;
  const payout = async () => (await call(DB, handleReports, "GET", "/api/admin/reports", undefined, admin)).body.payouts[0];
  assert.equal((await earn()).total, 1950, "usual pay everywhere");
  assert.deepEqual([(await payout()).pay, (await payout()).amount], [650, 1950]);
  assert.equal((await set({ calendarId: "calA", payRate: 1000 })).status, 200);
  const e = await earn();
  assert.deepEqual([e.total, e.pay, e.classes.map((c) => c.pay).sort((a, b) => a - b)], [2650, 650, [650, 1000, 1000]]);
  assert.deepEqual([(await payout()).pay, (await payout()).amount, (await payout()).classes], [null, 2650, 3]);
  assert.equal((await set({ calendarId: "calA", payRate: -5 })).status, 400);
  assert.equal((await set({ calendarId: "calA", payRate: "abc" })).status, 400);
  await set({ calendarId: "calA", payRate: 0 }); assert.equal((await earn()).total, 650, "0 means unpaid, not the usual pay");
  await set({ calendarId: "calA", payRate: null }); assert.equal((await earn()).total, 1950);
  const t = (await call(DB, handleTeachers, "POST", "/api/admin/teachers", { name: "P", username: "ptt", password: "secret123", pay: 300 }, admin)).body.id;
  await set({ calendarId: "calA", payRate: 900 });
  await set({ calendarId: "calA", teacherId: null }); assert.equal(rate("calA"), 900, "same teacher: kept");
  await set({ calendarId: "calA", teacherId: t }); assert.equal(rate("calA"), null, "new teacher: usual pay");
});
