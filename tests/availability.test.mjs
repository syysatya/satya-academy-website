// Teacher availability (cloudflare/availability.ts, 0033_teacher_availability.sql). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleAvailability } = await import("../cloudflare/availability.ts");
const { handleReschedule } = await import("../cloudflare/reschedule.ts");
const { freeSlots, HOUR, DAY } = await import("../cloudflare/reschedule-slots.ts");

const ADMIN = "a".repeat(64), STU = "b".repeat(64), MOH = "c".repeat(64);
const sha = (s) => createHash("sha256").update(s).digest("hex");
const iso = (ms) => new Date(ms).toISOString();
// Every day 00:00-24:00 in UTC for Mohana: any hour is inside her weekly hours.
const allDay = { tz: "UTC", days: Array.from({ length: 7 }, () => [[0, 1440]]) };

function setup() {
  const DB = makeD1(), h = Math.ceil(Date.now() / HOUR) * HOUR;
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'satya', 'Satya', 'admin', 'x', 'y'), (2, 'asha', 'Asha', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 1, datetime('now', '+1 day')), ('${sha(STU)}', 2, datetime('now', '+1 day'));
    INSERT INTO teachers (id, display_name, user_id, must_change_password) VALUES (1, 'Satya', 1, 0);
    INSERT INTO teachers (id, display_name, username, must_change_password, password_hash) VALUES (2, 'Mohana', 'sa_mohana', 0, 'x');
    INSERT INTO teacher_sessions (token_hash, teacher_id, expires_at) VALUES ('${sha(MOH)}', 2, datetime('now', '+1 day'));
    INSERT INTO calendar_sources (calendar_id, name, teacher_id) VALUES ('calA', 'Asha Math', 2);
    INSERT INTO calendar_students (calendar_id, user_id) VALUES ('calA', 2);
    INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at) VALUES
      (10, 'calA', 'e1', 'Asha class', '${iso(h + 3 * DAY)}', '${iso(h + 3 * DAY + HOUR)}'),
      (11, 'calA', 'e2', 'Asha class', '${iso(h + 5 * DAY)}', '${iso(h + 5 * DAY + HOUR)}');`);
  return { DB, h };
}
async function call(DB, fn, method, path, body, cookie) {
  const init = { method, headers: cookie ? { Cookie: cookie } : {} };
  if (body !== undefined) { init.headers["Content-Type"] = "application/json"; init.body = JSON.stringify(body); }
  const res = await fn(new Request("https://satyaacademy.org" + path, init), { DB });
  return { status: res.status, body: await res.json() };
}
const moh = `sa_teacher=${MOH}`, stu = `sa_session=${STU}`, admin = `sa_session=${ADMIN}`;

test("extra hours open slots outside the weekly hours", () => {
  const now = Date.parse("2026-12-08T00:00:00Z"), none = { tz: "UTC", days: [[], [], [], [], [], [], []] };
  const extra = [[Date.parse("2026-12-10T10:00:00Z"), Date.parse("2026-12-10T12:00:00Z")]];
  assert.deepEqual(freeSlots({ nowMs: now, hours: none, busy: [], held: [], current: [0, 0], extra }).map(iso),
    ["2026-12-10T10:00:00.000Z", "2026-12-10T11:00:00.000Z"]);
  assert.equal(freeSlots({ nowMs: now, hours: none, busy: [], held: [], current: [0, 0] }).length, 0);
});

test("a teacher sets hours and time off; the student sees only that teacher's free times", async () => {
  const { DB, h } = setup();
  // No hours yet: the student can't pick a time.
  assert.equal((await call(DB, handleReschedule, "GET", "/api/student/classes/11/slots", undefined, stu)).status, 409);
  assert.equal((await call(DB, handleAvailability, "POST", "/api/teach/availability", { hours: allDay }, moh)).status, 200);
  const off = await call(DB, handleAvailability, "POST", "/api/teach/availability/changes", { kind: "off", start: iso(h + 3 * DAY - HOUR), end: iso(h + 4 * DAY) }, moh);
  assert.equal(off.status, 200);
  assert.equal(off.body.lockedClasses, 1, "the booked class inside the time off stays booked");
  const slots = (await call(DB, handleReschedule, "GET", "/api/student/classes/11/slots", undefined, stu)).body.slots.map(Date.parse);
  assert.ok(slots.length > 100, "free all day in UTC");
  assert.ok(!slots.some((s) => s >= h + 3 * DAY - HOUR && s < h + 4 * DAY), "nothing inside the time off");
  assert.ok(!slots.includes(h + 5 * DAY), "not on top of the class itself");
  assert.ok(slots.every((s) => s >= Date.now() + DAY), "24-hour lead time");
  // The admin's own busy times (Google script) do not block Mohana's students.
  DB.raw.exec(`INSERT INTO app_settings (key, value) VALUES ('teacher_busy', '[[${h + 2 * DAY},${h + 2 * DAY + HOUR}]]') ON CONFLICT(key) DO UPDATE SET value = excluded.value`);
  const again = (await call(DB, handleReschedule, "GET", "/api/student/classes/11/slots", undefined, stu)).body.slots.map(Date.parse);
  assert.ok(again.includes(h + 2 * DAY));
});

test("admin sees a teacher's week; teachers can't use the admin view; teachers delete only their own changes", async () => {
  const { DB, h } = setup();
  await call(DB, handleAvailability, "POST", "/api/teach/availability", { hours: allDay }, moh);
  const c = await call(DB, handleAvailability, "POST", "/api/teach/availability/changes", { kind: "extra", start: iso(h + DAY), end: iso(h + DAY + 2 * HOUR), note: "Sat" }, moh);
  const list = await call(DB, handleAvailability, "GET", "/api/admin/availability", undefined, admin);
  assert.deepEqual(list.body.teachers.map((t) => t.name), ["Satya", "Mohana"]);
  const week = await call(DB, handleAvailability, "GET", "/api/admin/availability/2", undefined, admin);
  assert.equal(week.status, 200);
  assert.equal(week.body.hours.tz, "UTC");
  assert.equal(week.body.classes.length, 2);
  assert.equal(week.body.changes[0].kind, "extra");
  assert.equal((await call(DB, handleAvailability, "GET", "/api/admin/availability", undefined, moh)).status, 403);
  assert.equal((await call(DB, handleAvailability, "POST", "/api/teach/availability", { hours: { tz: "Nowhere/X", days: [] } }, moh)).status, 400);
  assert.equal((await call(DB, handleAvailability, "POST", `/api/teach/availability/changes/${c.body.id}/delete`, {}, admin)).status, 404, "the admin's teacher row is not Mohana");
  assert.equal((await call(DB, handleAvailability, "POST", `/api/teach/availability/changes/${c.body.id}/delete`, {}, moh)).status, 200);
});

test("the admin's hours fall back to the old teaching-hours setting", async () => {
  const { DB } = setup();
  DB.raw.exec(`INSERT INTO app_settings (key, value) VALUES ('teacher_hours', '${JSON.stringify(allDay)}') ON CONFLICT(key) DO UPDATE SET value = excluded.value`);
  const week = await call(DB, handleAvailability, "GET", "/api/admin/availability/1", undefined, admin);
  assert.equal(week.body.hours.tz, "UTC");
  assert.equal(week.body.teacher.isAdmin, true);
});

test("the admin's linked calendar is busy even when it was set to 'Not counted'", async () => {
  const { DB, h } = setup();
  const { slotContext } = await import("../cloudflare/availability.ts");
  const at = (d, n = 0) => iso(h + d * DAY + n * HOUR);
  DB.raw.exec(`INSERT INTO calendar_sources (calendar_id, name, ignored, availability) VALUES ('cy', 'Code Young', 0, 0), ('own', 'Demos', 0, 0);
    INSERT INTO calendar_students (calendar_id, user_id) VALUES ('cy', 2);
    INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at, gcal_status) VALUES
      (20, 'cy', 'c1', 'Code Young', '${at(2)}', '${at(2, 1)}', 'confirmed'), (21, 'cy', 'c2', 'Code Young', '${at(4)}', '${at(4, 1)}', 'cancelled'),
      (22, 'own', 'c3', 'Demo', '${at(6)}', '${at(6, 1)}', 'confirmed');
    INSERT INTO app_settings (key, value) VALUES ('teacher_busy', '[]'), ('teacher_busy_synced_at', '${new Date().toISOString()}');`);
  const starts = (await slotContext(DB, 1, Date.now())).busy.map((b) => b[0]);
  assert.ok(starts.includes(h + 2 * DAY), "the linked class is busy");
  assert.ok(!starts.includes(h + 4 * DAY), "a cancelled class is free again");
  assert.ok(!starts.includes(h + 6 * DAY), "an unlinked calendar keeps its own setting");
  assert.ok(!starts.includes(h + 3 * DAY), "another teacher's class does not block the admin");
});

test("the Google script is asked for busy times of the admin's linked calendars", async () => {
  const { DB } = setup();
  const { handleClasses } = await import("../cloudflare/classes.ts");
  DB.raw.exec(`INSERT INTO calendar_sources (calendar_id, name, ignored, availability) VALUES ('cy', 'Code Young', 0, 0), ('demo', 'Demos', 0, 0), ('pers', 'Personal', 1, 1), ('ign', 'Old', 1, 0);
    UPDATE calendar_sources SET availability = 0 WHERE calendar_id = 'calA';
    INSERT INTO calendar_students (calendar_id, user_id) VALUES ('cy', 2), ('ign', 2);`);
  const key = (await call(DB, handleClasses, "POST", "/api/admin/classes/sync-key", {}, admin)).body.key;
  const res = await handleClasses(new Request("https://satyaacademy.org/api/calendar-sync/calendars", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + key, "X-Sync-Key": key }, body: JSON.stringify({ calendars: [] }) }), { DB });
  assert.equal(res.status, 200);
  assert.deepEqual((await res.json()).availability.sort(), ["cy", "pers"]);
});
