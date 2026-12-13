// Admin "view as" (cloudflare/viewas.ts) and demo classes on the availability calendar.
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleViewAs, viewAsBlocked } = await import("../cloudflare/viewas.ts");
const { currentUser } = await import("../cloudflare/platform.ts");
const { currentTeacher } = await import("../cloudflare/teachers.ts");
const { handleAvailability } = await import("../cloudflare/availability.ts");

const ADMIN = "a".repeat(64), sha = (s) => createHash("sha256").update(s).digest("hex"), O = "https://satyaacademy.org";
function setup() {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'satya', 'Satya', 'admin', 'x', 'y'), (2, 'asha', 'Asha', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 1, datetime('now', '+1 day'));
    INSERT INTO teachers (id, username, display_name, password_hash, password_salt) VALUES (5, 'hina', 'Hina', 'x', 'y');`);
  return DB;
}
const req = (path, { method = "GET", cookie = "", ref = "" } = {}) => new Request(O + path, { method, headers: { Cookie: `sa_session=${ADMIN}; ${cookie}`, ...(ref ? { Referer: O + ref } : {}) } });

test("view as student: student pages see the student, admin page and admin routes stay admin, changes blocked", async () => {
  const DB = setup(), env = { DB };
  const r = await handleViewAs(new Request(O + "/api/admin/viewas", { method: "POST", headers: { Cookie: `sa_session=${ADMIN}`, "Content-Type": "application/json" }, body: JSON.stringify({ kind: "student", id: 2 }) }), env);
  const set = r.headers.get("Set-Cookie"); assert.match(set, /sa_viewas=s2/);
  const c = "sa_viewas=s2";
  assert.equal((await currentUser(req("/api/student/dashboard", { cookie: c, ref: "/portal" }), env)).id, 2);
  assert.equal((await currentUser(req("/api/auth/me", { cookie: c, ref: "/portal" }), env)).id, 2);
  assert.equal((await currentUser(req("/api/admin/students", { cookie: c, ref: "/portal" }), env)).id, 1);
  assert.equal((await currentUser(req("/api/teach/plans", { cookie: c, ref: "/teacher" }), env)).id, 1);
  assert.equal(viewAsBlocked(req("/api/quiz", { method: "POST", cookie: c, ref: "/portal" })).status, 403);
  assert.equal(viewAsBlocked(req("/api/admin/viewas", { method: "POST", cookie: c, ref: "/portal" })), null);
  assert.equal(viewAsBlocked(req("/api/teach/plans", { method: "POST", cookie: c, ref: "/teacher" })), null, "admin page still works");
});

test("view as teacher only on /teach, and a non-admin can't use the cookie", async () => {
  const DB = setup(), env = { DB }, c = "sa_viewas=t5";
  assert.equal((await currentTeacher(req("/api/teach/classes", { cookie: c, ref: "/teach" }), env)).id, 5);
  assert.notEqual((await currentTeacher(req("/api/teach/classes", { cookie: c, ref: "/teacher" }), env)).id, 5);
  assert.equal(viewAsBlocked(req("/api/teach/demos/1/feedback", { method: "POST", cookie: c, ref: "/teach" })).status, 403);
  const stu = new Request(O + "/api/student/x", { headers: { Cookie: "sa_viewas=s2", Referer: O + "/portal" } });
  assert.equal(await currentUser(stu, env), null);
});

test("booked demos show on the availability calendar", async () => {
  const DB = setup(), at = new Date(Date.now() + 86400e3).toISOString();
  DB.raw.exec(`INSERT INTO trial_requests (parent_name, email, phone, student_name, grade, subject, curriculum, teacher_id, demo_at, demo_minutes, status)
    VALUES ('P', 'p@x', '1', 'Aarav', '11', 'SAT Math', 'US', 5, '${at}', 30, 'booked'), ('P', 'p@x', '1', 'Old', '11', 'SAT Math', 'US', 5, '${at}', 30, 'closed');`);
  const r = await handleAvailability(req("/api/admin/availability/5"), { DB });
  const body = await r.json();
  assert.equal(r.status, 200, JSON.stringify(body));
  assert.equal(body.demos.length, 1); assert.match(body.demos[0].title, /Aarav/);
  assert.equal(Date.parse(body.demos[0].endAt) - Date.parse(at), 30 * 60000);
});

test("view as parent only on /parent, read-only", async () => {
  const { currentParent } = await import("../cloudflare/billing.ts");
  const DB = setup(), env = { DB }, c = "sa_viewas=p3";
  DB.raw.exec(`INSERT INTO parents (id, username, display_name, password_hash, password_salt) VALUES (3, 'mom', 'Mom', 'x', 'y');`);
  assert.equal((await currentParent(req("/api/parent/children", { cookie: c, ref: "/parent" }), env)).id, 3);
  assert.equal(await currentParent(req("/api/parent/children", { cookie: c, ref: "/teacher" }), env), null);
  assert.equal(viewAsBlocked(req("/api/parent/requests", { method: "POST", cookie: c, ref: "/parent" })).status, 403);
  const r = await handleViewAs(req("/api/admin/viewas?list=parents"), env);
  assert.equal((await r.json()).parents[0].name, "Mom");
});
