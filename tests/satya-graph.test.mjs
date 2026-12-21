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

test("restricted domains, with or without a comma, stay with the function", () => {
  near(at("f(x) = x^2, {x > 0}", 2), 4);
  assert.ok(Number.isNaN(at("f(x) = x^2, {x > 0}", -2)));
  assert.ok(Number.isNaN(at("y = f(x) + 1", -2, ["f(x) = x^2 {x > 0}"])));
  near(at("y = f(x) + 1", 2, ["f(x) = x^2 {x > 0}"]), 5);
  near(at("y = x^2, {0 <= x <= 2}", 1), 1);
});

test("degree mode", () => {
  const m = new SG.Model(); m.angle = "deg";
  const a = m.add("y = sin x"), b = m.add("y = arctan x"), c = m.add("cos(60)");
  m.analyze();
  near(a.evalFns.f({ x: 30 }), 0.5);
  near(b.evalFns.f({ x: 1 }), 45);
  near(c.value, 0.5);
});

test("what the equation editor sends", () => {
  const ed = (s) => SG.fromEditor(s);
  near(at(ed("y=(x^2-4)/(x-2)"), 3), 5);
  near(at(ed("y=root(3)(x)"), 8), 2);
  near(at(ed("y=log _2(x)"), 8), 3);
  near(at(ed("y=f^′(x)"), 3, ["f(x)=x^2"]), 6, 1e-6);
  near(at(ed("y=x^2\\{x>0\\}"), 2), 4);
  near(at(ed("y=\\{x<1:x+1,(x-3)^2\\}"), 5), 4);
  near(at(ed("r=1+cos (theta)").replace("r=", "y=").replace("theta", "x"), 0), 2);
  near(at("y = asin(x)", 0.5, ["a = 2"]), 2 * Math.sin(0.5));
});

test("text and LaTeX writers give back the same function", () => {
  const samples = ["y = x^2 - 3x + 2", "y = 2(x + 1)^3", "y = sin^2 x + cos(2x)", "y = |x - 2| / (x + 1)", "y = -x^2", "y = (-2)^x",
    "y = e^(-x^2/2)", "y = sqrt(x)", "y = nthroot(x, 3)", "y = log(2, x)", "y = 1/(1 + e^(-x))", "y = x^(1/3)", "y = 2^x^2",
    "y = {x < 1: x + 1, (x - 3)^2 - 2}", "y = x^2 {0 <= x <= 2}", "y = 3 2^x", "y = 1 - (x - 1)", "y = 2 - -x", "y = x/2/3"];
  for (const s of samples) {
    const t = SG.toText(s);
    for (const x of [-1.5, 0.5, 1.3, 2.7]) {
      const a = at(s, x), b = at(t, x);
      if (Number.isNaN(a)) assert.ok(Number.isNaN(b), `${s} -> ${t} at ${x}`); else near(b, a, 1e-9);
    }
    assert.ok(SG.toLatex(s).length > 0, s);
  }
  assert.equal(SG.toLatex("y = (x^2 - 4)/(x - 2)"), "y=\\frac{{x}^{2}-4}{x-2}");
});

test("tables: typed values, calculations and formulas", () => {
  const m = new SG.Model();
  m.add("a = 2");
  const t1 = m.add("", { table: { x: ["1", "2", "pi", ""], y: ["3", "2a", "0", ""] } });
  const t2 = m.add("", { table: { x: ["-1", "0", "1", "2"], y: [], formula: "a x^2" } });
  const t3 = m.add("", { table: { x: ["1", "oops"], y: ["1", "2"] } });
  m.analyze();
  assert.equal(t1.kind, "table");
  assert.deepEqual(t1.points.map((p) => p.map((v) => +v.toFixed(4))), [[1, 3], [2, 4], [3.1416, 0]]);
  assert.deepEqual(t2.points, [[-1, 2], [0, 0], [1, 2], [2, 8]]);
  assert.ok(t3.cellErrors.x1);
  const t4 = new SG.Model(); t4.add("f(x) = x + 1"); const tf = t4.add("", { table: { x: ["1", "2"], y: [], formula: "f(x)" } }); t4.analyze();
  assert.deepEqual(tf.points, [[1, 2], [2, 3]]);
});

