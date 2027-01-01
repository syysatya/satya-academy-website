// The maths behind the Calculus II Lab (public/tools/calculus/calculus-2-core.js), checked against exact values.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
const C = createRequire(import.meta.url)("../public/tools/calculus/calculus-2-core.js"), S = C.SECTIONS;
const book = JSON.parse(readFileSync(new URL("../content/calculus-2/course.json", import.meta.url), "utf8"));
const defaults = (k) => Object.fromEntries(S[k].params.map((p) => [p.k, p.d]));
const run = (k, o = {}) => S[k].run({ ...defaults(k), ...o });
const near = (a, b, tol = 1e-4) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} is not ${b}`);
const val = (r, name) => { const v = (r.out.find(([n]) => n.startsWith(name)) || [])[1]; assert.ok(v !== undefined, name); return Number(String(v).replace("−", "-").replace(/ .*$/, "")); };
const PI = Math.PI;

test("every textbook section has a tool: its own, or one of the site's tools", () => {
  const own = Object.keys(S), all = Object.keys(book.sections);
  assert.equal(all.length, 36); assert.deepEqual(all.filter((k) => !own.includes(k)), ["9.2", "10.5"]);
  assert.deepEqual(own.filter((k) => !all.includes(k)), []);
});
test("defaults, examples and both ends of every slider give a clean result or a clear message", () => {
  for (const [k, s] of Object.entries(S)) {
    const tries = [{}, ...(s.presets || []).map((p) => p[1])];
    for (const p of s.params) for (const v of p.type === "range" ? [p.min, p.max] : p.type === "pick" ? p.list.map((x) => x[0]) : []) tries.push({ [p.k]: v });
    tries.forEach((o, i) => { let r; try { r = run(k, o); } catch (e) { assert.ok(i > (s.presets || []).length, `${k} ${JSON.stringify(o)}: ${e.message}`); assert.ok(/[.]$/.test(e.message) && !/undefined|not a function|null/.test(e.message), `${k}: ${e.message}`); return; }
      assert.ok(!/NaN|undefined/.test(JSON.stringify([r.out, r.steps, r.note])), `${k} ${JSON.stringify(o)} ${JSON.stringify(r.out)}`);
      if (r.view) assert.ok(r.view.every(Number.isFinite) && r.view[1] > r.view[0] && r.view[3] > r.view[2], `${k} ${JSON.stringify(o)} view ${r.view}`); });
  }
  for (const bad of ["", "foo(", "y = x", "x + q"]) assert.throws(() => run("8.1", { f: bad }), /[.]$/);
});
test("chapter 7", () => {
  let r = run("7.1", { q: "xex", b: 2 }); near(val(r, "∫ u dv"), Math.E ** 2 + 1); for (const q of ["xex", "xcos", "ln", "atan", "xln"]) for (const u of ["0", "1"]) { r = run("7.1", { q, u, b: 2 }); near(val(r, "∫ u dv"), val(r, "uv −"), 2e-4); }
  near(val(run("7.2", { m: 2, n: 0, b: PI }), "∫"), PI / 2, 1e-3); near(val(run("7.2", { m: 3, n: 2, b: PI }), "∫"), 4 / 15, 1e-3);
  assert.match(run("7.2", { m: 3, n: 2 }).steps[2], /-u\^\{2\} \+ u\^\{4\}.*-\\frac\{u\^\{3\}\}\{3\} \+ \\frac\{u\^\{5\}\}\{5\}/); assert.match(run("7.2", { m: 2, n: 3 }).steps[2], /\\frac\{u\^\{3\}\}\{3\} - \\frac\{u\^\{5\}\}\{5\}/);
  r = run("7.4", { p: 1, q: 5, r: 1, s: -2 }); near(val(r, "A"), 2); near(val(r, "B"), -1); r = run("7.4", { p: 2, q: 3, r: 1, s: 1 }); near(val(r, "A"), 2); near(val(r, "B"), 5);
  for (const t of ["q", "s", "t", "l"]) for (const k of [1, 2]) { r = run("7.6", { t, k, a: 3, x: .7 }); near(val(r, "slope"), val(r, "f at"), 1e-3); }
  const n = run("7.7", { f: "1/x", a: "1", b: "2", n: 10 }).nums; near(n.T, .693771, 1e-6); near(n.M, .692835, 1e-6); near(n.S, .693150, 1e-6); assert.throws(() => run("7.7", { m: "S", n: 5 }), /even/);
  near(run("7.8", { p: 2 }).lim, 1); assert.equal(run("7.8", { p: 1 }).lim, Infinity); assert.equal(run("7.8", { p: .5 }).lim, Infinity); near(run("7.8", { q: "zero", p: .5 }).lim, 2); assert.equal(run("7.8", { q: "zero", p: 1 }).lim, Infinity); near(run("7.8", { q: "exp", p: 2 }).lim, .5);
});
test("the method and test selectors: every problem has a right choice and a hint", () => {
  for (const k of ["7.5", "11.7"]) S[k].list.forEach((q, i) => { assert.equal(run(k, { q: String(i), m: q[1][0] }).tone, "ok"); const wrong = S[k].methods.find((m) => !q[1].includes(m[0])); const r = run(k, { q: String(i), m: wrong[0] }); assert.equal(r.tone, "bad"); assert.match(r.steps[1], /Hint/); });
});
test("chapter 8", () => {
  near(run("8.1", { f: "x^(3/2)", a: "1", b: "4" }).L, (80 * Math.sqrt(10) - 13 * Math.sqrt(13)) / 27); near(run("8.1").L, Math.sqrt(17) + Math.asinh(4) / 4);
  near(run("8.2", { f: "sqrt(4-x^2)", a: "-2", b: "2" }).S, 16 * PI, 1e-2); near(run("8.2", { f: "x^3", a: "0", b: "1" }).S, PI / 27 * (10 * Math.sqrt(10) - 1)); near(run("8.2", { f: "x/2", a: "0", b: "4" }).S, PI * 2 * Math.sqrt(20));
  near(run("8.3", { d: 1, w: 4, h: 3 }).F, 9800 * 4 * 7.5); near(run("8.3", { m: "tri", d: 2, w: 6, h: 3 }).F, 9800 * 9 * 3); near(run("8.3", { m: "semi", d: 0, w: 4 }).F, 9800 * 2 / 3 * 8, 1e-3); const c = run("8.3", { m: "com" }); near(c.X, .75); near(c.Y, 1.6);
  near(run("8.4").CS, .1 * 500 ** 2 + .0002 / 3 * 500 ** 3); near(run("8.4", { m: "flow", r: 50 }).flow, 1 / 16);
  near(run("8.5", { mu: 5, s: 1, a: 4, b: 6 }).P, .682689); near(run("8.5", { d: "e", mu: 5, a: 0, b: 5 }).P, 1 - 1 / Math.E); near(run("8.5", { d: "u", mu: 5, a: 4, b: 20 }).P, .6);
});
test("chapter 9: solutions satisfy their equations", () => {
  for (const m of ["g", "c", "l"]) for (const t of [1, 6]) { const r = run("9.1", { m, t, k: .3, y0: 30 }); near(val(r, "Left"), val(r, "Right"), 2e-3); }
  const slope = (f, x) => (f(x + 1e-5) - f(x - 1e-5)) / 2e-5;
  for (const [q, c, x] of [["xy", 1.5, .8], ["sq", 2, 1], ["ci", -2, 1], ["y2", 1, .5], ["ex", 3, 1]]) { const r = run("9.3", { q, c }); near(r.sol(0), c); near(slope(r.sol, x), r.rhs(x, r.sol(x)), 1e-3); }
  near(run("9.4", { P: 10, k: .5, M: 100, t: 5 }).P, 100 / (1 + 9 * Math.exp(-2.5)));
  for (const o of [{ m: "c", a: 2, b: 3, y0: 1 }, { m: "p", a: 2, b: 2, y0: 4 }, { m: "rl", a: 12, b: 60, L: 4, y0: 0 }]) { const r = run("9.5", o), x = 1.7; near(slope(r.sol, x), r.rhs(x, r.sol(x)), 1e-3); near(r.sol(o.m === "p" ? 1 : 0), o.y0, 1e-9); }
  near(run("9.5", { m: "rl", a: 12, b: 60, L: 4, y0: 0 }).sol(1), 5 * (1 - Math.exp(-3)));
  const P = run("9.6"), V = ([, R, W]) => .00002 * R - .02 * Math.log(R) + .001 * W - .08 * Math.log(W); near(V(P.pts.at(-1)), V(P.pts[0]), 1e-4); // the known constant of motion
});
test("chapter 10", () => {
  let r = run("10.2", { x: "t - sin(t)", y: "1 - cos(t)", T: 2 }); near(r.L, 8); near(r.A, 3 * PI); r = run("10.2", { x: "t - sin(t)", y: "1 - cos(t)", T: 2, s: 25 }); near(r.m, 1, 1e-3);
  near(run("10.4", { r: "1 + cos(t)", a: 0, b: 360 }).A, 1.5 * PI); near(run("10.4", { r: "1 + cos(t)", a: 0, b: 360 }).L, 8, 1e-3); near(run("10.4", { r: "cos(2t)", a: 315 - 360 + 45, b: 45 }).A, PI / 16);
  for (const [e, k] of [[.5, "ellipse"], [1, "parabola"], [1.5, "hyperbola"]]) { const q = run("10.6", { e, t: 60 }); assert.equal(q.kind, k); near(val(q, "Ratio"), e, 2e-3); }
});
test("chapter 11", () => {
  assert.equal(run("11.1", { a: "1/n", L: "0", e: .1 }).N, 10); assert.equal(run("11.1", { a: "(-1)^n", L: "1" }).N, null);
  near(run("11.2", { a: "1/(n*(n+1))", n: 50 }).S, 50 / 51); assert.match(run("11.2", { a: "n/(n+1)" }).note, /diverges/); assert.doesNotMatch(run("11.2", { a: "1/n" }).note, /converges/);
  let r = run("11.3", { p: 3, n: 10 }); near(r.lo, 1.197532 + 1 / 242, 1e-5); near(r.hi, 1.197532 + 1 / 200, 1e-5); assert.ok(r.lo < 1.2020569 && r.hi > 1.2020569);
  near(run("11.4", { a: "5/(2n^2+4n+3)", b: "1/n^2" }).c, 2.5, 2e-2); near(run("11.4").c, 1);
  r = run("11.5", { b: "1/n", n: 10 }); assert.ok(r.conv); near(r.s, .6456349); near(r.est, Math.LN2, 1e-4); assert.ok(run("11.5", { b: "1/sqrt(n)" }).conv && run("11.5", { b: "1/n!" }).conv && run("11.5", { b: "n^2/(n^3+1)" }).conv && !run("11.5", { b: "n/(2n+1)" }).conv);
  for (const [a, L] of [["n^3/3^n", 1 / 3], ["n!/10^n", Infinity], ["1/n^2", 1], ["((2n+3)/(3n+2))^n", 2 / 3], ["(-2)^n/n!", 0], ["2^n/n", 2]]) { const g = run("11.6", { a }).L; if (Number.isFinite(L)) near(g, L, 1e-2); else assert.equal(g, L); }
  const inn = (q, x) => run("11.8", { q, x }).inside; assert.ok(inn("h", -1) && !inn("h", 1) && inn("s", 4) && inn("s", 2) && !inn("s", 4.05) && !inn("g", 1) && !inn("t", -2) && inn("t", 1.95) && inn("e", 5) && inn("f", 0) && !inn("f", .05));
  for (const q of "abcde") { r = run("11.9", { q, x: .5, n: 25 }); near(r.T, r.f, 1e-4); }
  for (const f of "escrli") { const a = "lri".includes(f) ? 2 : 0; r = run("11.11", { f, a, n: 4, d: 1 }); assert.ok(r.E <= r.bd * (1 + 1e-9), f); assert.ok(r.E < .1, f); }
  near(run("11.10", { f: "s", n: 5 }).T(.5), .5 - .125 / 6 + .03125 / 120, 1e-9);
});
