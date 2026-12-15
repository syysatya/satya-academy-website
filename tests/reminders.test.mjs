// Upcoming-class reminders and phone/desktop alerts (cloudflare/reminders.ts, 0047_class_reminders.sql).
// Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash, createPublicKey, verify } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";

register("./helpers/ts-resolve.mjs", import.meta.url);
const { classReminders, adminDailySummary } = await import("../cloudflare/reminders.ts");
const { handleNotifications } = await import("../cloudflare/notifications.ts");
const iso = (min) => new Date(Date.now() + min * 60000).toISOString();
const sha = (s) => createHash("sha256").update(s).digest("hex");

function setup() {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES
      (1, 'satya', 'Satya', 'admin', 'x', 'y'), (2, 'asha', 'Asha', 'student', 'x', 'y'), (3, 'ravi', 'Ravi', 'student', 'x', 'y');
    INSERT INTO teachers (id, username, display_name) VALUES (7, 'sa_mohana', 'Mohana');
    INSERT INTO calendar_sources (calendar_id, name) VALUES ('cal1', 'Asha'), ('cal2', 'Ravi');
    UPDATE calendar_sources SET teacher_id = 7 WHERE calendar_id = 'cal2';
    INSERT INTO calendar_students (calendar_id, user_id) VALUES ('cal1', 2), ('cal2', 3);
    INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at) VALUES
      (10, 'cal1', 'e1', 'AP Calculus', '${iso(55)}', '${iso(115)}'),
      (11, 'cal2', 'e2', 'SAT Math', '${iso(10)}', '${iso(70)}'),
      (12, 'cal1', 'e3', 'Cancelled class', '${iso(12)}', '${iso(72)}'),
      (13, 'cal1', 'e4', 'Later', '${iso(300)}', '${iso(360)}');`);
  return DB;
}
const notes = (DB) => DB.raw.prepare("SELECT user_id, title, link FROM notifications ORDER BY id").all();
const tnotes = (DB) => DB.raw.prepare("SELECT teacher_id, title FROM teacher_notifications ORDER BY id").all();

test("1 hour and 15 minute reminders go to students, the teacher or the admin, once each", async () => {
  const DB = setup(), env = { DB };
  await classReminders(env);
  const n = notes(DB);
  assert.deepEqual(n.map((r) => r.user_id).sort(), [1, 2, 3]); // Asha + admin (class 10, no teacher set), Ravi (class 11)
  assert.match(n.find((r) => r.user_id === 2).title, /AP Calculus starts in 1 hour/);
  assert.match(n.find((r) => r.user_id === 3).title, /SAT Math starts in 10 minutes/);
  assert.equal(n.find((r) => r.user_id === 3).link, "/class-board?c=11");
  assert.deepEqual(tnotes(DB).map((r) => r.teacher_id), [7]); // Mohana teaches class 11
  await classReminders(env); // a second run sends nothing new
  assert.equal(notes(DB).length, 3); assert.equal(tnotes(DB).length, 1);
});

test("a student who cancelled on the site gets no reminder", async () => {
  const DB = setup();
  DB.raw.exec("INSERT INTO class_attendance (session_id, user_id, mark) VALUES (11, 3, 'cancelled')");
  await classReminders({ DB });
  assert.ok(!notes(DB).some((r) => r.user_id === 3));
});

test("admin daily summary lists the next 24 hours, once a day", async () => {
  const DB = setup();
  await adminDailySummary({ DB }); await adminDailySummary({ DB });
  const n = notes(DB).filter((r) => r.user_id === 1);
  assert.equal(n.length, 1);
  assert.match(n[0].title, /3 classes in the next 24 hours/); // the cancelled one is left out
});

test("teacher accounts read their own reminders from the bell", async () => {
  const DB = setup(), TOK = "a".repeat(64);
  DB.raw.exec(`UPDATE teachers SET password_hash = 'h' WHERE id = 7; INSERT INTO teacher_sessions (token_hash, teacher_id, expires_at) VALUES ('${sha(TOK)}', 7, datetime('now', '+1 day'));`);
  await classReminders({ DB });
  const r = await handleNotifications(new Request("https://x.test/api/notifications", { headers: { Cookie: "sa_teacher=" + TOK } }), { DB });
  const d = await r.json();
  assert.equal(d.unread, 1); assert.match(d.notifications[0].title, /SAT Math/);
});

test("alerts are sent to subscribed devices with a signed VAPID header, and dead devices are dropped", async () => {
  const DB = setup();
  DB.raw.exec(`INSERT INTO push_subscriptions (endpoint, who) VALUES ('https://push.example/a', 'u:2'), ('https://push.example/gone', 'u:3'), ('https://push.example/t', 't:7');`);
  const calls = [], real = globalThis.fetch;
  globalThis.fetch = async (url, init) => { calls.push([url, init.headers.Authorization]); return new Response(null, { status: url.endsWith("gone") ? 410 : 201 }); };
  try { await classReminders({ DB }); } finally { globalThis.fetch = real; }
  assert.deepEqual(calls.map((c) => c[0]).sort(), ["https://push.example/a", "https://push.example/gone", "https://push.example/t"]);
  const [, jwt, k] = calls[0][1].match(/^vapid t=([\w-]+\.[\w-]+\.[\w-]+), k=([\w-]+)$/), [h, c, sg] = jwt.split(".");
  const raw = Buffer.from(k, "base64url"), pk = createPublicKey({ key: { kty: "EC", crv: "P-256", x: raw.subarray(1, 33).toString("base64url"), y: raw.subarray(33).toString("base64url") }, format: "jwk" });
  assert.ok(verify("sha256", Buffer.from(h + "." + c), { key: pk, dsaEncoding: "ieee-p1363" }, Buffer.from(sg, "base64url")), "VAPID signature checks out");
  assert.equal(JSON.parse(Buffer.from(c, "base64url")).aud, "https://push.example");
  assert.equal(DB.raw.prepare("SELECT COUNT(*) AS n FROM push_subscriptions").get().n, 2);
  assert.match(JSON.parse(DB.raw.prepare("SELECT value FROM app_settings WHERE key = 'vapid_keys'").get().value).pub, /^B[\w-]{86}$/); // key made once, kept
});
