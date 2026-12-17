// Enrollment links (cloudflare/payments.ts enrollment part, enroll-logic.ts, 0059_enrollment.sql). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handlePayments } = await import("../cloudflare/payments.ts");
const { checkEnrollment, nextFreeName } = await import("../cloudflare/enroll-logic.ts");

const ADMIN = "a".repeat(64), sha = (s) => createHash("sha256").update(s).digest("hex"), admin = `sa_session=${ADMIN}`;
async function call(DB, method, path, body, cookie) {
  const init = { method, headers: cookie ? { Cookie: cookie } : {} };
  if (body !== undefined) { init.headers["Content-Type"] = "application/json"; init.body = JSON.stringify(body); }
  const res = await handlePayments(new Request("https://satyaacademy.org" + path, init), { DB });
  const t = await res.text(); return { status: res.status, body: t ? JSON.parse(t) : null };
}
const form = (o = {}) => ({ packageId: 0, timeZone: "America/New_York", preferredTimes: "Mon, Wed 6 pm", agreeTerms: true, recordingConsent: true,
  student: { name: "Aarav K", grade: "Grade 11", username: "aarav.k", password: "student123", targetScore: "750" },
  parent: { name: "Priya K", relation: "Mother", email: "priya@example.com", phone: "+1 555 123 4567", username: "priya.k", password: "parent123" }, ...o });

test("form checks", () => {
  assert.equal(checkEnrollment(form({ packageId: 5 }), [5], "SAT Math").ok, true);
  assert.match(checkEnrollment(form({ packageId: 6 }), [5], "SAT Math").error, /package/);
  assert.match(checkEnrollment(form({ packageId: 5, recordingConsent: false }), [5], "SAT Math").error, /recording/);
  assert.match(checkEnrollment(form({ packageId: 5, timeZone: "Mars/Base" }), [5], "SAT Math").error, /time zone/);
  const same = form({ packageId: 5 }); same.parent.username = "aarav.k";
  assert.match(checkEnrollment(same, [5], "SAT Math").error, /different usernames/);
  assert.equal(nextFreeName("aarav", (u) => ["aarav", "aarav2"].includes(u)), "aarav3");
});

test("enrollment link: form, payment, logins and classes", async () => {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'satya', 'Satya', 'admin', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 1, datetime('now', '+1 day'));`);
  const pk = DB.raw.prepare("SELECT id FROM packages WHERE subject = 'Test Prep & AP' AND classes = 12").get().id;
  const made = await call(DB, "POST", "/api/admin/payments/enrollments", { course: "SAT Math", currency: "USD", packageIds: [pk], expiresDays: 14 }, admin);
  assert.equal(made.status, 200); const tk = made.body.link.split("t=")[1];
  assert.equal((await call(DB, "GET", `/api/pay/${tk}`)).body.enrollFirst, true, "pay page sends the parent to the form first");
  assert.equal((await call(DB, "POST", `/api/pay/${tk}/start`)).status, 409);
  const g = await call(DB, "GET", `/api/enroll/${tk}`);
  assert.equal(g.body.course, "SAT Math"); assert.equal(g.body.packages[0].price, 204);
  const sent = await call(DB, "POST", `/api/enroll/${tk}`, form({ packageId: pk }));
  assert.equal(sent.status, 200, JSON.stringify(sent.body));
  const q = DB.raw.prepare("SELECT * FROM quotes WHERE token = ?").get(tk);
  assert.ok(q.total >= 204 && q.enroll_at); assert.ok(!String(q.enroll_data).includes("student123"), "passwords stored only as hashes");
  const listed = (await call(DB, "GET", "/api/admin/payments", undefined, admin)).body.quotes.find((x) => x.id === q.id);
  assert.equal(listed.enrollData.secrets, undefined, "admin never sees the hashes");
  // Someone takes the student username before the parent pays: a number is added.
  DB.raw.exec(`INSERT INTO users (username, display_name, role, password_hash, password_salt) VALUES ('aarav.k', 'Other', 'student', 'x', 'y')`);
  const paid = await call(DB, "POST", "/api/admin/payments/record", { quoteId: q.id, amount: q.total, currency: "USD", method: "bank" }, admin);
  assert.equal(paid.status, 200, JSON.stringify(paid.body));
  const st = DB.raw.prepare("SELECT * FROM users WHERE display_name = 'Aarav K'").get();
  assert.equal(st.username, "aarav.k2"); assert.equal(st.time_zone, "America/New_York"); assert.equal(st.must_change_password, 0);
  const par = DB.raw.prepare("SELECT p.* FROM parents p JOIN parent_students ps ON ps.parent_id = p.id WHERE ps.user_id = ?").get(st.id);
  assert.equal(par.username, "priya.k");
  const b = DB.raw.prepare("SELECT * FROM billing_students WHERE user_id = ?").get(st.id);
  assert.equal(b.currency, "USD"); assert.equal(b.price_tier, "Test Prep & AP"); assert.equal(b.prepaid, 1);
  assert.equal(DB.raw.prepare("SELECT SUM(classes) AS n FROM class_credits WHERE user_id = ?").get(st.id).n, 12);
  assert.ok(!String(DB.raw.prepare("SELECT enroll_data FROM quotes WHERE id = ?").get(q.id).enroll_data).includes("hash"), "hashes removed after the logins are made");
  assert.equal((await call(DB, "POST", `/api/enroll/${tk}`, form({ packageId: pk }))).status, 409, "a paid link can't be changed");
});
