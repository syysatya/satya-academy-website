// Study tools (cloudflare/study.ts) and Excel uploads (cloudflare/platform.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { handleStudy, snippet } = await import("../cloudflare/study.ts");
const { handleLearn } = await import("../cloudflare/learn.ts");
const { storeUpload, EXCEL_TYPES } = await import("../cloudflare/platform.ts");
const ADM = "a".repeat(64), STU = "b".repeat(64), OUT = "c".repeat(64), hash = (t) => createHash("sha256").update(t).digest("hex");
function setup() {
  const DB = makeD1(), run = (sql, ...a) => DB.raw.prepare(sql).run(...a);
  [[1, "satya", "admin", ADM], [2, "asha", "student", STU], [3, "ravi", "student", OUT]].forEach(([id, n, role, t]) => { run("INSERT INTO users (id,username,display_name,role,password_hash,password_salt) VALUES (?,?,?,?,'x','y')", id, n, n, role); run("INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,datetime('now','+1 day'))", hash(t), id); });
  run("INSERT INTO courses (id,title,published) VALUES (8,'Excel',1)"); run("INSERT INTO enrollments (user_id,course_id) VALUES (2,8)");
  [[1, "1.1 Start", "Open a **workbook** and save 100% of it", 1], [2, "1.2 References", "Lock `$B$1` with an absolute reference", 1], [3, "1.3 Hidden", "secret reference", 0], [4, "2.1 Later", "", 1]].forEach(([id, t, c, p]) => run("INSERT INTO lessons (id,course_id,position,title,unit_title,content,published) VALUES (?,8,?,?,'Unit 1',?,?)", id, id, t, c, p));
  run("INSERT INTO lesson_questions (id,lesson_id,stem,choices,correct_index) VALUES (1,1,'q','[\"True\",\"False\"]',0),(2,1,'r','[\"True\",\"False\"]',1)");
  const call = async (path, body, who = STU, fn = handleStudy, headers = {}) => { const r = await fn(new Request("https://satyaacademy.org" + path, { method: body ? "POST" : "GET", headers: { ...(who ? { Cookie: "sa_session=" + who } : {}), "Content-Type": "application/json", ...headers }, body: body && JSON.stringify(body) }), { DB }); return { status: r.status, body: await r.json() }; };
  return { DB, call, one: (s) => Object.values(DB.raw.prepare(s).get())[0] };
}
test("notes and bookmarks are saved for the student only, and only in lessons they can open", async () => {
  const { DB, call, one } = setup(), p = "/api/study/lessons/1";
  assert.equal((await call(p, { note: "  F4 locks  ", bookmarked: true })).status, 200); await call(p, { bookmarked: true });
  let r = (await call(p)).body; assert.deepEqual([r.note, r.bookmarked, r.canSave], ["F4 locks", true, true]);
  DB.raw.exec("UPDATE lesson_reflections SET mastery_level='confident',teacher_note='Well done'"); await call(p, { note: "new" });
  assert.equal(one("SELECT mastery_level||teacher_note||student_note FROM lesson_reflections"), "confidentWell donenew"); // the teacher's note stays
  await call(p, { bookmarked: false }); assert.equal((await call(p)).body.bookmarked, false);
  assert.equal((await call(p, { note: "x" }, OUT)).status, 404); assert.equal((await call("/api/study/lessons/3")).status, 404); assert.equal((await call(p, { note: "x" }, ADM)).status, 403);
  assert.equal((await call(p, { note: "x" }, null)).status, 401); assert.equal((await call(p, { note: "x".repeat(4001) })).status, 400); assert.equal((await call(p, { note: "x" }, STU, handleStudy, { Origin: "https://evil.example" })).status, 403);
});
test("quiz tries are kept as history, and the student continues after the lesson finished last", async () => {
  const { call } = setup(), c = "/api/study/courses/8", quiz = "/api/learn/lessons/1/quiz";
  assert.deepEqual((await call(c)).body.resume, { id: 1, title: "1.1 Start", started: false });
  await call(quiz, { answers: { 1: 0, 2: 0 } }, STU, handleLearn); await call(quiz, { answers: { 1: 0, 2: 1 } }, STU, handleLearn); await call(quiz, { answers: { 1: 0 } }, ADM, handleLearn);
  const r = (await call(c)).body; assert.deepEqual(r.attempts.map((a) => [a.correct, a.total, a.score]), [[2, 2, 100], [1, 2, 50]]);
  assert.deepEqual(r.resume, { id: 2, title: "1.2 References", started: true }); assert.equal((await call(c, null, OUT)).status, 404); assert.equal((await call("/api/study/lessons/1")).body.attempts.length, 2);
});
test("search needs every word, hides unpublished lessons and treats % as a sign", async () => {
  const { call } = setup(), find = async (q, who) => (await call("/api/study/courses/8/search?q=" + encodeURIComponent(q), null, who)).body.results.map((r) => r.id);
  assert.deepEqual(await find("reference"), [2]); assert.deepEqual(await find("reference", ADM), [2, 3]); assert.deepEqual(await find("absolute workbook"), []); assert.deepEqual(await find("100%"), [1]); assert.deepEqual(await find("%%"), []); assert.deepEqual(await find("later"), []); assert.deepEqual(await find("x' OR 1=1"), []);
  assert.equal(snippet("## Title\n**Bold** word [link](/x)", "word"), "Title Bold word link");
});
test("without migration 0081 the quiz still counts and the page still opens", async () => {
  const { DB, call } = setup(); DB.raw.exec("DROP TABLE lesson_quiz_attempts; DROP TABLE lesson_bookmarks");
  assert.equal((await call("/api/learn/lessons/1/quiz", { answers: { 1: 0, 2: 1 } }, STU, handleLearn)).body.score, 100); const r = await call("/api/study/courses/8"); assert.equal(r.status, 200); assert.deepEqual(r.body.attempts, []); assert.equal(r.body.resume.id, 2);
});
test("Excel files can be handed in; macro files and fakes cannot", async () => {
  const put = [], env = { FILES: { put: async (k, b, o) => put.push(o.httpMetadata.contentType) } }, file = (n, b) => new File([b], n), zip = new Uint8Array([0x50, 0x4b, 3, 4]);
  assert.equal((await storeUpload(env, file("work.xlsx", zip), EXCEL_TYPES)).name, "work.xlsx"); assert.match(put[0], /spreadsheetml/);
  assert.match(await storeUpload(env, file("work.xlsm", zip), EXCEL_TYPES), /\.xlsx/); assert.match(await storeUpload(env, file("fake.xlsx", "<html>"), EXCEL_TYPES), /not a real/); assert.match(await storeUpload(env, file("work.xlsx", zip)), /^Only PDF/); assert.equal(put.length, 1);
});