const val = (text, extra = []) => { const it = one(text, extra); assert.equal(it.error, null, `${text}: ${it.error}`); return it.value; };

test("derivatives, integrals, sums, products, factorials", () => {
  near(at("y = d/dx(x^3)", 2), 12, 1e-6);
  near(at("y = d/dx sin x", 1), Math.cos(1), 1e-6);
  near(at("d/dx(x)", 5), 1, 1e-6);
  near(at("y = d^2/dx^2(x^3)", 2), 12, 1e-3);
  near(at("y = d/dx(f(x))", 3, ["f(x) = x^2"]), 6, 1e-6);
  near(val("int(0, 1, x^2)"), 1 / 3, 1e-9);
  near(at("y = int(0, x, t^2, t)", 3), 9, 1e-8);
  near(val("int(1, inf, 1/x^2)"), 1, 1e-6);
  near(val("int(-inf, inf, e^(-x^2))"), Math.sqrt(Math.PI), 1e-6);
  near(val("int(0, pi, sin x)"), 2, 1e-9);
  near(val("sum(n, 1, 10, n^2)"), 385);
  near(val("prod(k, 1, 5, k)"), 120);
  near(at("y = sum(n, 0, 6, x^n/n!)", 1), Math.E, 1e-3);
  near(val("5!"), 120);
  near(val("0.5!"), Math.sqrt(Math.PI) / 2, 1e-9);
  near(val("3!!"), 720);
  near(val("nCr(5, 2)"), 10); near(val("nPr(5, 2)"), 20);
  near(val("gcd(12, 18)"), 6); near(val("lcm(4, 6)"), 12);
  near(val("2 alpha", ["alpha = 3"]), 6);
  assert.equal(one("y = int(0, x, t^2, t)").kind, "explicit");
  assert.equal(one("sum(n, 1, 10, n^2)").kind, "value");
});

