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

test("cursors: teacher's pointer to everyone, a student's only to teachers; teacher can turn them off", () => {
  const meta = newMeta(), map = new Map();
  assert.equal(send(meta, map, T, { t: "cur", pg: 0, x: 100, y: 200 }).out[0].to, "others");
  const r = send(meta, map, S, { t: "cur", pg: 0, x: 100, y: 200 });
  assert.equal(r.out[0].to, "teachers"); assert.equal(r.out[0].msg.name, "Asha");
  assert.equal(send(meta, map, S, { t: "cur", pg: 9, x: 1, y: 1 }).out.length, 0, "page must exist");
  assert.equal(send(meta, map, S, { t: "cursors", on: false }).out.length, 0, "students can't change it");
  send(meta, map, T, { t: "cursors", on: false });
  assert.equal(send(meta, map, S, { t: "cur", pg: 0, x: 1, y: 1 }).out.length, 0);
});

test("insert space: strokes below the line move down, or to a new page when they no longer fit", () => {
  const meta = newMeta(), map = new Map();
  send(meta, map, T, { t: "add", st: st("above01", { f: [10, 100, 0.5, 20, 120, 0.5] }) });
  send(meta, map, T, { t: "add", st: st("below01", { f: [10, 500, 0.5, 20, 600, 0.5] }) });
  let r = send(meta, map, T, { t: "space", pg: 0, y: 300, dy: 200 });
  assert.deepEqual(r.out[0].msg.ids, ["below01"]); assert.equal(map.get("below01").f[1], 700); assert.equal(map.get("above01").f[1], 100);
  r = send(meta, map, T, { t: "space", pg: 0, y: 300, dy: 900 }); // 1600 > page height: new page
  assert.equal(meta.pages, 2); assert.equal(map.get("below01").pg, 1); assert.equal(map.get("below01").f[1], 430); assert.equal(r.out[0].msg.ins, true);
});

test("insert space on a PDF page adds a blank page inside the PDF tab", () => {
  const meta = newMeta(), map = new Map();
  meta.pages = 3; meta.tabs = [{ id: "b1", k: "board", title: "Board-1", pg: 0, n: 0 }, { id: "p1", k: "pdf", title: "PDF", pg: 1, n: 2 }];
  map.set("img0001", { id: "img0001", n: 1, by: 1, pg: 1, k: "img", c: "#000000", s: 1, pr: 0, f: [0, 0, 0.5, 1000, 1414, 0.5], t: "boardimg/x" });
  const r = send(meta, map, T, { t: "space", pg: 1, y: 500, dy: 100 });
  assert.equal(meta.pages, 4); assert.equal(r.out[0].msg.ins, true); assert.equal(meta.tabs[1].n, 3); assert.equal(map.get("img0001").pg, 1);
});

test("tabs: YouTube, Google Docs and website tabs keep only safe values", async () => {
  const { cleanTabs } = await import("../cloudflare/board-logic.ts");
  const ok = cleanTabs([
    { id: "a1", k: "yt", title: "Video", vid: "dQw4w9WgXcQ", play: true, at: 12.34 },
    { id: "a2", k: "doc", title: "Doc", url: "https://docs.google.com/document/d/1AbCdEfGhIjKlMnOpQrStUv/edit?rm=minimal&embedded=true" },
    { id: "a3", k: "web", title: "Page", url: "https://www.desmos.com/calculator" },
  ], 5);
  assert.equal(ok.length, 3); assert.equal(ok[0].play, true); assert.equal(ok[0].at, 12.3);
  const bad = cleanTabs([
    { id: "b1", k: "yt", title: "x", vid: "short" },
    { id: "b2", k: "yt", title: "x", vid: "dQw4w9WgXc\"" },
    { id: "b3", k: "doc", title: "x", url: "https://evil.com/document/d/1AbCdEfGhIjKlMnOpQrStUv" },
    { id: "b4", k: "web", title: "x", url: "javascript:alert(1)" },
    { id: "b5", k: "web", title: "x", url: "http://example.com" },
    { id: "b6", k: "web", title: "x", url: "https://user@example.com/" },
  ], 5);
  assert.equal(bad.length, 0);
});

