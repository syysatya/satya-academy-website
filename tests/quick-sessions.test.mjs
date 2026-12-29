// Admin -> Sessions -> Create session. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const Q = await import("../cloudflare/quick-sessions.ts");
const { handleSessionLinks } = await import("../cloudflare/session-links.ts");
const { handleTeachers } = await import("../cloudflare/teachers.ts");
const { handleReschedule } = await import("../cloudflare/reschedule.ts");
const { payLines, payTeachers } = await import("../cloudflare/pay.ts");
const { isDemoTitle } = await import("../cloudflare/trials.ts");
const ADMIN = "a".repeat(64), TEACH = "b".repeat(64), sha = (s) => createHash("sha256").update(s).digest("hex");
const day = (n) => new Date(Date.now() + n * 86400000).toISOString().slice(0, 10);
function setup(extra = {}) {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'satya', 'Satya', 'admin', 'x', 'y'), (2, 'asha', 'Asha', 'student', 'x', 'y'), (3, 'ben', 'Ben', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 1, datetime('now', '+1 day'));
    INSERT INTO teachers (id, username, display_name, pay_per_class) VALUES (7, 'gh', 'Ghaziya', 650); INSERT INTO teachers (id, username, display_name, user_id) VALUES (8, 'satya', 'Satya', 1);
    INSERT INTO teacher_sessions (token_hash, teacher_id, expires_at) VALUES ('${sha(TEACH)}', 7, datetime('now', '+1 day'));
    INSERT INTO calendar_sources (calendar_id, name, teacher_id, pay_rate) VALUES ('calA', 'Asha English', 7, 700); INSERT INTO calendar_students VALUES ('calA', 2); INSERT INTO billing_rates VALUES ('calA', 1200);`);
  const env = { DB, TURNSTILE_SECRET: "s", ...extra };
  const call = async (h, path, body, cookie = `sa_session=${ADMIN}`) => { const r = await h(new Request("https://x" + path, { method: body ? "POST" : "GET", headers: { Cookie: cookie, "Content-Type": "application/json" }, body: body && JSON.stringify(body) }), env); return { status: r.status, ...(await r.json()) }; };
  return { DB, env, call, make: (b) => call(Q.handleQuickSessions, "/api/admin/sessions/new", { kind: "class", teacherId: 7, studentIds: [2], date: day(2), time: "18:00", tz: "Asia/Kolkata", minutes: 60, ...b }) };
}
const all = (DB, q) => DB.raw.prepare(q).all();

test("clock times: India, and the same US time across daylight saving", () => {
  assert.equal(new Date(Q.wallToUtc("2026-12-30", "18:00", "Asia/Kolkata")).toISOString(), "2026-12-30T12:30:00.000Z");
  assert.deepEqual(Q.occurrences("2027-03-10", "19:00", "America/New_York", { days: [3], count: 2 }).map((x) => new Date(x).toISOString()), ["2027-03-11T00:00:00.000Z", "2027-03-17T23:00:00.000Z"]);
  assert.equal(Q.occurrences("2027-01-04", "10:00", "Asia/Kolkata", { days: [1, 3], until: "2027-01-13" }).length, 4);
});
test("training with only a teacher: on their dashboard, never paid or billed", async () => {
  const { DB, env, call, make } = setup();
  const r = await make({ kind: "training", studentIds: [], title: "" });
  assert.equal(r.count, 1);
  const s = all(DB, "SELECT * FROM class_sessions")[0]; assert.equal(s.title, "Training: Ghaziya"); assert.ok(isDemoTitle(s.title));
  const list = await call(handleSessionLinks, "/api/admin/sessions"); assert.deepEqual([list.sessions[0].site, list.sessions[0].series, list.sessions[0].teacher], [true, false, "Ghaziya"]);
  const t = await call(handleTeachers, "/api/teach/classes", null, `sa_teacher=${TEACH}`); assert.equal(t.classes?.length, 1); assert.equal(t.classes[0].needsLog, false);
  assert.equal(all(DB, "SELECT * FROM teacher_notifications").length, 1);
  DB.raw.exec("UPDATE class_sessions SET start_at = strftime('%Y-%m-%dT%H:%M:%fZ','now','-2 minutes'), end_at = strftime('%Y-%m-%dT%H:%M:%fZ','now','-1 minutes')");
  assert.equal((await payLines(DB, (await payTeachers(DB)).filter((x) => x.id === 7), "")).get(7).length, 0);
});
test("repeated class: keeps the usual rate and pay, reuses its calendar, cancels one or the rest", async () => {
  const { DB, call, make } = setup();
  const r = await make({ repeat: { days: [0, 1, 2, 3, 4, 5, 6], count: 5 } });
  assert.deepEqual([r.count, r.noRate], [5, false]);
  const cal = all(DB, "SELECT * FROM calendar_sources WHERE calendar_id LIKE 'site:%'"); assert.equal(cal.length, 1); assert.deepEqual([cal[0].pay_rate, cal[0].teacher_id], [700, 7]);
  await make({ time: "10:00" }); assert.equal(all(DB, "SELECT * FROM calendar_sources WHERE calendar_id LIKE 'site:%'").length, 1);
  const cancel = (id, following) => call(Q.handleQuickSessions, `/api/admin/sessions/${id}/cancel`, { following });
  assert.equal((await cancel(r.id + 1, false)).count, 1); assert.equal((await cancel(r.id + 2, true)).count, 3);
  assert.deepEqual(all(DB, "SELECT gcal_status AS g FROM class_sessions ORDER BY id").map((x) => x.g), ["confirmed", "cancelled", "removed", "removed", "removed", "confirmed"]);
});
test("clashes are reported first; wrong input and non-admins are refused", async () => {
  const { DB, call, make } = setup();
  await make({});
  assert.equal((await make({ time: "18:30", studentIds: [3] })).clashes.length, 1); // same teacher
  assert.equal((await make({ time: "18:30", teacherId: 8 })).clashes.length, 1); // same student
  assert.equal((await make({ time: "19:00" })).ok, true); // back to back is fine
  assert.equal((await make({ time: "18:30", studentIds: [3], force: true })).noRate, true);
  assert.equal((await make({ time: "05:00", teacherId: null })).ok, true); // "Me (admin)"
  for (const b of [{ studentIds: [] }, { date: day(-2) }, { date: "2027-02-30" }, { tz: "Mars/One" }, { repeat: { days: [], count: 3 } }, { repeat: { days: [1], count: 500 } }, { kind: "training", teacherId: 8, studentIds: [] }]) assert.equal((await make(b)).status, 400, JSON.stringify(b));
  assert.equal((await call(Q.handleQuickSessions, "/api/admin/sessions/options", null, "")).status, 403);
  DB.raw.exec("INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at) VALUES (90, 'calA', 'g', 'G', '2099-01-01T00:00:00.000Z', '2099-01-01T01:00:00.000Z')");
  assert.equal((await call(Q.handleQuickSessions, "/api/admin/sessions/90/cancel", {})).status, 409);
});
test("an approved time change moves a site session at once", async () => {
  const { DB, call, make } = setup(), r = await make({}), s = all(DB, "SELECT * FROM class_sessions")[0];
  DB.raw.exec(`INSERT INTO class_reschedule_requests (id, session_id, user_id, old_start_at, old_end_at, new_start_at, new_end_at) VALUES (5, ${r.id}, 2, '${s.start_at}', '${s.end_at}', '${day(4)}T10:00:00.000Z', '${day(4)}T11:00:00.000Z')`);
  assert.equal((await call(handleReschedule, "/api/admin/reschedule/5/approve", {})).ok, true);
  assert.equal(all(DB, "SELECT start_at AS s FROM class_sessions")[0].s, `${day(4)}T10:00:00.000Z`); assert.equal(all(DB, "SELECT status AS s FROM class_reschedule_requests")[0].s, "done");
});
test("test site: ids stay clear of the ones copied from the live site", async () => {
  const { DB, make } = setup({ LIVE_DB: {} }); await make({ repeat: { days: [0, 1, 2, 3, 4, 5, 6], count: 2 } });
  assert.deepEqual(all(DB, "SELECT id FROM class_sessions ORDER BY id").map((x) => x.id), [500000001, 500000002]);
});
