// Class video relay (cloudflare/live-av.ts) and "av" board messages (board-logic.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
register("./helpers/ts-resolve.mjs", import.meta.url);
const { liveAv, avToken } = await import("../cloudflare/live-av.ts");
const { avMessage } = await import("../cloudflare/board-logic.ts");

const env = { REALTIME_APP_ID: "app1", REALTIME_APP_SECRET: "sec" }, user = { id: 7 };
const req = (body) => new Request("https://satyaacademy.org/api/classboard/9/av", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
function fakeCf() {
  const calls = [];
  const f = async (url, init) => { calls.push({ url, method: init.method, auth: init.headers.Authorization, body: init.body && JSON.parse(init.body) });
    return new Response(JSON.stringify(url.endsWith("/sessions/new") ? { sessionId: "S1" } : { ok: 1 }), { status: 200 }); };
  return { f, calls };
}

test("video is off until the Realtime secrets are set", async () => {
  assert.equal((await liveAv(req({ op: "new" }), {}, 9, user)).status, 503);
});

test("new session returns a token tied to the person and class; tracks need that token", async () => {
  const { f, calls } = fakeCf();
  const r = await (await liveAv(req({ op: "new" }), env, 9, user, f)).json();
  assert.equal(r.sessionId, "S1"); assert.equal(r.token, await avToken("sec", "S1", 7, 9));
  assert.equal(calls[0].auth, "Bearer sec"); assert.match(calls[0].url, /apps\/app1\/sessions\/new$/);
  assert.equal((await liveAv(req({ op: "tracks", sessionId: "S1", token: "bad", tracks: [] }), env, 9, user, f)).status, 403);
  assert.equal((await liveAv(req({ op: "tracks", sessionId: "S1", token: r.token, tracks: [{ location: "remote", sessionId: "S2", trackName: "k1-audio" }] }), env, 9, { id: 8 }, f)).status, 403, "another person cannot reuse it");
  const ok = await liveAv(req({ op: "tracks", sessionId: "S1", token: r.token, sdp: "v=0", tracks: [{ location: "local", mid: "0", trackName: "k1-audio" }, { location: "local", mid: "x", trackName: "bad name" }] }), env, 9, user, f);
  assert.equal(ok.status, 200);
  assert.deepEqual(calls.at(-1).body, { sessionDescription: { type: "offer", sdp: "v=0" }, tracks: [{ location: "local", mid: "0", trackName: "k1-audio" }] });
});

test("av messages are cleaned", () => {
  assert.deepEqual(avMessage('{"t":"av","off":true}'), { av: null });
  const m = avMessage(JSON.stringify({ t: "av", key: "k1", sid: "S1", mic: false, tracks: [{ name: "k1-audio", kind: "audio" }, { name: "x y", kind: "audio" }, { name: "k1-v", kind: "screen" }] }));
  assert.deepEqual(m.av, { key: "k1", sid: "S1", tracks: [{ name: "k1-audio", kind: "audio" }], mic: false, cam: true, hand: false, at: 0 });
  assert.equal(avMessage('{"t":"av","key":"bad key","sid":"S","tracks":[]}'), null);
});

test("chat messages: trimmed, capped, closed for students after the class window", async () => {
  const { chatMessage } = await import("../cloudflare/board-logic.ts");
  const stu = { id: 2, name: "Asha", teacher: false, writable: true };
  const c = chatMessage(JSON.stringify({ t: "chat", text: "  hello " + "x".repeat(600) }), stu, 1000);
  assert.equal(c.by, 2); assert.equal(c.name, "Asha"); assert.equal(c.text.length, 500); assert.ok(c.text.startsWith("hello"));
  assert.equal(chatMessage('{"t":"chat","text":"   "}', stu), null);
  assert.equal(typeof chatMessage('{"t":"chat","text":"hi"}', { ...stu, writable: false }), "string");
  assert.equal(chatMessage('{"t":"chat","text":"hi"}', { id: -3, name: "T", teacher: true, writable: false }).teacher, true);
});

test("tabs are cleaned: ids, page ranges, Google Slides links only", async () => {
  const { cleanTabs } = await import("../cloudflare/board-logic.ts");
  const t = cleanTabs([{ id: "b1", k: "board", title: "Board-1", pg: 0 }, { id: "b1", k: "board" }, { id: "t2", k: "pdf", title: "Ch 3", pg: 99, n: 4 },
    { id: "t3", k: "slides", url: "https://evil.example/x" }, { id: "t4", k: "slides", title: "S", url: "https://docs.google.com/presentation/d/abcDEF123456" }], 5);
  assert.deepEqual(t.map((x) => [x.id, x.pg]), [["b1", 0], ["t2", 0], ["t4", 0]]);
  assert.equal(t[2].url, "https://docs.google.com/presentation/d/abcDEF123456");
});

test("annotation strokes: 0..1 points, clear-all only for the teacher", async () => {
  const { annMessage } = await import("../cloudflare/board-logic.ts");
  const stu = { id: 2, name: "A", teacher: false, writable: true };
  const a = annMessage(JSON.stringify({ t: "ann", layer: "t1:0", st: { id: "a1", c: "#d62828", w: 3, p: [0.1, 0.2, 0.33333, 0.4] } }), stu);
  assert.equal(a.st.by, 2); assert.equal(a.st.p[2], 0.3333);
  assert.equal(annMessage(JSON.stringify({ t: "ann", layer: "t1", st: { id: "a1", c: "#d62828", p: [5, 5] } }), stu), null);
  assert.equal(annMessage('{"t":"annclear","layer":"t1","all":true}', stu).clear, "mine");
  assert.equal(annMessage('{"t":"annclear","layer":"t1","all":true}', { ...stu, teacher: true }).clear, "all");
});

test("pages: insert inside a board shifts later strokes and tabs; delete removes the page", async () => {
  const { boardMessage, newMeta } = await import("../cloudflare/board-logic.ts");
  const meta = { ...newMeta(), pages: 3, tabs: [{ id: "b1", k: "board", title: "B1", pg: 0, n: 0 }, { id: "b2", k: "board", title: "B2", pg: 2, n: 0 }] };
  const strokes = new Map([["s0", { id: "s0", pg: 0 }], ["s2", { id: "s2", pg: 2 }]]);
  const T = { id: -1, name: "T", teacher: true, writable: true };
  const r = boardMessage(meta, strokes, T, JSON.stringify({ t: "page", at: 2 }));
  assert.equal(meta.pages, 4); assert.equal(strokes.get("s2").pg, 3); assert.equal(meta.tabs[1].pg, 3);
  assert.equal(r.out[0].msg.t, "repage");
  const d = boardMessage(meta, strokes, T, JSON.stringify({ t: "delpage", at: 0 }));
  assert.equal(meta.pages, 3); assert.ok(!strokes.has("s0")); assert.equal(strokes.get("s2").pg, 2); assert.deepEqual(d.del, ["s0"]); assert.equal(meta.tabs[1].pg, 2);
});
