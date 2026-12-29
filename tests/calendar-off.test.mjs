// Switched-off students: their calendars are ignored and free up time (cloudflare/calendar-off.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handlePlatform } = await import("../cloudflare/platform.ts");
const { handleClasses } = await import("../cloudflare/classes.ts");
const { handleTeachers } = await import("../cloudflare/teachers.ts");
const { handleStudentManage } = await import("../cloudflare/student-manage.ts");
const { studentBalance } = await import("../cloudflare/payments.ts");

const ADMIN = "a".repeat(64), KEY = "k".repeat(64), sha = (s) => createHash("sha256").update(s).digest("hex");
function setup() {
  const DB = makeD1(), h = (n) => new Date(Date.now() + n * 3600e3).toISOString();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt, active) VALUES (1, 'satya', 'Satya', 'admin', 'x', 'y', 1),
      (2, 'adhvik', 'Adhvik', 'student', 'x', 'y', 1), (3, 'ravi', 'Ravi', 'student', 'x', 'y', 1), (4, 'old', 'Old', 'student', 'x', 'y', 0);
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 1, datetime('now', '+1 day'));
    INSERT INTO teachers (id, display_name, user_id, must_change_password, pay_per_class) VALUES (1, 'Satya', 1, 0, 300);
    INSERT INTO app_settings (key, value) VALUES ('calendar_sync_key_hash', '${sha(KEY)}');
    INSERT INTO calendar_sources (calendar_id, name) VALUES ('A', 'Adhvik Math'), ('G', 'Group'), ('O', 'Old Math'), ('P', 'Preply');
    INSERT INTO calendar_students (calendar_id, user_id) VALUES ('A', 2), ('G', 2), ('G', 3), ('O', 4);
    INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at) VALUES (10, 'A', 'e1', 'Math', '${h(-0.02)}', '${h(-0.01)}');`);
  const call = async (fn, path, body) => { const r = await fn(new Request("https://satyaacademy.org" + path, { method: body ? "POST" : "GET", headers: { Cookie: `sa_session=${ADMIN}`, "Content-Type": "application/json" }, body: body && JSON.stringify(body) }), { DB }); return { status: r.status, body: await r.json() }; };
  const cal = (id) => ({ ...DB.raw.prepare("SELECT ignored, availability FROM calendar_sources WHERE calendar_id = ?").get(id) });
  const linked = (id) => DB.raw.prepare("SELECT user_id FROM calendar_students WHERE calendar_id = ? ORDER BY user_id").all(id).map((r) => r.user_id);
  const active = (id, on) => call(handlePlatform, `/api/admin/students/${id}/active`, { active: on });
  return { DB, call, cal, linked, active };
}
const OFF = { ignored: 1, availability: 0 }, ON = { ignored: 0, availability: 1 };

test("switching off frees and ignores the student's own calendar; a group waits for its last student; switching on brings it back", async () => {
  const { cal, active } = setup();
  assert.equal((await active(2, false)).status, 200);
  assert.deepEqual(cal("A"), OFF); assert.deepEqual(cal("G"), ON); assert.deepEqual(cal("P"), ON, "calendars with no students are left alone");
  await active(3, false); assert.deepEqual(cal("G"), OFF);
  await active(2, true); assert.deepEqual(cal("A"), ON); assert.deepEqual(cal("G"), ON);
});

test("students switched off earlier are handled when Classes opens, and a later manual change is kept", async () => {
  const { DB, call, cal, active } = setup();
  const ov = await call(handleClasses, "/api/admin/classes/overview"); assert.deepEqual(cal("O"), OFF);
  assert.equal(ov.body.calendars.find((c) => c.id === "O").studentsOff, true);
  await call(handleClasses, "/api/admin/classes/calendar", { calendarId: "O", studentIds: [], ignored: false, availability: true });
  await call(handleClasses, "/api/admin/classes/overview"); assert.deepEqual(cal("O"), ON);
  DB.raw.exec("UPDATE calendar_sources SET ignored = 1 WHERE calendar_id = 'A'"); // ignored by hand before
  await active(2, false); await active(2, true); assert.deepEqual(cal("A"), { ignored: 1, availability: 1 }, "back exactly as it was");
});

test("saving a calendar keeps the link of a switched-off student who is not in the list", async () => {
  const { call, linked, active, cal } = setup(); await active(2, false);
  await call(handleClasses, "/api/admin/classes/calendar", { calendarId: "G", studentIds: [], ignored: false });
  assert.deepEqual(linked("G"), [2]);
  assert.equal((await call(handleStudentManage, "/api/admin/students/3/calendar", { calendarId: "A", linked: true })).status, 200);
  assert.deepEqual(linked("A"), [2, 3]); assert.deepEqual(cal("A"), ON, "the calendar is used again for another student");
});

test("classes already taught still count for the teacher's earnings", async () => {
  const { DB, call, active } = setup(); const paid = async () => JSON.stringify((await call(handleTeachers, "/api/teach/earnings")).body);
  const before = await paid(); assert.match(before, /"id":10/);
  await active(2, false); assert.equal(await paid(), before);
  DB.raw.exec("DELETE FROM app_settings WHERE key LIKE 'calendar_off:%'"); assert.doesNotMatch(await paid(), /"id":10/, "ignored by hand: not counted, as before");
  await studentBalance(DB, 2);
});

test("the attendance list names each class's teacher (a calendar with none is the admin's)", async () => {
  const { DB, call } = setup(), at = (n) => new Date(Date.now() + n * 3600e3).toISOString();
  DB.raw.exec(`INSERT INTO teachers (id, display_name) VALUES (2, 'Hina'); UPDATE calendar_sources SET teacher_id = 2 WHERE calendar_id = 'G';
    INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at) VALUES (11, 'G', 'e2', 'SAT Math', '${at(-3)}', '${at(-2)}');`);
  const { body } = await call(handleClasses, "/api/admin/classes");
  assert.deepEqual([...new Set(body.classes.map((c) => c.title + ": " + c.teacherName))].sort(), ["Math: Satya", "SAT Math: Hina"]);
});
