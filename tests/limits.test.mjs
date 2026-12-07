// Tests for the Limits Explorer's math (public/tools/calculus/limits-core.js). Run with:  node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const LC = require("../public/tools/calculus/limits-core.js");

const curve = (t) => { const c = LC.readCurve(t); assert.notEqual(c.kind, "error", c.error); return c; };
const both = (t, a) => { const c = curve(t); return [LC.sideLimit(c, a, -1), LC.sideLimit(c, a, 1), c]; };
const finiteIs = (res, text) => { assert.equal(res.type, "finite", JSON.stringify(res)); assert.equal(res.exact, text); };

test("a hole: (x^2 - 4)/(x - 2) at 2", () => {
  const [L, R, c] = both("y = (x^2 - 4)/(x - 2)", 2);
  finiteIs(L, "4"); finiteIs(R, "4");
  const v = LC.compare(c, L, R, c.value(2));
  assert.equal(v.exists, true); assert.equal(v.kind, "hole");
});

test("a hole with a different f(a)", () => {
  const [L, R, c] = both("y = {x < 2: x + 2, x > 2: x + 2, 1}", 2);
  finiteIs(L, "4"); finiteIs(R, "4");
  assert.equal(c.value(2), 1);
  assert.equal(LC.compare(c, L, R, c.value(2)).kind, "removable");
});

test("a jump", () => {
  const [L, R, c] = both("y = {x < 1: 2x + 1, x^2 - 3}", 1);
  finiteIs(L, "3"); finiteIs(R, "−2");
  const v = LC.compare(c, L, R, c.value(1));
  assert.equal(v.exists, false); assert.equal(v.kind, "jump");
});

test("a vertical asymptote", () => {
  const [L, R, c] = both("y = 1/(x - 1)", 1);
  assert.deepEqual([L.type, L.sign, R.type, R.sign], ["infinite", -1, "infinite", 1]);
  assert.equal(LC.compare(c, L, R, NaN).kind, "asymptote");
  const [L2, R2] = both("y = 1/(x - 1)^2", 1);
  assert.deepEqual([L2.sign, R2.sign], [1, 1]);
  assert.equal(LC.sideLimit(curve("y = ln x"), 0, 1).sign, -1);
});

test("sin x / x and a continuous function", () => {
  const [L, R] = both("y = sin x / x", 0);
  finiteIs(L, "1"); finiteIs(R, "1");
  const [L2, R2, c2] = both("y = x^3 - 2x", 1);
  finiteIs(L2, "−1");
  assert.equal(LC.compare(c2, L2, R2, c2.value(1)).kind, "continuous");
});

test("slow and awkward limits", () => {
  finiteIs(LC.sideLimit(curve("y = sqrt x"), 0, 1), "0");
  assert.equal(LC.sideLimit(curve("y = sqrt x"), 0, -1).reason, "undefined");
  finiteIs(LC.sideLimit(curve("y = (1 - cos x)/x^2"), 0, 1), "1/2");
  finiteIs(LC.sideLimit(curve("y = x sin(1/x)"), 0, -1), "0");
  assert.equal(LC.sideLimit(curve("y = sin(1/x)"), 0, 1).reason, "oscillates");
  finiteIs(LC.sideLimit(curve("y = floor x"), 3, -1), "2");
  finiteIs(LC.sideLimit(curve("y = floor x"), 3, 1), "3");
  finiteIs(LC.sideLimit(curve("y = (1 + x)^(1/x)"), 0, 1), "e");
  finiteIs(LC.sideLimit(curve("f(x) = tan x"), Math.PI / 4, 1), "1");
});

test("parametric and polar curves", () => {
  const c = curve("(cos t, sin t)");
  const L = LC.sideLimit(c, Math.PI / 2, -1);
  assert.equal(L.type, "finite"); assert.deepEqual(L.exact, ["0", "1"]);
  const p = curve("r = sin θ / θ");
  assert.equal(p.kind, "polar");
  finiteIs(LC.sideLimit(p, 0, -1), "1");
  const j = curve("(t, {t < 1: 1, 2})");
  const v = LC.compare(j, LC.sideLimit(j, 1, -1), LC.sideLimit(j, 1, 1), j.value(1));
  assert.equal(v.kind, "jump");
});

test("implicit equations need a branch", () => {
  const c = curve("x^2 + y^2 = 25");
  assert.equal(c.kind, "implicit");
  assert.deepEqual(c.branches.map((b) => b.id), ["upper", "lower"]);
  const up = LC.branchCurve(c, "upper"), lo = LC.branchCurve(c, "lower");
  finiteIs(LC.sideLimit(up, 3, -1), "4");
  finiteIs(LC.sideLimit(lo, 3, 1), "−4");
  const s = curve("x = y^2 - 4");
  assert.equal(s.branches.length, 2);
  finiteIs(LC.sideLimit(LC.branchCurve(s, "upper"), 0, 1), "2");
  assert.equal(curve("2x + 3y = 6").branches.length, 1);
  assert.equal(curve("sin(xy) = 0.5").branches.length, 0);
});

test("things that are not curves are refused kindly", () => {
  assert.equal(LC.readCurve("").kind, "error");
  assert.equal(LC.readCurve("(2, 3)").kind, "error");
  assert.equal(LC.readCurve("y > x").kind, "error");
  assert.equal(LC.readCurve("5").kind, "explicit");
});

test("numbers are shown simply", () => {
  assert.equal(LC.snap(0.5).text, "1/2");
  assert.equal(LC.snap(Math.PI / 2).text, "π/2");
  assert.equal(LC.snap(-2 * Math.SQRT2).text, "−2√2");
  assert.equal(LC.snap(0.123456789), null);
  assert.equal(LC.num(-0.00001234), "−1.234 × 10^−5");
  assert.equal(LC.num(3.99999), "3.99999");
});
