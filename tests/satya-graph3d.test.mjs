// Tests for Satya Graph 3D's maths reading and surface building (no drawing). Run with:  node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const S3 = require("../public/tools/lib/satya-graph3d.js");
const BOX = { xmin: -5, xmax: 5, ymin: -5, ymax: 5, zmin: -5, zmax: 5 };
const kind = (t) => { const c = S3.classify(t); return c.kind + (c.solve ? " " + c.solve : ""); };

test("each kind of surface is recognised", () => {
  assert.equal(kind("z = x^2 - y^2"), "cart z");
  assert.equal(kind("x^2 + y^2"), "cart z");
  assert.equal(kind("x = y^2"), "cart x");
  assert.equal(kind("x^2 + y^2 + z^2 = 16"), "implicit");
  assert.equal(kind("r = 3"), "cyl r");
  assert.equal(kind("z = r"), "cyl z");
  assert.equal(kind("theta = z"), "cyl theta");
  assert.equal(kind("rho = 4"), "sph rho");
  assert.equal(kind("\u03c1 = 1 + cos \u03c6"), "sph rho");
  assert.equal(kind("phi = pi/6"), "sph phi");
  assert.equal(kind("a = 2"), "slider");
  assert.equal(S3.classify("r^2 + z^2 = 9").sys, "cyl");
});

test("unsupported input gets a clear message", () => {
  assert.throws(() => S3.classify("x < 2"), /Inequalities/);
  assert.throws(() => S3.classify("(1, 2, 3)"), /Points/);
  assert.throws(() => S3.classify("z = x t"), /not t/);
});

test("sliders feed surfaces, and a missing slider is named", () => {
  const A = S3.analyze(["z = a x", "a = 2", "z = b y"]);
  assert.equal(A.values.a, 2);
  assert.equal(A.items[0].f({ x: 3, y: 0 }), 6);
  assert.equal(A.items[2].missing, "b");
});

test("a sphere drawn three ways lands on radius 4", () => {
  for (const text of ["x^2 + y^2 + z^2 = 16", "rho = 4", "r^2 + z^2 = 16"]) {
    const r = S3.analyze([text]).items[0], m = S3.buildMesh(r.c, r.f, BOX, "balanced");
    assert.ok(m.count > 1000, text);
    let worst = 0;
    for (let i = 0; i < m.count; i++) worst = Math.max(worst, Math.abs(Math.hypot(m.pos[3 * i], m.pos[3 * i + 1], m.pos[3 * i + 2]) - 4));
    assert.ok(worst < 0.05, text + " " + worst);
  }
});

test("cylinder r = 3 and cone phi = pi/4", () => {
  let r = S3.analyze(["r = 3"]).items[0], m = S3.buildMesh(r.c, r.f, BOX, "fast");
  for (let i = 0; i < m.count; i++) assert.ok(Math.abs(Math.hypot(m.pos[3 * i], m.pos[3 * i + 1]) - 3) < 1e-4);
  r = S3.analyze(["phi = pi/4"]).items[0]; m = S3.buildMesh(r.c, r.f, BOX, "fast");
  for (let i = 0; i < m.count; i++) assert.ok(Math.abs(Math.hypot(m.pos[3 * i], m.pos[3 * i + 1]) - m.pos[3 * i + 2]) < 1e-3);
});

test("an asymptote is not bridged", () => {
  const r = S3.analyze(["z = 1/x"]).items[0], m = S3.buildMesh(r.c, r.f, BOX, "fast");
  for (let t = 0; t < m.count; t += 3) {
    const zs = [m.pos[3 * t + 2], m.pos[3 * t + 5], m.pos[3 * t + 8]];
    assert.ok(Math.max(...zs) - Math.min(...zs) < 15);
  }
});