test("what the equation editor holds (LaTeX) is read correctly", () => {
  const L = (latex, x, expected, extra = [], tol = 1e-6) => {
    const text = SG.fromLatex(latex);
    const it = one(text, extra);
    assert.equal(it.error, null, `${latex} -> ${text}: ${it.error}`);
    const v = it.kind === "value" ? it.value : it.evalFns.f({ x, y: NaN });
    near(v, expected, tol);
  };
  L("\\frac{d}{dx}\\left(x\\right)", 3, 1);
  L("\\frac{d}{dx}x^2", 3, 6);
  L("y=\\frac{d}{dx}\\left(x^3-2x\\right)", 2, 10);
  L("\\frac{d^2}{dx^2}\\left(x^3\\right)", 2, 12, [], 1e-3);
  L("\\int_0^1x^2dx", 0, 1 / 3);
  L("y=\\int_{0}^{x}t^{2}dt", 3, 9);
  L("\\int_{-1}^{2}\\sin\\left(x\\right)\\,dx", 0, Math.cos(-1) - Math.cos(2));
  L("\\int_1^{\\infty}\\frac{1}{x^2}dx", 0, 1);
  L("\\sum_{n=1}^{10}n^2", 0, 385);
  L("\\sum_{n=1}^{5}\\frac{1}{n}", 0, 1 + 1 / 2 + 1 / 3 + 1 / 4 + 1 / 5);
  L("\\prod_{k=1}^{5}k", 0, 120);
  L("5!", 0, 120);
  L("\\binom{5}{2}", 0, 10);
  L("\\operatorname{nCr}\\left(5,2\\right)", 0, 10);
  L("\\operatorname{mod}\\left(7,3\\right)", 0, 1);
  L("\\operatorname{lcm}\\left(4,6\\right)", 0, 12);
  L("\\gcd\\left(12,18\\right)", 0, 6);
  L("y=\\left\\lfloor x\\right\\rfloor", 2.7, 2);
  L("y=\\left\\lceil x\\right\\rceil", 2.2, 3);
  L("y=\\log_{10}\\left(x\\right)", 100, 2);
  L("y=\\log_2\\left(x\\right)", 8, 3);
  L("y=\\sqrt[3]{x}", 27, 3);
  L("y=e^{-x^2}", 1, Math.exp(-1));
  L("y=\\frac{1}{1+e^{-x}}", 0, 0.5);
  L("y=\\left|x\\right|", -3, 3);
  L("y=\\tan^{-1}\\left(x\\right)", 1, Math.PI / 4);
  L("y=\\sin^2x+\\cos^2x", 0.7, 1);
  L("y=x^{\\frac{1}{2}}", 9, 3);
  L("y=\\frac{x^2}{4}+1", 2, 2);
  L("y=f^{\\prime\\prime}\\left(x\\right)", 2, 12, ["f(x)=x^3"], 1e-3);
  L("y=x\\cdot2", 3, 6);
  L("y=2\\times x", 3, 6);
  L("y=\\pi x^2", 1, Math.PI);
  L("y=\\alpha x", 2, 6, ["alpha = 3"]);
  L("f\\left(x\\right)=x^2,\\ \\left\\{x>0\\right\\}", 2, 4);
  assert.ok(Number.isNaN(one(SG.fromLatex("f\\left(x\\right)=x^2,\\ \\left\\{x>0\\right\\}")).evalFns.f({ x: -2, y: NaN })));
  assert.equal(one(SG.fromLatex("\\left(\\cos t,\\sin t\\right)")).kind, "parametric");
  assert.equal(one(SG.fromLatex("r=\\cos\\left(3\\theta\\right)")).kind, "polar");
  assert.equal(one(SG.fromLatex("x^2+y^2\\le9")).kind, "region");
  assert.throws(() => SG.fromLatex("\\lim_{x\\to0}\\frac{\\sin x}{x}"), /Limits/);
});

test("the LaTeX writer and reader agree", () => {
  const samples = ["y = x^2 - 3x + 2", "y = 2(x + 1)^3", "y = sin^2 x + cos(2x)", "y = |x - 2| / (x + 1)", "y = e^(-x^2/2)", "y = nthroot(x, 3)",
    "y = log(2, x)", "y = {x < 1: x + 1, (x - 3)^2 - 2}", "y = x^2 {0 <= x <= 2}", "y = d/dx(x^3)", "y = int(0, x, t^2, t)", "y = sum(n, 0, 5, x^n/n!)",
    "y = floor(x) + ceil(x)", "y = nCr(6, 2) x", "y = 3!"];
  for (const s of samples) {
    const back = SG.fromLatex(SG.toLatex(s));
    for (const x of [-1.5, 0.5, 1.3, 2.7]) {
      const a = at(s, x), b = at(back, x);
      if (Number.isNaN(a)) assert.ok(Number.isNaN(b), `${s} -> ${back} at ${x}`); else near(b, a, 1e-6);
    }
  }
});

test("capital letters are their own variables", () => {
  near(val("E + 1", ["E = 2"]), 3);
  near(val("e"), Math.E);
  assert.equal(one("E = 2d", ["d = 1"]).kind, "define");
});

test("fromLatex: a typed dx (\\differentialD x) works the same as Desmos's dx", () => {
  const typed = SG.fromLatex("\\int_0^{0.373}\\left(\\frac{1}{2}\\right)\\cdot\\left(\\frac{5}{2}\\cdot x\\right)^2\\differentialD x");
  const pasted = SG.fromLatex("\\int_0^{0.373}\\left(\\frac{1}{2}\\right)\\cdot\\left(\\frac{5}{2}\\cdot x\\right)^2dx");
  assert.equal(typed, pasted);
  assert.equal(SG.fromLatex("\\int_{0}^{1}x^2\\mathrm{dx}"), "int(0, 1, x^(2), x)");
});
