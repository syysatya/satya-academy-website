// Live worksheets: who gets which message. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
import { createHash } from "node:crypto";
import { makeD1 } from "./helpers/d1.mjs";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { sheetMessage, sheetPeople, maySee, onDesk } = await import("../cloudflare/sheet-live.ts");
const { handleLearnSheets } = await import("../cloudflare/learn-sheets.ts");
const asha = { sheet: true, id: 2, name: "Asha", teacher: false }, ravi = { sheet: true, id: 3, name: "Ravi", teacher: false };
const admin = { sheet: true, id: -1, name: "Satya", teacher: true, all: true }, hina = { sheet: true, id: -4, name: "Hina", teacher: true, ids: [2] };
const go = (tag, m, d = {}) => sheetMessage(tag, typeof m === "string" ? m : JSON.stringify(m), () => d);

test("a student writes only at their own desk, whatever the message says", () => {
  const r = go(asha, { t: "draft", b: "b1", v: "0,2", s: 3 }, { b4: "x" });
  assert.deepEqual(r.save, { desk: 2, drafts: { b4: "x", b1: "0,2" } });
  assert.deepEqual(r.out, [{ to: "desk", desk: 2, msg: { t: "draft", s: 2, b: "b1", v: "0,2", by: "student" } }]);
  assert.deepEqual(go(asha, { t: "watch", s: 3 }).out, []);
  assert.deepEqual(go(asha, { t: "draft", b: "b1", v: "" }, { b1: "x" }).save.drafts, {});
  assert.ok(!onDesk(ravi, 2) && onDesk(asha, 2));
});
test("a teacher opens only their own students' desks, and a late message for the last desk is dropped", () => {
  assert.equal(go(hina, { t: "watch", s: 3 }).out[0].msg.t, "denied"); assert.equal(go(hina, { t: "watch", s: 3 }).tag, undefined);
  const w = go(hina, { t: "watch", s: 2 }, { b1: "1" }); assert.equal(w.tag.watch, 2); assert.deepEqual(w.out[0].msg.drafts, { b1: "1" });
  assert.deepEqual(go(w.tag, { t: "draft", s: 3, b: "b1", v: "2" }).out, []);
  assert.equal(go(w.tag, { t: "draft", s: 2, b: "b1", v: "2" }).out[0].desk, 2);
  assert.deepEqual(go(admin, { t: "draft", s: 0, b: "b1", v: "2" }).out, []);
  assert.ok(maySee(admin, 3) && !maySee(hina, 3));
});
test("people lists: teachers see their students, a student sees only the teacher working with them", () => {
  const all = [asha, ravi, { ...hina, watch: 2 }, admin];
  assert.deepEqual(sheetPeople(asha, all).teachers, ["Hina"]); assert.deepEqual(sheetPeople(ravi, all).teachers, []);
  assert.deepEqual(sheetPeople(hina, all).students.map((x) => x.id), [2]); assert.equal(sheetPeople(admin, all).students.length, 2);
});
test("bad messages are ignored and answers are cut to a safe length", () => {
  for (const m of ["nope", "null", { t: "draft", b: "__proto__", v: "x" }, { t: "res", b: "b1", correct: true }]) assert.deepEqual(go(asha, m).out, []);
  assert.equal(go(asha, { t: "draft", b: "b1", v: "x".repeat(900) }).save.drafts.b1.length, 300);
});
test("the teacher answers on a student's copy; clearing lets the student try again; students cannot do either", async () => {
  const DB = makeD1(), T = "a".repeat(64), S = "b".repeat(64), sha = (s) => createHash("sha256").update(s).digest("hex"), said = [];
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'admin', 'Admin', 'admin', 'x', 'y'), (2, 'stu', 'Asha', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(T)}', 1, datetime('now', '+1 day')), ('${sha(S)}', 2, datetime('now', '+1 day'));`);
  const ROOMS = { idFromName: (n) => n, get: (n) => ({ fetch: async (_u, i) => { said.push([n, JSON.parse(i.body)]); return new Response("ok"); } }) };
  const call = async (path, c, body) => { const r = await handleLearnSheets(new Request("https://x" + path, { method: body ? "POST" : "GET", headers: { Cookie: "sa_session=" + c, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined }), { DB, ROOMS, LEARN_SHEETS: "on" }); return { status: r.status, ...(await r.json()) }; };
  const { token, id } = await call("/api/teach/lsheets", T, { title: "L", source: "[[ans: 7]] [[ans: 8]]" }), P = "/api/lsheet/" + token;
  DB.raw.exec(`INSERT INTO sheet_access (user_id, sheet_id, open, teacher_id) VALUES (2, ${id}, 1, 1)`);
  assert.equal((await call(P + "/check", S, { blankId: "b1", value: "7", student: 2 })).status, 403);
  assert.equal((await call(P + "/clear", S, { blankId: "b1", student: 2 })).status, 403);
  await call(P + "/check", T, { blankId: "b1", value: "6", student: 2 });
  assert.equal(said.at(-1)[1].msg.correct, false); assert.ok(!("answer" in said.at(-1)[1].msg));
  const r = await call(P + "/check", T, { blankId: "b1", value: "7", student: 2 });
  assert.equal(r.score.solved, 1); assert.deepEqual([said.at(-1)[0], said.at(-1)[1].desk, said.at(-1)[1].msg.answer], ["sheet:" + id, 2, "7"]);
  assert.equal((await call(P + "?s=2", T)).done.b1, "7"); assert.equal((await call(P, T)).done.b1, undefined);
  await call(P + "/clear", T, { blankId: "b1", student: 2 });
  const s = await call(P + "/check", S, { blankId: "b1", value: "7" }); assert.equal(s.score.solved, 1); assert.equal(said.at(-1)[1].msg.by, "student");
  assert.equal((await call(P + "?s=1", T)).status, 403);
});

