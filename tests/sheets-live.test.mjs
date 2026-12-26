// Tick boxes, graph pictures, live-class opening and homework due dates. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleLearnSheets } = await import("../cloudflare/learn-sheets.ts");
const { parseSheet, isCorrect, validateSheet } = await import("../cloudflare/sheet-check.ts");
const sha = (s) => createHash("sha256").update(s).digest("hex");

async function setup() {
  const DB = makeD1(), T = "a".repeat(64), S = "b".repeat(64), files = new Map();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'admin', 'Admin', 'admin', 'x', 'y'), (2, 'stu', 'Student', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(T)}', 1, datetime('now', '+1 day')), ('${sha(S)}', 2, datetime('now', '+1 day'));
    INSERT INTO courses (id, title, published) VALUES (7, 'AP Precalculus', 1);
    INSERT INTO enrollments (user_id, course_id) VALUES (2, 7);
    INSERT INTO lessons (id, course_id, position, title, unit_title) VALUES (71, 7, 1, '1.1 Change in Tandem', 'Unit 1');`);
  const env = { DB, LEARN_SHEETS: "on", FILES: { put: async (k, v) => files.set(k, v) } };
  const req = (path, cookie, body, method) => new Request("https://x" + path, { method: method || (body ? "POST" : "GET"), headers: { Cookie: `sa_session=${cookie}`, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  return { DB, T, S, files, sheets: (p, c, b, m) => handleLearnSheets(req(p, c, b, m), env) };
}

test("tick boxes are right only when exactly the starred choices are ticked", () => {
  const { blanks } = parseSheet("Pick: [[check: a* | b | c*]]");
  assert.equal(validateSheet(blanks), null);
  assert.ok(isCorrect(blanks[0], "0,2")); assert.ok(isCorrect(blanks[0], "2, 0"));
  assert.ok(!isCorrect(blanks[0], "0")); assert.ok(!isCorrect(blanks[0], "0,1,2")); assert.ok(!isCorrect(blanks[0], ""));
  assert.match(validateSheet(parseSheet("[[check: a | b]]").blanks), /marked with \*/);
});

test("graph pictures pasted as data links are saved as files and shown by link", async () => {
  const { T, files, sheets } = await setup();
  const png = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/q842iQAAAABJRU5ErkJggg==";
  const r = await (await sheets("/api/teach/lsheets", T, { title: "G", kind: "notes", lessonId: 71, source: `Graph:\n![graph](data:image/png;base64,${png})\nIs it even? [[pick: yes* | no]]` })).json();
  assert.equal(files.size, 1);
  const got = await (await sheets("/api/lsheet/" + r.token, T)).json();
  assert.match(got.md, /!\[graph\]\(\/api\/images\/[0-9a-f-]{36}\)/); assert.ok(!got.md.includes("base64"));
});

test("class notes open only in a live class; homework only when given and before the due date", async () => {
  const { DB, T, S, sheets } = await setup();
  const mk = async (title, kind) => (await (await sheets("/api/teach/lsheets", T, { title, kind, lessonId: 71, source: "Q [[ans: 1]]" })).json());
  const notes = await mk("N", "notes"), hw = await mk("H", "homework");
  const open = (tok) => sheets("/api/lsheet/" + tok, S);
  assert.equal((await open(notes.token)).status, 403);                       // not live
  assert.equal((await sheets("/api/teach/live", T, { lessonId: 71, userIds: [2], open: true })).status, 200);
  assert.equal((await open(notes.token)).status, 200);                       // live
  assert.equal((await sheets("/api/teach/live", T, { lessonId: 71, userIds: [2], open: false })).status, 200);
  assert.equal((await open(notes.token)).status, 403);                       // class ended
  DB.raw.exec("INSERT INTO sheet_live (user_id, lesson_id, teacher_id, expires_at) VALUES (2, 71, 1, datetime('now', '-1 minute'))");
  assert.equal((await open(notes.token)).status, 403);                       // expired
  assert.equal((await open(hw.token)).status, 403);                          // not given yet
  assert.equal((await sheets(`/api/teach/lsheets/${hw.id}/assign`, T, { userIds: [2], due: "2999-01-01" })).status, 200);
  assert.equal((await open(hw.token)).status, 200);                          // given, before due
  assert.equal((await sheets(`/api/teach/lsheets/${hw.id}/assign`, T, { userIds: [2], due: "2000-01-01" })).status, 200);
  const late = await open(hw.token); assert.equal(late.status, 403); assert.equal((await late.json()).code, "closed");
  assert.equal((await sheets(`/api/teach/lsheets/${notes.id}/assign`, T, { userIds: [2] })).status, 400); // only homework is given
  assert.equal((await sheets("/api/lsheet/" + notes.token, T)).status, 200); // the teacher is never gated
});

test("with LEARN_SHEETS off nothing about sheets is touched or locked (the live site)", async () => {
  const { DB, T, S } = await setup();
  const { handleLearn } = await import("../cloudflare/learn.ts");
  DB.raw.exec("DROP TABLE sheet_live; DROP TABLE sheet_assignments; DROP TABLE lesson_unlocks; DROP TABLE lesson_sheet_progress; DROP TABLE lesson_sheets;"); // the live database has none of these tables yet
  const off = { DB }, call = (h, p, c, b) => h(new Request("https://x" + p, { method: b ? "POST" : "GET", headers: { Cookie: `sa_session=${c}`, "Content-Type": "application/json" }, body: b ? JSON.stringify(b) : undefined }), off);
  const r = await call(handleLearnSheets, "/api/teach/lsheets", T);
  assert.equal(r.status, 404); assert.equal((await r.json()).code, "sheets_off");
  assert.equal((await call(handleLearnSheets, "/api/lsheet/" + "a".repeat(24), S)).status, 404);
  const course = await call(handleLearn, "/api/learn/courses/7", S); assert.equal(course.status, 200);
  assert.equal((await course.json()).lessons[0].locked, false);
  const lesson = await call(handleLearn, "/api/learn/lessons/71", S); assert.equal(lesson.status, 200);
  assert.deepEqual((await lesson.json()).sheets, []);
});

test("folders: sheets move in and out, an import can name a folder, and a student cannot move sheets", async () => {
  const { T, S, sheets } = await setup(), list = async () => (await (await sheets("/api/teach/lsheets", T)).json()).sheets;
  const text = "=== A | notes | AP Precalculus | 1.1 ===\nQ [[ans: 1]]\n=== B | homework | AP Precalculus | 1.1 ===\nQ [[ans: 2]]";
  await sheets("/api/teach/lsheets/bulk", T, { text, folder: "  Unit 1   sheets " });
  assert.deepEqual((await list()).map((x) => x.folder), ["Unit 1 sheets", "Unit 1 sheets"]);
  await sheets("/api/teach/lsheets/bulk", T, { text });
  assert.ok((await list()).every((x) => x.folder === "Unit 1 sheets"), "importing again keeps the folder");
  const ids = (await list()).map((x) => x.id);
  assert.equal((await sheets("/api/teach/lsheets/folder", S, { ids, folder: "X" })).status, 401);
  assert.equal((await sheets("/api/teach/lsheets/folder", T, { ids: [], folder: "X" })).status, 400);
  assert.equal((await (await sheets("/api/teach/lsheets/folder", T, { ids: [ids[0]], folder: "" })).json()).moved, 1);
  assert.deepEqual((await list()).map((x) => x.folder).sort(), ["", "Unit 1 sheets"]);
});

test("testing mode (SHEETS_OPEN): every sheet opens and is listed; without it the rules stay and nothing is listed", async () => {
  const { DB, T, S, sheets } = await setup();
  const mk = async (title, kind) => (await (await sheets("/api/teach/lsheets", T, { title, kind, lessonId: 71, source: "Q [[ans: 7]] [[pick: a* | b]]" })).json()).token;
  const notes = await mk("N", "notes"), hw = await mk("H", "homework");
  const go = (env) => (path, cookie, body) => handleLearnSheets(new Request("https://x" + path, { method: body ? "POST" : "GET", headers: { Cookie: `sa_session=${cookie}`, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined }), env);
  const shut = go({ DB, LEARN_SHEETS: "on" }), open = go({ DB, LEARN_SHEETS: "on", SHEETS_OPEN: "on" }), off = go({ DB, SHEETS_OPEN: "on" });
  for (const t of [notes, hw]) { assert.equal((await shut("/api/lsheet/" + t, S)).status, 403); assert.equal((await open("/api/lsheet/" + t, S)).status, 200); }
  for (const g of [shut, off]) assert.deepEqual(await (await g("/api/student/sheets", S)).json(), { open: false, sheets: [] });
  assert.equal((await shut("/api/student/sheets/reset", S, { token: hw })).status, 404);
  assert.equal((await open("/api/student/sheets", "none")).status, 401);
  await open(`/api/lsheet/${hw}/check`, S, { blankId: "b1", value: "7" });
  const raw = await (await open("/api/student/sheets", S)).text(), list = JSON.parse(raw).sheets;
  assert.deepEqual(list.map((x) => [x.title, x.solved, x.total]), [["N", 0, 2], ["H", 1, 2]]); assert.ok(!raw.includes("[["), "no sheet text or answers in the list");
  await open("/api/student/sheets/reset", S, { token: hw });
  assert.equal((await (await open("/api/student/sheets", S)).json()).sheets[1].solved, 0);
});
