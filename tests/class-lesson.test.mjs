// Class board: a course lesson as a tab. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url); register("./helpers/cf-stub.mjs", import.meta.url);
const worker = (await import("../cloudflare/worker.ts")).default;
const { boardMessage, newMeta, cleanTabs, annMessage } = await import("../cloudflare/board-logic.ts");
const ADM = "a".repeat(64), STU = "b".repeat(64), sha = (s) => createHash("sha256").update(s).digest("hex");
const T = { id: 1, name: "Satya", teacher: true, writable: true }, S = { id: 2, name: "Asha", teacher: false, writable: true };

function setup() {
  const DB = makeD1(), iso = (m) => new Date(Date.now() + m * 60000).toISOString();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1,'satya','Satya','admin','x','y'),(2,'asha','Asha','student','x','y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADM)}',1,datetime('now','+1 day')),('${sha(STU)}',2,datetime('now','+1 day'));
    INSERT INTO courses (id, title, published) VALUES (1,'Empty',1),(2,'Excel',1);
    INSERT INTO lessons (id, course_id, position, title, unit_title, content, published, file_key, file_name) VALUES (10,2,1,'1.1 Intro','Unit 1','Hello',1,'',''),(11,2,2,'1.2 Hidden','Unit 1','x',0,'',''),(12,2,3,'1.3 PDF','Unit 1','',1,'uploads/f','n.pdf'),(13,2,4,'1.4 Empty','Unit 1','',1,'','');
    INSERT INTO lesson_questions (lesson_id, position, stem, choices, correct_index, explanation) VALUES (10,0,'Q','["a","b"]',0,'');
    INSERT INTO calendar_sources (calendar_id, name) VALUES ('c','Asha'); INSERT INTO calendar_students (calendar_id, user_id) VALUES ('c',2);
    INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at) VALUES (5,'c','e','Class','${iso(-5)}','${iso(55)}'),(6,'c','e2','Class 2','${iso(-5)}','${iso(55)}');`);
  const FILES = { get: async (k) => (k === "uploads/f" ? { body: "%PDF", httpMetadata: { contentType: "application/pdf" } } : null) };
  return async (path, tok) => { const r = await worker.fetch(new Request("https://x/api/classboard/" + path, { headers: { Cookie: "sa_session=" + tok } }), { DB, FILES }, { waitUntil() {}, passThroughOnException() {} }); return { s: r.status, d: (r.headers.get("Content-Type") || "").includes("json") ? await r.json() : await r.text() }; };
}
test("teacher picks a lesson; the student reads it only with this class's key, enrolled or not", async () => {
  const get = setup();
  assert.deepEqual((await get("5/lessons", ADM)).d.courses.map((c) => c.title), ["Excel"]);
  assert.deepEqual((await get("5/lessons?course=2", ADM)).d.lessons.map((l) => l.id), [10, 12], "hidden and empty lessons are left out");
  assert.equal((await get("5/lessons", STU)).s, 403);
  const l = (await get("5/lesson?l=10", ADM)).d.lesson; assert.equal(l.questions, 1); assert.equal(l.prev, 0); assert.equal(l.next, 12); assert.match(l.key, /^[0-9a-f]{20}$/);
  assert.equal((await get("5/lesson?l=10", STU)).s, 403); assert.equal((await get("5/lesson?l=12&key=" + l.key, STU)).s, 403, "a key opens one lesson");
  assert.equal((await get("6/lesson?l=10&key=" + l.key, STU)).s, 403, "and only in its class");
  const s = (await get("5/lesson?l=10&key=" + l.key, STU)).d.lesson; assert.equal(s.content, "Hello"); assert.equal(s.key, undefined); assert.equal(s.fileKey, undefined);
  assert.equal((await get("5/lesson?l=11", ADM)).s, 404);
  assert.equal((await get("5/lesson-file?l=12", ADM)).d, "%PDF"); assert.equal((await get("5/lesson-file?l=12", STU)).s, 403);
});
test("lesson tab, reading place and ink", () => {
  const key = "0123456789abcdef0123", tab = { id: "t9", k: "lesson", title: "1.1", pg: 0, n: 0, lid: 10, key };
  assert.equal(cleanTabs([tab], 1)[0].lid, 10); assert.equal(cleanTabs([{ ...tab, key: "x" }], 1).length, 0);
  const meta = { ...newMeta(), tabsOn: true }, say = (tag, m) => boardMessage(meta, new Map(), tag, JSON.stringify(m));
  assert.equal(say(S, { t: "tabadd", tab }).out.length, 0, "students cannot open one");
  assert.deepEqual(say(T, { t: "lview", l: 10, y: 300, o: [1, "x"] }).out, [{ to: "others", msg: { t: "lview", l: 10, y: 300, o: [1] } }]);
  assert.equal(say(S, { t: "lview", l: 10, y: 300, o: [] }).out.length, 0);
  assert.equal(annMessage(JSON.stringify({ t: "ann", layer: "ls:10", st: { id: "a", c: "#d62828", p: [0.1, 0.0123456] } }), S).st.p[1], 0.012346);
});
