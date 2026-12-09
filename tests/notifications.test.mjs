// Notifications (cloudflare/notifications.ts, 0022_notifications.sql). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleNotifications, notifyStudents } = await import("../cloudflare/notifications.ts");

const ADMIN = "a".repeat(64), STU = "b".repeat(64), STU2 = "d".repeat(64), PAR = "e".repeat(64);
const sha = (s) => createHash("sha256").update(s).digest("hex");
function setup() {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'satya', 'Satya', 'admin', 'x', 'y'), (2, 'asha', 'Asha', 'student', 'x', 'y'), (3, 'ravi', 'Ravi', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 1, datetime('now', '+1 day')), ('${sha(STU)}', 2, datetime('now', '+1 day')), ('${sha(STU2)}', 3, datetime('now', '+1 day'));
    INSERT INTO parents (id, username, display_name, password_hash, password_salt) VALUES (1, 'mom', 'Mom', 'x', 'y');
    INSERT INTO parent_students (parent_id, user_id) VALUES (1, 2);
    INSERT INTO parent_sessions (token_hash, parent_id, expires_at) VALUES ('${sha(PAR)}', 1, datetime('now', '+1 day'));`);
  return DB;
}
async function call(DB, method, path, body, cookie) {
  const init = { method, headers: { Cookie: cookie } };
  if (body !== undefined) { init.headers["Content-Type"] = "application/json"; init.body = JSON.stringify(body); }
  const res = await handleNotifications(new Request("https://satyaacademy.org" + path, init), { DB });
  return { status: res.status, body: await res.json() };
}
const stu = `sa_session=${STU}`, stu2 = `sa_session=${STU2}`, par = `sa_parent=${PAR}`, adm = `sa_session=${ADMIN}`;

test("personal notifications go to that student and their parent; announcements by audience", async () => {
  const DB = setup();
  await notifyStudents(DB, [2], "homework", "New homework: WS 3", "Due 2026-12-12", "/portal#/homework");
  assert.equal((await call(DB, "POST", "/api/admin/announcements", { title: "For parents", audience: "parents" }, adm)).status, 201);
  assert.equal((await call(DB, "POST", "/api/admin/announcements", { title: "New: quiz builder", audience: "students", link: "/quiz" }, adm)).status, 201);
  assert.equal((await call(DB, "POST", "/api/admin/announcements", { title: "x", audience: "students", link: "javascript:alert(1)" }, adm)).status, 400);
  assert.equal((await call(DB, "POST", "/api/admin/announcements", { title: "x", audience: "students" }, stu)).status, 403);
  const a = await call(DB, "GET", "/api/notifications", undefined, stu);
  assert.deepEqual(a.body.notifications.map((n) => n.title).sort(), ["New homework: WS 3", "New: quiz builder"]);
  assert.equal(a.body.unread, 2);
  const r = await call(DB, "GET", "/api/notifications", undefined, stu2);
  assert.deepEqual(r.body.notifications.map((n) => n.title), ["New: quiz builder"]);
  const p = await call(DB, "GET", "/api/notifications", undefined, par);
  assert.deepEqual(p.body.notifications.map((n) => n.title).sort(), ["For parents", "New homework: WS 3"]);
  assert.equal(p.body.notifications.find((n) => n.title.startsWith("New homework")).student, "Asha");
  DB.raw.exec("UPDATE notifications SET created_at = datetime('now', '-1 minute')");
  await call(DB, "POST", "/api/notifications/seen", {}, stu);
  assert.equal((await call(DB, "GET", "/api/notifications", undefined, stu)).body.unread, 0);
  assert.equal((await call(DB, "GET", "/api/notifications", undefined, "")).status, 401);
});
