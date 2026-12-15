// No-shows (absent button, automatic no-show after the teacher waited 14 minutes) and the bug tracker.
// Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { recordJoin, autoNoShows } = await import("../cloudflare/attendance.ts");
const { handleClassLog } = await import("../cloudflare/classlog.ts");
const { handleBugs } = await import("../cloudflare/bugs.ts");

const ADMIN = "a".repeat(64), STU = "b".repeat(64);
const sha = (s) => createHash("sha256").update(s).digest("hex");
const at = (min) => new Date(Date.now() + min * 60000).toISOString();
function setup() {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'satya', 'Satya', 'admin', 'x', 'y'), (2, 'asha', 'Asha', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 1, datetime('now', '+1 day')), ('${sha(STU)}', 2, datetime('now', '+1 day'));
    INSERT INTO teachers (id, display_name, user_id, must_change_password) VALUES (1, 'Satya', 1, 0);
    INSERT INTO calendar_sources (calendar_id, name) VALUES ('calA', 'Asha Math');
    INSERT INTO calendar_students (calendar_id, user_id) VALUES ('calA', 2);
    INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at) VALUES
      (10, 'calA', 'e1', 'Started 20 min ago', '${at(-20)}', '${at(40)}'), (11, 'calA', 'e2', 'Started 5 min ago', '${at(-5)}', '${at(55)}');`);
  return DB;
}
const req = (path, token, body) => new Request("https://x" + path, { method: body ? "POST" : "GET", headers: { Cookie: `sa_session=${token}`, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
const mark = (DB, s) => DB.raw.prepare("SELECT mark, auto FROM class_attendance WHERE session_id = ?").get(s);

test("auto no-show after the teacher waited 14 minutes; a late student clears it", async () => {
  const DB = setup(), env = { DB };
  await recordJoin(env, 10, -1, true, Date.now() - 18 * 60000);
  await recordJoin(env, 11, -1, true, Date.now() - 5 * 60000);
  assert.equal(await autoNoShows(env), 1);
  assert.deepEqual({ ...mark(DB, 10) }, { mark: "no_show", auto: 1 });
  assert.equal(mark(DB, 11), undefined); // not 14 minutes yet
  await recordJoin(env, 10, 2, false);
  assert.equal(mark(DB, 10), undefined);
  assert.equal(await autoNoShows(env), 0); // the student came
});

test("teacher marks the student absent and can undo it", async () => {
  const DB = setup(), env = { DB };
  let r = await handleClassLog(req("/api/teach/glimpse/10/absent", ADMIN, { absent: true }), env);
  assert.equal(r.status, 200);
  assert.deepEqual({ ...mark(DB, 10) }, { mark: "no_show", auto: 0 });
  r = await handleClassLog(req("/api/teach/glimpse/10", ADMIN), env);
  assert.equal((await r.json()).session.absent, true);
  await handleClassLog(req("/api/teach/glimpse/10/absent", ADMIN, { absent: false }), env);
  assert.equal(mark(DB, 10), undefined);
});

test("bug reports: anyone logged in reports, only the admin lists and updates", async () => {
  const DB = setup(), env = { DB };
  let r = await handleBugs(req("/api/bugs", STU, { title: "Homework page blank", severity: "high", page: "/portal#/homework" }), env);
  assert.equal(r.status, 200);
  assert.equal((await handleBugs(req("/api/admin/bugs", STU), env)).status, 403);
  r = await handleBugs(req("/api/admin/bugs", ADMIN), env);
  const d = await r.json();
  assert.equal(d.bugs.length, 1); assert.equal(d.bugs[0].reporter, "Asha"); assert.equal(d.bugs[0].severity, "high");
  await handleBugs(req("/api/admin/bugs/" + d.bugs[0].id, ADMIN, { status: "fixed", note: "Fixed in PR" }), env);
  assert.equal(DB.raw.prepare("SELECT status FROM bug_reports").get().status, "fixed");
});
