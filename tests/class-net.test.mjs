// Connection panel rules (public/class-net.js) and the "net" board message. Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire, register } from "node:module";
register("./helpers/ts-resolve.mjs", import.meta.url);
const R = createRequire(import.meta.url)("../public/class-net.js");
const { netMessage } = await import("../cloudflare/board-logic.ts");
const ok = { on: true, rtt: 40, jitter: 5, upLoss: 0, downLoss: 0, gaps: 0, lag: 0, delay: 60 };
const run = (st, s, n) => { for (let i = 0; i < n; i++) st = R.step(st, s); return st; };

test("grade names the main cause", () => {
  assert.deepEqual(R.grade(ok), { g: "good", why: "" });
  assert.deepEqual(R.grade({ ...ok, upLoss: 7 }), { g: "bad", why: "up" });
  assert.deepEqual(R.grade({ ...ok, rtt: 250 }), { g: "fair", why: "ping" });
  assert.equal(R.grade({ ...ok, state: "disconnected" }).why, "conn");
  assert.equal(R.grade({ on: false }).g, "off");
  assert.equal(R.grade({ on: true }).g, "good", "missing numbers are not a fault");
  for (const k of ["conn", "up", "down", "ping", "jitter", "cpu", "delay"]) assert.ok(R.WHY[k] && R.TIP[k]);
});

test("voice first: up after 3 bad samples, one bad sample is ignored, back down when calm", () => {
  let st = run({}, ok, 3); st = R.step(st, { ...ok, upLoss: 20 }); st = R.step(st, ok); assert.equal(st.lvl, 0);
  st = run(st, { ...ok, upLoss: 10 }, 3); assert.equal(st.lvl, 1);
  st = run(st, { ...ok, rtt: 600 }, 3); assert.equal(st.lvl, 2);
  st = run(st, ok, 14); assert.equal(st.lvl, 2); st = R.step(st, ok); assert.equal(st.lvl, 1);
  st = run(st, { ...ok, upLoss: 10 }, 3); assert.equal(st.lvl, 2); assert.equal(st.need, 30, "waits longer after going back too early");
});

test("a steady far-away connection (high but even ping) is not treated as a full upload", () => {
  assert.equal(run({}, { ...ok, rtt: 240 }, 30).lvl, 0);
});

test("a student losing what the teacher sends also makes the teacher's side lighter", () => {
  assert.equal(run({}, { ...ok, peerLoss: 9 }, 3).lvl, 1);
});

test("levels: camera then nothing, voice cushion stays in range", () => {
  assert.deepEqual(R.cam(0, 600000, 1), [600000, 1, true]); assert.deepEqual(R.cam(1, 130000, 2), [130000, 2, true]); assert.equal(R.cam(2, 600000, 1)[2], false);
  assert.ok(R.screen(2)[0] < R.screen(1)[0]);
  assert.equal(R.cushion(null, { gaps: 10, jitter: 500 }, 0), 400); assert.equal(R.cushion(null, { gaps: 5, jitter: 5 }, 0), 120);
  assert.equal(R.cushion(200, { gaps: 0, jitter: 5 }, 3), 200); assert.equal(R.cushion(200, { gaps: 0, jitter: 5 }, 15), null);
});

test("net messages keep only known numbers", () => {
  assert.deepEqual(netMessage('{"t":"net","rtt":42.5,"jitter":"x","upLoss":-3,"name":"<b>"}'), { rtt: 42.5, upLoss: 0 });
  assert.equal(netMessage('{"t":"av"}'), null); assert.equal(netMessage("{"), null); assert.equal(netMessage('{"t":"net","x":"' + "a".repeat(600) + '"}'), null);
});

test("voice watchdog: no packets at all from a live mic is noticed, fetched again, then the call restarts", () => {
  let n = 0; const acts = [];
  for (let i = 1; i <= 24; i++) { const r = R.voice(n, { mic: true, got: 0, paused: false }); n = r.n; if (r.act) acts.push(i + ":" + r.act); }
  assert.deepEqual(acts, ["3:fetch", "8:fetch", "14:restart", "20:fetch"]);
  assert.deepEqual(R.voice(n, { mic: true, got: 90 }), { n: 0, act: "" }, "back: count starts again");
  assert.deepEqual(R.voice(5, { mic: false, got: 0 }), { n: 0, act: "" }, "a muted person is not a fault");
  assert.equal(R.voice(0, { mic: true, got: 90, paused: true }).act, "play");
  assert.equal(R.grade({ ...ok, silent: "Asha" }).why, "voice");
});

test("screen share: sharp by default; weak internet lowers the picture count more than the detail of each picture", () => {
  const [b0, f0] = R.screen(0), [b1, f1] = R.screen(1), [b2, f2] = R.screen(2);
  assert.ok(b0 >= 3000000 && b0 > b1 && b1 > b2);
  assert.ok(b1 / f1 >= 200000 && b2 / f2 >= 160000, "bits for each picture stay enough for text");
  assert.ok(f0 > f1 && f1 > f2);
});
