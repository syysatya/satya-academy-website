// One video tile per person in the class (cloudflare/class-board.ts). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
register("./helpers/ts-resolve.mjs", import.meta.url); register("./helpers/cf-stub.mjs", import.meta.url);
globalThis.WebSocket ||= { OPEN: 1 };
const { ClassBoard } = await import("../cloudflare/class-board.ts");
function room() {
  const sockets = [], board = new ClassBoard({ storage: { get: async () => undefined, put: async () => {}, delete: async () => {} }, getWebSockets: () => sockets, waitUntil() {}, blockConcurrencyWhile: (f) => f() }, {});
  const join = (id, name, teacher = false) => { let tag = { id, name, teacher, writable: true }; const got = []; const ws = { readyState: 1, got, send: (m) => got.push(JSON.parse(m)), deserializeAttachment: () => structuredClone(tag), serializeAttachment: (t) => { tag = structuredClone(t); } }; sockets.push(ws);
    return { ws, got, tag: () => tag, av: (key, mic = true) => board.webSocketMessage(ws, JSON.stringify({ t: "av", key, sid: "s" + key, tracks: [], mic })) }; };
  return { join };
}
test("joining again replaces the older video; the old page cannot bring it back", async () => {
  const { join } = room(), T = join(1, "Satya", true), a = join(23, "Santhosh"), other = join(22, "Hemanth");
  await other.av("k3"); await a.av("k1"); const b = join(23, "Santhosh"); await b.av("k2");
  assert.deepEqual(T.got.filter((m) => m.t === "avgone").map((m) => m.key), ["k1"]); assert.equal(a.tag().av, null); assert.equal(b.tag().av.key, "k2"); assert.equal(other.tag().av.key, "k3");
  assert.deepEqual(a.got.filter((m) => m.t === "avmoved").map((m) => m.key), ["k1"]);
  T.got.length = 0; await a.av("k1", false); assert.equal(T.got.length, 0); assert.equal(b.tag().av.key, "k2");
});
test("the same page on a new connection keeps its tile", async () => {
  const { join } = room(), T = join(1, "Satya", true), a = join(23, "Santhosh"); await a.av("k1"); const b = join(23, "Santhosh"); await b.av("k1");
  assert.equal(T.got.filter((m) => m.t === "avgone").length, 0); assert.equal(a.tag().av, null); assert.equal(b.tag().av.key, "k1");
});
