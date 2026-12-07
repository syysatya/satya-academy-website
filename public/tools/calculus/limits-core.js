/* Limits Explorer: the math behind /tools/calculus/limits.
   Reads a curve with the Satya Graph engine, estimates one-sided limits numerically
   and compares the two sides. No drawing here, so it runs in Node for the tests too. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory(require("../lib/satya-graph.js"));
  else root.LimitsCore = factory(root.SatyaGraph);
})(typeof self !== "undefined" ? self : this, function (SG) {
  "use strict";

  var CHECKPOINTS = [1, 0.5, 0.1, 0.05, 0.01, 0.001];

  /* ---------- reading what the student typed ---------- */

  function analyze(text) {
    var m = new SG.Model();
    var it = m.add(text);
    m.analyze();
    return it;
  }
  function finite(v) { return typeof v === "number" && isFinite(v); }

  /* Returns a curve object:
     { kind: "explicit" | "parametric" | "polar" | "implicit" | "error", error,
       param: "x" | "t" | "θ", value(p) -> number or [x, y], point(p) -> [x, y] or null,
       draw: what to give the graph, branches (implicit only) } */
  function readCurve(text) {
    text = String(text || "").trim();
    if (!text) return { kind: "error", error: "Type a function, such as y = (x^2 - 4)/(x - 2)." };
    var it = analyze(text);
    if (it.kind === "error") return { kind: "error", error: it.error };
    if (it.kind === "value") { text = "y = " + text; it = analyze(text); }
    var F = it.evalFns;
    switch (it.kind) {
      case "explicit":
      case "function":
        if (it.kind === "function" && it.info.param !== "x") return { kind: "error", error: "Use x as the variable, like f(x) = x^2." };
        return {
          kind: "explicit", param: "x", text: text,
          value: function (x) { return F.f({ x: x, y: NaN }); },
          point: function (x) { var y = F.f({ x: x, y: NaN }); return finite(y) ? [x, y] : null; }
        };
      case "parametric":
        return {
          kind: "parametric", param: "t", text: text,
          value: function (t) { return [F.fx({ t: t }), F.fy({ t: t })]; },
          point: function (t) { var x = F.fx({ t: t }), y = F.fy({ t: t }); return finite(x) && finite(y) ? [x, y] : null; }
        };
      case "polar":
        return {
          kind: "polar", param: "θ", text: text,
          value: function (th) { return F.f({ theta: th }); },
          point: function (th) { var r = F.f({ theta: th }); return finite(r) ? [r * Math.cos(th), r * Math.sin(th)] : null; }
        };
      case "implicit":
        return implicitCurve(text, function (x, y) { return F.F({ x: x, y: y }); });
      case "explicitY":
        return implicitCurve(text, function (x, y) { return x - F.f({ y: y, x: NaN }); });
      case "point":
        return { kind: "error", error: "That is a single point. Type a curve, such as y = x^2 or (cos t, sin t)." };
      case "define":
        return { kind: "error", error: "That defines a number. Type a curve, such as y = x^2." };
      default:
        return { kind: "error", error: "A limit needs a function. Type y = …, a parametric curve (x(t), y(t)) or a polar curve r = …" };
    }
  }

  /* An equation in x and y is not a function. If it is linear or quadratic in y,
     each x gives one or two values of y, and those are the branches the student can pick. */
  function implicitCurve(text, Fxy) {
    var xs = [-2.7, -1.3, -0.4, 0.35, 1.2, 2.6, 4.1], deg = -1, okAny = false;
    for (var i = 0; i < xs.length; i++) {
      var x = xs[i], c = Fxy(x, 0), p = Fxy(x, 1), q = Fxy(x, -1);
      if (!finite(c) || !finite(p) || !finite(q)) continue;
      var A = (p + q) / 2 - c, B = (p - q) / 2;
      var test = [2, -2.5, 3.7];
      for (var j = 0; j < test.length; j++) {
        var y = test[j], want = Fxy(x, y), got = A * y * y + B * y + c;
        if (!finite(want) || Math.abs(want - got) > 1e-7 * (1 + Math.abs(want))) { deg = 99; break; }
      }
      if (deg === 99) break;
      okAny = true;
      deg = Math.max(deg, Math.abs(A) > 1e-12 ? 2 : Math.abs(B) > 1e-12 ? 1 : 0);
    }
    var curve = { kind: "implicit", param: "x", text: text, branches: [] };
    if (!okAny || deg === 99 || deg < 1) return curve;
    function coef(x) { var c = Fxy(x, 0), p = Fxy(x, 1), q = Fxy(x, -1); return [(p + q) / 2 - c, (p - q) / 2, c]; }
    function root(sign) {
      return function (x) {
        var k = coef(x), A = k[0], B = k[1], C = k[2];
        if (Math.abs(A) < 1e-12 * (1 + Math.abs(B))) return Math.abs(B) > 1e-15 ? -C / B : NaN;
        var D = B * B - 4 * A * C;
        if (D < 0) { if (D > -1e-12 * (1 + B * B)) D = 0; else return NaN; }
        var r1 = (-B + Math.sqrt(D)) / (2 * A), r2 = (-B - Math.sqrt(D)) / (2 * A);
        return sign > 0 ? Math.max(r1, r2) : Math.min(r1, r2);
      };
    }
    if (deg === 1) curve.branches.push({ id: "only", label: "Solve for y", f: root(1) });
    else {
      curve.branches.push({ id: "upper", label: "Upper branch (top half)", f: root(1) });
      curve.branches.push({ id: "lower", label: "Lower branch (bottom half)", f: root(-1) });
    }
    return curve;
  }

  /* Turn an implicit curve and a chosen branch into a function of x. */
  function branchCurve(curve, id) {
    var b = null;
    curve.branches.forEach(function (br) { if (br.id === id) b = br; });
    if (!b) return null;
    return {
      kind: "explicit", param: "x", text: curve.text, branch: b, implicit: true,
      value: function (x) { return b.f(x); },
      point: function (x) { var y = b.f(x); return finite(y) ? [x, y] : null; }
    };
  }

  /* ---------- one-sided limits ---------- */

  /* Estimate the limit of a scalar function g as p → a from one side (side = -1 left, +1 right).
     Returns { type: "finite", value, exact } | { type: "infinite", sign } | { type: "none", reason }. */
  function scalarLimit(g, a, side) {
    /* values at distances 10^-1 … 10^-9 */
    var vs = [];
    for (var k = 1; k <= 9; k++) vs.push(g(a + side * Math.pow(10, -k)));
    var last = vs.slice(-4);
    if (last.some(function (v) { return v === Infinity; }) && !last.some(function (v) { return v === -Infinity; })) return { type: "infinite", sign: 1 };
    if (last.some(function (v) { return v === -Infinity; }) && !last.some(function (v) { return v === Infinity; })) return { type: "infinite", sign: -1 };
    if (last.some(function (v) { return !finite(v); })) return { type: "none", reason: "undefined" };
    var vl = vs[vs.length - 1], scale = 1 + Math.abs(vl);
    /* already settled (a constant piece, or a squeeze such as x·sin(1/x)) */
    var l3 = vs.slice(-3), spread = Math.max.apply(null, l3) - Math.min.apply(null, l3);
    if (spread <= 1e-6 * scale) return finiteResult(vl, Math.max(1e-9 * scale, 10 * spread));
    var d = [];
    for (var i = 1; i < vs.length; i++) d.push(finite(vs[i]) && finite(vs[i - 1]) ? vs[i] - vs[i - 1] : NaN);
    /* Very small steps add rounding noise, so use the step where the values change least,
       provided the changes were shrinking steadily on the way there. */
    var order = [];
    for (var j = 2; j < d.length; j++) if (finite(d[j]) && finite(d[j - 1]) && finite(d[j - 2])) order.push(j);
    order.sort(function (p, q) { return Math.abs(d[p]) - Math.abs(d[q]); });
    for (var o = 0; o < order.length; o++) {
      var m = order[o];
      var r1 = Math.abs(d[m - 1]) / Math.abs(d[m - 2]), r2 = Math.abs(d[m]) / Math.abs(d[m - 1]);
      var steady = r1 < 0.75 && r2 < 0.75 && d[m - 2] * d[m - 1] > 0;
      var vm = vs[m + 1], sm = 1 + Math.abs(vm);
      if (steady && Math.abs(d[m]) < 1e-3 * sm) {
        var r = Math.min(Math.max(r1, r2), 0.74), tail = Math.abs(d[m]) * r / (1 - r);
        var est = d[m - 1] * d[m] > 0 ? vm + d[m] * r / (1 - r) : vm;
        if (tail < 1e-3 * sm) return finiteResult(est, Math.max(1e-7 * sm, 20 * tail));
      }
    }
    var dd = d.slice(-4), sameSign = dd.every(function (x) { return x > 0; }) || dd.every(function (x) { return x < 0; });
    var growing = true;
    for (var q = 1; q < dd.length; q++) if (Math.abs(dd[q]) < 0.8 * Math.abs(dd[q - 1])) growing = false;
    if (sameSign && growing) return { type: "infinite", sign: dd[dd.length - 1] > 0 ? 1 : -1 };
    return { type: "none", reason: "oscillates" };
  }

  function finiteResult(v, tol) {
    var s = snap(v, tol);
    return { type: "finite", value: s ? s.value : v, exact: s ? s.text : null };
  }

  /* Recognise whole numbers, simple fractions and simple multiples of π and √2, √3. */
  function snap(v, tol) {
    tol = Math.max(tol || 1e-7, 1e-12);
    var bases = [[1, ""], [Math.PI, "π"], [Math.SQRT2, "√2"], [Math.sqrt(3), "√3"], [Math.E, "e"]];
    for (var b = 0; b < bases.length; b++) {
      var base = bases[b][0], name = bases[b][1], w = v / base;
      for (var q = 1; q <= 12; q++) {
        var p = Math.round(w * q);
        if (Math.abs(p / q * base - v) <= tol && Math.abs(p) <= 1000 * q) {
          if (p === 0) return { value: 0, text: "0" };
          var g = gcd(Math.abs(p), q), P = p / g, Q = q / g;
          var num = name ? (Math.abs(P) === 1 ? (P < 0 ? "−" : "") + name : (P < 0 ? "−" : "") + Math.abs(P) + name) : (P < 0 ? "−" : "") + Math.abs(P);
          return { value: P / Q * base, text: Q === 1 ? num : num + "/" + Q };
        }
      }
    }
    return null;
  }
  function gcd(a, b) { while (b) { var t = a % b; a = b; b = t; } return a; }

  /* One-sided limit of the curve (vector for parametric). */
  function sideLimit(curve, a, side) {
    if (curve.kind === "parametric") {
      var lx = scalarLimit(function (t) { return curve.value(t)[0]; }, a, side);
      var ly = scalarLimit(function (t) { return curve.value(t)[1]; }, a, side);
      if (lx.type === "finite" && ly.type === "finite") return { type: "finite", value: [lx.value, ly.value], exact: [lx.exact, ly.exact], parts: [lx, ly] };
      if (lx.type === "none" && lx.reason === "undefined" || ly.type === "none" && ly.reason === "undefined") return { type: "none", reason: "undefined", parts: [lx, ly] };
      if (lx.type === "infinite" || ly.type === "infinite") return { type: "infinite", sign: 0, parts: [lx, ly] };
      return { type: "none", reason: "oscillates", parts: [lx, ly] };
    }
    return scalarLimit(curve.value, a, side);
  }

  function sameValue(u, v) {
    if (Array.isArray(u)) return sameValue(u[0], v[0]) && sameValue(u[1], v[1]);
    return Math.abs(u - v) <= 1e-5 * (1 + Math.abs(u) + Math.abs(v));
  }

  /* ---------- words ---------- */

  function num(v) {
    if (!finite(v)) return "undefined";
    if (v === 0) return "0";
    var a = Math.abs(v), s;
    if (a >= 1e6 || a < 1e-4) s = v.toExponential(3).replace(/\.?0+e/, "e").replace("e+", " × 10^").replace("e-", " × 10^−");
    else s = String(+v.toPrecision(7));
    return s.replace(/^-/, "−");
  }
  function show(res) {
    if (res.type === "finite") {
      if (Array.isArray(res.value)) return "(" + (res.exact[0] || num(res.value[0])) + ", " + (res.exact[1] || num(res.value[1])) + ")";
      return res.exact || "≈ " + num(res.value);
    }
    if (res.type === "infinite") return res.sign > 0 ? "∞" : res.sign < 0 ? "−∞" : "unbounded";
    return res.reason === "undefined" ? "not defined on this side" : "does not settle";
  }
  function pointText(v) { return Array.isArray(v) ? "(" + num(v[0]) + ", " + num(v[1]) + ")" : num(v); }

  /* Compare the two sides. fa is the value at a (number, [x, y] or NaN). */
  function compare(curve, L, R, fa, aText) {
    var A = aText || "a";
    var fn = curve.kind === "parametric" ? "the point P(t)" : curve.kind === "polar" ? "r" : "f(x)";
    var out = { exists: false, value: null, verdict: "", reason: "", kind: "" };
    if (L.type === "none" && L.reason === "undefined" || R.type === "none" && R.reason === "undefined") {
      var side = L.type === "none" && L.reason === "undefined" ? (R.type === "none" && R.reason === "undefined" ? "either" : "the left") : "the right";
      out.kind = "one-side";
      out.verdict = "The two-sided limit does not exist.";
      out.reason = side === "either"
        ? fn + " is not defined close to " + A + " on either side, so there is nothing to approach."
        : fn + " is not defined just to " + side + " of " + A + ", so only the one-sided limit from the other side can exist.";
      return out;
    }
    if (L.type === "finite" && R.type === "finite") {
      if (sameValue(L.value, R.value)) {
        out.exists = true; out.value = L.value;
        out.verdict = "The limit exists and equals " + show(L).replace(/^≈ /, "") + ".";
        out.reason = "Both one-sided limits are " + show(L).replace(/^≈ /, "") + ", so they agree.";
        if (curve.kind === "explicit") {
          var fd = finite(fa);
          if (fd && sameValue(fa, L.value)) { out.kind = "continuous"; out.reason += " f(" + A + ") is the same value, so f is continuous at " + A + "."; }
          else if (fd) { out.kind = "removable"; out.reason += " f(" + A + ") = " + num(fa) + " is a different value. The limit does not care what happens at " + A + " itself: this is a hole with the point moved (a removable discontinuity)."; }
          else { out.kind = "hole"; out.reason += " f(" + A + ") is not defined, so the graph has a hole at x = " + A + " (a removable discontinuity). The limit still exists."; }
        }
        return out;
      }
      out.kind = "jump";
      out.verdict = "The limit does not exist.";
      out.reason = "The left-hand limit is " + show(L) + " but the right-hand limit is " + show(R) + ". The two sides approach different values" + (curve.kind === "explicit" ? " (a jump)." : ".");
      return out;
    }
    if (L.type === "infinite" && R.type === "infinite") {
      out.kind = "asymptote";
      out.verdict = "The limit does not exist.";
      if (L.sign === R.sign && L.sign !== 0) out.reason = fn + " grows without bound on both sides, towards " + show(L) + ". We write lim = " + show(L) + " to say how it fails, but ∞ is not a number" + (curve.kind === "explicit" ? ", and x = " + A + " is a vertical asymptote." : ".");
      else out.reason = fn + " goes to " + show(L) + " from the left and " + show(R) + " from the right, so it does not approach any number" + (curve.kind === "explicit" ? ". x = " + A + " is a vertical asymptote." : ".");
      return out;
    }
    if (L.type === "infinite" || R.type === "infinite") {
      out.kind = "asymptote";
      out.verdict = "The limit does not exist.";
      out.reason = "On one side " + fn + " grows without bound (" + show(L.type === "infinite" ? L : R) + "), so the two sides cannot agree on a number.";
      return out;
    }
    out.kind = "oscillates";
    out.verdict = "The limit does not exist.";
    out.reason = fn + " keeps jumping around as you get closer to " + A + " and never settles on one value.";
    return out;
  }

  return {
    CHECKPOINTS: CHECKPOINTS, readCurve: readCurve, branchCurve: branchCurve,
    scalarLimit: scalarLimit, sideLimit: sideLimit, compare: compare, snap: snap,
    num: num, show: show, pointText: pointText, sameValue: sameValue
  };
});
