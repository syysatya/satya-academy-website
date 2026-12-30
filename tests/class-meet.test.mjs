// Join links for classes (cloudflare/classes.ts, 0017_class_meet_link.sql).
// Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";

register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleClasses, meetLink } = await import("../cloudflare/classes.ts");
const KEY = "c".repeat(64), STU = "b".repeat(64);
const sha = (s) => createHash("sha256").update(s).digest("hex");

test("meetLink keeps only video-call links", () => {
  assert.equal(meetLink("https://meet.google.com/ngy-omhh-vsc"), "https://meet.google.com/ngy-omhh-vsc");
  assert.equal(meetLink("https://us02web.zoom.us/j/123"), "https://us02web.zoom.us/j/123");
  assert.equal(meetLink("javascript:alert(1)"), "");
  assert.equal(meetLink("https://evil.example/meet.google.com"), "");
  assert.equal(meetLink(undefined), "");
});

test("sync stores the link; students never get it (Meet is a teacher-unlocked backup on the board), Join opens within a day", async () => {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (2, 'asha', 'Asha', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(STU)}', 2, datetime('now', '+1 day'));
    INSERT INTO app_settings (key, value) VALUES ('calendar_sync_key_hash', '${sha(KEY)}');
    INSERT INTO calendar_sources (calendar_id, name) VALUES ('cal1', 'Asha');
    INSERT INTO calendar_students (calendar_id, user_id) VALUES ('cal1', 2);`);
  const env = { DB };
  const iso = (min) => new Date(Date.now() + min * 60000).toISOString();
  const events = [
    { id: "a", status: "confirmed", title: "Soon", start: iso(10), end: iso(70), meetUrl: "https://meet.google.com/aaa-bbbb-ccc" },
    { id: "b", status: "confirmed", title: "Later", start: iso(3 * 1440), end: iso(3 * 1440 + 60), meetUrl: "https://meet.google.com/ddd-eeee-fff" },
  ];
  const res = await handleClasses(new Request("https://satyaacademy.org/api/calendar-sync/events", { method: "POST",
    headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ calendarId: "cal1", from: iso(-1440), to: iso(10 * 1440), events }) }), env);
  assert.equal(res.status, 200, JSON.stringify(await res.clone().json()));
  const st = await handleClasses(new Request("https://satyaacademy.org/api/student/classes", { headers: { Cookie: `sa_session=${STU}` } }), env);
  const { classes } = await st.json();
  assert.equal(classes.find((c) => c.title === "Soon").meetUrl, undefined);
  assert.equal(classes.find((c) => c.title === "Soon").joinable, true);
  assert.equal(classes.find((c) => c.title === "Later").joinable, undefined);
  const stored = DB.raw.prepare("SELECT meet_url FROM class_sessions WHERE event_id = 'a'").get();
  assert.equal(stored.meet_url, "https://meet.google.com/aaa-bbbb-ccc");
});

test("a class marked Cancelled and then moved in Google Calendar is on again; other marks stay", async () => {
  const DB = makeD1(), env = { DB }, iso = (min) => new Date(Date.now() + min * 60000).toISOString();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (2, 'asha', 'Asha', 'student', 'x', 'y'); INSERT INTO app_settings (key, value) VALUES ('calendar_sync_key_hash', '${sha(KEY)}');
    INSERT INTO calendar_sources (calendar_id, name) VALUES ('cal1', 'Asha'); INSERT INTO calendar_students (calendar_id, user_id) VALUES ('cal1', 2);`);
  const send = (events) => handleClasses(new Request("https://satyaacademy.org/api/calendar-sync/events", { method: "POST", headers: { Authorization: `Bearer ${KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ calendarId: "cal1", from: iso(-5 * 1440), to: iso(10 * 1440), events }) }), env);
  const ev = (id, m) => ({ id, status: "confirmed", title: id, start: iso(m), end: iso(m + 60) }), a = ev("mv1", -2000), b = ev("mv2", -2100), c = ev("mv3", 2000);
  assert.deepEqual(await (await send([a, b, c])).json(), { ok: true, saved: 3, changed: 4 });
  const id = (e) => DB.raw.prepare("SELECT id FROM class_sessions WHERE event_id = ?").get(e).id, marks = () => DB.raw.prepare("SELECT s.event_id AS e FROM class_attendance a JOIN class_sessions s ON s.id = a.session_id WHERE s.event_id LIKE 'mv%' ORDER BY 1").all().map((r) => r.e);
  const uid = DB.raw.prepare("SELECT id FROM users WHERE role = 'student' LIMIT 1").get().id;
  for (const e of ["mv1", "mv2", "mv3"]) DB.raw.prepare("INSERT INTO class_attendance (session_id, user_id, mark) VALUES (?, ?, 'cancelled')").run(id(e), uid);
  await send([a, b, { ...c, title: "renamed" }]); assert.deepEqual(marks(), ["mv1", "mv2", "mv3"], "a new name is not a move");
  await send([ev("mv1", 3000), ev("mv2", -1900), c]); assert.deepEqual(marks(), ["mv2", "mv3"], "only the class moved to a coming time");
});
