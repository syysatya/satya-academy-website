// Tests for the Volumes of Revolution tool's math (public/tools/calculus/volumes-core.js). Run with:  node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const VC = require("../public/tools/calculus/volumes-core.js");

const near = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) < tol * Math.max(1, Math.abs(b)), `${a} is not ${b}`);
const P = (spec) => { const p = VC.setup(spec); assert.ok(!p.error, p.error); return p; };

test("disk: y = sqrt(x) about the x-axis on [0, 4] is 8π", () => {
  const p = P({ method: "disk", axis: "x", f: "y = sqrt(x)", a: "0", b: "4" });
  assert.equal(p.v, "x"); near(VC.volume(p), 8 * Math.PI); assert.equal(VC.piForm(VC.volume(p)), "8\\pi");
});
test("disk: a cone y = x about the x-axis on [0, 3] is 9π", () => {
  near(VC.volume(P({ method: "disk", axis: "x", f: "x", a: 0, b: 3 })), 9 * Math.PI);
});
test("disk about y-axis integrates in y: x = y^2 on [0, 2] is 32π/5", () => {
  const p = P({ method: "disk", axis: "y", f: "x = y^2", a: "0", b: "2" });
  assert.equal(p.v, "y"); near(VC.volume(p), 32 * Math.PI / 5); assert.equal(VC.piForm(VC.volume(p)), "\\frac{32\\pi}{5}");
});
test("washer: between y = x and y = x^2 about the x-axis is 2π/15", () => {
  near(VC.volume(P({ method: "washer", axis: "x", f: "x", g: "x^2", a: 0, b: 1 })), 2 * Math.PI / 15);
});
test("washer about y = -1: between y = x and y = x^2 is 7π/15... checked by sum", () => {
  const p = P({ method: "washer", axis: "h", k: "-1", f: "x", g: "x^2", a: 0, b: 1 });
  // R = x + 1, r = x^2 + 1: π∫(x²+2x+1 - x⁴-2x²-1) = π(-1/3 + 1 - 1/5) = 7π/15
  near(VC.volume(p), 7 * Math.PI / 15);
});
test("shell: y = x - x^2 about the y-axis is π/6", () => {
  const p = P({ method: "shell", axis: "y", f: "x - x^2", a: 0, b: 1 });
  assert.equal(p.v, "x"); near(VC.volume(p), Math.PI / 6);
});
test("shell and washer agree on the same solid", () => {
  // region under y = sqrt(x), 0..4, about the x-axis: shells in y with height 4 - y^2
  const s = VC.volume(P({ method: "shell", axis: "x", f: "4", g: "x = y^2", a: 0, b: 2 }));
  near(s, 8 * Math.PI);
});
test("slice sums approach the volume", () => {
  const p = P({ method: "disk", axis: "x", f: "sqrt(x)", a: 0, b: 4 }), V = VC.volume(p);
  assert.ok(Math.abs(VC.sliceSum(p, 40) - V) < Math.abs(VC.sliceSum(p, 4) - V) + 1e-12);
  near(VC.sliceSum(p, 400), V, 1e-3);
});
test("errors are plain", () => {
  assert.match(VC.setup({ method: "disk", axis: "x", f: "y^2", a: 0, b: 1 }).error, /Use only x/);
  assert.match(VC.setup({ method: "disk", axis: "x", f: "x", a: 2, b: 1 }).error, /bigger/);
  assert.match(VC.setup({ method: "shell", axis: "v", k: "", f: "x", a: 0, b: 1 }).error, /axis/);
  assert.ok(VC.setup({ method: "shell", axis: "y", f: "x^2", a: -1, b: 1 }).warn);
});
test("meshes are built", () => {
  const p = P({ method: "washer", axis: "x", f: "x", g: "x^2", a: 0, b: 1 });
  const half = VC.revolve(p, VC.regionSegs(p, 40), Math.PI), full = VC.revolve(p, VC.regionSegs(p, 40), 2 * Math.PI);
  assert.ok(half.count > 0 && full.count > 0 && half.pos.every(Number.isFinite));
  assert.ok(VC.allSlices(p, 10, 2 * Math.PI).count > 0);
  const b = VC.bounds(p); near(b.xmax - b.xmin, b.zmax - b.zmin); near(b.ymax - b.ymin, b.xmax - b.xmin);
  assert.equal(VC.setupTex(p).lines.length, 3);
});
test("a doughnut is 6π²", () => {
  const V = VC.volume(P({ method: "washer", axis: "x", f: "3 + sqrt(1 - x^2)", g: "3 - sqrt(1 - x^2)", a: -1, b: 1 }));
  near(V, 6 * Math.PI * Math.PI, 1e-7); assert.equal(VC.piForm(V), "6\\pi^{2}");
});
