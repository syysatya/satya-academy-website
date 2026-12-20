// Live class board rules (cloudflare/board-logic.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { boardMessage, newMeta, studentWritable } = await import("../cloudflare/board-logic.ts");

const T = { id: 1, name: "Satya", teacher: true, writable: true }, S = { id: 2, name: "Asha", teacher: false, writable: true };
const st = (id, extra = {}) => ({ id, pg: 0, k: "pen", c: "#1b1d24", s: 6, pr: 0, f: [1, 2, 0.5, 3, 4, 0.5], ...extra });
const send = (meta, map, who, m) => boardMessage(meta, map, who, JSON.stringify(m));

test("adding strokes: checked, numbered, owned by the sender", () => {
  const meta = newMeta(), map = new Map();
  const r = send(meta, map, S, { t: "add", st: st("abcdef1") });
  assert.equal(r.put.length, 1); assert.equal(map.get("abcdef1").by, 2); assert.equal(map.get("abcdef1").n, 1);
  assert.equal(r.out[0].to, "others");
  assert.equal(send(meta, map, S, { t: "add", st: st("abcdef1") }).put, undefined, "duplicate id ignored");
  assert.equal(send(meta, map, S, { t: "add", st: st("bad id!") }).put, undefined);
  assert.equal(send(meta, map, S, { t: "add", st: st("abcdef2", { pg: 3 }) }).put, undefined, "page must exist");
  assert.equal(send(meta, map, S, { t: "add", st: st("abcdef3", { c: "red" }) }).put, undefined);
  assert.equal(send(meta, map, S, { t: "add", st: st("abcdef4", { k: "text" }) }).put, undefined, "text needs words");
  assert.equal(send(meta, map, S, { t: "add", st: st("abcdef5", { k: "text", t: "x = 2" }) }).put.length, 1);
});

test("students erase only their own ink; the teacher erases anything", () => {
  const meta = newMeta(), map = new Map();
  send(meta, map, T, { t: "add", st: st("teacher1") });
  send(meta, map, S, { t: "add", st: st("student1") });
  assert.equal(send(meta, map, S, { t: "del", ids: ["teacher1"] }).del, undefined);
  assert.deepEqual(send(meta, map, S, { t: "del", ids: ["student1", "teacher1"] }).del, ["student1"]);
  assert.deepEqual(send(meta, map, T, { t: "del", ids: ["teacher1"] }).del, ["teacher1"]);
});

test("lock, read-only and teacher-only controls", () => {
  const meta = newMeta(), map = new Map();
  send(meta, map, S, { t: "lock", on: true });
  assert.equal(meta.locked, false, "students cannot lock");
  send(meta, map, T, { t: "lock", on: true });
  assert.equal(send(meta, map, S, { t: "add", st: st("abcdef9") }).out[0].msg.t, "error");
  assert.equal(send(meta, map, T, { t: "add", st: st("abcdefa") }).put.length, 1, "teacher still draws");
  const ro = { ...S, writable: false }; send(meta, map, T, { t: "lock", on: false });
  assert.equal(send(meta, map, ro, { t: "add", st: st("abcdefb") }).put, undefined);
  send(meta, map, S, { t: "add", st: st("abcdefc") });
  const c = send(meta, map, T, { t: "clearStudents" });
  assert.deepEqual(c.del, ["abcdefc"]);
  send(meta, map, S, { t: "paper", to: "lines" }); assert.equal(meta.paper, "grid");
  send(meta, map, T, { t: "paper", to: "lines" }); assert.equal(meta.paper, "lines");
  send(meta, map, S, { t: "page" }); assert.equal(meta.pages, 2);
});

test("follow: the teacher's view is passed on only while following", () => {
  const meta = newMeta(), map = new Map();
  assert.equal(meta.follow, true); // Follow me starts on
  send(meta, map, T, { t: "follow", on: false });
  assert.equal(send(meta, map, T, { t: "view", v: { cx: 500, ty: 0, z: 1 } }).out.length, 0);
  send(meta, map, T, { t: "follow", on: true });
  const r = send(meta, map, T, { t: "view", v: { cx: 500, ty: 1400, z: 1.5 } });
  assert.equal(r.out[0].msg.v.ty, 1400); assert.equal(meta.view.z, 1.5);
  assert.equal(send(meta, map, S, { t: "view", v: { cx: 1, ty: 1, z: 1 } }).out.length, 0);
});

