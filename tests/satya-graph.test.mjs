// Tests for the Satya Graph engine's math reading. Run with:  node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const SG = require("../public/tools/lib/satya-graph.js");

const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * (1 + Math.abs(b)), `${a} is not close to ${b}`);
function one(text, extra = []) {
  const m = new SG.Model();
  extra.forEach((t) => m.add(t));
  const it = m.add(text);
  m.analyze();
  return it;
}
const at = (text, x, extra) => { const it = one(text, extra); assert.equal(it.error, null, it.error); return it.evalFns.f({ x, y: NaN }); };

test("explicit functions in many spellings", () => {
  near(at("y = x^2", 3), 9);
  near(at("x^2", 3), 9);
  near(at("y = x²", 3), 9);
  near(at("2x + 1", 3), 7);
  near(at("y = 2(x + 1)", 3), 8);
  near(at("(x + 1)(x - 1)", 3), 8);
  near(at("x^2 = y", 3), 9);
  near(at("y = −x^2", 3), -9);
  near(at("y = -x^2", 3), -9);
  near(at("y = 2^-1", 0), 0.5);
  near(at("y = 2^x^2", 1.5), Math.pow(2, 2.25));
});

test("functions with and without brackets", () => {
  near(at("y = sin x", 1), Math.sin(1));
  near(at("y = sin(x)", 1), Math.sin(1));
  near(at("y = sin 2x", 1), Math.sin(2));
  near(at("y = sin x cos x", 1), Math.sin(1) * Math.cos(1));
  near(at("y = sin^2 x", 1), Math.sin(1) ** 2);
  near(at("y = sin^-1(x)", 0.5), Math.asin(0.5));
  near(at("y = arctan x", 2), Math.atan(2));
  near(at("y = ln x", Math.E), 1);
  near(at("y = log(x)", 1000), 3);
  near(at("y = log(2, x)", 8), 3);
  near(at("y = √x", 9), 3);
  near(at("y = sqrt(x)", 9), 3);
  near(at("y = |x - 3|", 1), 2);
  near(at("y = |x||x - 3|", 1), 2);
  near(at("y = e^x", 1), Math.E);
  near(at("y = exp(x)", 1), Math.E);
  near(at("y = πx", 2), 2 * Math.PI);
  near(at("y = pix", 2), 2 * Math.PI);
  near(at("y = x^(1/3)", -8), -2);
  near(at("y = nthroot(x, 3)", -27), -3);
  near(at("y = mod(x, 3)", -1), 2);
  near(at("y = max(x, 2)", 1), 2);
});

test("piecewise functions and restrictions", () => {
  near(at("y = {x < 2: x + 1, x - 1}", 1), 2);
  near(at("y = {x < 2: x + 1, x - 1}", 3), 2);
  near(at("y = {x < 0: -x, 0 <= x <= 2: x^2, 4}", 1), 1);
  near(at("y = {x < 0: -x, 0 <= x <= 2: x^2, 4}", 5), 4);
  assert.ok(Number.isNaN(at("y = {x > 0: 1}", -1)));
  near(at("y = x^2 {x > 0}", 2), 4);
  assert.ok(Number.isNaN(at("y = x^2 {x > 0}", -2)));
  assert.ok(Number.isNaN(at("y = x^2 {y < 4}", 3)));
  near(at("y = x^2 {-1 < x < 1}", 0.5), 0.25);
});

test("sliders and defined functions", () => {
  near(at("y = a x^2", 2, ["a = 3"]), 12);
  near(at("y = a(x + 1)", 2, ["a = 3"]), 9);
  near(at("y = ax + b", 2, ["a = 3", "b = -1"]), 5);
  near(at("y = f(x) + 1", 2, ["f(x) = x^2"]), 5);
  near(at("y = f(2x)", 1, ["f(x) = x^2"]), 4);
  near(at("y = f'(x)", 3, ["f(x) = x^3"]), 27, 1e-6);
  near(at("y = f''(x)", 3, ["f(x) = x^3"]), 18, 1e-3);
  near(at("y = g(x)", 2, ["f(x) = x + 1", "g(x) = f(x)^2"]), 9);
  near(at("y = k x", 2, ["k = 2a", "a = 5"]), 20);
  const missing = one("y = a x^2 + b");
  assert.deepEqual(missing.missing, ["a", "b"]);
  const loop = one("y = f(x)", ["f(x) = g(x)", "g(x) = f(x)"]);
  assert.match(loop.error, /itself/);
  const twice = new SG.Model(); twice.add("a = 1"); const a2 = twice.add("a = 2"); twice.analyze();
  assert.match(a2.error, /more than once/);
});

test("every kind of statement is recognised", () => {
  const kind = (t, extra) => one(t, extra).kind;
  assert.equal(kind("y = x^2"), "explicit");
  assert.equal(kind("x = y^2"), "explicitY");
  assert.equal(kind("x^2 + y^2 = 25"), "implicit");
  assert.equal(kind("y^2 = x^3 - x"), "implicit");
  assert.equal(kind("x y = 1"), "implicit");
  assert.equal(kind("(cos t, sin t)"), "parametric");
  assert.equal(kind("r = 1 + cos θ"), "polar");
  assert.equal(kind("r = 1 + cos(theta)"), "polar");
  assert.equal(kind("(2, 3)"), "point");
  assert.equal(kind("(a, a^2)", ["a = 2"]), "point");
  assert.equal(kind("y < 2x + 1"), "ineqY");
  assert.equal(kind("2x + 1 > y"), "ineqY");
  assert.equal(kind("x >= 2"), "ineqX");
  assert.equal(kind("x^2 + y^2 < 9"), "region");
  assert.equal(kind("0 < y < x"), "region");
  assert.equal(kind("a = 2"), "define");
  assert.equal(kind("f(x) = x^2"), "function");
  assert.equal(kind("2 + 3"), "value");
  assert.equal(kind(""), "empty");
  assert.equal(one("y > x").info.op, ">");
  assert.equal(one("x > y").info.op, "<");
});

test("parametric, polar, implicit and point values", () => {
  const p = one("(cos t, sin t)");
  near(p.evalFns.fx({ t: 0 }), 1); near(p.evalFns.fy({ t: Math.PI / 2 }), 1);
  const r = one("r = 1 + cos θ");
  near(r.evalFns.f({ theta: 0 }), 2);
  const c = one("x^2 + y^2 = 25");
  near(c.evalFns.F({ x: 3, y: 4 }), 0);
  const pt = one("(a, a^2)", ["a = 3"]);
  assert.deepEqual(pt.value, [3, 9]);
  const v = one("sin(pi/2) + 2");
  near(v.value, 3);
  near(SG.evaluate("2pi"), 2 * Math.PI);
});

test("helpful messages for mistakes", () => {
  assert.match(one("y = (x + 1").error, /Missing “\)”/);
  assert.match(one("y = x + 1)").error, /extra “\)”/);
  assert.match(one("y = sin").error, /something to work on/);
  assert.match(one("y = x +").error, /missing/i);
  assert.match(one("y = 2 # 3").error, /can't read/);
  assert.match(one("y = t^2").error, /t can only be used/);
  assert.match(one("r = x").error, /x can only be used|equation with x/);
  assert.match(one("(1, 2, 3)").error, /two coordinates/);
  assert.match(one("y = 1 = 2").error, /only one/);
});

test("number formatting", () => {
  assert.equal(SG.format(3.14159265), "3.1416");
  assert.equal(SG.format(-2), "−2");
  assert.equal(SG.format(1e-12), "0");
  assert.equal(SG.format(NaN), "undefined");
  assert.equal(SG.format(Infinity), "∞");
});
