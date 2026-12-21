/* Satya Graph 3D: surfaces in space for Satya Academy's Math Tools.
   Reads maths with Satya Graph (satya-graph.js, loaded first) and draws with plain WebGL, so no 3D library is downloaded.
   What it draws: explicit surfaces (z = f(x, y), also x = … and y = …), implicit surfaces (F(x, y, z) = 0),
   cylindrical (r, θ, z) and spherical (ρ, θ, φ) surfaces, with sliders. φ is measured down from the +z axis.
   Works in the browser (window.SatyaGraph3D) and in Node for tests (no drawing there). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("./satya-graph.js"));
  else root.SatyaGraph3D = factory(root.SatyaGraph);
})(typeof self !== "undefined" ? self : this, function (SG) {
  "use strict";
  var TAU = 2 * Math.PI;
  var COORD = { x: 1, y: 1, z: 1, r: 1, theta: 1, rho: 1, phi: 1 };
  var CART = ["x", "y", "z"], CYL = ["r", "theta", "z"], SPH = ["rho", "theta", "phi"];
  var PALETTE = ["#c74440", "#2d70b3", "#388c46", "#6042a6", "#e0751a"];
  var SWATCHES = PALETTE.concat(["#0f47a1", "#d4386f", "#0f8b8d", "#7a5c3a", "#5b6b82"]);
  var QUALITY = { fast: [44, 26], balanced: [80, 42], sharp: [130, 60] }; // [grid for f(u, v) surfaces, grid for F = 0]

  function MathError(m) { var e = new Error(m); e.isMath = true; return e; }
  function pre(text) { return String(text || "").replace(/\u03c1/g, " rho ").replace(/[\u03c6\u03d5]/g, " phi "); }

  /* Every variable name a tree uses (bound names of sums and integrals left out). */
  function used(n, acc) {
    acc = acc || {};
    if (!n || typeof n !== "object") return acc;
    if (Array.isArray(n)) { n.forEach(function (m) { used(m, acc); }); return acc; }
    if (n.t === "var") acc[n.name] = 1;
    if (n.t === "deriv") acc[n.v] = 1;
    if (n.t === "int" || n.t === "sum") {
      used(n.lo, acc); used(n.hi, acc);
      var inner = used(n.body, {}); delete inner[n.v];
      Object.keys(inner).forEach(function (k) { acc[k] = 1; });
      return acc;
    }
    Object.keys(n).forEach(function (k) { if (k !== "t" && n[k] && typeof n[k] === "object") used(n[k], acc); });
    return acc;
  }
  function only(u, list) { return Object.keys(u).every(function (k) { return !COORD[k] || list.indexOf(k) >= 0; }); }
  function solved(A, B) {
    if (A.t !== "var" || !COORD[A.name]) return null;
    var v = A.name, u = used(B);
    if (u[v]) return null;
    if (CART.indexOf(v) >= 0 && only(u, CART)) return { kind: "cart", solve: v, f: B };
    if (CYL.indexOf(v) >= 0 && only(u, CYL)) return { kind: "cyl", solve: v, f: B };
    if (SPH.indexOf(v) >= 0 && only(u, SPH)) return { kind: "sph", solve: v, f: B };
    return null;
  }

  /* What a line of text is: a slider, a surface solved for one coordinate, or an implicit surface. */
  function classify(text) {
    var st = SG.parse(pre(text));
    if (st.restr && st.restr.length) throw MathError("Restrictions such as {x > 0} are not drawn in 3D yet.");
    var L = st.lhs;
    if (L.t === "tuple") throw MathError("Points are not drawn in 3D yet.");
    if (!st.rels.length) {
      var u0 = used(L);
      if (u0.t) throw MathError("Use x, y, z (or r, \u03b8, \u03c1, \u03c6), not t.");
      if (only(u0, ["x", "y"])) return { kind: "cart", solve: "z", f: L, bare: true };
      if (only(u0, ["r", "theta"])) return { kind: "cyl", solve: "z", f: L, bare: true };
      throw MathError("Write an equation, such as z = \u2026 or \u2026 = 0.");
    }
    if (st.rels.length !== 1 || st.rels[0].op !== "=") throw MathError("Inequalities are not drawn in 3D yet. Use \u201c=\u201d.");
    var R = st.rels[0].e, all = used(R, used(L));
    if (all.t) throw MathError("Use x, y, z (or r, \u03b8, \u03c1, \u03c6), not t.");
    if (L.t === "var" && !COORD[L.name] && L.name !== "t") {
      if (Object.keys(used(R)).some(function (k) { return COORD[k]; })) throw MathError("To draw a surface, start with z = \u2026 (" + L.name + " is a slider name).");
      return { kind: "slider", name: L.name, f: R };
    }
    var s = solved(L, R) || solved(R, L);
    if (s) return s;
    var sys = all.rho || all.phi ? "sph" : all.r || all.theta ? "cyl" : "cart";
    return { kind: "implicit", f: { t: "bin", op: "-", a: L, b: R }, sys: sys, derived: !!(all.r || all.theta || all.rho || all.phi) };
  }
  var LABEL = {
    "cart z": "Explicit surface: z = f(x, y)", "cart x": "Explicit surface: x = f(y, z)", "cart y": "Explicit surface: y = f(x, z)",
    "cyl z": "Cylindrical: z = f(r, \u03b8)", "cyl r": "Cylindrical: r = f(\u03b8, z)", "cyl theta": "Cylindrical: \u03b8 = f(r, z)",
    "sph rho": "Spherical: \u03c1 = f(\u03b8, \u03c6)", "sph phi": "Spherical: \u03c6 = f(\u03c1, \u03b8)", "sph theta": "Spherical: \u03b8 = f(\u03c1, \u03c6)",
    implicit: "Implicit surface: F(x, y, z) = 0"
  };
  function describe(c) { return c.kind === "implicit" ? LABEL.implicit + (c.sys === "cyl" ? " (in cylindrical)" : c.sys === "sph" ? " (in spherical)" : "") : LABEL[c.kind + " " + c.solve] || ""; }

  function nice(span) { var p = Math.pow(10, Math.floor(Math.log10(span))), m = span / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; }

  /* ---------- meshes (no drawing, so they also run in Node) ---------- */
  function Out() { this.p = []; this.n = []; this.uv = []; }
  Out.prototype.v = function (x, y, z, nx, ny, nz, a, b) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.uv.push(a, b); };
  Out.prototype.done = function () { return { pos: new Float32Array(this.p), nor: new Float32Array(this.n), uv: new Float32Array(this.uv), count: this.p.length / 3 }; };

  /* A surface given as map(u, v) → (x, y, z) on a grid. lu, lv: how many mesh lines run across u and v. */
  function gridMesh(map, u0, u1, v0, v1, N, lu, lv, box) {
    var M = N + 1, P = new Float64Array(M * M * 3), o = [0, 0, 0];
    var lo = [box.xmin, box.ymin, box.zmin], hi = [box.xmax, box.ymax, box.zmax], rg = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]];
    for (var j = 0; j <= N; j++) for (var i = 0; i <= N; i++) {
      map(u0 + (u1 - u0) * i / N, v0 + (v1 - v0) * j / N, o);
      var q = (j * M + i) * 3;
      for (var a = 0; a < 3; a++) { var w = o[a]; P[q + a] = isFinite(w) ? Math.max(lo[a] - 10 * rg[a], Math.min(hi[a] + 10 * rg[a], w)) : NaN; }
    }
    function at(i, j, a) { return P[(j * M + i) * 3 + a]; }
    var Nn = new Float64Array(M * M * 3);
    for (j = 0; j <= N; j++) for (i = 0; i <= N; i++) {
      var i0 = i > 0 && isFinite(at(i - 1, j, 0)) ? i - 1 : i, i1 = i < N && isFinite(at(i + 1, j, 0)) ? i + 1 : i;
      var j0 = j > 0 && isFinite(at(i, j - 1, 0)) ? j - 1 : j, j1 = j < N && isFinite(at(i, j + 1, 0)) ? j + 1 : j;
      var du = [at(i1, j, 0) - at(i0, j, 0), at(i1, j, 1) - at(i0, j, 1), at(i1, j, 2) - at(i0, j, 2)];
      var dv = [at(i, j1, 0) - at(i, j0, 0), at(i, j1, 1) - at(i, j0, 1), at(i, j1, 2) - at(i, j0, 2)];
      q = (j * M + i) * 3;
      Nn[q] = du[1] * dv[2] - du[2] * dv[1]; Nn[q + 1] = du[2] * dv[0] - du[0] * dv[2]; Nn[q + 2] = du[0] * dv[1] - du[1] * dv[0];
    }
    var out = new Out();
    function put(i, j) { var q2 = (j * M + i) * 3; out.v(P[q2], P[q2 + 1], P[q2 + 2], Nn[q2], Nn[q2 + 1], Nn[q2 + 2], lu * i / N, lv * j / N); }
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
      var ok = true;
      for (a = 0; a < 3 && ok; a++) {
        var c1 = at(i, j, a), c2 = at(i + 1, j, a), c3 = at(i, j + 1, a), c4 = at(i + 1, j + 1, a);
        if (!(isFinite(c1) && isFinite(c2) && isFinite(c3) && isFinite(c4))) ok = false;
        else if (Math.max(c1, c2, c3, c4) - Math.min(c1, c2, c3, c4) > 1.5 * rg[a]) ok = false; // a jump across an asymptote
      }
      if (!ok) continue;
      put(i, j); put(i + 1, j); put(i + 1, j + 1);
      put(i, j); put(i + 1, j + 1); put(i, j + 1);
    }
    return out.done();
  }

  var CORNER = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
  var TETS = [[0, 5, 1, 6], [0, 1, 2, 6], [0, 2, 3, 6], [0, 3, 7, 6], [0, 7, 4, 6], [0, 4, 5, 6]];
  function setDerived(e) {
    e.r = Math.hypot(e.x, e.y); e.theta = Math.atan2(e.y, e.x); if (e.theta < 0) e.theta += TAU;
    e.rho = Math.hypot(e.x, e.y, e.z); e.phi = e.rho ? Math.acos(e.z / e.rho) : 0;
  }
  /* F(x, y, z) = 0 by marching tetrahedra over the viewing box. Mesh lines are level curves at steps of z. */
  function implicitMesh(F, derived, box, N, zstep) {
    var x0 = box.xmin, y0 = box.ymin, z0 = box.zmin, dx = (box.xmax - x0) / N, dy = (box.ymax - y0) / N, dz = (box.zmax - z0) / N;
    var M = N + 1, V = new Float64Array(M * M * M), e = { x: 0, y: 0, z: 0 };
    function f(x, y, z) { e.x = x; e.y = y; e.z = z; if (derived) setDerived(e); var v = F(e); return isFinite(v) ? v : NaN; }
    for (var k = 0; k <= N; k++) for (var j = 0; j <= N; j++) for (var i = 0; i <= N; i++) V[(k * M + j) * M + i] = f(x0 + i * dx, y0 + j * dy, z0 + k * dz);
    var out = new Out(), hx = dx / 2, hy = dy / 2, hz = dz / 2;
    var cv = new Float64Array(8), cp = [];
    for (var c = 0; c < 8; c++) cp.push([0, 0, 0]);
    function vert(a, b) {
      var t = cv[a] / (cv[a] - cv[b]), pa = cp[a], pb = cp[b];
      var x = pa[0] + t * (pb[0] - pa[0]), y = pa[1] + t * (pb[1] - pa[1]), z = pa[2] + t * (pb[2] - pa[2]);
      var gx = f(x + hx, y, z) - f(x - hx, y, z), gy = f(x, y + hy, z) - f(x, y - hy, z), gz = f(x, y, z + hz) - f(x, y, z - hz);
      out.v(x, y, z, gx / dx, gy / dy, gz / dz, z / zstep, 0.5);
    }
    function tri(a1, b1, a2, b2, a3, b3) { vert(a1, b1); vert(a2, b2); vert(a3, b3); }
    for (k = 0; k < N; k++) for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
      var neg = 0, bad = false;
      for (c = 0; c < 8; c++) {
        var C = CORNER[c], v = V[((k + C[2]) * M + j + C[1]) * M + i + C[0]];
        if (v !== v) { bad = true; break; }
        cv[c] = v; if (v < 0) neg++;
        cp[c][0] = x0 + (i + C[0]) * dx; cp[c][1] = y0 + (j + C[1]) * dy; cp[c][2] = z0 + (k + C[2]) * dz;
      }
      if (bad || neg === 0 || neg === 8) continue;
      for (var t = 0; t < 6; t++) {
        var T = TETS[t], ins = [], outs = [];
        for (var q = 0; q < 4; q++) (cv[T[q]] < 0 ? ins : outs).push(T[q]);
        if (ins.length === 1) tri(ins[0], outs[0], ins[0], outs[1], ins[0], outs[2]);
        else if (ins.length === 3) tri(outs[0], ins[0], outs[0], ins[1], outs[0], ins[2]);
        else if (ins.length === 2) { tri(ins[0], outs[0], ins[0], outs[1], ins[1], outs[1]); tri(ins[0], outs[0], ins[1], outs[1], ins[1], outs[0]); }
      }
    }
    return out.done();
  }

  /* The mesh for one classified surface. f is the compiled right-hand side (or F for implicit). */
  function buildMesh(c, f, box, quality) {
    var Q = QUALITY[quality] || QUALITY.balanced, N = Q[0], e = { x: 0, y: 0, z: 0, r: 0, theta: 0, rho: 0, phi: 0 };
    var R = Math.hypot(Math.max(-box.xmin, box.xmax), Math.max(-box.ymin, box.ymax));
    var Rs = Math.hypot(R, Math.max(-box.zmin, box.zmax));
    var rg = { x: box.xmax - box.xmin, y: box.ymax - box.ymin, z: box.zmax - box.zmin };
    function lines(span) { return span / nice(span / 8); }
    if (c.kind === "implicit") return implicitMesh(f, c.derived, box, Q[1], nice(rg.z / 8));
    var map, u0, u1, v0, v1, lu, lv;
    if (c.kind === "cart") {
      var A = c.solve === "x" ? "y" : "x", B = c.solve === "z" ? "y" : "z";
      u0 = box[A + "min"]; u1 = box[A + "max"]; v0 = box[B + "min"]; v1 = box[B + "max"]; lu = lines(rg[A]); lv = lines(rg[B]);
      map = function (u, v, o) { e[A] = u; e[B] = v; var w = f(e); o[0] = c.solve === "x" ? w : u; o[1] = c.solve === "y" ? w : c.solve === "x" ? u : v; o[2] = c.solve === "z" ? w : v; };
    } else if (c.kind === "cyl") {
      if (c.solve === "z") { u0 = 0; u1 = R; v0 = 0; v1 = TAU; lu = lines(R); lv = 24; map = function (u, v, o) { e.r = u; e.theta = v; o[0] = u * Math.cos(v); o[1] = u * Math.sin(v); o[2] = f(e); }; }
      else if (c.solve === "r") { u0 = 0; u1 = TAU; v0 = box.zmin; v1 = box.zmax; lu = 24; lv = lines(rg.z); map = function (u, v, o) { e.theta = u; e.z = v; var r = f(e); o[0] = r * Math.cos(u); o[1] = r * Math.sin(u); o[2] = v; }; }
      else { u0 = 0; u1 = R; v0 = box.zmin; v1 = box.zmax; lu = lines(R); lv = lines(rg.z); map = function (u, v, o) { e.r = u; e.z = v; var th = f(e); o[0] = u * Math.cos(th); o[1] = u * Math.sin(th); o[2] = v; }; }
    } else {
      var sph = function (rho, th, ph, o) { o[0] = rho * Math.sin(ph) * Math.cos(th); o[1] = rho * Math.sin(ph) * Math.sin(th); o[2] = rho * Math.cos(ph); };
      if (c.solve === "rho") { u0 = 0; u1 = TAU; v0 = 0; v1 = Math.PI; lu = 24; lv = 12; map = function (u, v, o) { e.theta = u; e.phi = v; sph(f(e), u, v, o); }; }
      else if (c.solve === "phi") { u0 = 0; u1 = Rs; v0 = 0; v1 = TAU; lu = lines(Rs); lv = 24; map = function (u, v, o) { e.rho = u; e.theta = v; sph(u, v, f(e), o); }; }
      else { u0 = 0; u1 = Rs; v0 = 0; v1 = Math.PI; lu = lines(Rs); lv = 12; map = function (u, v, o) { e.rho = u; e.phi = v; sph(u, f(e), v, o); }; }
    }
    return gridMesh(map, u0, u1, v0, v1, N, lu, lv, box);
  }

  /* Slider values in order (a slider may use an earlier one), then each surface compiled. */
  function analyze(texts) {
    var values = {}, scope = { values: values }, res = [];
    texts.forEach(function (text) {
      var r = { text: text };
      res.push(r);
      if (!String(text || "").trim()) { r.kind = "empty"; return; }
      try { r.c = classify(text); r.kind = r.c.kind; } catch (e) { if (!e.isMath) throw e; r.error = e.message; return; }
      if (r.kind === "slider") {
        try { r.value = SG.compile(r.c.f, scope, {})({}); if (!isFinite(r.value)) throw MathError("This is not a number."); values[r.c.name] = r.value; }
        catch (e) { if (!e.isMath) throw e; r.error = e.message; }
      }
    });
    res.forEach(function (r) {
      if (!r.c || r.kind === "slider") return;
      try { r.f = SG.compile(r.c.f, scope, COORD); r.label = describe(r.c); r.deps = Object.keys(used(r.c.f)).filter(function (k) { return !COORD[k]; }).sort().map(function (k) { return k + "=" + values[k]; }).join(","); }
      catch (e) { if (!e.isMath) throw e; r.error = e.message; var m = /^\u201c([A-Za-z]\w*)\u201d is not defined/.exec(e.message); if (m && !COORD[m[1]]) r.missing = m[1]; }
    });
    return { items: res, values: values };
  }

  /* ---------- small 4×4 matrix helpers (column-major) ---------- */
  function mul(a, b) { var o = new Float32Array(16); for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; }
  function perspective(fy, asp, n, f) { var t = 1 / Math.tan(fy / 2), o = new Float32Array(16); o[0] = t / asp; o[5] = t; o[10] = (f + n) / (n - f); o[11] = -1; o[14] = 2 * f * n / (n - f); return o; }
  function sub3(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function norm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function lookAt(eye, at, up) {
    var z = norm(sub3(eye, at)), x = norm(cross(up, z)), y = cross(z, x), o = new Float32Array(16);
    o[0] = x[0]; o[4] = x[1]; o[8] = x[2]; o[1] = y[0]; o[5] = y[1]; o[9] = y[2]; o[2] = z[0]; o[6] = z[1]; o[10] = z[2];
    o[12] = -dot(x, eye); o[13] = -dot(y, eye); o[14] = -dot(z, eye); o[15] = 1; return o;
  }

  /* ---------- the drawing and its list ---------- */
  var DEFAULT_SETTINGS = { xmin: -5, xmax: 5, ymin: -5, ymax: 5, zmin: -5, zmax: 5, quality: "balanced", axes: true, box: true, grid: true, editor: true };
  var HOME = { az: 0.6, el: 0.42, zoom: 1, tx: 0, ty: 0, tz: 0 };
  var ICON = {
    plus: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 12h14"/></svg>',
    home: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>',
    wrench: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z"/></svg>',
    spin: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/></svg>',
    full: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    hide: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M14 6l-6 6 6 6M20 6l-6 6 6 6"/></svg>',
    show: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 6l6 6-6 6M4 6l6 6-6 6"/></svg>'
  };
  function h(tag, cls, html) { var el = document.createElement(tag); if (cls) el.className = cls; if (html != null) el.innerHTML = html; return el; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var VS = "attribute vec3 p;attribute vec3 n;attribute vec2 uv;uniform mat4 M;uniform vec3 c;uniform vec3 hs;varying vec3 vp;varying vec3 vn;varying vec2 vuv;" +
    "void main(){vp=p;vn=n*hs;vuv=uv;gl_Position=M*vec4((p-c)/hs,1.0);}";
  function fs(deriv) {
    return (deriv ? "#extension GL_OES_standard_derivatives : enable\n" : "") +
      "#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n" +
      "uniform vec3 lo;uniform vec3 hi;uniform vec3 L;uniform vec3 H;uniform vec3 V;uniform vec4 col;uniform float mesh;varying vec3 vp;varying vec3 vn;varying vec2 vuv;" +
      "void main(){if(any(lessThan(vp,lo))||any(greaterThan(vp,hi)))discard;vec3 N=length(vn)>1e-12?normalize(vn):V;if(dot(N,V)<0.0)N=-N;" +
      "float d=max(dot(N,L),0.0);float s=pow(max(dot(N,H),0.0),40.0);vec3 rgb=col.rgb*(0.34+0.66*d)+vec3(0.16*s);" +
      (deriv ? "if(mesh>0.5){vec2 w=fwidth(vuv);vec2 g=abs(fract(vuv-0.5)-0.5)/max(w,vec2(1e-5));float ln=1.0-clamp(min(g.x,g.y),0.0,1.0);rgb=mix(rgb,rgb*0.55,ln*0.85);}" : "") +
      "gl_FragColor=vec4(rgb,col.a);}";
  }
  var LVS = "attribute vec3 p;uniform mat4 M;uniform vec3 c;uniform vec3 hs;void main(){gl_Position=M*vec4((p-c)/hs,1.0);}";
  var LFS = "precision mediump float;uniform vec4 col;void main(){gl_FragColor=col;}";

  function create(rootEl, opts) {
    opts = opts || {};
    var root = h("div", "s3"), panel = h("div", "s3-panel"), head = h("div", "s3-head"), list = h("div", "s3-list"), plot = h("div", "s3-plot");
    if (opts.panel === false) root.classList.add("s3-nolist"); // a page that draws its own shapes (setExtras) and needs no expression list
    rootEl.appendChild(root); root.appendChild(panel); root.appendChild(plot); panel.appendChild(head); panel.appendChild(list);
    var addBtn = h("button", "s3-btn", ICON.plus + "<span>Add</span>"); addBtn.type = "button"; addBtn.title = "Add an expression";
    var hideBtn = h("button", "s3-ib", ICON.hide); hideBtn.type = "button"; hideBtn.title = "Hide the list"; hideBtn.setAttribute("aria-label", "Hide the list");
    head.appendChild(addBtn); head.appendChild(h("span", "s3-sp")); head.appendChild(hideBtn);
    var cv = h("canvas"), ov = h("canvas", "s3-ov"); cv.tabIndex = 0; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", opts.ariaLabel || "3D graph. Drag to turn it, scroll or pinch to zoom, arrow keys also turn it.");
    plot.appendChild(cv); plot.appendChild(ov);
    var tools = h("div", "s3-tools"); plot.appendChild(tools);
    function tb(icon, title, fn) { var b = h("button", "s3-ib", ICON[icon]); b.type = "button"; b.title = title; b.setAttribute("aria-label", title); b.addEventListener("click", fn); tools.appendChild(b); return b; }
    var showBtn = h("button", "s3-ib s3-showlist", ICON.show); showBtn.type = "button"; showBtn.title = "Show the list"; plot.appendChild(showBtn);
    var tip = h("div", "s3-tip"); plot.appendChild(tip);

    var items = [], settings = Object.assign({}, DEFAULT_SETTINGS, opts.settings || {}), cam = Object.assign({}, HOME, opts.camera || {});
    var extras = [], listeners = {}, nextId = 1, spinning = false, W = 0, H = 0, dpr = 1, raf = 0, colorCache = {};
    function emit(name) { (listeners[name] || []).forEach(function (fn) { try { fn(api.getState()); } catch (e) { } }); if (name === "change" && opts.onChange) opts.onChange(api.getState()); }

    /* WebGL */
    var gl = cv.getContext("webgl", { antialias: true, alpha: false }) || cv.getContext("experimental-webgl");
    var deriv = gl && gl.getExtension("OES_standard_derivatives"), prog, lprog, lineBuf = null, lineCount = 0, lineParts = [];
    function shader(src, type) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
    function program(v, f) { var p = gl.createProgram(); gl.attachShader(p, shader(v, gl.VERTEX_SHADER)); gl.attachShader(p, shader(f, gl.FRAGMENT_SHADER)); gl.linkProgram(p); var loc = {}; ["p", "n", "uv"].forEach(function (a) { loc[a] = gl.getAttribLocation(p, a); }); ["M", "c", "hs", "lo", "hi", "L", "H", "V", "col", "mesh"].forEach(function (u) { loc[u] = gl.getUniformLocation(p, u); }); p.loc = loc; return p; }
    if (gl) { try { prog = program(VS, fs(!!deriv)); lprog = program(LVS, LFS); } catch (e) { gl = null; } }
    if (!gl) { var no = h("p", "s3-nogl", "This browser can't draw 3D graphs because WebGL is switched off or not available. Try another browser, such as Chrome, Edge, Safari or Firefox."); plot.appendChild(no); }

    function color(str) {
      if (colorCache[str]) return colorCache[str];
      var c2 = document.createElement("canvas").getContext("2d"); c2.fillStyle = "#000"; c2.fillStyle = str; var s = c2.fillStyle, m;
      var rgba = (m = /^#([0-9a-f]{6})$/i.exec(s)) ? [parseInt(m[1].slice(0, 2), 16) / 255, parseInt(m[1].slice(2, 4), 16) / 255, parseInt(m[1].slice(4, 6), 16) / 255, 1]
        : (m = /rgba?\(([^)]+)\)/.exec(s)) ? m[1].split(",").map(function (x, i) { return i < 3 ? parseFloat(x) / 255 : parseFloat(x); }) : [0, 0, 0, 1];
      if (rgba.length < 4) rgba.push(1);
      return (colorCache[str] = rgba);
    }
    function themeVar(name) { return getComputedStyle(root).getPropertyValue(name).trim() || "#888"; }

    function box() { return { xmin: +settings.xmin, xmax: +settings.xmax, ymin: +settings.ymin, ymax: +settings.ymax, zmin: +settings.zmin, zmax: +settings.zmax }; }
    function frame() {
      var b = box(), c = [(b.xmin + b.xmax) / 2, (b.ymin + b.ymax) / 2, (b.zmin + b.zmax) / 2], hs = [(b.xmax - b.xmin) / 2, (b.ymax - b.ymin) / 2, (b.zmax - b.zmin) / 2];
      var dist = 6.2 / cam.zoom, ce = Math.cos(cam.el), t = [cam.tx, cam.ty, cam.tz];
      var dir = [ce * Math.cos(cam.az), ce * Math.sin(cam.az), Math.sin(cam.el)], eye = [t[0] + dir[0] * dist, t[1] + dir[1] * dist, t[2] + dir[2] * dist];
      var view = lookAt(eye, t, [0, 0, 1]), proj = perspective(30 * Math.PI / 180, W / Math.max(H, 1), 0.1, 100);
      var right = norm(cross(sub3(t, eye), [0, 0, 1])), up = cross(right, norm(sub3(t, eye)));
      var Ld = norm([dir[0] + 0.35 * up[0] - 0.3 * right[0], dir[1] + 0.35 * up[1] - 0.3 * right[1], dir[2] + 0.35 * up[2] - 0.3 * right[2]]);
      return { M: mul(proj, view), c: c, hs: hs, b: b, dir: dir, L: Ld, H: norm([Ld[0] + dir[0], Ld[1] + dir[1], Ld[2] + dir[2]]), right: right, up: up, dist: dist };
    }
    function project(F, p) {
      var x = (p[0] - F.c[0]) / F.hs[0], y = (p[1] - F.c[1]) / F.hs[1], z = (p[2] - F.c[2]) / F.hs[2], M = F.M;
      var cx = M[0] * x + M[4] * y + M[8] * z + M[12], cy = M[1] * x + M[5] * y + M[9] * z + M[13], cw = M[3] * x + M[7] * y + M[11] * z + M[15];
      if (cw <= 0.01) return null;
      return [(cx / cw * 0.5 + 0.5) * W, (1 - (cy / cw * 0.5 + 0.5)) * H];
    }

    function axisSpots(b) { return [Math.min(Math.max(0, b.xmin), b.xmax), Math.min(Math.max(0, b.ymin), b.ymax), Math.min(Math.max(0, b.zmin), b.zmax)]; }
    function buildLines() {
      if (!gl) return;
      var b = box(), o = axisSpots(b), parts = [], arr = [];
      function seg(kind, a, c) { arr.push(a[0], a[1], a[2], c[0], c[1], c[2]); parts.push(kind); }
      if (settings.box) {
        var X = [b.xmin, b.xmax], Y = [b.ymin, b.ymax], Z = [b.zmin, b.zmax];
        for (var i = 0; i < 2; i++) for (var j = 0; j < 2; j++) { seg("box", [X[0], Y[i], Z[j]], [X[1], Y[i], Z[j]]); seg("box", [X[i], Y[0], Z[j]], [X[i], Y[1], Z[j]]); seg("box", [X[i], Y[j], Z[0]], [X[i], Y[j], Z[1]]); }
      }
      if (settings.grid) {
        var sx = nice((b.xmax - b.xmin) / 8), sy = nice((b.ymax - b.ymin) / 8);
        for (var x = Math.ceil(b.xmin / sx) * sx; x <= b.xmax + 1e-9; x += sx) seg("grid", [x, b.ymin, o[2]], [x, b.ymax, o[2]]);
        for (var y = Math.ceil(b.ymin / sy) * sy; y <= b.ymax + 1e-9; y += sy) seg("grid", [b.xmin, y, o[2]], [b.xmax, y, o[2]]);
      }
      if (settings.axes) { seg("axis", [b.xmin, o[1], o[2]], [b.xmax, o[1], o[2]]); seg("axis", [o[0], b.ymin, o[2]], [o[0], b.ymax, o[2]]); seg("axis", [o[0], o[1], b.zmin], [o[0], o[1], b.zmax]); }
      if (!lineBuf) lineBuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, lineBuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
      lineCount = arr.length / 3; lineParts = parts;
    }

    function resize() {
      var r = plot.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = Math.max(1, r.width); H = Math.max(1, r.height);
      [cv, ov].forEach(function (c) { c.width = Math.round(W * dpr); c.height = Math.round(H * dpr); });
      draw();
    }
    function request() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; if (spinning) { cam.az += 0.006; request(); } draw(); }); }

    function draw() {
      var F = frame(), ctx = ov.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      if (!gl) return;
      var bg = color(themeVar("--s3-bg"));
      gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(bg[0], bg[1], bg[2], 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
      // lines
      if (lineCount) {
        gl.useProgram(lprog); var ll = lprog.loc;
        gl.uniformMatrix4fv(ll.M, false, F.M); gl.uniform3fv(ll.c, F.c); gl.uniform3fv(ll.hs, F.hs);
        gl.bindBuffer(gl.ARRAY_BUFFER, lineBuf); gl.enableVertexAttribArray(ll.p); gl.vertexAttribPointer(ll.p, 3, gl.FLOAT, false, 0, 0);
        gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        var kinds = { box: themeVar("--s3-box"), grid: themeVar("--s3-grid"), axis: themeVar("--s3-axis") };
        var start = 0;
        while (start < lineParts.length) {
          var k = lineParts[start], end = start; while (end < lineParts.length && lineParts[end] === k) end++;
          gl.uniform4fv(ll.col, color(kinds[k])); gl.drawArrays(gl.LINES, start * 2, (end - start) * 2); start = end;
        }
        gl.disableVertexAttribArray(ll.p);
      }
      // surfaces: solid ones first, see-through ones after
      gl.useProgram(prog); var L = prog.loc, eps = 1e-6;
      gl.uniformMatrix4fv(L.M, false, F.M); gl.uniform3fv(L.c, F.c); gl.uniform3fv(L.hs, F.hs);
      gl.uniform3f(L.lo, F.b.xmin - eps, F.b.ymin - eps, F.b.zmin - eps); gl.uniform3f(L.hi, F.b.xmax + eps, F.b.ymax + eps, F.b.zmax + eps);
      gl.uniform3fv(L.L, F.L); gl.uniform3fv(L.H, F.H); gl.uniform3fv(L.V, F.dir);
      [false, true].forEach(function (seeThrough) {
        items.concat(extras).forEach(function (it) {
          if (it.hidden || !it.buf || !it.count || (it.opacity < 1) !== seeThrough) return;
          var c = color(it.color); gl.uniform4f(L.col, c[0], c[1], c[2], it.opacity); gl.uniform1f(L.mesh, it.mesh ? 1 : 0);
          if (seeThrough) { gl.enable(gl.BLEND); gl.depthMask(false); } else { gl.disable(gl.BLEND); gl.depthMask(true); }
          [["p", it.buf.p, 3], ["n", it.buf.n, 3], ["uv", it.buf.uv, 2]].forEach(function (a) { if (L[a[0]] < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, a[1]); gl.enableVertexAttribArray(L[a[0]]); gl.vertexAttribPointer(L[a[0]], a[2], gl.FLOAT, false, 0, 0); });
          gl.drawArrays(gl.TRIANGLES, 0, it.count);
        });
      });
      gl.depthMask(true); gl.disable(gl.BLEND);
      ["p", "n", "uv"].forEach(function (a) { if (L[a] >= 0) gl.disableVertexAttribArray(L[a]); });
      // labels
      if (settings.axes) {
        var b = F.b, o = axisSpots(b);
        ctx.font = "500 12px Figtree, system-ui, sans-serif"; ctx.fillStyle = themeVar("--s3-label"); ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ["x", "y", "z"].forEach(function (ax, a) {
          var lo = b[ax + "min"], hi = b[ax + "max"], st = nice((hi - lo) / 6);
          for (var v = Math.ceil(lo / st) * st; v <= hi + 1e-9; v += st) {
            if (Math.abs(v) < st * 1e-6) continue;
            var p = o.slice(); p[a] = v; var s = project(F, p); if (!s) continue;
            var txt = String(+v.toFixed(6)); ctx.fillText(txt, s[0] + (a === 2 ? -12 : 0), s[1] + (a === 2 ? 0 : 12));
          }
          var pe = o.slice(); pe[a] = hi + (hi - lo) * 0.06; var se = project(F, pe);
          if (se) { ctx.save(); ctx.font = "italic 700 16px Georgia, serif"; ctx.fillStyle = themeVar("--s3-axis"); ctx.fillText((opts.axisNames && opts.axisNames[ax]) || ax, se[0], se[1]); ctx.restore(); }
        });
      }
      if (opts.overlay) { try { opts.overlay(ctx, function (p) { return project(F, p); }, themeVar); } catch (e) { } }
    }

    /* surfaces */
    var analyzeTimer = 0;
    function upload(it, mesh) {
      if (!gl) return;
      if (!it.buf) it.buf = { p: gl.createBuffer(), n: gl.createBuffer(), uv: gl.createBuffer() };
      gl.bindBuffer(gl.ARRAY_BUFFER, it.buf.p); gl.bufferData(gl.ARRAY_BUFFER, mesh.pos, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, it.buf.n); gl.bufferData(gl.ARRAY_BUFFER, mesh.nor, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, it.buf.uv); gl.bufferData(gl.ARRAY_BUFFER, mesh.uv, gl.STATIC_DRAW);
      it.count = mesh.count;
    }
    function rebuild() {
      var A = analyze(items.map(function (it) { return it.text; })), bx = JSON.stringify([box(), settings.quality]);
      A.items.forEach(function (r, i) {
        var it = items[i]; it.kind = r.kind; it.error = r.error || ""; it.missing = r.missing || ""; it.label = r.label || "";
        if (r.kind === "slider" && isFinite(r.value)) it.value = r.value;
        var key = r.f ? r.text + "|" + r.deps + "|" + bx : "";
        if (key !== it.key) {
          it.key = key; it.count = 0;
          it.failed = false;
          if (r.f) { try { upload(it, buildMesh(r.c, r.f, box(), settings.quality)); } catch (e) { it.failed = true; } }
        }
        if (it.failed && !it.error) it.error = "This could not be drawn.";
        if (r.f && !it.count && !it.error && gl) it.label += " \u00b7 nothing to draw inside the box";
        paintRow(it);
      });
      request();
    }
    function schedule(now) { clearTimeout(analyzeTimer); if (now) rebuild(); else analyzeTimer = setTimeout(rebuild, 220); }

    /* the list */
    function usedColors() { var u = {}; items.forEach(function (it) { u[it.color] = (u[it.color] || 0) + 1; }); return u; }
    function freshColor() { var u = usedColors(), best = null; PALETTE.forEach(function (c) { if (best === null || (u[c] || 0) < (u[best] || 0)) best = c; }); return best; }
    function makeItem(e) {
      e = typeof e === "string" ? { text: e } : e || {};
      return { id: nextId++, text: e.text || "", color: e.color || freshColor(), hidden: !!e.hidden, opacity: e.opacity == null ? 1 : +e.opacity, mesh: e.mesh == null ? true : !!e.mesh,
        min: e.min == null ? null : +e.min, max: e.max == null ? null : +e.max, key: null, count: 0 };
    }
    function useEditor() { return !!(settings.editor && window.MathfieldElement); }
    function setInput(it) {
      if (it.mf) { try { it.mf.value = SG.toLatex(it.text); } catch (e) { it.mf.value = it.text; } }
      else if (it.input) it.input.value = it.text;
    }
    function readInput(it) {
      if (it.mf) { try { it.text = SG.fromLatex(it.mf.value); } catch (e) { it.text = it.mf.value; } }
      else it.text = it.input.value;
    }
    function rowFor(it) {
      var row = h("div", "s3-row"), gut = h("div", "s3-gut"), main = h("div", "s3-main"), del = h("button", "s3-x", "\u00d7");
      var dot = h("button", "s3-dot"); dot.type = "button"; dot.title = "Click to hide or show. Hold (or right-click) for colour, see-through and mesh lines.";
      gut.appendChild(h("span", "s3-idx")); gut.appendChild(dot);
      del.type = "button"; del.title = "Delete"; del.setAttribute("aria-label", "Delete this line");
      var field;
      if (useEditor()) { field = document.createElement("math-field"); field.className = "s3-mf"; field.mathVirtualKeyboardPolicy = "auto"; field.smartFence = true; field.setAttribute("aria-label", "Expression"); it.mf = field; it.input = null; field.addEventListener("input", function () { readInput(it); changed(); }); }
      else { field = h("input", "s3-in"); field.type = "text"; field.spellcheck = false; field.autocomplete = "off"; field.setAttribute("aria-label", "Expression"); field.placeholder = "z = x^2 - y^2"; it.input = field; it.mf = null; field.addEventListener("input", function () { readInput(it); changed(); }); }
      field.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter") { ev.preventDefault(); insertAfter(it); }
        else if (ev.key === "Backspace" && !it.text && items.length > 1) { ev.preventDefault(); var i = items.indexOf(it); remove(it); focusRow(items[Math.max(0, i - 1)]); }
      });
      var info = h("div", "s3-info"), err = h("div", "s3-err"), slide = h("div", "s3-slide");
      main.appendChild(field); main.appendChild(info); main.appendChild(err); main.appendChild(slide);
      row.appendChild(gut); row.appendChild(main); row.appendChild(del);
      del.addEventListener("click", function () { remove(it); });
      // click: hide or show; hold or right-click: the style menu
      var holdT = 0, held = false;
      dot.addEventListener("pointerdown", function () { held = false; clearTimeout(holdT); holdT = setTimeout(function () { held = true; openMenu(it, dot); }, 480); });
      ["pointerup", "pointerleave", "pointercancel"].forEach(function (n) { dot.addEventListener(n, function () { clearTimeout(holdT); }); });
      dot.addEventListener("click", function () { if (held) { held = false; return; } it.hidden = !it.hidden; paintRow(it); request(); emit("change"); });
      dot.addEventListener("contextmenu", function (ev) { ev.preventDefault(); clearTimeout(holdT); openMenu(it, dot); });
      it.row = row; it.dot = dot; it.info = info; it.err = err; it.slide = slide; it.sl = null;
      paintRow(it);
      return row;
    }
    function paintRow(it) {
      if (!it.row) return;
      it.row.querySelector(".s3-idx").textContent = String(items.indexOf(it) + 1);
      var surf = it.kind === "cart" || it.kind === "cyl" || it.kind === "sph" || it.kind === "implicit";
      it.dot.style.setProperty("--c", it.color); it.dot.classList.toggle("s3-off", !!it.hidden); it.dot.style.visibility = surf ? "" : "hidden";
      it.dot.setAttribute("aria-label", (it.hidden ? "Show" : "Hide") + " graph " + (items.indexOf(it) + 1));
      it.info.textContent = it.error ? "" : it.label || "";
      it.err.innerHTML = "";
      if (it.error) {
        it.err.appendChild(document.createTextNode(it.error));
        if (it.missing) { var b = h("button", "s3-btn s3-small", "Add slider " + esc(it.missing)); b.type = "button"; b.addEventListener("click", function () { var n = makeItem(it.missing + " = 1"); items.splice(items.indexOf(it) + 1, 0, n); render(); schedule(true); emit("change"); }); it.err.appendChild(b); }
      }
      paintSlider(it);
    }
    function paintSlider(it) {
      if (it.kind !== "slider" || it.error || !/^\s*[A-Za-z]\w*\s*=\s*-?[\d.]+\s*$/.test(it.text)) { it.slide.innerHTML = ""; it.sl = null; return; }
      var v = it.value, lo = it.min != null ? it.min : Math.min(-10, Math.floor(v)), hi = it.max != null ? it.max : Math.max(10, Math.ceil(v));
      if (!it.sl) {
        it.slide.innerHTML = "";
        var play = h("button", "s3-ib s3-play", "\u25b6"), r = h("input"), a = h("input", "s3-lim"), z = h("input", "s3-lim");
        play.type = "button"; play.title = "Play"; r.type = "range"; r.step = "any"; a.type = z.type = "number"; a.title = "Smallest value"; z.title = "Largest value";
        it.slide.appendChild(a); it.slide.appendChild(r); it.slide.appendChild(z); it.slide.appendChild(play);
        r.addEventListener("input", function () { setSlider(it, +r.value); });
        a.addEventListener("change", function () { if (isFinite(+a.value) && a.value !== "") { it.min = +a.value; paintSlider(it); emit("change"); } });
        z.addEventListener("change", function () { if (isFinite(+z.value) && z.value !== "") { it.max = +z.value; paintSlider(it); emit("change"); } });
        play.addEventListener("click", function () { it.playing = !it.playing; play.textContent = it.playing ? "\u275a\u275a" : "\u25b6"; if (it.playing) animate(it); });
        it.sl = { r: r, a: a, z: z, play: play };
      }
      it.sl.r.min = lo; it.sl.r.max = hi; it.sl.r.value = v; it.sl.a.value = lo; it.sl.z.value = hi;
    }
    function setSlider(it, v) {
      var span = (+it.sl.r.max) - (+it.sl.r.min), step = nice(span / 100) / 10; v = Math.round(v / step) * step; v = +v.toFixed(6);
      it.text = it.text.replace(/=.*$/, "= " + v); it.value = v; setInput(it);
      rebuild(); emit("change");
    }
    function animate(it) {
      var dirn = 1, last = 0;
      function tick(t) {
        if (!it.playing || !it.sl || items.indexOf(it) < 0) { it.playing = false; return; }
        if (t - last > 70) { last = t; var lo = +it.sl.r.min, hi = +it.sl.r.max, v = it.value + dirn * (hi - lo) / 60; if (v >= hi) { v = hi; dirn = -1; } if (v <= lo) { v = lo; dirn = 1; } setSlider(it, v); }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }
    function render() { list.innerHTML = ""; items.forEach(function (it) { list.appendChild(rowFor(it)); setInput(it); }); }
    function changed() { schedule(false); emitSoon(); }
    var emitT = 0; function emitSoon() { clearTimeout(emitT); emitT = setTimeout(function () { emit("change"); }, 300); }
    function focusRow(it) { if (!it) return; var f = it.mf || it.input; if (f) setTimeout(function () { f.focus(); }, 0); }
    function insertAfter(it) { var n = makeItem(""); items.splice(it ? items.indexOf(it) + 1 : items.length, 0, n); render(); focusRow(n); }
    function remove(it) {
      if (it.buf && gl) { gl.deleteBuffer(it.buf.p); gl.deleteBuffer(it.buf.n); gl.deleteBuffer(it.buf.uv); }
      it.playing = false; items.splice(items.indexOf(it), 1); if (!items.length) items.push(makeItem(""));
      render(); schedule(true); emit("change");
    }
    addBtn.addEventListener("click", function () { insertAfter(null); });
    function collapse(v) { root.classList.toggle("s3-collapsed", v); setTimeout(resize, 0); }
    hideBtn.addEventListener("click", function () { collapse(true); });
    showBtn.addEventListener("click", function () { collapse(false); });

    /* colour / see-through / mesh menu */
    var menu = h("div", "s3-menu"); menu.hidden = true; root.appendChild(menu);
    function openMenu(it, anchor) {
      menu.innerHTML = "";
      var sw = h("div", "s3-sw");
      SWATCHES.forEach(function (c) { var b = h("button", "s3-swb"); b.type = "button"; b.style.background = c; b.title = c; if (c === it.color) b.classList.add("s3-on"); b.addEventListener("click", function () { it.color = c; paintRow(it); openMenu(it, anchor); request(); emit("change"); }); sw.appendChild(b); });
      menu.appendChild(sw);
      var op = h("label", "s3-mrow", "<span>See-through</span>"), r = h("input"); r.type = "range"; r.min = "0.2"; r.max = "1"; r.step = "0.05"; r.value = String(it.opacity); op.appendChild(r);
      r.addEventListener("input", function () { it.opacity = +r.value; request(); emitSoon(); });
      var ms = h("label", "s3-mrow s3-check"), cb = h("input"); cb.type = "checkbox"; cb.checked = it.mesh; ms.appendChild(cb); ms.appendChild(h("span", null, "Mesh lines"));
      cb.addEventListener("change", function () { it.mesh = cb.checked; request(); emit("change"); });
      menu.appendChild(op); menu.appendChild(ms);
      var done = h("button", "s3-btn", "Done"); done.type = "button"; done.addEventListener("click", closeMenu); menu.appendChild(done);
      menu.hidden = false;
      var rr = root.getBoundingClientRect(), ar = anchor.getBoundingClientRect();
      menu.style.left = Math.max(6, Math.min(ar.right - rr.left + 6, rr.width - 250)) + "px"; menu.style.top = Math.max(6, Math.min(ar.top - rr.top, rr.height - 200)) + "px";
    }
    function closeMenu() { menu.hidden = true; }
    document.addEventListener("pointerdown", function (ev) { if (!menu.hidden && !menu.contains(ev.target) && !(ev.target.classList && ev.target.classList.contains("s3-dot"))) closeMenu(); });

    /* settings */
    var setBox = h("div", "s3-set"); setBox.hidden = true; plot.appendChild(setBox);
    function openSettings() {
      if (!setBox.hidden) { setBox.hidden = true; return; }
      var html = '<p class="s3-set-h">Graph settings</p><div class="s3-range">';
      ["x", "y", "z"].forEach(function (a) { html += '<label>' + a + ' min<input type="number" step="any" data-k="' + a + 'min" value="' + settings[a + "min"] + '"></label><label>' + a + ' max<input type="number" step="any" data-k="' + a + 'max" value="' + settings[a + "max"] + '"></label>'; });
      html += '</div><label class="s3-mrow">Detail<select data-k="quality"><option value="fast">Fast</option><option value="balanced">Balanced</option><option value="sharp">Sharp</option></select></label>';
      [["axes", "Axes and numbers"], ["box", "Box around the graph"], ["grid", "Grid on the floor (z = 0)"], ["editor", "Equation editor (real maths)"]].forEach(function (o) { html += '<label class="s3-mrow s3-check"><input type="checkbox" data-k="' + o[0] + '"' + (settings[o[0]] ? " checked" : "") + '><span>' + o[1] + '</span></label>'; });
      html += '<p class="s3-set-err" aria-live="polite"></p><button type="button" class="s3-btn s3-primary">Done</button>';
      setBox.innerHTML = html; setBox.hidden = false;
      setBox.querySelector("select").value = settings.quality;
      setBox.querySelector(".s3-primary").addEventListener("click", function () { setBox.hidden = true; });
      setBox.querySelectorAll("[data-k]").forEach(function (el) {
        el.addEventListener("change", function () {
          var k = el.dataset.k, er = setBox.querySelector(".s3-set-err");
          if (el.type === "checkbox") { settings[k] = el.checked; if (k === "editor") { items.forEach(function (it) { it.row = null; }); render(); } }
          else if (k === "quality") settings.quality = el.value;
          else {
            var v = parseFloat(el.value), a = k[0], other = settings[a + (k.slice(1) === "min" ? "max" : "min")];
            if (!isFinite(v) || (k.slice(1) === "min" ? v >= other : v <= other)) { er.textContent = a + " min must be smaller than " + a + " max."; return; }
            er.textContent = ""; settings[k] = v;
          }
          buildLines(); schedule(true); emit("change");
        });
      });
    }

    /* turning, zooming and moving */
    function setZoom(z) { cam.zoom = Math.max(0.3, Math.min(8, z)); request(); emitView(); }
    var viewT = 0; function emitView() { clearTimeout(viewT); viewT = setTimeout(function () { emit("view"); emit("change"); }, 300); }
    function home() { Object.assign(cam, HOME); request(); emitView(); }
    if (opts.settingsButton !== false) tb("wrench", "Graph settings", openSettings);
    tb("plus", "Zoom in", function () { setZoom(cam.zoom * 1.25); });
    tb("minus", "Zoom out", function () { setZoom(cam.zoom / 1.25); });
    tb("home", "Back to the starting view", home);
    var spinBtn = tb("spin", "Spin the graph", function () { spinning = !spinning; spinBtn.classList.toggle("s3-on", spinning); request(); });
    tb("full", "Full screen", function () {
      var full = document.fullscreenElement || root.classList.contains("s3-full");
      if (full) { if (document.fullscreenElement) document.exitFullscreen(); root.classList.remove("s3-full"); document.documentElement.classList.remove("s3-noscroll"); }
      else if (root.requestFullscreen) root.requestFullscreen().catch(function () { root.classList.add("s3-full"); document.documentElement.classList.add("s3-noscroll"); });
      else { root.classList.add("s3-full"); document.documentElement.classList.add("s3-noscroll"); }
      setTimeout(resize, 120);
    });

    var ptrs = {}, pinch = null;
    function turn(dx, dy) { cam.az -= dx * 0.008; cam.el = Math.max(-1.5, Math.min(1.5, cam.el + dy * 0.008)); }
    function pan(dx, dy) {
      var F = frame(), s = 2 * F.dist * Math.tan(15 * Math.PI / 180) / H;
      cam.tx += (-dx * F.right[0] + dy * F.up[0]) * s; cam.ty += (-dx * F.right[1] + dy * F.up[1]) * s; cam.tz += (-dx * F.right[2] + dy * F.up[2]) * s;
      cam.tx = Math.max(-2, Math.min(2, cam.tx)); cam.ty = Math.max(-2, Math.min(2, cam.ty)); cam.tz = Math.max(-2, Math.min(2, cam.tz));
    }
    cv.addEventListener("pointerdown", function (ev) {
      cv.setPointerCapture(ev.pointerId); ptrs[ev.pointerId] = { x: ev.clientX, y: ev.clientY, pan: ev.button === 2 || ev.shiftKey };
      var ids = Object.keys(ptrs); if (ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: cam.zoom, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; }
      tip.hidden = true;
    });
    cv.addEventListener("pointermove", function (ev) {
      var p = ptrs[ev.pointerId]; if (!p) return;
      var dx = ev.clientX - p.x, dy = ev.clientY - p.y; p.x = ev.clientX; p.y = ev.clientY;
      var ids = Object.keys(ptrs);
      if (ids.length >= 2 && pinch) {
        var a = ptrs[ids[0]], b = ptrs[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        if (pinch.d > 10) cam.zoom = Math.max(0.3, Math.min(8, pinch.z * d / pinch.d));
        pan(mx - pinch.mx, my - pinch.my); pinch.mx = mx; pinch.my = my;
      } else if (p.pan) pan(dx, dy); else turn(dx, dy);
      request(); emitView();
    });
    function up(ev) { delete ptrs[ev.pointerId]; if (Object.keys(ptrs).length < 2) pinch = null; }
    cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
    cv.addEventListener("contextmenu", function (ev) { ev.preventDefault(); });
    cv.addEventListener("wheel", function (ev) { ev.preventDefault(); setZoom(cam.zoom * Math.exp(-ev.deltaY * (ev.ctrlKey ? 0.01 : 0.0015))); }, { passive: false });
    cv.addEventListener("keydown", function (ev) {
      var k = ev.key, done = true;
      if (k === "ArrowLeft") turn(-20, 0); else if (k === "ArrowRight") turn(20, 0); else if (k === "ArrowUp") turn(0, -20); else if (k === "ArrowDown") turn(0, 20);
      else if (k === "+" || k === "=") setZoom(cam.zoom * 1.2); else if (k === "-") setZoom(cam.zoom / 1.2); else if (k === "Home") home(); else done = false;
      if (done) { ev.preventDefault(); request(); emitView(); }
    });
    tip.textContent = "Drag to turn \u00b7 scroll or pinch to zoom \u00b7 right-drag, Shift-drag or two fingers to move";
    setTimeout(function () { tip.hidden = true; }, 7000);

    var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    if (mq && mq.addEventListener) mq.addEventListener("change", function () { colorCache = {}; request(); });

    var api = {
      getState: function () {
        return {
          expressions: items.map(function (it) {
            var o = { text: it.text, color: it.color };
            if (it.hidden) o.hidden = true; if (it.opacity !== 1) o.opacity = it.opacity; if (!it.mesh) o.mesh = false; if (it.min != null) o.min = it.min; if (it.max != null) o.max = it.max;
            return o;
          }),
          settings: Object.assign({}, settings),
          camera: { az: +cam.az.toFixed(3), el: +cam.el.toFixed(3), zoom: +cam.zoom.toFixed(3), tx: +cam.tx.toFixed(3), ty: +cam.ty.toFixed(3), tz: +cam.tz.toFixed(3) }
        };
      },
      setState: function (s) {
        s = s || {};
        items.forEach(function (it) { it.playing = false; if (it.buf && gl) { gl.deleteBuffer(it.buf.p); gl.deleteBuffer(it.buf.n); gl.deleteBuffer(it.buf.uv); } });
        items = [];
        if (s.settings) settings = Object.assign({}, DEFAULT_SETTINGS, { editor: settings.editor }, s.settings);
        cam = Object.assign({}, HOME, s.camera || {});
        (s.expressions || [""]).forEach(function (e) { items.push(makeItem(e)); });
        if (!items.length) items.push(makeItem(""));
        render(); buildLines(); schedule(true); emit("change");
        return api;
      },
      getSettings: function () { return Object.assign({}, settings); },
      setSettings: function (s) { settings = Object.assign({}, settings, s || {}); buildLines(); schedule(true); return api; },
      setCamera: function (c) { cam = Object.assign({}, HOME, c || {}); request(); return api; },
      /* Shapes a page builds itself (no expression list): [{ geom: { pos, nor, uv, count }, color, opacity, mesh }].
         Buffers are reused in order, so calling this every animation frame is fine. */
      setExtras: function (list) {
        list = list || [];
        while (extras.length > list.length) { var old = extras.pop(); if (old.buf && gl) { gl.deleteBuffer(old.buf.p); gl.deleteBuffer(old.buf.n); gl.deleteBuffer(old.buf.uv); } }
        list.forEach(function (e, i) {
          var it = extras[i] || (extras[i] = {});
          it.color = e.color || PALETTE[0]; it.opacity = e.opacity == null ? 1 : +e.opacity; it.mesh = !!e.mesh; it.hidden = !e.geom || !e.geom.count;
          if (!it.hidden) upload(it, e.geom); else it.count = 0;
        });
        request(); return api;
      },
      on: function (n, fn) { (listeners[n] = listeners[n] || []).push(fn); return api; },
      redraw: function () { colorCache = {}; request(); return api; },
      toPNG: function () {
        draw();
        var c = document.createElement("canvas"); c.width = cv.width; c.height = cv.height; var x = c.getContext("2d");
        x.drawImage(cv, 0, 0); x.drawImage(ov, 0, 0); return c.toDataURL("image/png");
      },
      element: root
    };
    (opts.expressions || [""]).forEach(function (e) { items.push(makeItem(e)); });
    render(); buildLines();
    new ResizeObserver(resize).observe(plot);
    resize(); schedule(true);
    return api;
  }

  return { create: create, classify: classify, analyze: analyze, buildMesh: buildMesh, describe: describe, version: "1.0.0" };
});
