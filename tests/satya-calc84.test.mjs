// Satya Calc 84 engine (public/tools/lib/ti84/engine.js): answers as the TI-84 Plus CE shows them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const C = createRequire(import.meta.url)("../public/tools/lib/ti84/engine.js");
const eq = (src, want, mode) => assert.equal(C.calc(src, { mode: mode || {} }), want, src);

test("order of operations", () => {
  eq("2+3×4", "14"); eq("-2²", "-4"); eq("2^3^2", "64"); eq("2π", "6.283185307"); eq("3(4+1)", "15"); eq("(1+2", "3"); eq("10 nCr 3", "120"); eq("10nPr3", "720");
});
test("number display: 10 digits, no leading zero, ᴇ form", () => {
  eq("1÷3", ".3333333333"); eq("-1÷3", "-.3333333333"); eq("2^40", "1.099511628ᴇ12"); eq("0.0001234", "1.234ᴇ-4"); eq("2E-3", ".002"); eq("123.456", "123.456");
  eq("1÷3", ".33", { fix: 2 }); eq("12345", "1.2345ᴇ4", { fmt: "sci" }); eq("12345", "12.345ᴇ3", { fmt: "eng" });
});
test("fractions", () => {
  eq("1⁄2+1⁄3", "5/6"); eq("1/2+1/3►Frac", "5/6"); eq(".75►Frac", "3/4"); eq("π►Frac", "3.141592654"); eq("1⁄2►Dec", ".5");
  eq("7⁄4►n/d◄►Un/d", "1 3/4"); eq("3⁄2", "1 1/2", { fracType: "Un/d" }); eq("1/3+1/6", "1/2", { ans: "frac" });
});
test("functions", () => {
  eq("sin(30)", ".5", { angle: "deg" }); eq("sin(π÷6)", ".5"); eq("√(8)", "2.828427125"); eq("(-8)^(1/3)", "-2"); eq("3ˣ√8", "2"); eq("log(1000)", "3"); eq("logBASE(8,2)", "3");
  eq("round(π,3)", "3.142"); eq("iPart(-3.7)", "-3"); eq("int(-3.7)", "-4"); eq("fPart(3.75)", ".75"); eq("lcm(4,6)", "12"); eq("gcd(12,18)", "6"); eq("remainder(17,5)", "2"); eq("5!", "120");
  eq("nDeriv(X²,X,3)", "6"); eq("fnInt(X²,X,0,3)", "9"); eq("fMin(X²-2X,X,-5,5)", "1"); eq("Σ(K,K,1,100)", "5050"); eq("30.5►DMS", "30°30′0″"); eq("30°15′", "30.25", { angle: "deg" });
});
test("errors", () => {
  eq("1÷0", "ERR:DIVIDE BY 0"); eq("0^0", "ERR:DOMAIN"); eq("ln(0)", "ERR:DOMAIN"); eq("√(-4)", "ERR:NONREAL ANS"); eq("tan(90)", "ERR:DOMAIN", { angle: "deg" });
  eq("sin⁻¹(2)", "ERR:DOMAIN"); eq("70!", "ERR:OVERFLOW"); eq("1+", "ERR:SYNTAX"); eq("1..2", "ERR:SYNTAX"); eq("1E99×10", "ERR:OVERFLOW");
});
test("complex numbers", () => { eq("√(-4)", "2i", { cplx: "a+bi" }); eq("(1+2i)(3-i)", "5+5i"); eq("i^2", "-1"); eq("3+4i►Polar", "5e^(.927295218i)"); });
test("variables and Ans", () => {
  const ctx = { vars: {}, mode: {} };
  assert.equal(C.calc("5→A", ctx), "5"); assert.equal(C.calc("A²", ctx), "25"); assert.equal(C.calc("Ans+1", ctx), "26");
});
test("Y= functions (phase 2)", () => {
  const funcs = { "Y₁": C.parse(C.tokenize("X²+1")), "Y₂": C.parse(C.tokenize("Y₁(X)×2")) };
  const ctx = { vars: { X: 2 }, mode: {}, funcs };
  assert.equal(C.calc("Y₁(3)", ctx), "10"); assert.equal(C.calc("Y₁", ctx), "5"); assert.equal(C.calc("Y₂(1)", ctx), "4");
  assert.equal(C.calc("Y₃", ctx), "ERR:UNDEFINED");
  assert.equal(C.fx(funcs["Y₁"], 4, { vars: {}, mode: {}, funcs }), 17);
  assert.ok(Number.isNaN(C.fx(C.parse(C.tokenize("√(X)")), -1, { vars: {}, mode: {}, funcs })));
  const loop = { "Y₁": C.parse(C.tokenize("Y₁+1")) };
  assert.equal(C.calc("Y₁", { vars: {}, mode: {}, funcs: loop }), "ERR:INVALID");
  assert.ok(Math.abs(C.integrate((x) => x * x, -2, 2) - 16 / 3) < 1e-9);
});
test("lists (phase 3)", () => {
  const ctx = { vars: {}, mode: {}, lists: {} };
  const q = (s) => C.calc(s, ctx);
  assert.equal(q("{1,2,3}→L₁"), "{1 2 3}"); assert.equal(q("L₁²"), "{1 4 9}"); assert.equal(q("L₁+{10,20,30}"), "{11 22 33}");
  assert.equal(q("sum(L₁)"), "6"); assert.equal(q("L₁(2)"), "2"); assert.equal(q("dim(L₁)"), "3"); assert.equal(q("seq(X²,X,1,5)"), "{1 4 9 16 25}");
  assert.equal(q("cumSum({1,2,3})"), "{1 3 6}"); assert.equal(q("{1,2}+{1,2,3}"), "ERR:DIM MISMATCH"); assert.equal(q("L₁(4)"), "ERR:INVALID DIM");
  assert.equal(q("SortD(L₁)"), "Done"); assert.equal(q("L₁"), "{3 2 1}"); assert.equal(q("{.5,.25}►Frac"), "{1/2 1/4}");
  assert.equal(q("mean({2,4,4,4,5,5,7,9})"), "5"); assert.equal(q("stdDev({2,4,4,4,5,5,7,9})"), "2.138089935"); assert.equal(q("median({1,3,2,4})"), "2.5");
});
test("distributions (phase 3)", () => {
  eq("normalcdf(-1,1)", ".6826894921"); eq("normalcdf(-1E99,1.96)", ".9750021049"); eq("invNorm(.975)", "1.959963985"); eq("invNorm(.05,100,15)", "75.3271956");
  eq("tcdf(-2,2,10)", ".9266119652"); eq("invT(.975,10)", "2.228138852"); eq("binompdf(10,.5,3)", ".1171875"); eq("binomcdf(10,.5,3)", ".171875");
  eq("poissonpdf(3,2)", ".2240418077"); eq("geometcdf(.2,3)", ".488"); eq("binompdf(2,.5)", "{.25 .5 .25}"); eq("normalpdf(0)", ".3989422804");
});
test("statistics (phase 3)", () => {
  const o = C.STAT.oneVar([1, 2, 3, 4, 5, 6, 7]); assert.equal(o.Q1, 2); assert.equal(o.med, 4); assert.equal(o.Q3, 6); assert.ok(Math.abs(o.Sx - 2.160246899) < 1e-9);
  const e = C.STAT.oneVar([1, 2, 3, 4]); assert.equal(e.Q1, 1.5); assert.equal(e.Q3, 3.5);
  const L = C.STAT.regress("lin", [1, 2, 3, 4, 5], [2, 4.1, 5.9, 8.2, 9.8]); assert.ok(Math.abs(L.a - 1.97) < 1e-12 && Math.abs(L.b - 0.09) < 1e-12 && Math.abs(L.r - 0.9988296493) < 1e-9);
  const Q = C.STAT.regress("quad", [0, 1, 2, 3], [1, 2, 5, 10]); assert.ok(Math.abs(Q.a - 1) < 1e-9 && Q.b === 0 && Math.abs(Q.c - 1) < 1e-9);
  const X = C.STAT.regress("exp", [0, 1, 2], [3, 6, 12]); assert.ok(Math.abs(X.a - 3) < 1e-9 && Math.abs(X.b - 2) < 1e-9);
});
test("matrices (phase 4)", () => {
  const ctx = { vars: {}, mode: {}, lists: {}, mats: {} };
  const q = (s) => C.calc(s, ctx);
  assert.equal(q("[[1,2][3,4]]→[A]"), "[[1 2][3 4]]"); assert.equal(q("det([A])"), "-2"); assert.equal(q("[A]⁻¹"), "[[-2 1][1.5 -.5]]");
  assert.equal(q("[A]ᵀ"), "[[1 3][2 4]]"); assert.equal(q("[A]×[A]"), "[[7 10][15 22]]"); assert.equal(q("[A]^3"), "[[37 54][81 118]]");
  assert.equal(q("rref([[1,2,3][4,5,6]])"), "[[1 0 -1][0 1 2]]"); assert.equal(q("[A](2,1)"), "3"); assert.equal(q("dim([A])"), "{2 2}");
  assert.equal(q("[[1,2][2,4]]⁻¹"), "ERR:SINGULAR MAT"); assert.equal(q("[[1,2]]+[A]"), "ERR:DIM MISMATCH"); assert.equal(q("*row+(-3,[A],1,2)"), "[[1 2][0 -2]]");
});
test("Med-Med and tests helpers (phase 4)", () => {
  const m = C.STAT.regress("med", [1, 2, 3, 4, 5, 6, 7, 8, 9], [2, 4, 5, 4, 5, 7, 8, 9, 10]); assert.ok(Math.abs(m.a - 5 / 6) < 1e-12 && Math.abs(m.b - 11 / 6) < 1e-12);
  const T = C.TESTS; assert.ok(Math.abs(T.p2(2, "≠", T.zc) - 0.0455002639) < 1e-9); assert.ok(Math.abs(T.tcrit(0.95, 24) - 2.063898562) < 1e-8);
  const x = T.chiFromMats([[10, 20], [30, 40]]); assert.ok(Math.abs(x.x2 - 0.7936507937) < 1e-9 && x.df === 1);
});
test("ANOVA (phase 5)", () => {
  const ctx = { vars: {}, mode: {}, lists: { "L₁": [1, 2, 3], "L₂": [2, 3, 4], "L₃": [5, 6, 7] } };
  const r = C.run(C.parse(C.tokenize("ANOVA(L₁,L₂,L₃)")), ctx), x = r.extra;
  assert.equal(x.F, 13); assert.equal(x.dff, 2); assert.equal(x.dfe, 6); assert.equal(x.ssf, 26); assert.equal(x.sse, 6); assert.ok(Math.abs(x.p - 0.006591796875) < 1e-10);
  assert.ok(C.show(r, {}).block);
});
