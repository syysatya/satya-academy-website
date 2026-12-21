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
