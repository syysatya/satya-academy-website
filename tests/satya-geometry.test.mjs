// The class board's geometry box (public/tools/lib/satya-geometry.js). Run with: node --test tests/*.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";
register("./helpers/ts-resolve.mjs", import.meta.url);
await import("../public/tools/lib/satya-geometry.js");
const { cleanStroke, newMeta } = await import("../cloudflare/board-logic.ts");
const G = globalThis.SatyaGeometry, L = { line: [[100, 300], [300, 300]] };
const texts = (o) => o.filter((x) => x.k === "text").map((x) => x.t);

test("every tool draws only strokes the class board server accepts", () => {
  const P = [[200, 500], [400, 350], [450, 520]];
  for (const [k, d] of Object.entries(G.TOOLS)) {
    const out = G.build(k, P.slice(0, Math.min(3, d.n)), { unit: "cm", letters: [..."ABCDEFGH"], ...L });
    assert.ok(out.length, k);
    out.forEach((o, i) => assert.ok(cleanStroke({ id: "gabcdefghi_" + i, pg: 0, k: o.k, c: "#1b1d24", s: o.s, pr: o.pr ? 1 : 0, t: o.t, f: o.pts.flatMap((q) => [...q, 0.5]) }, newMeta(), 1), k + " " + JSON.stringify(o)));
    assert.doesNotMatch(G.icon(k), /NaN|undefined|Infinity/);
  }
});
test("lengths and angles are right", () => {
  assert.deepEqual(texts(G.build("g-seg", [[0, 0], [120, 160]], { unit: "cm" })), ["5 cm"]);
  assert.deepEqual(texts(G.build("g-seg", [[0, 0], [75, 100]], { unit: "sq" })), ["5"]);
  assert.deepEqual(texts(G.build("g-seg", [[0, 0], [75, 100]], { unit: "", letters: ["P", "Q"] })), ["P", "Q"]);
  assert.deepEqual(texts(G.build("g-meas", [[0, 0], [100, 0], [100, 100]], {})), ["45°"]);
  assert.deepEqual(texts(G.build("g-meas", [[0, 0], [100, 0], [-100, -100]], {})), ["135°"]);
  assert.deepEqual(texts(G.build("g-trir", [[0, 0], [160, 120]], { unit: "cm" })).sort(), ["3 cm", "4 cm", "5 cm"]);
  const e = G.build("g-trie", [[0, 0], [100, 0]], {})[0].pts, d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  assert.ok(Math.abs(d(e[0], e[1]) - 100) < 1e-6 && Math.abs(d(e[0], e[2]) - 100) < 1e-6);
});
test("constructions: perpendicular foot, midpoint, circle through 3 points", () => {
  const p = G.build("g-perp", [[180, 200]], L)[0].pts; assert.deepEqual(p, [[180, 200], [180, 300]]);
  const m = G.build("g-mid", [], L)[0].pts; assert.deepEqual([(m[0][0] + m[1][0]) / 2, (m[0][1] + m[1][1]) / 2], [200, 300]);
  const c = G.build("g-circ3", [[0, 50], [50, 0], [100, 50]], {})[0].pts; assert.deepEqual(c.map((q) => q.map(Math.round)), [[0, 0], [100, 100]]);
  assert.doesNotThrow(() => G.build("g-circ3", [[0, 0], [50, 0], [100, 0]], {}));
});

test("axes: at least 5 units each way, on the page, and no two numbers touch", () => {
  for (const [name, P] of [["g-axes", [[0, 0], [60, 60]]], ["g-axes", [[100, 100], [500, 400]]], ["g-axes", [[20, 100], [980, 1300]]], ["g-quad1", [[900, 20], [990, 60]]], ["g-nline", [[300, 300], [340, 300]]], ["g-nline", [[20, 300], [980, 300]]]]) {
    const out = G.build(name, P, { s: 3, w: 1000, h: 1414 }), nums = out.filter((o) => o.k === "text" && o.s === 1).map((o) => ({ t: o.t, x0: o.pts[0][0], y0: o.pts[0][1], x1: o.pts[0][0] + o.t.length * 7.8, y1: o.pts[0][1] + 15 }));
    assert.ok(nums.some((n) => n.t === "4" || n.t === "5"), name + " reaches 5"); assert.ok(nums.every((n) => n.x0 >= 0 && n.y0 >= 0 && n.x1 <= 1000 && n.y1 <= 1414), name + " on the page");
    nums.forEach((a, i) => nums.slice(i + 1).forEach((b) => assert.ok(a.x1 <= b.x0 || b.x1 <= a.x0 || a.y1 <= b.y0 || b.y1 <= a.y0, `${name}: ${a.t} and ${b.t} touch`)));
  }
});
