// Class board: run a course topic's quiz live, and save it as a try at that topic. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url); register("./helpers/cf-stub.mjs", import.meta.url);
globalThis.WebSocket ??= class {}; const OPEN = globalThis.WebSocket.OPEN ?? 1;
const { ClassBoard } = await import("../cloudflare/class-board.ts");
const worker = (await import("../cloudflare/worker.ts")).default;
const TOK = "a".repeat(64), STU = "b".repeat(64), sha = (s) => createHash("sha256").update(s).digest("hex");

function setup() {
  const DB = makeD1(), iso = (m) => new Date(Date.now() + m * 60000).toISOString();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1,'satya','Satya','admin','x','y'),(2,'asha','Asha','student','x','y'),(3,'ben','Ben','student','x','y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(TOK)}',1,datetime('now','+1 day')),('${sha(STU)}',2,datetime('now','+1 day'));
    INSERT INTO courses (id, title, published) VALUES (1,'AAA Other',1),(2,'AP Precalculus',1),(3,'Empty',1);
    INSERT INTO lessons (id, course_id, title, unit_title, published) VALUES (10,2,'1.1 Change','Unit 1',1),(11,2,'Hidden','Unit 1',0),(12,1,'Other topic','',1);
    INSERT INTO enrollments (user_id, course_id) VALUES (2,2);
    INSERT INTO calendar_sources (calendar_id, name) VALUES ('c','Asha'); INSERT INTO calendar_students (calendar_id, user_id) VALUES ('c',2);
    INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at) VALUES (5,'c','e','Class','${iso(-5)}','${iso(55)}');`);
  const q = DB.raw.prepare("INSERT INTO lesson_questions (lesson_id, position, stem, choices, correct_index, explanation) VALUES (?,?,?,?,?,?)");
  for (let i = 0; i < 10; i++) q.run(10, i, `Q${i}`, '["a","b","c"]', i % 3, `because ${i}`); q.run(11, 0, "x", '["a","b"]', 0, ""); q.run(12, 0, "y", '["a","b"]', 0, "");
  const mem = new Map(), wait = [], sockets = [];
  const board = new ClassBoard({ storage: { get: async (k) => mem.get(k), put: async (k, v) => void mem.set(k, structuredClone(v)), delete: async (k) => mem.delete(k) }, getWebSockets: () => sockets, waitUntil: (p) => wait.push(p), blockConcurrencyWhile: (f) => f() }, { DB });
  const join = (id, name, teacher = false) => { const tag = { id, name, teacher, writable: true }, ws = { readyState: OPEN, last: null, send(m) { this.last = JSON.parse(m); }, deserializeAttachment: () => tag, serializeAttachment() {} }; sockets.push(ws);
    return { ws, say: async (m) => { await board.quizSet(ws, tag, JSON.stringify(m)); await Promise.all(wait.splice(0)); return ws.last; } }; };
  const res = (u) => DB.raw.prepare("SELECT attempts, best_score AS best FROM lesson_quiz_results WHERE user_id = ? AND lesson_id = 10").get(u);
  return { DB, join, res };
}
test("whole topic: answers hidden until answered, saved once as a try, 80% finishes the topic", async () => {
  const { DB, join, res } = setup(), T = join(1, "Satya", true), A = join(2, "Asha"), B = join(3, "Ben");
  await A.say({ t: "qsstart", lesson: 10 }); assert.equal(A.ws.last, null, "students cannot start one");
  assert.match((await T.say({ t: "qsstart", lesson: 11 })).message, /no quiz/);
  await T.say({ t: "qsstart", lesson: 10, mode: "self", feedback: true });
  assert.equal(A.ws.last.n, 10); assert.equal(A.ws.last.md, true); assert.equal(A.ws.last.qs[0].correct, undefined); assert.equal(A.ws.last.qs[0].ex, undefined);
  for (let i = 0; i < 10; i++) await A.say({ t: "qsans", q: i, i: i < 9 ? i % 3 : 2 });
  assert.equal(A.ws.last.qs[0].correct, 0); assert.equal(A.ws.last.qs[0].ex, "because 0");
  await B.say({ t: "qsans", q: 0, i: 0 }); // leaves after one question
  await A.say({ t: "qssubmit" }); await T.say({ t: "qsend" }); await T.say({ t: "qsend" });
  assert.deepEqual({ ...res(2) }, { attempts: 1, best: 90 }); assert.equal(res(3), undefined, "not finished: not saved");
  assert.equal(DB.raw.prepare("SELECT COUNT(*) AS n FROM lesson_progress WHERE user_id = 2 AND lesson_id = 10").get().n, 1);
  assert.equal(DB.raw.prepare("SELECT COUNT(*) AS n FROM bank_answers").get().n, 0);
});
test("a short check takes questions evenly and is not saved", async () => {
  const { join, res } = setup(), T = join(1, "Satya", true), A = join(2, "Asha");
  await T.say({ t: "qsstart", lesson: 10, n: 5, mode: "self" });
  assert.deepEqual(T.ws.last.qs.map((q) => q.stem), ["Q0", "Q2", "Q4", "Q6", "Q8"]); assert.equal(A.ws.last.rec, false);
  for (let i = 0; i < 5; i++) await A.say({ t: "qsans", q: i, i: 0 }); await A.say({ t: "qssubmit" }); assert.equal(res(2), undefined);
});
test("course list: teachers only, this class's course first, empty courses and hidden topics left out", async () => {
  const { DB } = setup(), get = async (q, t) => { const r = await worker.fetch(new Request("https://x/api/classboard/5/qcourses" + q, { headers: { Cookie: "sa_session=" + t } }), { DB }, { waitUntil() {}, passThroughOnException() {} }); return { s: r.status, d: await r.json() }; };
  assert.equal((await get("", STU)).s, 403);
  assert.deepEqual((await get("", TOK)).d.courses.map((c) => [c.title, c.mine]), [["AP Precalculus", 1], ["AAA Other", 0]]);
  assert.deepEqual((await get("?course=2", TOK)).d.topics.map((t) => [t.title, t.count]), [["1.1 Change", 10]]);
});