test("students may draw from 30 min before until 60 min after class", () => {
  const start = Date.parse("2026-12-12T10:00:00Z"), end = start + 3600000, iso = (t) => new Date(t).toISOString();
  assert.equal(studentWritable(iso(start), iso(end), "confirmed", start - 31 * 60000), false);
  assert.equal(studentWritable(iso(start), iso(end), "confirmed", start - 29 * 60000), true);
  assert.equal(studentWritable(iso(start), iso(end), "confirmed", end + 59 * 60000), true);
  assert.equal(studentWritable(iso(start), iso(end), "confirmed", end + 61 * 60000), false);
  assert.equal(studentWritable(iso(start), iso(end), "cancelled", start), false);
});

test("pictures: valid stored names only; PDF pages are added at the end by the teacher", () => {
  const meta = newMeta(), map = new Map();
  const key = "boardimg/123e4567-e89b-12d3-a456-426614174000.webp";
  const pic = (id, extra = {}) => ({ id, pg: 0, k: "img", c: "#000000", s: 1, pr: 0, t: key, f: [0, 0, 0.5, 500, 300, 0.5], ...extra });
  assert.equal(send(meta, map, S, { t: "add", st: pic("picture1") }).put.length, 1);
  assert.equal(send(meta, map, S, { t: "add", st: pic("picture2", { t: "https://evil.example/x.png" }) }).put, undefined);
  assert.equal(send(meta, map, S, { t: "insertPages", strokes: [pic("pdfpage1")] }).out.length, 0, "students cannot insert PDFs");
  const r = send(meta, map, T, { t: "insertPages", strokes: [pic("pdfpage1"), pic("pdfpage2", { pg: 1 })] });
  assert.equal(meta.pages, 3); assert.equal(map.get("pdfpage1").pg, 1); assert.equal(map.get("pdfpage2").pg, 2);
  assert.equal(r.out[0].msg.first, 1); assert.equal(r.put.length, 2);
});

test("class graph: anyone who can draw shares the graph; the latest is kept", () => {
  const meta = newMeta(), map = new Map();
  const r = send(meta, map, S, { t: "graph", state: '{"expressions":[]}' });
  assert.equal(r.out[0].to, "others"); assert.equal(meta.graph, '{"expressions":[]}'); assert.equal(r.meta, true);
  assert.equal(send(meta, map, { ...S, writable: false }, { t: "graph", state: "{}" }).out.length, 0);
  assert.equal(send(meta, map, S, { t: "graph", state: "x".repeat(60001) }).out.length, 0);
});

test("host controls: block one student's drawing keeps old ink, chat/files off for everyone", async () => {
  const { boardMessage, newMeta, canChat, canFiles, canDraw } = await import("../cloudflare/board-logic.ts");
  const meta = newMeta(), strokes = new Map(), T = { id: 1, name: "T", teacher: true, writable: true }, A = { id: 7, name: "A", teacher: false, writable: true }, B = { id: 8, name: "B", teacher: false, writable: true };
  assert.equal(boardMessage(meta, strokes, A, JSON.stringify({ t: "perm", what: "draw", on: false, id: 7 })).out.length, 0); // students can't
  boardMessage(meta, strokes, T, JSON.stringify({ t: "perm", what: "draw", on: false, id: 7 }));
  assert.equal(canDraw(meta, A), false); assert.equal(canDraw(meta, B), true);
  boardMessage(meta, strokes, T, JSON.stringify({ t: "perm", what: "draw", on: true, id: 7 }));
  assert.equal(canDraw(meta, A), true);
  boardMessage(meta, strokes, T, JSON.stringify({ t: "perm", what: "chat", on: false }));
  assert.equal(canChat(meta, A), false); assert.equal(canChat(meta, T), true);
  boardMessage(meta, strokes, T, JSON.stringify({ t: "perm", what: "files", on: false }));
  assert.equal(canFiles(meta, B), false);
});

test("sheet tabs are kept like PDF tabs", async () => {
  const { cleanTabs } = await import("../cloudflare/board-logic.ts");
  const t = cleanTabs([{ id: "s1", k: "sheet", title: "1.1 Change in Tandem", pg: 2, n: 4 }], 10);
  assert.equal(t[0].k, "sheet"); assert.equal(t[0].pg, 2); assert.equal(t[0].n, 4);
});
