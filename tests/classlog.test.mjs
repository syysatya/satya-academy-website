// Class logs / glimpses (cloudflare/classlog.ts, 0020_class_logs.sql). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleClassLog } = await import("../cloudflare/classlog.ts");
const { handleTeachers } = await import("../cloudflare/teachers.ts");
const { handleClasses } = await import("../cloudflare/classes.ts");

const ADMIN = "a".repeat(64), STU = "b".repeat(64), STU2 = "d".repeat(64);
const sha = (s) => createHash("sha256").update(s).digest("hex");
const iso = (h) => new Date(Date.now() + h * 3600e3).toISOString();
function setup() {
  const DB = makeD1();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'satya', 'Satya', 'admin', 'x', 'y'), (2, 'asha', 'Asha', 'student', 'x', 'y'), (3, 'ravi', 'Ravi', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADMIN)}', 1, datetime('now', '+1 day')), ('${sha(STU)}', 2, datetime('now', '+1 day')), ('${sha(STU2)}', 3, datetime('now', '+1 day'));
    INSERT INTO teachers (display_name, user_id, must_change_password) VALUES ('Satya', 1, 0);
    INSERT INTO courses (id, title, published) VALUES (2, 'AP Calculus AB', 1);
    INSERT INTO course_units (id, course_id, position, title) VALUES (1, 2, 1, 'Unit 1');
    INSERT INTO bank_skills (id, course_id, unit_id, title) VALUES (5, 2, 1, '1.6 Limits'), (6, 2, 1, '1.13 Continuity');
    INSERT INTO enrollments (user_id, course_id) VALUES (2, 2);
    INSERT INTO calendar_sources (calendar_id, name) VALUES ('calA', 'Asha Math'), ('calR', 'Ravi Math');
    INSERT INTO calendar_students (calendar_id, user_id) VALUES ('calA', 2), ('calR', 3);
    INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at) VALUES
      (10, 'calA', 'e1', 'Asha class', '${iso(-26)}', '${iso(-25)}'), (11, 'calA', 'e2', 'Later', '${iso(5)}', '${iso(6)}');`);
  return DB;
}
const env = (DB) => ({ DB, FILES: { put: async () => {}, delete: async () => {}, get: async () => ({ body: "PDF", httpMetadata: { contentType: "application/pdf" }, customMetadata: {} }) } });
async function call(DB, fn, method, path, body, token = ADMIN) {
  const init = { method, headers: { Cookie: `sa_session=${token}` } };
  if (body instanceof FormData) init.body = body; else if (body !== undefined) { init.headers["Content-Type"] = "application/json"; init.body = JSON.stringify(body); }
  const res = await fn(new Request("https://satyaacademy.org" + path, init), env(DB));
  return { status: res.status, body: res.headers.get("Content-Type")?.includes("json") ? await res.json() : await res.text() };
}
const form = (o) => { const f = new FormData(); for (const [k, v] of Object.entries(o)) f.set(k, v); return f; };

test("teacher writes a glimpse; the student sees it without the private note", async () => {
  const DB = setup();
  const g = await call(DB, handleClassLog, "GET", "/api/teach/glimpse/10");
  assert.equal(g.status, 200); assert.equal(g.body.log, null);
  assert.deepEqual(g.body.courses[0].skills.map((k) => k.id), [5, 6]);
  assert.equal((await call(DB, handleClassLog, "POST", "/api/teach/glimpse/10", form({ kind: "topic", summary: "" }))).status, 400);
  assert.equal((await call(DB, handleClassLog, "POST", "/api/teach/glimpse/10", form({ kind: "topic", summary: "Good" }))).status, 400, "topics needed");
  assert.equal((await call(DB, handleClassLog, "POST", "/api/teach/glimpse/11", form({ kind: "random", summary: "x" }))).status, 400, "class not started");
  const notes = new File(["%PDF"], "notes.pdf", { type: "application/pdf" });
  const ok = await call(DB, handleClassLog, "POST", "/api/teach/glimpse/10", form({ kind: "test", skillIds: "[5, 99]", summary: "Did limits well", homework: "WS 3", privateNote: "needs focus", score: "8", maxScore: "10", notes }));
  assert.equal(ok.status, 200, JSON.stringify(ok.body));
  const t = await call(DB, handleTeachers, "GET", "/api/teach/classes");
  assert.equal(t.body.classes.find((c) => c.id === 10).hasLog, true);
  const st = await call(DB, handleClasses, "GET", "/api/student/classes", undefined, STU);
  const log = st.body.classes.find((c) => c.id === 10).log;
  assert.deepEqual(log.skills, ["1.6 Limits"]); assert.equal(log.score, 8); assert.equal(log.homework, "WS 3");
  assert.equal(log.privateNote, undefined);
  assert.equal(log.hasNotes, true);
  assert.equal((await call(DB, handleClassLog, "GET", "/api/classlog/10/notes", undefined, STU)).status, 200);
  assert.equal((await call(DB, handleClassLog, "GET", "/api/classlog/10/notes", undefined, STU2)).status, 404, "other student");
  assert.equal((await call(DB, handleClassLog, "GET", "/api/teach/glimpse/10", undefined, STU)).status, 401, "students cannot write");
});