test("group class: drawing off for everyone, then the pen for one student", async () => {
  const { boardMessage, newMeta, canChat, canDraw, permsOf } = await import("../cloudflare/board-logic.ts");
  const meta = newMeta(), map = new Map(), A = { ...S, id: 7 }, C = { ...S, id: 8 };
  send(meta, map, T, { t: "perm", what: "draw", on: false });
  assert.equal(canDraw(meta, A), false); assert.equal(canDraw(meta, C), false); assert.equal(canDraw(meta, T), true);
  send(meta, map, T, { t: "perm", what: "draw", on: true, id: 7 });
  assert.equal(canDraw(meta, A), true, "the pen holder draws"); assert.equal(canDraw(meta, C), false);
  assert.deepEqual(permsOf(meta).allow.draw, [7]);
  assert.equal(send(meta, map, A, { t: "add", st: st("penhold1") }).put.length, 1);
  send(meta, map, T, { t: "perm", what: "draw", on: false, id: 7 });
  assert.equal(canDraw(meta, A), false, "pen taken back");
  send(meta, map, T, { t: "perm", what: "draw", on: true, id: 7 }); send(meta, map, T, { t: "perm", what: "draw", on: true });
  assert.equal(canDraw(meta, C), true); send(meta, map, T, { t: "perm", what: "draw", on: false });
  assert.equal(canDraw(meta, A), false, "turning drawing off again starts with nobody holding the pen");
  send(meta, map, T, { t: "perm", what: "draw", on: true, id: 7 }); send(meta, map, T, { t: "lock", on: true });
  assert.equal(canDraw(meta, A), false);
  send(meta, map, T, { t: "perm", what: "chat", on: false }); send(meta, map, T, { t: "perm", what: "chat", on: true, id: 8 });
  assert.equal(canChat(meta, C), true); assert.equal(canChat(meta, A), false);
});

test("group class notebook page: the class board, then the student's own board", async () => {
  const { joinSnaps } = await import("../cloudflare/board-logic.ts");
  const a = { paper: "grid", pages: 2, strokes: [st("a1", { pg: 1 })] }, b = { paper: "lines", pages: 1, strokes: [st("b1")] }, none = { paper: "grid", pages: 1, strokes: [] };
  const j = joinSnaps(a, b);
  assert.equal(j.pages, 3); assert.deepEqual(j.strokes.map((s) => [s.id, s.pg]), [["a1", 1], ["b1", 2]]); assert.equal(b.strokes[0].pg, 0, "the original is untouched");
  assert.equal(joinSnaps(a, none), a); assert.equal(joinSnaps(none, b), b, "older group classes: only the student's own board has writing");
});

test("students add boards, the graph and websites; the teacher can turn it off", () => {
  const meta = newMeta(), map = new Map(), add = (who, tab) => send(meta, map, who, { t: "tabadd", tab });
  assert.equal(add(S, { id: "t1", k: "board", title: "x" }).out[0].msg.pages, 2);
  assert.deepEqual(meta.tabs.map((t) => [t.k, t.pg, t.title]), [["board", 0, "Board-1"], ["board", 1, "Board-2"]]); assert.equal(meta.tab, "t1");
  add(S, { id: "t2", k: "graph", title: "Graph" }); add(S, { id: "t3", k: "graph", title: "Graph" });
  assert.equal(meta.tabs.filter((t) => t.k === "graph").length, 1, "one graph per class");
  add(S, { id: "t4", k: "web", title: "Site", url: "https://example.com/a" }); assert.equal(meta.tabs.at(-1).by, 2);
  const n = meta.tabs.length;
  add(S, { id: "t5", k: "web", title: "Bad", url: "javascript:alert(1)" }); add(S, { id: "t6", k: "yt", title: "v", vid: "abcdefghijk" }); add(S, { id: "t4", k: "board" });
  assert.equal(meta.tabs.length, n, "bad links, other kinds and repeated ids are refused");
  send(meta, map, S, { t: "tabgo", id: "b1" }); assert.equal(meta.tab, "b1");
  send(meta, map, S, { t: "tabdel", id: "b1" }); assert.equal(meta.tabs.length, n, "not the teacher's tab");
  send(meta, map, S, { t: "tabdel", id: "t4" }); assert.equal(meta.tabs.length, n - 1);
  send(meta, map, T, { t: "perm", what: "tabs", on: false });
  assert.equal(add(S, { id: "t7", k: "board" }).out[0].msg.t, "error"); send(meta, map, S, { t: "tabgo", id: "t1" }); assert.equal(meta.tab, "b1");
  const group = { ...newMeta(), group: true };
  assert.equal(boardMessage(group, map, S, JSON.stringify({ t: "tabgo", id: "b1" })).out[0].msg.t, "error", "group class: off until allowed");
  send(group, map, T, { t: "perm", what: "tabs", on: true }); assert.equal(boardMessage(group, map, S, JSON.stringify({ t: "tabgo", id: "b1" })).out[0].msg.t, "tabs");
});
