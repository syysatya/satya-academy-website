/* Volumes of Revolution: the math behind /tools/calculus/volumes.
   Reads the curves with the Satya Graph engine, works out radii and the volume for the disk,
   washer and shell methods, and builds the 3D shapes (solid, one slice, all slices) as meshes
   for the Satya Graph 3D renderer. No drawing here, so it runs in Node for the tests too.

   Coordinates. The region lives in the flat (x, y) plane. In 3D it is drawn with x across,
   y going up and the third direction (z) as depth, so the picture looks like the textbook one.
   Renderer space is [X, Y, Z] with Z up: X = x, Z = y, Y = depth. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("../lib/satya-graph.js"));
  else root.VolumesCore = factory(root.SatyaGraph);
})(typeof self !== "undefined" ? self : this, function (SG) {
  "use strict";
  var TAU = 2 * Math.PI;

  /* ---------- reading a curve ---------- */
  function names(n, acc) {
    if (!n || typeof n !== "object") return acc;
    if (Array.isArray(n)) { n.forEach(function (m) { names(m, acc); }); return acc; }
    if (n.t === "var") acc[n.name] = 1;
    Object.keys(n).forEach(function (k) { if (k !== "t" && n[k] && typeof n[k] === "object") names(n[k], acc); });
    return acc;
  }
  /* text such as "y = sqrt(x)", "f(x) = x^2", "x^2" or "2" in the variable v ("x" or "y"). */
  function readCurve(text, v) {
    var other = v === "x" ? "y" : "x";
    var src = String(text == null ? "" : text).trim()
      .replace(new RegExp("^" + other + "\\s*=\\s*"), "")
      .replace(/^[a-zA-Z]\s*\(\s*[xy]\s*\)\s*=\s*/, "");
    if (!src) return { error: "Type a curve." };
    var st;
    try { st = SG.parse(src); } catch (e) { return { error: e.message || "This could not be read." }; }
    if (!st || st.rels.length || (st.restr && st.restr.length)) return { error: "Type just the curve, such as " + other + " = " + (v === "x" ? "sqrt(x)" : "y^2") + "." };
    var bad = Object.keys(names(st.lhs, {})).filter(function (k) { return k !== v; });
    if (bad.length) return { error: "Use only " + v + " here" + (bad[0] === other ? " (this curve is written as " + other + " = something in " + v + ")." : ", not " + bad[0] + ".") };
    var local = {}; local[v] = 1;
    var f;
    try { f = SG.compile(st.lhs, {}, local); } catch (e) { return { error: e.message || "This could not be read." }; }
    var latex = "";
    try { latex = SG.toLatex(src) || src; } catch (e) { latex = src; }
    var env = {};
    return { text: src, latex: latex, f: function (t) { env[v] = t; var y = f(env); return isFinite(y) ? y : NaN; } };
  }
  function readNumber(text) {
    var s = String(text == null ? "" : text).trim();
    if (!s) return NaN;
    try { var v = SG.evaluate(s); return typeof v === "number" && isFinite(v) ? v : NaN; } catch (e) { return NaN; }
  }

  /* ---------- the problem ----------
     spec: { method: "disk" | "washer" | "shell", axis: "x" | "y" | "h" | "v", k (for h: y = k, for v: x = k),
             f, g (curve texts), a, b (texts or numbers) }
     The variable of integration follows from the method and the axis:
     disk/washer slice across the axis, shells run along it. */
  function variable(method, horizontal) { return (method === "shell") === !horizontal ? "x" : "y"; }

  function setup(spec) {
    var method = spec.method === "shell" ? "shell" : spec.method === "washer" ? "washer" : "disk";
    var horizontal = spec.axis === "x" || spec.axis === "h";
    var k = spec.axis === "x" || spec.axis === "y" ? 0 : readNumber(spec.k);
    if (!isFinite(k)) return { error: "Type a number for the axis line." };
    var v = variable(method, horizontal);
    var a = readNumber(spec.a), b = readNumber(spec.b);
    if (!isFinite(a) || !isFinite(b)) return { error: "Type numbers for the limits a and b." };
    if (!(b > a)) return { error: "b must be bigger than a." };
    var F = readCurve(spec.f, v);
    if (F.error) return { error: "First curve: " + F.error };
    var G;
    if (method === "disk") G = { text: String(k), latex: fmtTex(k), f: function () { return k; }, isAxis: true };
    else { G = readCurve(spec.g == null || String(spec.g).trim() === "" ? "0" : spec.g, v); if (G.error) return { error: "Second curve: " + G.error }; }
    var P = { method: method, horizontal: horizontal, k: k, v: v, a: a, b: b, F: F, G: G, warn: "" };
    // check the curves can be drawn over [a, b]
    var N = 64, badCount = 0;
    for (var i = 0; i <= N; i++) { var t = a + (b - a) * i / N; if (!isFinite(F.f(t)) || !isFinite(G.f(t))) badCount++; }
    if (badCount > N / 2) return { error: "The curves are not defined for most of " + v + " from " + fmt(a) + " to " + fmt(b) + "." };
    if (badCount) P.warn = "Part of a curve is not defined between a and b, so that part is left out.";
    if (method === "shell") {
      var c = k;
      if (a < c - 1e-9 && b > c + 1e-9) P.warn = "The region crosses the axis of rotation, so the shells on both sides overlap. Choose a and b on one side of the axis.";
    } else {
      var cross = false;
      for (var j = 0; j <= N; j++) { var t2 = a + (b - a) * j / N, p = F.f(t2) - k, q = G.f(t2) - k; if (p * q < -1e-12) cross = true; }
      if (cross && method === "washer") P.warn = "The region touches both sides of the axis, so there is no hole there and the slices are disks.";
    }
    return P;
  }

  /* radii at t */
  function slice(P, t) {
    var f = P.F.f(t), g = P.G.f(t);
    if (!isFinite(f) || !isFinite(g)) return null;
    if (P.method === "shell") return { radius: Math.abs(t - P.k), height: Math.abs(f - g), lo: Math.min(f, g), hi: Math.max(f, g) };
    var p = f - P.k, q = g - P.k, R = Math.max(Math.abs(p), Math.abs(q)), r = p * q > 0 ? Math.min(Math.abs(p), Math.abs(q)) : 0;
    return { R: R, r: r };
  }
  function crossArea(P, t) {
    var s = slice(P, t); if (!s) return 0;
    return P.method === "shell" ? TAU * s.radius * s.height : Math.PI * (s.R * s.R - s.r * s.r);
  }
  /* Simpson's rule after t = a + (b - a)(1 - cos s)/2, which bunches points at the ends,
     so curves such as sqrt(1 - x^2) that are steep at a or b still come out accurately. */
  function volume(P) {
    var n = 2000, h = Math.PI / n, half = (P.b - P.a) / 2, sum = 0;
    for (var i = 0; i <= n; i++) {
      var s = i * h, w = i === 0 || i === n ? 1 : i % 2 ? 4 : 2;
      sum += w * crossArea(P, P.a + half * (1 - Math.cos(s))) * half * Math.sin(s);
    }
    return sum * h / 3;
  }
  /* the sum of n slices, each taken at its middle */
  function sliceSum(P, n) {
    var d = (P.b - P.a) / n, s = 0;
    for (var i = 0; i < n; i++) s += crossArea(P, P.a + (i + 0.5) * d) * d;
    return s;
  }

  /* ---------- writing it out ---------- */
  function fmt(x, sig) {
    if (!isFinite(x)) return "?";
    if (Math.abs(x) < 1e-10) return "0";
    var s = Number(x.toPrecision(sig || 5)); return String(Math.abs(s) >= 1e6 || Math.abs(s) < 1e-4 ? s.toExponential(3) : s);
  }
  function fmtTex(x) { var s = fmt(x); return s.charAt(0) === "-" ? "-" + s.slice(1) : s; }
  /* V as a simple multiple of π when it is one: 8π/3, 128π/5 */
  function piForm(V) { return piPow(V, 1) || piPow(V, 2); }
  function piPow(V, k) {
    var q = V / Math.pow(Math.PI, k), pi = k === 1 ? "\\pi" : "\\pi^{" + k + "}";
    for (var d = 1; d <= 60; d++) {
      var n = Math.round(q * d);
      if (n !== 0 && Math.abs(q * d - n) < 1e-6 * Math.max(1, Math.abs(n))) {
        var g = gcd(Math.abs(n), d); n /= g; var dd = d / g;
        var top = (n === 1 ? "" : n === -1 ? "-" : String(n)) + pi;
        return dd === 1 ? top : "\\frac{" + top + "}{" + dd + "}";
      }
    }
    return "";
  }
  function gcd(x, y) { while (y) { var t = y; y = x % y; x = t; } return x; }
  function wrap(tex) { return /[+-]/.test(tex) ? "\\left(" + tex + "\\right)" : tex; }
  /* distance from the axis line c to a curve, as maths: f - c or c - f */
  function distTex(curveTex, c, sign) {
    if (Math.abs(c) < 1e-12) return sign < 0 ? "-" + wrap(curveTex) : curveTex;
    if (sign >= 0) return c < 0 ? curveTex + " + " + fmtTex(-c) : curveTex + " - " + fmtTex(c);
    return fmtTex(c) + " - " + wrap(curveTex);
  }
  function midSign(P, which) {
    var t = (P.a + P.b) / 2, val = which === "F" ? P.F.f(t) : P.G.f(t);
    if (!isFinite(val)) { for (var i = 1; i < 20 && !isFinite(val); i++) { t = P.a + (P.b - P.a) * i / 20; val = which === "F" ? P.F.f(t) : P.G.f(t); } }
    return val - P.k >= 0 ? 1 : -1;
  }
  /* the integral set-up, in LaTeX lines */
  function setupTex(P) {
    var v = P.v, d = "\\,d" + v, lim = "\\int_{" + fmtTex(P.a) + "}^{" + fmtTex(P.b) + "}", lines = [];
    var axisTex = P.horizontal ? "y = " + fmtTex(P.k) : "x = " + fmtTex(P.k);
    if (P.method === "shell") {
      var tm = (P.a + P.b) / 2, rad = tm - P.k >= 0 ? (Math.abs(P.k) < 1e-12 ? v : P.k < 0 ? v + " + " + fmtTex(-P.k) : v + " - " + fmtTex(P.k)) : fmtTex(P.k) + " - " + v;
      var top = P.F.f(tm) >= P.G.f(tm) ? P.F : P.G, bot = top === P.F ? P.G : P.F;
      var hTex = bot.text === "0" ? top.latex : top.latex + " - " + wrap(bot.latex);
      lines.push("V = 2\\pi" + lim + "(\\text{radius})(\\text{height})" + d);
      lines.push("\\text{radius} = " + rad + ", \\quad \\text{height} = " + hTex);
      lines.push("V = 2\\pi" + lim + wrap(rad) + wrap(hTex) + d);
    } else {
      var sF = midSign(P, "F"), sG = midSign(P, "G");
      var tm2 = (P.a + P.b) / 2, dF = Math.abs(P.F.f(tm2) - P.k), dG = Math.abs(P.G.f(tm2) - P.k);
      var outerF = !(dG > dF), Rt = outerF ? distTex(P.F.latex, P.k, sF) : distTex(P.G.latex, P.k, sG);
      var rt = outerF ? distTex(P.G.latex, P.k, sG) : distTex(P.F.latex, P.k, sF);
      var disk = P.method === "disk" || sF * sG < 0;
      if (disk) {
        lines.push("V = \\pi" + lim + "\\left[R(" + v + ")\\right]^2" + d);
        lines.push("R(" + v + ") = " + Rt);
        lines.push("V = \\pi" + lim + "\\left[" + Rt + "\\right]^2" + d);
      } else {
        lines.push("V = \\pi" + lim + "\\left(\\left[R(" + v + ")\\right]^2 - \\left[r(" + v + ")\\right]^2\\right)" + d);
        lines.push("R(" + v + ") = " + Rt + ", \\quad r(" + v + ") = " + rt);
        lines.push("V = \\pi" + lim + "\\left(\\left[" + Rt + "\\right]^2 - \\left[" + rt + "\\right]^2\\right)" + d);
      }
    }
    return { lines: lines, axis: axisTex };
  }

  /* ---------- 3D shapes ----------
     A region is a list of segments [[u, p], [u, p]]: u runs along the axis of rotation and
     p is the signed distance from it. Consecutive segments are filled between. */
  function regionSegs(P, n) {
    var segs = [], a = P.a, b = P.b;
    for (var i = 0; i <= n; i++) {
      var t = a + (b - a) * i / n, f = P.F.f(t), g = P.G.f(t);
      if (!isFinite(f) || !isFinite(g)) continue;
      if (P.method === "shell") segs.push([[g, t - P.k], [f, t - P.k]]);
      else segs.push([[t, g - P.k], [t, f - P.k]]);
    }
    return segs;
  }
  function sliceSegs(P, t, dt) {
    var s = slice(P, t); if (!s) return null;
    var t0 = t - dt / 2, t1 = t + dt / 2;
    if (P.method === "shell") {
      var r0 = Math.max(0, s.radius - dt / 2), r1 = s.radius + dt / 2;
      return [[[s.lo, r0], [s.hi, r0]], [[s.lo, r1], [s.hi, r1]]];
    }
    return [[[t0, s.r], [t0, s.R]], [[t1, s.r], [t1, s.R]]];
  }
  function Out() { this.p = []; this.n = []; this.uv = []; }
  Out.prototype.v = function (q, nn, a, b) { this.p.push(q[0], q[1], q[2]); this.n.push(nn[0], nn[1], nn[2]); this.uv.push(a, b); };
  Out.prototype.done = function () { return { pos: new Float32Array(this.p), nor: new Float32Array(this.n), uv: new Float32Array(this.uv), count: this.p.length / 3 }; };

  /* where (u, p) lands after turning by angle th about the axis */
  function placer(P) {
    var c = P.k;
    if (P.horizontal) return {
      at: function (u, p, th) { return [u, p * Math.sin(th), c + p * Math.cos(th)]; },
      nor: function (nu, np, th) { return [nu, np * Math.sin(th), np * Math.cos(th)]; },
      plane: function (th) { return [0, Math.cos(th), -Math.sin(th)]; }
    };
    return {
      at: function (u, p, th) { return [c + p * Math.cos(th), p * Math.sin(th), u]; },
      nor: function (nu, np, th) { return [np * Math.cos(th), np * Math.sin(th), nu]; },
      plane: function (th) { return [-Math.sin(th), Math.cos(th), 0]; }
    };
  }
  /* the region filled in at angle th */
  function capInto(out, L, segs, th) {
    var nn = L.plane(th);
    for (var i = 0; i + 1 < segs.length; i++) {
      var A = segs[i][0], B = segs[i][1], C = segs[i + 1][0], D = segs[i + 1][1];
      var a = L.at(A[0], A[1], th), b = L.at(B[0], B[1], th), c = L.at(C[0], C[1], th), d = L.at(D[0], D[1], th);
      out.v(a, nn, 0.5, 0.5); out.v(b, nn, 0.5, 0.5); out.v(d, nn, 0.5, 0.5);
      out.v(a, nn, 0.5, 0.5); out.v(d, nn, 0.5, 0.5); out.v(c, nn, 0.5, 0.5);
    }
  }
  /* turn the region from angle 0 to th1: the outline sweeps a surface, the two flat ends are caps */
  function revolve(P, segs, th1, opt) {
    opt = opt || {};
    var out = new Out(), L = placer(P);
    if (segs.length < 2) return out.done();
    var poly = [], i;
    for (i = 0; i < segs.length; i++) poly.push(segs[i][0]);
    for (i = segs.length - 1; i >= 0; i--) poly.push(segs[i][1]);
    var m = poly.length, en = [];
    for (i = 0; i < m; i++) {
      var A = poly[i], B = poly[(i + 1) % m], du = B[0] - A[0], dp = B[1] - A[1], l = Math.hypot(du, dp) || 1;
      en.push([-dp / l, du / l]);
    }
    function vn(i, e) { // smooth normal at vertex i of edge e, unless the corner is sharp
      var e0 = en[(i - 1 + m) % m], e1 = en[i % m], own = en[e];
      var s = [e0[0] + e1[0], e0[1] + e1[1]], l = Math.hypot(s[0], s[1]);
      return e0[0] * e1[0] + e0[1] * e1[1] > 0.7 && l > 1e-9 ? [s[0] / l, s[1] / l] : own;
    }
    var full = th1 >= TAU - 1e-9, segsT = Math.max(2, Math.ceil((opt.around || 64) * Math.min(th1, TAU) / TAU));
    var ringU = opt.ringLines || 0;
    for (var e = 0; e < m; e++) {
      var P0 = poly[e], P1 = poly[(e + 1) % m];
      if (Math.abs(P0[1]) < 1e-12 && Math.abs(P1[1]) < 1e-12) continue; // an edge on the axis sweeps nothing
      var n0 = vn(e, e), n1 = vn(e + 1, e), u0 = ringU ? e / ringU : 0.5, u1 = ringU ? (e + 1) / ringU : 0.5;
      for (var j = 0; j < segsT; j++) {
        var ta = th1 * j / segsT, tb = th1 * (j + 1) / segsT, va = ta / TAU * 24, vb = tb / TAU * 24;
        var a = L.at(P0[0], P0[1], ta), b = L.at(P1[0], P1[1], ta), c = L.at(P0[0], P0[1], tb), d = L.at(P1[0], P1[1], tb);
        var na = L.nor(n0[0], n0[1], ta), nb = L.nor(n1[0], n1[1], ta), nc = L.nor(n0[0], n0[1], tb), nd = L.nor(n1[0], n1[1], tb);
        out.v(a, na, u0, va); out.v(b, nb, u1, va); out.v(d, nd, u1, vb);
        out.v(a, na, u0, va); out.v(d, nd, u1, vb); out.v(c, nc, u0, vb);
      }
    }
    if (!full && opt.caps !== false) { capInto(out, L, segs, 0); capInto(out, L, segs, th1); }
    return out.done();
  }
  function cap(P, segs, th) { var out = new Out(); capInto(out, placer(P), segs, th); return out.done(); }
  function merge(list) {
    var c = 0; list.forEach(function (g) { c += g.count; });
    var pos = new Float32Array(c * 3), nor = new Float32Array(c * 3), uv = new Float32Array(c * 2), o = 0;
    list.forEach(function (g) { pos.set(g.pos, o * 3); nor.set(g.nor, o * 3); uv.set(g.uv, o * 2); o += g.count; });
    return { pos: pos, nor: nor, uv: uv, count: c };
  }
  /* every slice at its middle, turned by th */
  function allSlices(P, n, th) {
    var d = (P.b - P.a) / n, list = [];
    for (var i = 0; i < n; i++) { var s = sliceSegs(P, P.a + (i + 0.5) * d, d * 0.96); if (s) list.push(revolve(P, s, th, { around: n > 30 ? 40 : 56 })); }
    return merge(list);
  }
  /* a thin rod along the axis of rotation from u0 to u1 */
  function axisRod(P, u0, u1, rad) { return revolve(P, [[[u0, 0], [u0, rad]], [[u1, 0], [u1, rad]]], TAU, { around: 16 }); }

  /* the box that holds everything, with equal sides so circles stay round */
  function bounds(P) {
    var segs = regionSegs(P, 120), uMin = Infinity, uMax = -Infinity, pMax = 0;
    segs.forEach(function (s) { s.forEach(function (q) { uMin = Math.min(uMin, q[0]); uMax = Math.max(uMax, q[0]); pMax = Math.max(pMax, Math.abs(q[1])); }); });
    if (!isFinite(uMin)) { uMin = -1; uMax = 1; }
    uMin = Math.min(uMin, 0); uMax = Math.max(uMax, 0);
    var span = Math.max(uMax - uMin, 2 * pMax, 2 * Math.abs(P.k) + 2 * pMax, 1) * 1.15, half = span / 2, um = (uMin + uMax) / 2;
    var pc = P.k; // the solid is centred on the axis line across it
    var lo = Math.min(pc - pMax, 0), hi = Math.max(pc + pMax, 0), pm = (lo + hi) / 2;
    half = Math.max(half, (hi - lo) / 2 * 1.15);
    var along = [um - half, um + half], across = [pm - half, pm + half], depth = [-half, half];
    return P.horizontal
      ? { xmin: along[0], xmax: along[1], ymin: depth[0], ymax: depth[1], zmin: across[0], zmax: across[1] }
      : { xmin: across[0], xmax: across[1], ymin: depth[0], ymax: depth[1], zmin: along[0], zmax: along[1] };
  }

  return {
    readCurve: readCurve, readNumber: readNumber, variable: variable, setup: setup, slice: slice, crossArea: crossArea,
    volume: volume, sliceSum: sliceSum, piForm: piForm, setupTex: setupTex, fmt: fmt,
    regionSegs: regionSegs, sliceSegs: sliceSegs, revolve: revolve, cap: cap, merge: merge, allSlices: allSlices, axisRod: axisRod, bounds: bounds
  };
});
