// Live quiz: time for each question, drawing on the quiz, and the class's invite links. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url); register("./helpers/cf-stub.mjs", import.meta.url);
globalThis.WebSocket ??= class {}; const OPEN = globalThis.WebSocket.OPEN ?? 1;
const { ClassBoard } = await import("../cloudflare/class-board.ts");
const worker = (await import("../cloudflare/worker.ts")).default;
const ADM = "a".repeat(64), STU = "b".repeat(64), TEA = "c".repeat(64), sha = (s) => createHash("sha256").update(s).digest("hex");

function setup() {
  const DB = makeD1(), iso = (m) => new Date(Date.now() + m * 60000).toISOString();
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1,'satya','Satya','admin','x','y'),(2,'asha','Asha','student','x','y'),(3,'ben','Ben','student','x','y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(ADM)}',1,datetime('now','+1 day')),('${sha(STU)}',2,datetime('now','+1 day'));
    INSERT INTO courses (id, title, published) VALUES (2,'AP Precalculus',1); INSERT INTO lessons (id, course_id, title, unit_title, published) VALUES (10,2,'1.1 Change','Unit 1',1);
    INSERT INTO calendar_sources (calendar_id, name) VALUES ('c','Asha'); INSERT INTO calendar_students (calendar_id, user_id) VALUES ('c',2);
    INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at) VALUES (5,'c','e','Class','${iso(-5)}','${iso(55)}');`);
  const q = DB.raw.prepare("INSERT INTO lesson_questions (lesson_id, position, stem, choices, correct_index, explanation) VALUES (10,?,?,?,?,'')");
  for (let i = 0; i < 3; i++) q.run(i, `Q${i}`, '["a","b","c"]', 0);
  const mem = new Map(), wait = [], sockets = [];
  const board = new ClassBoard({ storage: { get: async (k) => structuredClone(mem.get(k)), put: async (k, v) => void mem.set(k, structuredClone(v)), delete: async (k) => [k].flat().forEach((x) => mem.delete(x)), list: async () => new Map() },
    getWebSockets: () => sockets, waitUntil: (p) => wait.push(p) }, { DB });
  const join = (id, name, teacher = false) => { const tag = { id, name, teacher, writable: true }, ws = { readyState: OPEN, got: [], send(m) { this.got.push(JSON.parse(m)); }, deserializeAttachment: () => tag, serializeAttachment() {} }; sockets.push(ws);
    return { say: async (m) => { await board.webSocketMessage(ws, JSON.stringify(m)); await Promise.all(wait.splice(0)); }, st: () => ws.got.filter((m) => m.t === "qsstate").at(-1), ink: () => ws.got.filter((m) => m.t.startsWith("ann")), ws }; };
  return { DB, mem, join };
}
const at = async (ms, f) => { const real = Date.now, t = real() + ms; Date.now = () => t; try { return await f(); } finally { Date.now = real; } };

test("instructor-paced: answers close when the time is over, +30 s opens them again, the next question has its own time", async () => {
  const { join } = setup(), T = join(1, "Satya", true), A = join(2, "Asha");
  await T.say({ t: "qsstart", lesson: 10, mode: "inst", per: 60 });
  assert.equal(A.st().per, 60); assert.ok(A.st().at[0]);
  await at(63000, () => A.say({ t: "qsans", q: 0, i: 0 })); assert.equal(A.st().mine[0], undefined, "too late");
  await A.say({ t: "qsmore" }); assert.deepEqual(A.st().more, {}, "students cannot add time");
  await at(100000, async () => { await T.say({ t: "qsmore" }); await A.say({ t: "qsans", q: 0, i: 0 }); }); assert.equal(A.st().mine[0], 0, "30 s from now");
  await at(200000, async () => { await T.say({ t: "qsgo", q: 1 }); await A.say({ t: "qsans", q: 1, i: 1 }); }); assert.equal(A.st().mine[1], 1);
});
test("own pace: each student's time starts when they open a question; running out of time still finishes the try", async () => {
  const { DB, join } = setup(), T = join(1, "Satya", true), A = join(2, "Asha"), B = join(3, "Ben");
  await T.say({ t: "qsstart", lesson: 10, mode: "self", per: 30 });
  await A.say({ t: "qsopen", q: 0 }); await A.say({ t: "qsans", q: 0, i: 0 }); assert.ok(A.st().at[0]); assert.equal(B.st().at[0], undefined);
  await A.say({ t: "qsopen", q: 1 }); await at(40000, async () => { await A.say({ t: "qsans", q: 1, i: 0 }); await A.say({ t: "qsopen", q: 2 }); await B.say({ t: "qsopen", q: 0 }); await B.say({ t: "qsans", q: 0, i: 0 }); });
  assert.equal(A.st().mine[1], undefined); assert.equal(B.st().mine[0], 0);
  await at(90000, () => T.say({ t: "qsend" }));
  assert.deepEqual({ ...DB.raw.prepare("SELECT user_id AS u, best_score AS b FROM lesson_quiz_results").get() }, { u: 2, b: 33 }, "Ben left halfway: not saved");
});
test("no limit: nothing closes", async () => {
  const { join } = setup(), T = join(1, "Satya", true), A = join(2, "Asha");
  await T.say({ t: "qsstart", lesson: 10, mode: "inst" }); await at(3600000, () => A.say({ t: "qsans", q: 0, i: 2 })); assert.equal(A.st().mine[0], 2);
});
test("quiz ink: the teacher's reaches everyone, a student's only the teacher; it goes away with the quiz", async () => {
  const { join, mem } = setup(), T = join(-4, "Mohana", true), A = join(2, "Asha"), B = join(3, "Ben"), st = (id) => ({ id, c: "#d62828", w: 3, p: [0.1, 0.1, 0.2, 0.2] });
  await T.say({ t: "qsstart", lesson: 10, mode: "inst" }); const layer = `qz:${A.st().rid}:0`;
  await T.say({ t: "ann", layer, st: st("t1") }); await A.say({ t: "ann", layer, st: st("a1") });
  assert.deepEqual(A.ink().map((m) => m.st.id), ["t1"]); assert.deepEqual(B.ink().map((m) => m.st.id), ["t1"]); assert.deepEqual(T.ink().map((m) => m.st.id), ["a1"]);
  await B.say({ t: "annget", layer }); assert.deepEqual(B.ink().at(-1).list.map((x) => x.id), ["t1"]);
  await A.say({ t: "annclear", layer }); assert.deepEqual(T.ink().at(-1).list.map((x) => x.id), ["t1"]);
  await A.say({ t: "ann", layer: "qz:old:0", st: st("a2") }); assert.equal(mem.has("ann:qz:old:0"), false);
  await T.say({ t: "qsclose" }); assert.equal(mem.has("ann:" + layer), false);
});
test("invite links: teachers get the login link, the admin also each student's own link, students none", async () => {
  const { DB } = setup(); DB.raw.exec(`INSERT INTO teachers (id, username, display_name, password_hash, password_salt) VALUES (4,'mo','Mohana','x','y'); UPDATE calendar_sources SET teacher_id = 4;
    INSERT INTO teacher_sessions (token_hash, teacher_id, expires_at) VALUES ('${sha(TEA)}',4,datetime('now','+1 day'));`);
  const get = async (path, cookie) => { const r = await worker.fetch(new Request("https://x" + path, { headers: cookie ? { Cookie: cookie } : {} }), { DB }, { waitUntil() {}, passThroughOnException() {} }); return { s: r.status, d: await r.json() }; };
  assert.equal((await get("/api/classboard/5/invite", "sa_session=" + STU)).s, 403);
  const adm = (await get("/api/classboard/5/invite", "sa_session=" + ADM)).d.links;
  assert.deepEqual(adm.map((l) => l.name), ["Class link", "Asha", "Teacher link"]); assert.equal(adm[0].url, "https://x/class/5");
  const own = await get("/api/classboard/5" + new URL(adm[1].url).search); assert.equal(own.d.me.name, "Asha", "the student's link opens without logging in");
  const tea = await get("/api/classboard/5/invite", "sa_teacher=" + TEA); assert.deepEqual(tea.d.links.map((l) => l.name), ["Class link"]);
});
