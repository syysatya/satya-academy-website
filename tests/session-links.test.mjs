// Admin -> Sessions invite links. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleSessionLinks, classLinkKey } = await import("../cloudflare/session-links.ts");
const ADMIN = "a".repeat(64), sha = (s) => createHash("sha256").update(s).digest("hex");
test("admin gets teacher, per-student and admin links for upcoming classes", async () => {
  const DB = makeD1(), at = (h) => new Date(Date.now() + h * 3600000).toISOString();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'satya', 'Satya', 'admin', 'x', 'y'), (2, 'asha', 'Asha', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 1, datetime('now', '+1 day'));
    INSERT INTO teachers (id, username, display_name) VALUES (7, 'gh', 'Ghaziya'); INSERT INTO teacher_availability (teacher_id, hours) VALUES (7, '{"tz":"Asia/Dubai","days":[]}');
    INSERT INTO calendar_sources (calendar_id, name, teacher_id) VALUES ('calA', 'Asha Math', 7); INSERT INTO calendar_students (calendar_id, user_id) VALUES ('calA', 2);
    INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at) VALUES (10, 'calA', 'e1', 'Asha Math', '${at(2)}', '${at(3)}'), (11, 'calA', 'e2', 'Old', '${at(-30)}', '${at(-29)}');
    INSERT INTO trial_requests (id, parent_name, email, phone, student_name, grade, subject, curriculum, demo_at, demo_minutes) VALUES (4, 'P', 'p@x.com', '+1 555', 'Riya', '8', 'Algebra', '', '${at(5)}', 30);`);
  const env = { DB, TURNSTILE_SECRET: "s" };
  const r = await handleSessionLinks(new Request("https://x/api/admin/sessions", { headers: { Cookie: `sa_session=${ADMIN}` } }), env);
  const d = await r.json();
  assert.equal(d.sessions.length, 2);
  const demo = d.sessions[1]; assert.equal(demo.demo, true); assert.match(demo.links.students[0].url, /^https:\/\/x\/demo\/4-[0-9a-f]{12}$/);
  assert.equal(d.sessions[0].links.admin, "https://x/class-board?c=10&as=admin");
  assert.equal(d.sessions[0].links.students[0].url, `https://x/class-board?c=10&u=2&k=${await classLinkKey(env, 10, 2)}`);
  assert.deepEqual([d.sessions[0].teacher, d.sessions[0].teacherTz, demo.teacherTz], ["Ghaziya", "Asia/Dubai", ""]);
  assert.equal(d.sessions[0].calendar, "Asha Math"); assert.equal(typeof d.sessions[0].links.students[0].tz, "string");
  assert.equal((await handleSessionLinks(new Request("https://x/api/admin/sessions"), env)).status, 403);
});
