// Enrollment forms (cloudflare/enroll.ts, enroll-logic.ts, 0059_enrollment_forms.sql). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleEnroll } = await import("../cloudflare/enroll.ts");
const { checkEnrollment } = await import("../cloudflare/enroll-logic.ts");

const ADMIN = "a".repeat(64), sha = (s) => createHash("sha256").update(s).digest("hex"), admin = `sa_session=${ADMIN}`;
async function call(DB, method, path, body, cookie) {
  const init = { method, headers: cookie ? { Cookie: cookie } : {} };
  if (body !== undefined) { init.headers["Content-Type"] = "application/json"; init.body = JSON.stringify(body); }
  const res = await handleEnroll(new Request("https://test.example" + path, init), { DB });
  const t = await res.text(); return { status: res.status, body: t ? JSON.parse(t) : null };
}
const form = (o = {}) => ({ timeZone: "America/New_York", preferredTimes: "Mon, Wed 6 pm", agreeTerms: true, recordingConsent: true,
  student: { name: "Aarav K", grade: "Grade 11", targetScore: "750" }, parent: { name: "Priya K", relation: "Mother", email: "priya@example.com", phone: "+1 555 123 4567" }, ...o });

test("form checks", () => {
  assert.equal(checkEnrollment(form(), "SAT Math").ok, true);
  assert.match(checkEnrollment(form({ agreeTerms: false }), "SAT Math").error, /terms/);
  assert.match(checkEnrollment(form({ recordingConsent: false }), "SAT Math").error, /recording/);
  assert.match(checkEnrollment(form({ timeZone: "Mars/Base" }), "SAT Math").error, /time zone/);
});

test("admin makes a link, parent fills it in, admin marks it done", async () => {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'satya', 'Satya', 'admin', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 1, datetime('now', '+1 day'));`);
  assert.equal((await call(DB, "POST", "/api/admin/enrollments", { course: "SAT Math" })).status, 401, "admin only");
  const made = await call(DB, "POST", "/api/admin/enrollments", { course: "SAT Math", leadName: "Priya" }, admin);
  assert.ok(made.body.link.startsWith("https://test.example/enroll?t="), "link opens on the same site");
  const tk = made.body.link.split("t=")[1];
  assert.equal((await call(DB, "GET", `/api/enrollment/${tk}`)).body.course, "SAT Math");
  assert.equal((await call(DB, "POST", `/api/enrollment/${tk}`, form({ agreeTerms: false }))).status, 400);
  assert.equal((await call(DB, "POST", `/api/enrollment/${tk}`, form())).status, 200);
  let list = (await call(DB, "GET", "/api/admin/enrollments", undefined, admin)).body.forms;
  assert.equal(list[0].status, "filled"); assert.equal(list[0].answers.student.targetScore, "750");
  await call(DB, "POST", `/api/admin/enrollments/${list[0].id}`, { status: "done" }, admin);
  assert.equal((await call(DB, "GET", `/api/enrollment/${tk}`)).body.done, true);
  assert.equal((await call(DB, "POST", `/api/enrollment/${tk}`, form())).status, 409, "a done form can't be changed");
  assert.equal((await call(DB, "GET", `/api/enrollment/${"0".repeat(40)}`)).status, 404);
});