test("location: only a student's view is passed on, pointers go both ways, numbers are made safe and nothing is stored", () => {
  const v = go(asha, { t: "view", a: 3.25, z: 9, off: false, s: 3 });
  assert.deepEqual(v.out, [{ to: "desk", desk: 2, msg: { t: "view", s: 2, a: 3.25, z: 9, off: false } }]); assert.equal(v.save, undefined);
  const t = { ...hina, watch: 2 };
  assert.deepEqual(go(t, { t: "view", s: 2, a: 1, z: 2, f: 1 }).out, [{ to: "desk", desk: 2, msg: { t: "view", s: 2, a: 1, z: 2, off: false, by: "teacher" } }]); // for a student who follows the teacher
  assert.deepEqual(go(t, { t: "view", s: 3, a: 1, z: 2 }).out, []); assert.equal(go(asha, { t: "view", a: 1, z: 2, f: 1, by: "teacher" }).out[0].msg.by, undefined); assert.equal(go(asha, { t: "view", a: 1, z: 2, f: 1 }).out[0].msg.f, true); assert.equal(go(asha, { t: "view", a: 1, z: 2, x: 1.5 }).out[0].msg.x, 1.5); // moved sideways to the writing room
  const p = go(t, { t: "ptr", s: 2, k: 4, x: "<b>", y: 1e99 }); assert.deepEqual([p.out[0].msg.x, p.out[0].msg.y, p.out[0].msg.by, p.save], [0, 0, "teacher", undefined].map((x, i) => (i === 1 ? 5000 : x)));
});
test("rough work: saved per student, the teacher's strokes are safe from students, locked sheets can still be looked at, deleting a sheet asks first", async () => {
  const { cleanStroke, cleanPads } = await import("../cloudflare/sheet-live.ts");
  const st = (i, o = {}) => ({ i, k: "3", w: 860, c: 1, s: 35, h: 0, q: 0, p: [1, 2, 30, 40], ...o });
  assert.equal(cleanStroke(st("aaaaaa1", { o: "t" }), false).o, "s"); assert.equal(cleanStroke(st("pads"), true), null); assert.equal(cleanStroke(st("aaaaaa1", { k: "x" }), true), null);
  assert.deepEqual(cleanStroke(st("aaaaaa1", { q: 1, p: [1, 2, 3, "<", 5] }), true).p, [1, 2, 3]); assert.deepEqual(cleanPads({ r2: 260, r3: 0, x: 5, r4: 1e9 }), { r2: 260, r3: 0, r4: 3000 });
  const live = go({ ...admin, watch: 2 }, { t: "ink", s: 2, z: 35, i: "aaaaaa1", k: "3", w: 860, c: 1, p: [1, 2] }); assert.deepEqual([live.out[0].msg.st.s, live.out[0].msg.st.o, live.save], [35, "t", undefined]);
  const DB = makeD1(), T = "a".repeat(64), S = "b".repeat(64), R = "c".repeat(64), sha = (s) => createHash("sha256").update(s).digest("hex");
  DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'admin', 'Admin', 'admin', 'x', 'y'), (2, 'stu', 'Asha', 'student', 'x', 'y'), (3, 'stu2', 'Ravi', 'student', 'x', 'y');
    INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${sha(T)}', 1, datetime('now', '+1 day')), ('${sha(S)}', 2, datetime('now', '+1 day')), ('${sha(R)}', 3, datetime('now', '+1 day'));
    INSERT INTO courses (id, title, published) VALUES (7, 'C', 1); INSERT INTO lessons (id, course_id, position, title) VALUES (71, 7, 1, 'L');`);
  const env = { DB, LEARN_SHEETS: "on", SHEETS_OPEN: "on" }, call = async (path, c, body, method) => { const r = await handleLearnSheets(new Request("https://x" + path, { method: method || (body ? "POST" : "GET"), headers: { Cookie: "sa_session=" + c, "Content-Type": "application/json" }, body: body ? JSON.stringify(body) : undefined }), env); return { status: r.status, ...(await r.json()) }; };
  const { token, id } = await call("/api/teach/lsheets", T, { title: "N", kind: "notes", lessonId: 71, source: "[[ans: 7]]" }), P = "/api/lsheet/" + token;
  assert.equal((await call(P + "/ink", S, { add: [st("student1"), st("student2")], pads: { r0: 260 } })).status, 200);
  await call(P + "/ink", T, { student: 2, add: [st("teacher1")] });
  await call(P + "/ink", S, { del: ["teacher1", "student2", "pads"], pads: { r1: 300 } });
  let r = await call(P + "/ink", S); assert.deepEqual(r.strokes.map((x) => [x.i, x.o]), [["student1", "s"], ["teacher1", "t"]]); assert.deepEqual(r.pads, { r0: 260, r1: 300 });
  assert.equal((await call(P + "/ink", R)).strokes.length, 0); assert.equal((await call(P + "/ink?s=2", R)).status, 403); assert.equal((await call(P + "/ink", R, { student: 2, del: ["student1"] })).status, 403); assert.equal((await call(P + "/ink", T)).status, 403);
  delete env.SHEETS_OPEN; // normal rules: what the student worked on stays open, until the teacher locks it
  assert.equal((await call(P, S)).readOnly, ""); DB.raw.exec(`INSERT INTO sheet_access (user_id, sheet_id, open, teacher_id) VALUES (2, ${id}, 0, 1)`);
  r = await call(P, S); assert.equal(r.status, 200); assert.match(r.readOnly, /locked/); assert.equal((await call(P + "/ink", S)).strokes.length, 2);
  assert.equal((await call(P + "/ink", S, { add: [st("student3")] })).status, 403); assert.equal((await call(P + "/check", S, { blankId: "b1", value: "7" })).status, 403); assert.equal((await call(P, R)).status, 403);
  assert.equal((await call("/api/teach/lsheets/" + id, T, null, "DELETE")).code, "has_ink"); assert.equal((await call(P + "/ink?s=2", T)).strokes.length, 2);
  assert.equal((await call("/api/teach/lsheets/" + id + "?force=1", T, null, "DELETE")).status, 200);
});
test("the sheet says which deployment is running, so open pages can refresh after an update", async () => {
  const DB = makeD1(), T = "a".repeat(64); DB.raw.exec(`INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'admin', 'Admin', 'admin', 'x', 'y'); INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('${createHash("sha256").update(T).digest("hex")}', 1, datetime('now', '+1 day'));`);
  const call = async (path, env, body) => (await handleLearnSheets(new Request("https://x" + path, { method: body ? "POST" : "GET", headers: { Cookie: "sa_session=" + T, "Content-Type": "application/json" }, body: body && JSON.stringify(body) }), { DB, LEARN_SHEETS: "on", ...env })).json();
  const { token } = await call("/api/teach/lsheets", {}, { title: "V", source: "[[ans: 7]]" });
  assert.equal((await call("/api/lsheet/" + token, { VERSION: { id: "v2" } })).version, "v2"); assert.equal((await call("/api/lsheet/" + token, {})).version, "");
});
