/* Satya Graph: the graphing engine behind Satya Academy's math tools.
   - Reads math the way students type it (2x, sin x, |x|, x\u00b2, f(x) = \u2026, f\u2032(x), a = 2, {x < 0: \u2212x, x}).
   - Draws explicit, x = g(y), implicit, parametric and polar curves, points, inequalities and sliders.
   - Pan, zoom, pinch, trace and points of interest; an optional Desmos-style expression list.
   Guide: docs/SATYA-GRAPH.md. No dependencies. Works in the browser (window.SatyaGraph) and in Node (tests). */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SatyaGraph = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  /* ================================================================ 1. Reading math */

  var TAU = 2 * Math.PI;
  var FN1 = {
    sin: Math.sin, cos: Math.cos, tan: Math.tan,
    sec: function (v) { return 1 / Math.cos(v); }, csc: function (v) { return 1 / Math.sin(v); }, cot: function (v) { return 1 / Math.tan(v); },
    arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan,
    arcsec: function (v) { return Math.acos(1 / v); }, arccsc: function (v) { return Math.asin(1 / v); }, arccot: function (v) { return Math.PI / 2 - Math.atan(v); },
    sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
    exp: Math.exp, ln: Math.log, log: Math.log10, sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs,
    floor: Math.floor, ceil: Math.ceil, round: Math.round, sign: Math.sign, sgn: Math.sign,
    factorial: function (v) { return gamma(v + 1); }
  };
  function gamma(z) {
    if (Math.round(z) === z) { if (z <= 0) return NaN; if (z > 171) return Infinity; var r = 1; for (var i = 2; i < z; i++) r *= i; return r; }
    if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
    var g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    z -= 1; var x = c[0]; for (var k = 1; k < g + 2; k++) x += c[k] / (z + k);
    var t = z + g + 0.5; return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
  }
  function intOk(v) { return Math.abs(v - Math.round(v)) < 1e-9; }
  function gcd2(a, b) { a = Math.abs(Math.round(a)); b = Math.abs(Math.round(b)); while (b) { var t = b; b = a % b; a = t; } return a; }
  var FN2 = {
    min: function (a, b) { return Math.min(a, b); }, max: function (a, b) { return Math.max(a, b); },
    mod: function (a, b) { return ((a % b) + b) % b; },
    nthroot: function (x, n) { return x < 0 && Math.round(n) === n && n % 2 === 1 ? -Math.pow(-x, 1 / n) : Math.pow(x, 1 / n); },
    logb: function (b, x) { return Math.log(x) / Math.log(b); },
    nCr: function (n, r) { if (intOk(n) && intOk(r)) { n = Math.round(n); r = Math.round(r); if (r < 0 || r > n) return 0; r = Math.min(r, n - r); var v = 1; for (var i = 1; i <= r; i++) v = v * (n - r + i) / i; return Math.round(v); } return gamma(n + 1) / (gamma(r + 1) * gamma(n - r + 1)); },
    nPr: function (n, r) { if (intOk(n) && intOk(r)) { n = Math.round(n); r = Math.round(r); if (r < 0 || r > n) return 0; var v = 1; for (var i = 0; i < r; i++) v *= n - i; return v; } return gamma(n + 1) / gamma(n - r + 1); },
    gcd: function (a, b) { return gcd2(a, b); },
    lcm: function (a, b) { var g = gcd2(a, b); return g ? Math.abs(Math.round(a) * Math.round(b)) / g : 0; }
  };
  var TRIG = { sin: 1, cos: 1, tan: 1, sec: 1, csc: 1, cot: 1 }, INVTRIG = { arcsin: 1, arccos: 1, arctan: 1, arcsec: 1, arccsc: 1, arccot: 1 };
  var D2R = Math.PI / 180;
  var INVERSE = { sin: "arcsin", cos: "arccos", tan: "arctan", sec: "arcsec", csc: "arccsc", cot: "arccot" };
  var CONST = { pi: Math.PI, e: Math.E, tau: TAU, inf: Infinity, infinity: Infinity };
  var GREEK = ["alpha", "beta", "gamma", "delta", "epsilon", "phi", "lambda", "mu", "sigma", "omega", "rho", "kappa"];
  var SPECIAL = { int: 1, integral: 1, sum: 1, prod: 1, root: 1 };
  var RESERVED = { x: 1, y: 1, t: 1, theta: 1, r: 1 };
  var WORDS = Object.keys(FN1).concat(Object.keys(FN2), Object.keys(CONST), ["theta"], Object.keys(SPECIAL), GREEK).sort(function (a, b) { return b.length - a.length; });

  function MathError(msg) { var e = new Error(msg); e.isMath = true; return e; }

  function normalize(s) {
    return String(s == null ? "" : s)
      .replace(/[\u2212\u2013\u2014]/g, "-").replace(/[\u00b7\u00d7\u2219\u22c5]/g, "*").replace(/\u00f7/g, "/")
      .replace(/\u2264/g, "<=").replace(/\u2265/g, ">=").replace(/\u221e/g, " inf ").replace(/\u222b/g, " int ").replace(/[\u03a3\u2211]/g, " sum ").replace(/\u220f/g, " prod ")
      .replace(/\u03b8/g, " theta ").replace(/\u03c0/g, " pi ").replace(/\u03c4/g, " tau ").replace(/\u221a/g, " sqrt ")
      .replace(/\u207b\u00b9/g, "^(-1)").replace(/\u00b2/g, "^2").replace(/\u00b3/g, "^3")
      .replace(/[\u2032\u2019]/g, "'").replace(/\u2033/g, "''")
      .replace(/\\\{/g, "{").replace(/\\\}/g, "}")
      .replace(/\^\s*\{?\s*\(?\s*('+)\s*\)?\s*\}?/g, "$1");
  }

  function tokenize(src) {
    var s = normalize(src), out = [], i = 0, m;
    while (i < s.length) {
      var c = s[i];
      if (c === " " || c === "\t" || c === "\n") { i++; continue; }
      if (/[0-9.]/.test(c)) {
        m = /^(\d+\.?\d*|\.\d+)/.exec(s.slice(i));
        if (!m) throw MathError("I can't read the number near \u201c" + s.slice(i, i + 4) + "\u201d.");
        out.push({ k: "num", v: parseFloat(m[1]) }); i += m[1].length; continue;
      }
      if (c === "d" && !/[A-Za-z]/.test(s[i - 1] || "")) {
        var dm = /^d\s*(?:\^\s*\(?\s*([23])\s*\)?)?\s*\/\s*d\s*(theta|[A-Za-z])\s*(?:\^\s*\(?\s*[23]\s*\)?)?(?![A-Za-z])/.exec(s.slice(i));
        if (dm) { out.push({ k: "fn", v: "deriv", dv: dm[2], n: dm[1] ? +dm[1] : 1 }); i += dm[0].length; continue; }
      }
      if (/[A-Za-z]/.test(c)) {
        m = /^[A-Za-z]+/.exec(s.slice(i)); var run = m[0], j = 0;
        while (j < run.length) {
          var word = null;
          for (var w = 0; w < WORDS.length; w++) { var cand = run.substr(j, WORDS[w].length); if (WORDS[w].length > 1 ? cand.toLowerCase() === WORDS[w].toLowerCase() : cand === WORDS[w]) { word = WORDS[w]; break; } }
          if (word) { out.push({ k: (word in FN1 || word in FN2 || word in SPECIAL) ? "fn" : "id", v: word === "integral" ? "int" : word === "infinity" ? "inf" : word }); j += word.length; }
          else { out.push({ k: "id", v: run[j] }); j++; }
        }
        i += run.length;
        var sub = /^_\{?([A-Za-z0-9]+)\}?/.exec(s.slice(i));
        if (sub && out.length && out[out.length - 1].k === "id") { out[out.length - 1].v += "_" + sub[1]; i += sub[0].length; }
        continue;
      }
      var two = s.substr(i, 2);
      if (two === "<=" || two === ">=" || two === "**") { out.push({ k: "op", v: two === "**" ? "^" : two }); i += 2; continue; }
      if ("+-*/^(),|{}:=<>'[]_!".indexOf(c) >= 0) { out.push({ k: "op", v: c === "[" ? "(" : c === "]" ? ")" : c }); i++; continue; }
      throw MathError("I can't read \u201c" + c + "\u201d.");
    }
    return out;
  }

  function parse(src) {
    var toks = tokenize(src), p = 0, absDepth = 0;
    if (!toks.length) return null;
    function peek() { return toks[p]; }
    function isOp(v, t) { t = t || toks[p]; return t && t.k === "op" && t.v === v; }
    function eat(v) { if (isOp(v)) { p++; return true; } return false; }
    function expect(v, what) { if (!eat(v)) throw MathError("Missing \u201c" + v + "\u201d" + (what ? " " + what : "") + "."); }
    function startsPrimary(t) {
      if (!t) return false;
      if (t.k !== "op") return true;
      return t.v === "(" || (t.v === "|" && absDepth === 0);
    }
    function relOp(t) { return t && t.k === "op" && (t.v === "=" || t.v === "<" || t.v === ">" || t.v === "<=" || t.v === ">="); }

    function expr() {
      var a = term();
      for (;;) {
        if (eat("+")) a = { t: "bin", op: "+", a: a, b: term() };
        else if (eat("-")) a = { t: "bin", op: "-", a: a, b: term() };
        else return a;
      }
    }
    function term() {
      var a = unary();
      for (;;) {
        if (eat("*")) a = { t: "bin", op: "*", a: a, b: unary() };
        else if (eat("/")) a = { t: "bin", op: "/", a: a, b: unary() };
        else if (startsPrimary(peek())) a = { t: "bin", op: "*", a: a, b: power() };
        else return a;
      }
    }
    function unary() {
      if (eat("-")) return { t: "neg", a: unary() };
      if (eat("+")) return unary();
      return power();
    }
    function power() {
      var b = primary();
      while (isOp("!")) { p++; b = { t: "call", fn: "factorial", args: [b] }; }
      if (eat("^")) return { t: "bin", op: "^", a: b, b: unary() };
      return b;
    }
    function implicitArg() {
      var a = power();
      while (startsPrimary(peek()) && peek().k !== "fn") a = { t: "bin", op: "*", a: a, b: power() };
      return a;
    }
    function condition() {
      var terms = [expr()], ops = [];
      while (relOp(peek()) && peek().v !== "=") { ops.push(toks[p++].v); terms.push(expr()); }
      if (isOp("=")) { p++; ops.push("=="); terms.push(expr()); }
      return { t: "cond", terms: terms, ops: ops };
    }
    function piecewise() {
      var pieces = [], other = null;
      if (eat("}")) throw MathError("Empty braces { }.");
      for (;;) {
        var c = condition();
        if (eat(":")) pieces.push({ cond: c, val: expr() });
        else if (c.ops.length) pieces.push({ cond: c, val: { t: "num", v: 1 } });
        else { if (other) throw MathError("Only the last part of { } can be without a condition."); other = c.terms[0]; }
        if (eat(",")) { if (other) throw MathError("The part without a condition must come last in { }."); continue; }
        expect("}", "to close the { }"); break;
      }
      return { t: "piece", pieces: pieces, other: other };
    }
    function primary() {
      var tk = toks[p++];
      if (!tk) throw MathError("Something is missing at the end.");
      if (tk.k === "num") return { t: "num", v: tk.v };
      if (tk.k === "op") {
        if (tk.v === "(") {
          var items = [expr()];
          while (eat(",")) items.push(expr());
          expect(")");
          return items.length === 1 ? { t: "paren", a: items[0] } : { t: "tuple", items: items };
        }
        if (tk.v === "|") { absDepth++; var inner = expr(); absDepth--; expect("|", "to close the absolute value"); return { t: "call", fn: "abs", args: [inner] }; }
        if (tk.v === "{") return piecewise();
        throw MathError(tk.v === ")" ? "There is an extra \u201c)\u201d." : "Something is missing before \u201c" + tk.v + "\u201d.");
      }
      if (tk.k === "fn") {
        var name = tk.v, powAfter = null, base = null;
        if (name === "deriv") {
          var darg = isOp("(") ? (p++, (function () { var a0 = expr(); expect(")"); return { t: "paren", a: a0 }; })()) : (startsPrimary(peek()) ? implicitArg() : null);
          if (!darg) throw MathError("Put what to differentiate after d/d" + show(tk.dv) + ", like d/d" + show(tk.dv) + "(x\u00b2).");
          return { t: "deriv", v: tk.dv, n: tk.n, a: darg };
        }
        if (name === "int" || name === "sum" || name === "prod") {
          expect("(", "after " + name);
          var parts = [expr()]; while (eat(",")) parts.push(expr()); expect(")");
          if (name === "int") {
            if (parts.length !== 3 && parts.length !== 4) throw MathError("Write an integral as int(a, b, f(x)) or int(a, b, f(t), t).");
            var iv = parts[3] ? parts[3] : { t: "var", name: "x" };
            if (iv.t !== "var") throw MathError("The last input of int( ) is the variable, such as x or t.");
            return { t: "int", v: iv.name, lo: parts[0], hi: parts[1], body: parts[2] };
          }
          if (parts.length !== 4 || parts[0].t !== "var") throw MathError("Write it as " + name + "(n, 1, 10, n^2): the counter, where it starts, where it stops, then the terms.");
          return { t: "sum", op: name, v: parts[0].name, lo: parts[1], hi: parts[2], body: parts[3] };
        }
        if (name === "root") {
          expect("(", "after root"); var nn = expr();
          if (eat(",")) { var xx = expr(); expect(")"); return { t: "call", fn: "nthroot", args: [xx, nn] }; }
          expect(")"); expect("(", "for the number under the root"); var under = expr(); expect(")");
          return { t: "call", fn: "nthroot", args: [under, nn] };
        }
        if (name === "log" && eat("_")) { base = isOp("(") ? (p++, (function () { var b0 = expr(); expect(")"); return b0; })()) : primary(); }
        if (isOp("^")) {
          p++; var ex = unary();
          var ex0 = ex.t === "paren" ? ex.a : ex, inv = ex0.t === "neg" && ex0.a.t === "num" && ex0.a.v === 1;
          if (inv && INVERSE[name]) name = INVERSE[name]; else powAfter = ex;
        }
        var args;
        if (isOp("(")) {
          p++; args = [expr()];
          while (eat(",")) args.push(expr());
          expect(")");
        } else {
          if (!startsPrimary(peek())) throw MathError("Give " + name + " something to work on, like " + name + "(x).");
          args = [implicitArg()];
        }
        if (base) { if (args.length !== 1) throw MathError("log with a base takes one input."); name = "logb"; args = [base, args[0]]; }
        var want = name in FN2 ? 2 : 1;
        if (name === "log" && args.length === 2) { name = "logb"; want = 2; }
        if (args.length !== want) throw MathError(name + " needs " + want + " input" + (want > 1 ? "s" : "") + ".");
        var call = { t: "call", fn: name, args: args };
        return powAfter ? { t: "bin", op: "^", a: call, b: powAfter } : call;
      }
      /* identifier */
      if (tk.v in CONST && !isOp("(")) return { t: "const", name: tk.v };
      var primes = 0;
      while (isOp("'")) { p++; primes++; }
      if (isOp("(")) {
        p++; var a2 = [expr()];
        while (eat(",")) a2.push(expr());
        expect(")");
        return { t: "apply", name: tk.v, args: a2, primes: primes };
      }
      if (primes) throw MathError(tk.v + "\u2032 needs brackets, like " + tk.v + "\u2032(x).");
      return { t: "var", name: tk.v };
    }

    var lhs = expr(), rels = [], restr = [];
    while (relOp(peek())) { var op = toks[p++].v; rels.push({ op: op, e: expr() }); }
    while (isOp("{") || (isOp(",") && isOp("{", toks[p + 1]))) { eat(","); p++; var pw = piecewise(); restr.push(pw); }
    if (p < toks.length) {
      var bad = toks[p];
      throw MathError(bad.k === "op" && bad.v === ")" ? "There is an extra \u201c)\u201d." : "I don't understand \u201c" + (bad.v) + "\u201d here.");
    }
    if (rels.length > 1 && rels.some(function (r) { return r.op === "="; })) throw MathError("Use only one \u201c=\u201d.");
    return { lhs: lhs, rels: rels, restr: restr };
  }

  /* Collect the variable names and called names in a tree. */
  function names(node, acc) {
    acc = acc || { vars: {}, applies: {} };
    if (!node) return acc;
    switch (node.t) {
      case "var": acc.vars[node.name] = 1; break;
      case "apply": acc.applies[node.name] = 1; node.args.forEach(function (a) { names(a, acc); }); break;
      case "bin": names(node.a, acc); names(node.b, acc); break;
      case "neg": case "paren": names(node.a, acc); break;
      case "call": node.args.forEach(function (a) { names(a, acc); }); break;
      case "tuple": node.items.forEach(function (a) { names(a, acc); }); break;
      case "cond": node.terms.forEach(function (a) { names(a, acc); }); break;
      case "piece": node.pieces.forEach(function (pc) { names(pc.cond, acc); names(pc.val, acc); }); names(node.other, acc); break;
      case "deriv": names(node.a, acc); acc.vars[node.v] = 1; break;
      case "int": case "sum": {
        names(node.lo, acc); names(node.hi, acc);
        var inner = names(node.body, { vars: {}, applies: {} });
        delete inner.vars[node.v];
        Object.keys(inner.vars).forEach(function (k) { acc.vars[k] = 1; }); Object.keys(inner.applies).forEach(function (k) { acc.applies[k] = 1; });
        break;
      }
    }
    return acc;
  }

  /* Turn a tree into a fast function of env = {x, y, t, theta}. scope gives slider values and user functions. */
  function compile(node, scope, local) {
    local = local || {};
    function c(n) { return compile(n, scope, local); }
    switch (node.t) {
      case "num": var v = node.v; return function () { return v; };
      case "const": var k = CONST[node.name]; return function () { return k; };
      case "paren": return c(node.a);
      case "neg": var a0 = c(node.a); return function (e) { return -a0(e); };
      case "var": {
        var nm = node.name;
        if (nm in local) return function (e) { return e[nm]; };
        if (RESERVED[nm]) return function (e) { return e[nm]; };
        if (scope.values && nm in scope.values) return function () { return scope.values[nm]; };
        throw MathError("\u201c" + nm + "\u201d is not defined.");
      }
      case "bin": {
        var A = c(node.a), B = c(node.b);
        switch (node.op) {
          case "+": return function (e) { return A(e) + B(e); };
          case "-": return function (e) { return A(e) - B(e); };
          case "*": return function (e) { return A(e) * B(e); };
          case "/": return function (e) { return A(e) / B(e); };
          case "^": return function (e) {
            var b = A(e), x = B(e);
            if (b < 0 && Math.round(x) !== x) {
              /* odd roots of negatives, such as x^(1/3) */
              for (var q = 3; q <= 15; q += 2) { var pq = x * q; if (Math.abs(pq - Math.round(pq)) < 1e-9) return (Math.round(pq) % 2 ? -1 : 1) * Math.pow(-b, x); }
            }
            return Math.pow(b, x);
          };
        }
        break;
      }
      case "call": {
        var args = node.args.map(c);
        if (node.fn in FN1) {
          var f1 = FN1[node.fn], a1 = args[0];
          if (scope.deg && TRIG[node.fn]) return function (e) { return f1(a1(e) * D2R); };
          if (scope.deg && INVTRIG[node.fn]) return function (e) { return f1(a1(e)) / D2R; };
          return function (e) { return f1(a1(e)); };
        }
        var f2 = FN2[node.fn], p0 = args[0], p1 = args[1];
        return function (e) { return f2(p0(e), p1(e)); };
      }
      case "apply": {
        var def = scope.fns && scope.fns[node.name];
        if (!def) {
          if (node.primes) throw MathError("\u201c" + node.name + "\u201d is not a function you have defined.");
          if (node.args.length !== 1) throw MathError("\u201c" + node.name + "\u201d is not a function you have defined.");
          return c({ t: "bin", op: "*", a: { t: "var", name: node.name }, b: { t: "paren", a: node.args[0] } });
        }
        if (node.args.length !== 1) throw MathError(node.name + " takes one input.");
        var arg = c(node.args[0]), body = scope.getFn(node.name), param = def.param, pr = node.primes;
        var call1 = function (e, val) { var e2 = { x: e.x, y: e.y, t: e.t, theta: e.theta }; e2[param] = val; return body(e2); };
        if (!pr) return function (e) { return call1(e, arg(e)); };
        return function (e) {
          var x = arg(e), h = 1e-4 * Math.max(1, Math.abs(x));
          if (pr === 1) return (call1(e, x + h) - call1(e, x - h)) / (2 * h);
          if (pr === 2) return (call1(e, x + h) - 2 * call1(e, x) + call1(e, x - h)) / (h * h);
          var h3 = 2e-3 * Math.max(1, Math.abs(x));
          return (call1(e, x + 2 * h3) - 2 * call1(e, x + h3) + 2 * call1(e, x - h3) - call1(e, x - 2 * h3)) / (2 * h3 * h3 * h3);
        };
      }
      case "cond": {
        var terms = node.terms.map(c), ops = node.ops;
        return function (e) {
          var prev = terms[0](e);
          for (var i = 0; i < ops.length; i++) {
            var nx = terms[i + 1](e), o = ops[i];
            if (!(o === "<" ? prev < nx : o === ">" ? prev > nx : o === "<=" ? prev <= nx : o === ">=" ? prev >= nx : Math.abs(prev - nx) < 1e-9)) return false;
            prev = nx;
          }
          return true;
        };
      }
      case "piece": {
        var conds = node.pieces.map(function (pc) { return c(pc.cond); }), vals = node.pieces.map(function (pc) { return c(pc.val); });
        var other = node.other ? c(node.other) : null;
        return function (e) {
          for (var i = 0; i < conds.length; i++) if (conds[i](e)) return vals[i](e);
          return other ? other(e) : NaN;
        };
      }
      case "tuple": throw MathError("A point ( , ) can't be used inside a calculation.");
      case "deriv": {
        var df = c(node.a), dv = node.v, dn = node.n;
        return function (e) {
          var x0 = e[dv];
          if (typeof x0 !== "number" || !isFinite(x0)) return NaN;
          var h = (dn === 1 ? 1e-5 : dn === 2 ? 1e-3 : 2e-3) * Math.max(1, Math.abs(x0));
          var at = function (d) { var e2 = Object.assign({}, e); e2[dv] = x0 + d; return df(e2); };
          if (dn === 1) return (at(h) - at(-h)) / (2 * h);
          if (dn === 2) return (at(h) - 2 * at(0) + at(-h)) / (h * h);
          return (at(2 * h) - 2 * at(h) + 2 * at(-h) - at(-2 * h)) / (2 * h * h * h);
        };
      }
      case "int": case "sum": {
        var lo = c(node.lo), hi = c(node.hi), loc2 = Object.assign({}, local); loc2[node.v] = 1;
        var body = compile(node.body, scope, loc2), bv = node.v;
        if (node.t === "int") return function (e) { return integrate(function (t) { var e2 = Object.assign({}, e); e2[bv] = t; return body(e2); }, lo(e), hi(e)); };
        var isProd = node.op === "prod";
        return function (e) {
          var a = lo(e), b = hi(e);
          if (!isFinite(a) || !isFinite(b)) return NaN;
          a = Math.round(a); b = Math.round(b);
          if (b - a > 1e5) return NaN;
          var acc = isProd ? 1 : 0, e2 = Object.assign({}, e);
          for (var n = a; n <= b; n++) { e2[bv] = n; var v = body(e2); acc = isProd ? acc * v : acc + v; }
          return acc;
        };
      }
    }
    throw MathError("I can't work this out.");
  }

  /* Definite integrals, including infinite limits, by adaptive Simpson's rule. */
  function integrate(g, a, b) {
    if (isNaN(a) || isNaN(b)) return NaN;
    if (a === b) return 0;
    if (a > b) return -integrate(g, b, a);
    if (a === -Infinity && b === Infinity) return integrate(g, -Infinity, 0) + integrate(g, 0, Infinity);
    if (b === Infinity) return simpson(function (t) { var u = 1 - t; return g(a + t / u) / (u * u); }, 0, 1);
    if (a === -Infinity) return simpson(function (t) { var u = 1 - t; return g(b - t / u) / (u * u); }, 0, 1);
    return simpson(g, a, b);
  }
  function simpson(g, a, b) {
    var eps = 1e-10, nudge = (b - a) * 1e-12;
    var G = function (x) { var v = g(x); if (!isFinite(v)) { v = g(x === b ? x - nudge : x + nudge); } return v; };
    function s(fa, fm, fb, w) { return w / 6 * (fa + 4 * fm + fb); }
    function rec(x0, x1, fa, fm, fb, whole, tol, depth) {
      var m = (x0 + x1) / 2, lm = (x0 + m) / 2, rm = (m + x1) / 2, flm = G(lm), frm = G(rm);
      var left = s(fa, flm, fm, m - x0), right = s(fm, frm, fb, x1 - m), diff = left + right - whole;
      if (depth <= 0 || Math.abs(diff) <= 15 * tol) return left + right + diff / 15;
      return rec(x0, m, fa, flm, fm, left, tol / 2, depth - 1) + rec(m, x1, fm, frm, fb, right, tol / 2, depth - 1);
    }
    var total = 0, pieces = 8, w = (b - a) / pieces;
    for (var k = 0; k < pieces; k++) {
      var x0 = a + k * w, x1 = k === pieces - 1 ? b : x0 + w, fa = G(x0), fb = G(x1), fm = G((x0 + x1) / 2);
      total += rec(x0, x1, fa, fm, fb, s(fa, fm, fb, x1 - x0), eps * Math.max(1, Math.abs(b - a)), 12);
    }
    return total;
  }

  function isNumberLiteral(n) { return n.t === "num" || (n.t === "neg" && n.a.t === "num"); }
  function literalValue(n) { return n.t === "num" ? n.v : -n.a.v; }
  function only(used, allowed) {
    for (var k in used) if (RESERVED[k] && !allowed[k]) return k;
    return null;
  }
  var NICE = { theta: "\u03b8" };
  function show(n) { return NICE[n] || n; }

  /* Decide what kind of statement a line is. */
  function classify(st) {
    if (!st) return { kind: "empty" };
    var L = st.lhs, R = st.rels.length ? st.rels[0].e : null, op = st.rels.length ? st.rels[0].op : null;
    var all = names(L); st.rels.forEach(function (r) { names(r.e, all); }); st.restr.forEach(function (r) { names(r, all); });
    var U = all.vars, AP = all.applies;
    function uses(n, nm) { return !!names(n).vars[nm]; }
    function bad(kind, allowed) {
      var b = only(U, allowed);
      if (b) {
        var where = { t: "a parametric point (x(t), y(t))", theta: "a polar equation r = f(\u03b8)", x: "an equation with x", y: "an equation with y", r: "a polar equation r = f(\u03b8)" }[b];
        throw MathError(show(b) + " can only be used in " + where + ".");
      }
      return kind;
    }
    if (!st.rels.length) {
      if (L.t === "tuple") {
        if (L.items.length !== 2) throw MathError("A point needs two coordinates, like (2, 3).");
        if (U.t) { bad("parametric", { t: 1 }); return { kind: "parametric", fx: L.items[0], fy: L.items[1] }; }
        bad("point", {}); return { kind: "point", fx: L.items[0], fy: L.items[1] };
      }
      if (U.x) { bad("explicit", { x: 1, y: 0 }); return { kind: "explicit", f: L }; }
      if (U.y) throw MathError("Write this as x = \u2026 or as an equation in x and y.");
      if (U.theta) throw MathError("Write this as r = \u2026 to draw a polar curve.");
      if (U.t) throw MathError("Use t inside a point, like (cos t, sin t).");
      bad("value", {});
      return { kind: "value", f: L };
    }
    if (op === "=") {
      if (L.t === "apply" && !L.primes && L.args.length === 1 && L.args[0].t === "var" && !(L.name in CONST) && !RESERVED[L.name] && !(L.name in FN1)) {
        var param = L.args[0].name;
        if (!RESERVED[param] && param.length > 1) throw MathError("Use x, t or \u03b8 as the input of " + L.name + ".");
        var bodyNames = names(R).vars;
        for (var k in bodyNames) if (RESERVED[k] && k !== param) throw MathError(L.name + "(" + show(param) + ") can only use " + show(param) + ", not " + show(k) + ".");
        return { kind: "function", name: L.name, param: param, f: R };
      }
      if (L.t === "var" && !RESERVED[L.name] && !(L.name in CONST)) {
        var rn = names(R);
        for (var k2 in rn.vars) if (RESERVED[k2]) throw MathError("Use y = \u2026 to draw a graph; " + L.name + " is a number you can change.");
        if (rn.vars[L.name] || rn.applies[L.name]) throw MathError(L.name + " can't be defined in terms of itself.");
        return { kind: "define", name: L.name, f: R, slider: isNumberLiteral(R) ? literalValue(R) : null };
      }
      var sides = [[L, R], [R, L]];
      for (var s = 0; s < 2; s++) {
        var a = sides[s][0], b = sides[s][1];
        if (a.t === "var" && a.name === "y" && !uses(b, "y")) { bad("explicit", { x: 1, y: 1 }); return { kind: "explicit", f: b }; }
        if (a.t === "var" && a.name === "x" && !uses(b, "x")) { bad("explicitY", { x: 1, y: 1 }); return { kind: "explicitY", f: b }; }
        if (a.t === "var" && a.name === "r" && !uses(b, "r")) { bad("polar", { theta: 1, r: 1 }); return { kind: "polar", f: b }; }
      }
      if (U.x || U.y) { bad("implicit", { x: 1, y: 1 }); return { kind: "implicit", f: { t: "bin", op: "-", a: L, b: R } }; }
      throw MathError("An equation needs x or y. To set a number, write a = 2.");
    }
    /* inequalities */
    if (!(U.x || U.y)) throw MathError("An inequality needs x or y.");
    bad("region", { x: 1, y: 1 });
    if (st.rels.length === 1) {
      var flip = { "<": ">", ">": "<", "<=": ">=", ">=": "<=" };
      if (L.t === "var" && L.name === "y" && !uses(R, "y")) return { kind: "ineqY", op: op, f: R };
      if (R.t === "var" && R.name === "y" && !uses(L, "y")) return { kind: "ineqY", op: flip[op], f: L };
      if (L.t === "var" && L.name === "x" && !uses(R, "x")) return { kind: "ineqX", op: op, f: R };
      if (R.t === "var" && R.name === "x" && !uses(L, "x")) return { kind: "ineqX", op: flip[op], f: L };
    }
    return { kind: "region", cond: { t: "cond", terms: [L].concat(st.rels.map(function (r) { return r.e; })), ops: st.rels.map(function (r) { return r.op; }) } };
  }

  /* A set of lines that can refer to each other (sliders, functions). */
  function Model() { this.items = []; this.values = {}; this.fns = {}; this.nextId = 1; this.angle = "rad"; }
  Model.prototype.add = function (text, opts) {
    var it = { id: "e" + (this.nextId++), text: text || "", color: null, hidden: false, range: null, sliderMin: null, sliderMax: null, sliderStep: null };
    if (opts) for (var k in opts) it[k] = opts[k];
    this.items.push(it);
    return it;
  };
  Model.prototype.get = function (id) { for (var i = 0; i < this.items.length; i++) if (this.items[i].id === id) return this.items[i]; return null; };
  Model.prototype.analyze = function () {
    var self = this, defs = {}, funcs = {};
    this.values = {}; this.fns = {};
    var scope = { values: this.values, fns: this.fns, getFn: null, deg: this.angle === "deg" };
    this.scope = scope;
    this.items.forEach(function (it) {
      it.error = null; it.kind = "empty"; it.missing = []; it.value = null; it.evalFns = null; it.ast = null; it.info = null; it.points = null;
      if (it.table) { it.kind = "table"; return; }
      if (it.note) { it.kind = "note"; return; }
      try {
        if (it.textError) throw MathError(it.textError);
        it.ast = parse(it.text);
        it.info = classify(it.ast);
        it.kind = it.info.kind;
        if (it.kind === "define") { if (defs[it.info.name] || funcs[it.info.name]) throw MathError(it.info.name + " is defined more than once."); defs[it.info.name] = it; }
        if (it.kind === "function") { if (defs[it.info.name] || funcs[it.info.name]) throw MathError(it.info.name + " is defined more than once."); funcs[it.info.name] = it; }
      } catch (e) { if (!e.isMath) throw e; it.error = e.message; it.kind = "error"; }
    });
    /* function bodies compile lazily so they may use each other in any order */
    var compiled = {}, busy = {};
    scope.getFn = function (name) {
      if (compiled[name]) return compiled[name];
      if (busy[name]) throw MathError(name + " is defined in terms of itself.");
      busy[name] = true;
      var it = funcs[name], loc = {}; loc[it.info.param] = 1;
      var body = compile(it.info.f, scope, loc);
      if (it.ast.restr.length) {
        var rs = it.ast.restr.map(function (r) { return compile(r, scope, loc); }), inner = body;
        body = function (e) { for (var i = 0; i < rs.length; i++) { var ok = rs[i](e); if (!(ok === true || (typeof ok === "number" && isFinite(ok)))) return NaN; } return inner(e); };
      }
      busy[name] = false;
      compiled[name] = body;
      return body;
    };
    Object.keys(funcs).forEach(function (n) { self.fns[n] = { param: funcs[n].info.param, item: funcs[n] }; });
    /* number definitions, in an order that respects what they use */
    var state = {}, order = [];
    function visit(n, chain) {
      if (state[n] === 2) return;
      if (state[n] === 1) throw MathError("\u201c" + chain.concat(n).join(" \u2192 ") + "\u201d go round in a circle.");
      state[n] = 1;
      var used = names(defs[n].info.f);
      Object.keys(used.vars).concat(Object.keys(used.applies)).forEach(function (m) { if (defs[m]) visit(m, chain.concat(n)); });
      state[n] = 2; order.push(n);
    }
    Object.keys(defs).forEach(function (n) { try { visit(n, []); } catch (e) { defs[n].error = e.message; defs[n].kind = "error"; state[n] = 2; } });
    order.forEach(function (n) {
      var it = defs[n];
      if (it.kind === "error") return;
      try { var f = compile(it.info.f, scope); self.values[n] = f({}); it.value = self.values[n]; }
      catch (e) { if (!e.isMath) throw e; it.error = e.message; it.kind = "error"; }
    });
    /* tables: each cell may be a number or a calculation; the y column may be a formula in x */
    this.items.forEach(function (it) {
      if (it.kind !== "table") return;
      var T = it.table, f = null;
      it.cellErrors = {}; it.computed = [];
      if (T.formula && T.formula.trim()) {
        try {
          var info = classify(parse(T.formula));
          if (info.kind !== "explicit" && info.kind !== "value") throw MathError("Use a formula in x for this column, like x^2 or f(x).");
          f = compile(info.f, scope);
        } catch (e) { if (!e.isMath) throw e; it.error = e.message; }
      }
      var cell = function (txt, key) {
        if (txt == null || String(txt).trim() === "") return NaN;
        try { var info = classify(parse(txt)); if (info.kind !== "value") throw MathError("Numbers only here."); return compile(info.f, scope)({}); }
        catch (e) { if (!e.isMath) throw e; it.cellErrors[key] = e.message; return NaN; }
      };
      var pts = [];
      T.x.forEach(function (xt, i) {
        var x = cell(xt, "x" + i), y = f ? (isFinite(x) ? f({ x: x, y: NaN }) : NaN) : cell(T.y[i], "y" + i);
        it.computed[i] = y;
        if (isFinite(x) && isFinite(y)) pts.push([x, y]);
      });
      it.points = pts;
    });
    /* everything else */
    this.items.forEach(function (it) {
      if (it.kind === "error" || it.kind === "empty" || it.kind === "define" || it.kind === "table" || it.kind === "note") return;
      var used = names(it.ast.lhs); it.ast.rels.forEach(function (r) { names(r.e, used); }); it.ast.restr.forEach(function (r) { names(r, used); });
      var local = it.kind === "function" ? (function () { var o = {}; o[it.info.param] = 1; return o; })() : {};
      var miss = Object.keys(used.vars).filter(function (n) { return !RESERVED[n] && !(n in CONST) && !(n in self.values) && !local[n] && !defs[n]; });
      Object.keys(used.applies).forEach(function (n) { if (!funcs[n] && !(n in self.values) && !defs[n] && !RESERVED[n] && miss.indexOf(n) < 0) miss.push(n); });
      if (it.kind === "function") miss = miss.filter(function (n) { return n !== it.info.name; });
      if (miss.length) { it.missing = miss; it.error = (miss.length === 1 ? "\u201c" + miss[0] + "\u201d is" : miss.map(function (n) { return "\u201c" + n + "\u201d"; }).join(", ") + " are") + " not defined yet."; it.kind = "error"; return; }
      try {
        var restr = it.ast.restr.map(function (r) { return compile(r, scope, local); });
        var guard = function (f, needY) {
          if (!restr.length) return f;
          return function (e) {
            var v = f(e);
            if (needY) { e = { x: e.x, y: v, t: e.t, theta: e.theta }; }
            for (var i = 0; i < restr.length; i++) { var ok = restr[i](e); if (ok !== 1 && ok !== true && !(typeof ok === "number" && isFinite(ok))) return NaN; }
            return v;
          };
        };
        var I = it.info;
        switch (it.kind) {
          case "explicit": it.evalFns = { f: guard(compile(I.f, scope), true) }; break;
          case "explicitY": (function () { var g = compile(I.f, scope); it.evalFns = { f: guard(function (e) { return g(e); }, false) }; })(); break;
          case "polar": it.evalFns = { f: guard(compile(I.f, scope), false) }; break;
          case "parametric": it.evalFns = { fx: compile(I.fx, scope), fy: compile(I.fy, scope), ok: guard(function () { return 0; }, false) }; break;
          case "point": it.evalFns = { fx: compile(I.fx, scope), fy: compile(I.fy, scope) }; it.value = [it.evalFns.fx({}), it.evalFns.fy({})]; break;
          case "implicit": it.evalFns = { F: guard(compile(I.f, scope), false) }; break;
          case "function": {
            var body = scope.getFn(I.name);
            if (I.param === "x") it.evalFns = { f: guard(function (e) { return body({ x: e.x }); }, true) };
            else it.evalFns = { f: body };
            break;
          }
          case "ineqY": case "ineqX": it.evalFns = { f: guard(compile(I.f, scope), false) }; break;
          case "region": (function () {
            var cond = compile(I.cond, scope), terms = I.cond.terms.map(function (tm) { return compile(tm, scope); });
            it.evalFns = { cond: function (e) { if (!cond(e)) return false; for (var i = 0; i < restr.length; i++) if (!restr[i](e)) return false; return true; }, terms: terms };
          })(); break;
          case "value": it.value = compile(I.f, scope)({}); break;
        }
      } catch (e) { if (!e.isMath) throw e; it.error = e.message; it.kind = "error"; it.evalFns = null; }
    });
    return this;
  };

  /* Evaluate a stand-alone expression, such as "2pi" in a range box. */
  function evaluate(text, vars) {
    var m = new Model();
    if (vars) Object.keys(vars).forEach(function (k) { m.add(k + " = " + vars[k]); });
    var it = m.add(text); m.analyze();
    if (it.error) throw MathError(it.error);
    return it.value;
  }


  /* Write a tree back out as plain text (for tables and the equation editor) or as LaTeX (for the equation editor). */
  var PREC = { "+": 1, "-": 1, "*": 2, "/": 2, "^": 4 };
  function prec(n) { return n.t === "bin" ? PREC[n.op] : n.t === "neg" ? 3 : 5; }
  function startsDigit(n) { while (n.t === "bin") n = n.a; return n.t === "num" || n.t === "neg"; }
  var OPS_TXT = { "<": "<", ">": ">", "<=": "<=", ">=": ">=", "==": "=", "=": "=" };
  function toText(n) {
    function w(m, need) { var t = toText(m); return prec(m) < need ? "(" + t + ")" : t; }
    if (!n) return "";
    switch (n.t) {
      case "num": return String(n.v);
      case "const": return n.name;
      case "var": return n.name;
      case "paren": return "(" + toText(n.a) + ")";
      case "neg": return "-" + w(n.a, 3);
      case "bin":
        if (n.op === "+") return toText(n.a) + " + " + w(n.b, 2);
        if (n.op === "-") return toText(n.a) + " - " + w(n.b, 2);
        if (n.op === "*") return w(n.a, 2) + (startsDigit(n.b) ? " * " : n.a.t === "num" ? "" : " ") + w(n.b, 3);
        if (n.op === "/") return w(n.a, 2) + "/" + w(n.b, 3);
        return w(n.a, 5) + "^" + (n.b.t === "num" || n.b.t === "var" || n.b.t === "const" ? toText(n.b) : "(" + toText(n.b.t === "paren" ? n.b.a : n.b) + ")");
      case "call":
        if (n.fn === "abs") return "|" + toText(n.args[0]) + "|";
        if (n.fn === "factorial") return w(n.args[0], 5) + "!";
        if (n.fn === "logb") return "log(" + toText(n.args[0]) + ", " + toText(n.args[1]) + ")";
        return n.fn + "(" + n.args.map(toText).join(", ") + ")";
      case "apply": return n.name + new Array(n.primes + 1).join("'") + "(" + n.args.map(toText).join(", ") + ")";
      case "tuple": return "(" + n.items.map(toText).join(", ") + ")";
      case "cond": return n.terms.map(function (tm, i) { return (i ? " " + OPS_TXT[n.ops[i - 1]] + " " : "") + toText(tm); }).join("");
      case "piece": return "{" + n.pieces.map(function (pc) { return toText(pc.cond) + (pc.val.t === "num" && pc.val.v === 1 ? "" : ": " + toText(pc.val)); }).concat(n.other ? [toText(n.other)] : []).join(", ") + "}";
      case "deriv": return "d" + (n.n > 1 ? "^" + n.n : "") + "/d" + n.v + (n.n > 1 ? "^" + n.n : "") + "(" + toText(n.a.t === "paren" ? n.a.a : n.a) + ")";
      case "int": return "int(" + toText(n.lo) + ", " + toText(n.hi) + ", " + toText(n.body) + ", " + n.v + ")";
      case "sum": return n.op + "(" + n.v + ", " + toText(n.lo) + ", " + toText(n.hi) + ", " + toText(n.body) + ")";
    }
    return "";
  }
  function statementText(st) {
    if (!st) return "";
    return toText(st.lhs) + st.rels.map(function (r) { return " " + OPS_TXT[r.op] + " " + toText(r.e); }).join("") + st.restr.map(function (r) { return " " + toText(r); }).join("");
  }
  var LATEX_FN = { sin: 1, cos: 1, tan: 1, sec: 1, csc: 1, cot: 1, arcsin: 1, arccos: 1, arctan: 1, sinh: 1, cosh: 1, tanh: 1, exp: 1, ln: 1, log: 1, min: 1, max: 1, gcd: 1 };
  var OPS_TEX = { "<": "<", ">": ">", "<=": "\\le ", ">=": "\\ge ", "==": "=", "=": "=" };
  function latexName(nm) { if (nm === "theta" || GREEK.indexOf(nm) >= 0) return "\\" + nm + " "; var m = /^(.*)_(.+)$/.exec(nm); return m ? m[1] + "_{" + m[2] + "}" : nm; }
  function toLatex(n) {
    function w(m, need) { var t = toLatex(m); return prec(m) < need ? "\\left(" + t + "\\right)" : t; }
    function strip(m) { return m.t === "paren" ? m.a : m; }
    if (!n) return "";
    switch (n.t) {
      case "num": return String(n.v);
      case "const": return n.name === "e" ? "e" : n.name === "inf" ? "\\infty " : "\\" + n.name + " ";
      case "var": return latexName(n.name);
      case "paren": return "\\left(" + toLatex(n.a) + "\\right)";
      case "neg": return "-" + w(n.a, 3);
      case "bin":
        if (n.op === "+") return toLatex(n.a) + "+" + w(n.b, 2);
        if (n.op === "-") return toLatex(n.a) + "-" + w(n.b, 2);
        if (n.op === "*") return w(n.a, 2) + (startsDigit(n.b) ? "\\cdot " : "") + w(n.b, 3);
        if (n.op === "/") return "\\frac{" + toLatex(strip(n.a)) + "}{" + toLatex(strip(n.b)) + "}";
        return "{" + w(n.a, 5) + "}^{" + toLatex(strip(n.b)) + "}";
      case "call": {
        var A = n.args.map(function (m) { return toLatex(strip(m)); });
        if (n.fn === "abs") return "\\left|" + A[0] + "\\right|";
        if (n.fn === "factorial") return w(n.args[0], 5) + "!";
        if (n.fn === "nCr") return "\\binom{" + A[0] + "}{" + A[1] + "}";
        if (n.fn === "floor") return "\\left\\lfloor " + A[0] + "\\right\\rfloor ";
        if (n.fn === "ceil") return "\\left\\lceil " + A[0] + "\\right\\rceil ";
        if (n.fn === "sqrt") return "\\sqrt{" + A[0] + "}";
        if (n.fn === "cbrt") return "\\sqrt[3]{" + A[0] + "}";
        if (n.fn === "nthroot") return "\\sqrt[" + A[1] + "]{" + A[0] + "}";
        if (n.fn === "logb") return "\\log_{" + A[0] + "}\\left(" + A[1] + "\\right)";
        return (LATEX_FN[n.fn] ? "\\" + n.fn : "\\operatorname{" + n.fn + "}") + "\\left(" + A.join(",") + "\\right)";
      }
      case "apply": return latexName(n.name) + (n.primes ? "^{" + new Array(n.primes + 1).join("\\prime") + "}" : "") + "\\left(" + n.args.map(toLatex).join(",") + "\\right)";
      case "tuple": return "\\left(" + n.items.map(toLatex).join(",") + "\\right)";
      case "cond": return n.terms.map(function (tm, i) { return (i ? OPS_TEX[n.ops[i - 1]] : "") + toLatex(tm); }).join("");
      case "piece": return "\\left\\{" + n.pieces.map(function (pc) { return toLatex(pc.cond) + (pc.val.t === "num" && pc.val.v === 1 ? "" : ":" + toLatex(pc.val)); }).concat(n.other ? [toLatex(n.other)] : []).join(",") + "\\right\\}";
      case "deriv": return "\\frac{d" + (n.n > 1 ? "^{" + n.n + "}" : "") + "}{d" + latexName(n.v) + (n.n > 1 ? "^{" + n.n + "}" : "") + "}\\left(" + toLatex(strip(n.a)) + "\\right)";
      case "int": return "\\int_{" + toLatex(n.lo) + "}^{" + toLatex(n.hi) + "}" + toLatex(n.body) + "\\,d" + latexName(n.v);
      case "sum": return "\\" + n.op + "_{" + latexName(n.v) + "=" + toLatex(n.lo) + "}^{" + toLatex(n.hi) + "}\\left(" + toLatex(strip(n.body)) + "\\right)";
    }
    return "";
  }
  function statementLatex(st) {
    if (!st) return "";
    return toLatex(st.lhs) + st.rels.map(function (r) { return OPS_TEX[r.op] + toLatex(r.e); }).join("") + st.restr.map(toLatex).join("");
  }
  function textToLatex(text) { try { return statementLatex(parse(text)); } catch (e) { return null; } }

  /* Read the LaTeX that the equation editor holds, and write it in the plain form the parser reads. */
  var TEX_WORD = { cdot: "*", times: "*", div: "/", le: "<=", leq: "<=", ge: ">=", geq: ">=", lt: "<", gt: ">", infty: " inf ", theta: " theta ", vartheta: " theta ", pi: " pi ", tau: " tau ", varepsilon: " epsilon ", varphi: " phi ", lbrace: "{", rbrace: "}", "{": "{", "}": "}", "|": "|", vert: "|", lfloor: "floor(", rfloor: ")", lceil: "ceil(", rceil: ")", mid: "|" };
  var TEX_SKIP = { ",": 1, ";": 1, ":": 1, "!": 1, " ": 1, quad: 1, qquad: 1, displaystyle: 1, limits: 1, nolimits: 1, mathrm: 0 };
  /* The editor writes a typed "dx" as \differentialD x; Desmos writes plain dx. Both mean the same here. */
  function desmosTex(t) { return String(t || "").replace(/\\differentialD\s*/g, "d").replace(/\\mathrm\{d\}\s*/g, "d").replace(/\\mathrm\{d\s*([A-Za-z])\}/g, "d$1"); }
  function latexToText(src) {
    var str = desmosTex(src), i = 0;
    function lex() {
      var root = [], stack = [root];
      while (i < str.length) {
        var c = str[i], top = stack[stack.length - 1];
        if (c === "\\") {
          i++;
          if (/[A-Za-z]/.test(str[i] || "")) { var st = i; while (i < str.length && /[A-Za-z]/.test(str[i])) i++; top.push({ cmd: str.slice(st, i) }); }
          else { top.push({ cmd: str[i] || "" }); i++; }
          continue;
        }
        if (c === "{") { var g = []; top.push(g); stack.push(g); i++; continue; }
        if (c === "}") { if (stack.length > 1) stack.pop(); i++; continue; }
        if (/\s/.test(c)) { i++; continue; }
        top.push(c); i++;
      }
      return root;
    }
    function isLetter(x) { return typeof x === "string" && /[A-Za-z]/.test(x); }
    function varOf(x) { if (isLetter(x)) return x; if (x && x.cmd && (x.cmd === "theta" || GREEK.indexOf(x.cmd) >= 0)) return x.cmd; return null; }
    function textOf(x) { return Array.isArray(x) ? conv(x) : conv([x]); }
    function scriptAt(list, k, ch) { return list[k] === ch ? list[k + 1] : undefined; }
    function conv(list) {
      var out = [], k = 0;
      function rest(stopAtSign) {
        var from = k, depth = 0;
        while (k < list.length) {
          var t = list[k];
          if (stopAtSign && depth === 0 && (t === "+" || t === "-" || t === "=" || t === "<" || t === ">" || t === "," || (t && t.cmd && (t.cmd === "le" || t.cmd === "ge" || t.cmd === "leq" || t.cmd === "geq")))) break;
          if (t && t.cmd === "left") depth++;
          if (t && t.cmd === "right") { if (depth === 0) break; depth--; }
          k++;
        }
        return list.slice(from, k);
      }
      while (k < list.length) {
        var t = list[k];
        if (Array.isArray(t)) { out.push("(" + conv(t) + ")"); k++; continue; }
        if (typeof t === "string") {
          if (t === "^") {
            var sup = list[k + 1]; k += 2;
            var primes = Array.isArray(sup) ? sup.filter(function (q) { return q && q.cmd === "prime"; }).length : (sup && sup.cmd === "prime" ? 1 : 0);
            if (primes) { out.push(new Array(primes + 1).join("'")); continue; }
            out.push("^(" + textOf(sup) + ")"); continue;
          }
          if (t === "_") { var sub = list[k + 1]; k += 2; var tx = textOf(sub).replace(/[()\s]/g, ""); out.push(/^[A-Za-z0-9]+$/.test(tx) ? "_" + tx : "_(" + textOf(sub) + ")"); continue; }
          if (t === "[") { out.push("("); k++; continue; }
          if (t === "]") { out.push(")"); k++; continue; }
          out.push(t); k++; continue;
        }
        var cmd = t.cmd; k++;
        if (TEX_SKIP[cmd] === 1) continue;
        if (cmd === "left" || cmd === "right") {
          var d = list[k]; k++;
          if (d === "." || (d && d.cmd === ".")) continue;
          if (d === "(" || d === "[") { out.push("("); continue; }
          if (d === ")" || d === "]") { out.push(")"); continue; }
          if (d && d.cmd) { out.push(TEX_WORD[d.cmd] || ""); continue; }
          out.push(d === "|" ? "|" : String(d || "")); continue;
        }
        if (cmd === "frac" || cmd === "dfrac" || cmd === "tfrac") {
          var A = list[k], B = list[k + 1]; k += 2;
          var at = textOf(A).replace(/[()\s]/g, ""), bt = textOf(B).replace(/[()\s]/g, "");
          var dm = /^d(?:\^(\d))?$/.exec(at), vm = /^d(theta|[A-Za-z])(?:\^(\d))?$/.exec(bt);
          if (dm && vm) { out.push(" d" + (dm[1] ? "^" + dm[1] : "") + "/d" + vm[1] + (dm[1] ? "^" + dm[1] : "") + " "); continue; }
          out.push("((" + textOf(A) + ")/(" + textOf(B) + "))"); continue;
        }
        if (cmd === "sqrt") {
          var idx = null;
          if (list[k] === "[") { var j = k + 1, inner = []; while (j < list.length && list[j] !== "]") inner.push(list[j++]); idx = conv(inner); k = j + 1; }
          var rad = list[k]; k++;
          out.push(idx ? " nthroot(" + textOf(rad) + ", " + idx + ") " : " sqrt(" + textOf(rad) + ") "); continue;
        }
        if (cmd === "binom") { var n1 = list[k], r1 = list[k + 1]; k += 2; out.push(" nCr(" + textOf(n1) + ", " + textOf(r1) + ") "); continue; }
        if (cmd === "operatorname" || cmd === "mathrm" || cmd === "text" || cmd === "textrm" || cmd === "mathit") { var nm = textOf(list[k]).replace(/[()\s]/g, ""); k++; out.push(" " + nm + " "); continue; }
        if (cmd === "prime") { out.push("'"); continue; }
        if (cmd === "lim") throw MathError("Limits (lim) can't be worked out here yet. Try the Limits tool in Calculus.");
        if (cmd === "int") {
          var lo = null, hi = null;
          for (var pass = 0; pass < 2; pass++) { if (list[k] === "_") { lo = list[k + 1]; k += 2; } else if (list[k] === "^") { hi = list[k + 1]; k += 2; } }
          var body = [], v = null, depth = 0;
          while (k < list.length) {
            var q = list[k];
            if (q && q.cmd === "left") depth++;
            if (q && q.cmd === "right") { if (!depth) break; depth--; }
            if (!depth && (q === "d" || (q && q.cmd === "mathrm" && textOf(list[k + 1]).replace(/[()\s]/g, "") === "d"))) {
              var off = q === "d" ? 1 : 2, cand = varOf(list[k + off]);
              if (cand) { v = cand; k += off + 1; break; }
            }
            body.push(q); k++;
          }
          if (lo === null || hi === null) throw MathError("Give the integral both limits, like \u222b from 0 to 1.");
          if (!v) throw MathError("End the integral with dx (or dt), like \u222b\u2080\u00b9 x\u00b2 dx.");
          out.push(" int(" + textOf(lo) + ", " + textOf(hi) + ", " + conv(body) + ", " + v + ") "); continue;
        }
        if (cmd === "sum" || cmd === "prod") {
          var low = null, high = null;
          for (var pass2 = 0; pass2 < 2; pass2++) { if (list[k] === "_") { low = list[k + 1]; k += 2; } else if (list[k] === "^") { high = list[k + 1]; k += 2; } }
          var lt = low ? textOf(low) : "", eq = lt.indexOf("=");
          if (eq < 0 || high === null) throw MathError("Write a sum like \u03a3 from n = 1 to 10 of n\u00b2.");
          var terms = rest(true);
          out.push(" " + cmd + "(" + lt.slice(0, eq).replace(/[()\s]/g, "") + ", " + lt.slice(eq + 1) + ", " + textOf(high) + ", " + conv(terms) + ") "); continue;
        }
        if (TEX_WORD[cmd] !== undefined) { out.push(TEX_WORD[cmd]); continue; }
        if (GREEK.indexOf(cmd) >= 0 || cmd in FN1 || cmd in FN2 || cmd in CONST) { out.push(" " + cmd + " "); continue; }
        if (cmd === "arcsec" || cmd === "arccsc" || cmd === "arccot") { out.push(" " + cmd + " "); continue; }
        out.push(" " + cmd + " ");
      }
      return out.join("");
    }
    return conv(lex()).replace(/\s+/g, " ").trim();
  }

  /* Clean up what the equation editor gives as plain text. */
  function fromEditor(ascii) {
    return String(ascii || "")
      .replace(/\\\{/g, "{").replace(/\\\}/g, "}").replace(/\\left|\\right/g, "")
      .replace(/\^\s*\(?\s*([\u2032']+)\s*\)?/g, function (m, p) { return new Array(p.length + 1).join("'"); })
      .replace(/\bxx\b/g, "*").replace(/\s+/g, " ").trim();
  }

  /* ================================================================ 2. Numbers on screen */

  function fmt(v, sig) {
    if (v === null || v === undefined || isNaN(v)) return "undefined";
    if (!isFinite(v)) return v > 0 ? "\u221e" : "\u2212\u221e";
    if (Math.abs(v) < 1e-10) return "0";
    sig = sig || 5;
    var a = Math.abs(v), s;
    if (a >= 1e6 || a < 1e-4) s = v.toExponential(sig - 2).replace(/\.?0+e/, "e").replace("e+", "\u00d710^").replace("e-", "\u00d710^-");
    else s = String(parseFloat(v.toPrecision(sig)));
    return s.replace(/-/g, "\u2212");
  }
  function niceStep(raw) {
    var p = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / p;
    return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
  }

  /* ================================================================ 3. The graph */

  var PALETTE = ["#c74440", "#2d70b3", "#388c46", "#6042a6", "#e0751a", "ink"];

  function create(host, opts) {
    if (typeof document === "undefined") throw new Error("SatyaGraph.create needs a browser page.");
    opts = opts || {};
    var o = {
      panel: opts.panel !== false, square: opts.square !== false, pan: opts.pan !== false, zoom: opts.zoom !== false,
      trace: opts.trace !== false, pois: opts.pois !== false, zoomButtons: opts.zoomButtons !== false,
      examples: opts.examples || null, labels: opts.labels !== false, xLabel: opts.xLabel || "x", yLabel: opts.yLabel || "y",
      onChange: opts.onChange || null, mathInput: !!opts.mathInput
    };
    var S = Object.assign({ grid: "cartesian", angle: "rad", xstep: null, ystep: null, labels: o.labels, editor: true }, opts.settings || {});
    var model = new Model(), listeners = {}, layers = [], colorTurn = 0;
    model.angle = S.angle;
    var root = document.createElement("div"); root.className = "sg" + (o.panel ? " sg-with-panel" : "");
    var plot = document.createElement("div"); plot.className = "sg-plot";
    var cv = document.createElement("canvas"); cv.setAttribute("role", "img"); cv.setAttribute("aria-label", opts.ariaLabel || "Graph");
    var tip = document.createElement("div"); tip.className = "sg-tip"; tip.hidden = true;
    plot.appendChild(cv); plot.appendChild(tip);
    var panel = null, list = null;
    if (o.panel) { panel = document.createElement("div"); panel.className = "sg-panel"; root.appendChild(panel); }
    root.appendChild(plot);
    host.appendChild(root);
    var ctx = cv.getContext("2d");
    var W = 0, H = 0, DPR = 1, view = { cx: 0, cy: 0, sx: 50, sy: 50 }, homeView = null, pending = 0;
    var curves = {}, pois = [], selected = null, hover = null, colors = {};

    /* --- view --- */
    function setView(v, isHome) {
      // A window with no width or height (saved while the graph was hidden or still loading) would make the scale
      // infinite and draw nothing at all, not even the grid: fall back to the standard window.
      if (!v || !isFinite(v.xmin) || !isFinite(v.xmax) || !isFinite(v.ymin) || !isFinite(v.ymax) || !(v.xmax - v.xmin > 1e-12) || !(v.ymax - v.ymin > 1e-12)) v = homeView || { xmin: -10, xmax: 10, ymin: -7, ymax: 7 };
      var xr = v.xmax - v.xmin, yr = v.ymax - v.ymin;
      view.cx = (v.xmin + v.xmax) / 2; view.cy = (v.ymin + v.ymax) / 2;
      if (W && H) {
        if (o.square) { var s = Math.min(W / xr, H / yr); view.sx = view.sy = s; }
        else { view.sx = W / xr; view.sy = H / yr; }
      } else { view.pendingRange = v; }
      if (isHome !== false) homeView = { xmin: v.xmin, xmax: v.xmax, ymin: v.ymin, ymax: v.ymax };
      emit("view", getView()); request();
      if (typeof fillWin === "function") fillWin();
    }
    function getView() {
      if (!W || !H || !(view.sx > 0) || !(view.sy > 0)) { var p0 = view.pendingRange || homeView || { xmin: -10, xmax: 10, ymin: -7, ymax: 7 }; return { xmin: p0.xmin, xmax: p0.xmax, ymin: p0.ymin, ymax: p0.ymax }; } // not on screen yet
      return { xmin: view.cx - W / 2 / view.sx, xmax: view.cx + W / 2 / view.sx, ymin: view.cy - H / 2 / view.sy, ymax: view.cy + H / 2 / view.sy }; }
    function px(x) { return W / 2 + (x - view.cx) * view.sx; }
    function py(y) { return H / 2 - (y - view.cy) * view.sy; }
    function wx(p) { return view.cx + (p - W / 2) / view.sx; }
    function wy(p) { return view.cy - (p - H / 2) / view.sy; }
    function zoomAt(f, ax, ay) {
      if (typeof fillWin === "function") setTimeout(fillWin, 0);
      var x = wx(ax), y = wy(ay);
      view.sx = Math.min(1e7, Math.max(1e-5, view.sx * f)); view.sy = o.square ? view.sx : Math.min(1e7, Math.max(1e-5, view.sy * f));
      view.cx = x - (ax - W / 2) / view.sx; view.cy = y + (ay - H / 2) / view.sy;
      emit("view", getView()); request();
    }

    /* --- colours --- */
    function readColors() {
      var cs = getComputedStyle(root);
      ["bg", "grid", "major", "axis", "label", "ink", "poi"].forEach(function (k) { colors[k] = cs.getPropertyValue("--sg-" + k).trim() || "#000"; });
    }
    function colorOf(it) { var c = it.color || "ink"; return c === "ink" ? colors.ink : c; }
    function nextColor() {
      var used = {}; model.items.forEach(function (i) { if (i.color && !i.note) used[i.color] = (used[i.color] || 0) + 1; });
      var best = null; PALETTE.forEach(function (c) { if (best === null || (used[c] || 0) < (used[best] || 0)) best = c; });
      colorTurn++; return best;
    }

    /* --- drawing --- */
    function request() { if (!pending) pending = requestAnimationFrame(function () { pending = 0; draw(); }); }
    function resize() {
      var r = plot.getBoundingClientRect(), d = window.devicePixelRatio || 1;
      if (!r.width || !r.height) return;
      var first = !W;
      W = r.width; H = r.height; DPR = d;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d);
      if (view.pendingRange) { var pr = view.pendingRange; view.pendingRange = null; setView(pr, false); }
      else if (first && !homeView) setView({ xmin: -10, xmax: 10, ymin: -7, ymax: 7 });
      draw();
    }
    function steps() {
      var autoX = niceStep(110 / view.sx), autoY = o.square ? autoX : niceStep(90 / view.sy);
      var mx = S.xstep > 0 && S.xstep * view.sx >= 12 ? S.xstep : autoX, my = S.ystep > 0 && S.ystep * view.sy >= 12 ? S.ystep : (S.xstep > 0 && o.square && !(S.ystep > 0) ? mx : autoY);
      var sub = function (st, sc, custom) { if (custom) return st * sc / 5 >= 9 ? st / 5 : 0; var m = st / Math.pow(10, Math.floor(Math.log10(st))); return st / (Math.round(m) === 2 ? 4 : 5); };
      return { major: mx, majorY: my, minor: sub(mx, view.sx, mx === S.xstep), minorY: sub(my, view.sy, my === S.ystep) };
    }
    function piLabel(k, n) { var g = function (a, b) { return b ? g(b, a % b) : a; }, d = g(k, n), a = k / d, b = n / d; if (!a) return "0"; return (a === 1 ? "" : a) + "\u03c0" + (b === 1 ? "" : "/" + b); }
    function drawPolarGrid(st) {
      var ox = px(0), oy = py(0), corners = [[0, 0], [W, 0], [0, H], [W, H]], rmax = 0, rmin = 0;
      corners.forEach(function (c) { rmax = Math.max(rmax, Math.hypot(wx(c[0]), wy(c[1]))); });
      var cx = Math.min(Math.max(ox, 0), W), cy = Math.min(Math.max(oy, 0), H); rmin = Math.hypot(wx(cx), wy(cy));
      var step = st.major, half = step / 2;
      ctx.lineWidth = 1;
      for (var r = Math.max(half, Math.floor(rmin / half) * half); r <= rmax; r += half) {
        ctx.strokeStyle = Math.abs(r / step - Math.round(r / step)) < 1e-9 ? colors.major : colors.grid;
        ctx.beginPath(); ctx.ellipse(ox, oy, r * view.sx, r * view.sy, 0, 0, TAU); ctx.stroke();
      }
      var far = rmax * Math.max(view.sx, view.sy) + 10;
      for (var d = 0; d < 360; d += 15) {
        ctx.strokeStyle = d % 30 ? colors.grid : colors.major;
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + far * Math.cos(d * D2R), oy - far * Math.sin(d * D2R)); ctx.stroke();
      }
      if (S.labels && ox > 30 && ox < W - 30 && oy > 30 && oy < H - 30) {
        var R = Math.min(ox, W - ox, oy, H - oy) - 16;
        ctx.font = "12px Figtree, system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        for (var k = 1; k < 12; k++) {
          if (k === 6) continue;
          var t = S.angle === "deg" ? (k * 30) + "\u00b0" : piLabel(k, 6), X = ox + R * Math.cos(k * 30 * D2R), Y = oy - R * Math.sin(k * 30 * D2R), tw = ctx.measureText(t).width;
          ctx.fillStyle = colors.bg; ctx.fillRect(X - tw / 2 - 3, Y - 8, tw + 6, 16); ctx.fillStyle = colors.label; ctx.fillText(t, X, Y);
        }
      }
    }
    function drawGrid() {
      var v = getView(), st = steps(), major = st.major, majorY = st.majorY, minor = st.minor, minorY = st.minorY;
      function lines(sx, sy, color) {
        ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.beginPath();
        for (var x = Math.ceil(v.xmin / sx) * sx; x <= v.xmax; x += sx) { var X = Math.round(px(x)) + 0.5; ctx.moveTo(X, 0); ctx.lineTo(X, H); }
        for (var y = Math.ceil(v.ymin / sy) * sy; y <= v.ymax; y += sy) { var Y = Math.round(py(y)) + 0.5; ctx.moveTo(0, Y); ctx.lineTo(W, Y); }
        ctx.stroke();
      }
      if (S.grid === "polar") drawPolarGrid(st);
      else if (S.grid !== "none") { if (minor && minorY) lines(minor, minorY, colors.grid); lines(major, majorY, colors.major); }
      var ax = px(0), ay = py(0), axC = Math.min(Math.max(ax, 0), W), ayC = Math.min(Math.max(ay, 0), H);
      ctx.strokeStyle = colors.axis; ctx.lineWidth = 1.5; ctx.beginPath();
      if (ay >= 0 && ay <= H) { ctx.moveTo(0, ay); ctx.lineTo(W, ay); }
      if (ax >= 0 && ax <= W) { ctx.moveTo(ax, 0); ctx.lineTo(ax, H); }
      ctx.stroke();
      if (!S.labels) return;
      ctx.font = "12px Figtree, system-ui, sans-serif"; ctx.fillStyle = colors.label;
      var dec = function (s) { return Math.max(0, -Math.floor(Math.log10(s) + 1e-9)); };
      var lab = function (val, step) { var s = Math.abs(val) >= 1e5 || (Math.abs(val) < 1e-3 && val !== 0) ? fmt(val, 3) : val.toFixed(dec(step)); return s.replace(/^-/, "\u2212"); };
      var ly = ayC > H - 18 ? ayC - 16 : ayC + 4;
      ctx.textAlign = "center"; ctx.textBaseline = "top";
      for (var x = Math.ceil(v.xmin / major) * major; x <= v.xmax; x += major) {
        if (Math.abs(x) < major / 2) continue;
        var t = lab(x, major), X = px(x), tw = ctx.measureText(t).width;
        ctx.fillStyle = colors.bg; ctx.fillRect(X - tw / 2 - 2, ly, tw + 4, 15); ctx.fillStyle = colors.label; ctx.fillText(t, X, ly);
      }
      var right = axC > W - 40;
      ctx.textAlign = right ? "right" : "left"; ctx.textBaseline = "middle";
      for (var y = Math.ceil(v.ymin / majorY) * majorY; y <= v.ymax; y += majorY) {
        if (Math.abs(y) < majorY / 2) continue;
        var t2 = lab(y, majorY), Y = py(y), tw2 = ctx.measureText(t2).width, lx = right ? axC - 5 : axC + 5;
        ctx.fillStyle = colors.bg; ctx.fillRect(right ? lx - tw2 - 2 : lx - 2, Y - 8, tw2 + 4, 16); ctx.fillStyle = colors.label; ctx.fillText(t2, lx, Y);
      }
      if (ax >= 0 && ax <= W && ay >= 0 && ay <= H) { ctx.textAlign = "right"; ctx.textBaseline = "top"; ctx.fillText("0", ax - 4, ay + 4); }
    }

    /* explicit y = f(x) (or x = f(y) when swap) with breaks at jumps and asymptotes, and edges of the domain found exactly */
    function sampleExplicit(f, swap) {
      var segs = [], seg = [], n = Math.ceil((swap ? H : W) * 1.25), v = getView();
      var lo = swap ? v.ymin : v.xmin, hi = swap ? v.ymax : v.xmax, span = swap ? W : H;
      var cl = function (v, m) { return Math.max(-10 * m, Math.min(11 * m, v)); };
      var toS = swap ? function (a, b) { return [cl(px(b), W), py(a)]; } : function (a, b) { return [px(a), cl(py(b), H)]; };
      var val = function (a) { return swap ? f({ y: a, x: NaN }) : f({ x: a, y: NaN }); };
      var scr = function (b) { return swap ? px(b) : py(b); };
      var pa = null, pb = null, pOk = false;
      function edge(aIn, aOut) { for (var k = 0; k < 30; k++) { var m = (aIn + aOut) / 2; if (isFinite(val(m))) aIn = m; else aOut = m; } return aIn; }
      for (var i = 0; i <= n; i++) {
        var a = lo + (hi - lo) * i / n, b = val(a), ok = isFinite(b);
        if (ok && pOk) {
          var d = Math.abs(scr(b) - scr(pb));
          if (d > span * 0.3) {
            var am = (a + pa) / 2, bm = val(am), sm = scr(bm), lo2 = Math.min(scr(b), scr(pb)), hi2 = Math.max(scr(b), scr(pb));
            if (!isFinite(bm) || sm < lo2 - 2 || sm > hi2 + 2 || (Math.sign(b) !== Math.sign(pb) && d > span * 1.5)) { if (seg.length > 1) segs.push(seg); seg = []; }
          }
        } else if (ok && !pOk && i > 0) { var ae = edge(a, pa); seg.push(toS(ae, val(ae))); }
        else if (!ok && pOk) { var ae2 = edge(pa, a); seg.push(toS(ae2, val(ae2))); if (seg.length > 1) segs.push(seg); seg = []; }
        if (ok) seg.push(toS(a, b));
        pa = a; pb = b; pOk = ok;
      }
      if (seg.length > 1) segs.push(seg); else if (seg.length === 1) segs.push(seg);
      return segs;
    }
    function sampleCurve(fx, fy, lo, hi, name) {
      var segs = [], seg = [], n = 1600, prev = null;
      for (var i = 0; i <= n; i++) {
        var t = lo + (hi - lo) * i / n, e = {}; e[name] = t;
        var x = fx(e), y = fy(e);
        if (!isFinite(x) || !isFinite(y)) { if (seg.length > 1) segs.push(seg); seg = []; prev = null; continue; }
        var P = [Math.max(-10 * W, Math.min(11 * W, px(x))), Math.max(-10 * H, Math.min(11 * H, py(y)))];
        if (prev && Math.hypot(P[0] - prev[0], P[1] - prev[1]) > Math.max(W, H) * 0.5) {
          var tm = (t + lo + (hi - lo) * (i - 1) / n) / 2, em = {}; em[name] = tm;
          var M = [px(fx(em)), py(fy(em))];
          if (!(isFinite(M[0]) && isFinite(M[1])) || Math.hypot(M[0] - prev[0], M[1] - prev[1]) > Math.max(W, H) * 0.4) { if (seg.length > 1) segs.push(seg); seg = []; }
        }
        seg.push(P); prev = P;
      }
      if (seg.length > 1) segs.push(seg);
      return segs;
    }
    function sampleImplicit(F) {
      var cell = W * H > 900000 ? 6 : 4, nx = Math.ceil(W / cell), ny = Math.ceil(H / cell), vals = new Float64Array((nx + 1) * (ny + 1));
      for (var j = 0; j <= ny; j++) for (var i = 0; i <= nx; i++) vals[j * (nx + 1) + i] = F({ x: wx(i * cell), y: wy(j * cell) });
      var segs = [];
      function cross(i1, j1, i2, j2) {
        var a = vals[j1 * (nx + 1) + i1], b = vals[j2 * (nx + 1) + i2];
        if (!isFinite(a) || !isFinite(b) || (a > 0) === (b > 0) || a === b) return null;
        var x1 = i1 * cell, y1 = j1 * cell, x2 = i2 * cell, y2 = j2 * cell, fa = a, lo = 0, hi = 1;
        for (var k = 0; k < 6; k++) {
          var m = (lo + hi) / 2, fm = F({ x: wx(x1 + (x2 - x1) * m), y: wy(y1 + (y2 - y1) * m) });
          if (!isFinite(fm)) return null;
          if ((fm > 0) === (fa > 0)) lo = m; else hi = m;
        }
        var t = (lo + hi) / 2, X = x1 + (x2 - x1) * t, Y = y1 + (y2 - y1) * t, fv = F({ x: wx(X), y: wy(Y) });
        if (Math.abs(fv) > Math.max(Math.abs(a), Math.abs(b))) return null;
        return [X, Y];
      }
      for (var j2 = 0; j2 < ny; j2++) for (var i2 = 0; i2 < nx; i2++) {
        var e = [cross(i2, j2, i2 + 1, j2), cross(i2 + 1, j2, i2 + 1, j2 + 1), cross(i2, j2 + 1, i2 + 1, j2 + 1), cross(i2, j2, i2, j2 + 1)].filter(Boolean);
        if (e.length === 2) segs.push([e[0], e[1]]);
        else if (e.length === 4) {
          var c = F({ x: wx((i2 + 0.5) * cell), y: wy((j2 + 0.5) * cell) }), a0 = vals[j2 * (nx + 1) + i2];
          if ((c > 0) === (a0 > 0)) { segs.push([e[0], e[1]]); segs.push([e[2], e[3]]); } else { segs.push([e[0], e[3]]); segs.push([e[1], e[2]]); }
        }
      }
      return segs;
    }
    // Direction arrows along a parametric / polar curve (the way t or θ increases), about every 160 px of curve.
    function arrows(segs, color) {
      ctx.save(); ctx.fillStyle = color;
      segs.forEach(function (s) {
        var run = 80;
        for (var i = 1; i < s.length; i++) {
          var dx = s[i][0] - s[i - 1][0], dy = s[i][1] - s[i - 1][1], d = Math.hypot(dx, dy);
          if (!isFinite(d) || d === 0) continue; run += d;
          if (run < 160 || s[i][0] < 0 || s[i][1] < 0 || s[i][0] > W || s[i][1] > H) continue;
          run = 0; var a = Math.atan2(dy, dx), x = s[i][0], y = s[i][1];
          ctx.beginPath(); ctx.moveTo(x + 7 * Math.cos(a), y + 7 * Math.sin(a));
          ctx.lineTo(x + 7 * Math.cos(a + 2.5), y + 7 * Math.sin(a + 2.5)); ctx.lineTo(x + 7 * Math.cos(a - 2.5), y + 7 * Math.sin(a - 2.5)); ctx.closePath(); ctx.fill();
        }
      });
      ctx.restore();
    }
    function strokeSegs(segs, color, width, dash) {
      ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.setLineDash(dash || []);
      ctx.beginPath();
      segs.forEach(function (s) { ctx.moveTo(s[0][0], s[0][1]); for (var i = 1; i < s.length; i++) ctx.lineTo(s[i][0], s[i][1]); });
      ctx.stroke(); ctx.setLineDash([]);
    }
    function shade(it, color) {
      var F = it.evalFns, step = 2;
      ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = color;
      if (it.kind === "ineqY") {
        var up = it.info.op[0] === ">";
        for (var X = 0; X < W; X += step) { var y = F.f({ x: wx(X + step / 2) }); if (!isFinite(y)) continue; var Y = Math.max(-5, Math.min(H + 5, py(y))); if (up) ctx.fillRect(X, 0, step, Y); else ctx.fillRect(X, Y, step, H - Y); }
      } else if (it.kind === "ineqX") {
        var right = it.info.op[0] === ">";
        for (var Yr = 0; Yr < H; Yr += step) { var x = F.f({ y: wy(Yr + step / 2) }); if (!isFinite(x)) continue; var Xc = Math.max(-5, Math.min(W + 5, px(x))); if (right) ctx.fillRect(Xc, Yr, W - Xc, step); else ctx.fillRect(0, Yr, Xc, step); }
      } else {
        var c = 4;
        for (var gy = 0; gy < H; gy += c) for (var gx = 0; gx < W; gx += c) if (F.cond({ x: wx(gx + c / 2), y: wy(gy + c / 2) })) ctx.fillRect(gx, gy, c, c);
      }
      ctx.restore();
    }
    function dot(x, y, color, r, hollow) {
      ctx.beginPath(); ctx.arc(x, y, r || 5, 0, TAU);
      if (hollow) { ctx.fillStyle = colors.bg; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = color; ctx.stroke(); }
      else { ctx.fillStyle = color; ctx.fill(); }
    }
    function label(text, x, y, color) {
      ctx.font = "600 13px Figtree, system-ui, sans-serif";
      var w = ctx.measureText(text).width, bx = Math.min(Math.max(x + 10, 4), W - w - 12), by = Math.max(4, Math.min(y - 30, H - 26));
      ctx.fillStyle = colors.bg; ctx.globalAlpha = 0.92; ctx.fillRect(bx - 4, by, w + 8, 22); ctx.globalAlpha = 1;
      ctx.fillStyle = color; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(text, bx, by + 11);
    }
    function fullTurn() { return S.angle === "deg" ? 360 : TAU; }
    function rangeOf(it) {
      var r = it.range || {};
      return [isFinite(r.min) ? r.min : 0, isFinite(r.max) ? r.max : fullTurn()];
    }
    function draw() {
      if (!W || !H) return;
      readColors();
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.fillStyle = colors.bg; ctx.fillRect(0, 0, W, H);
      drawGrid();
      curves = {};
      var items = model.items.filter(function (it) { return !it.hidden && (it.evalFns || it.kind === "table"); });
      items.forEach(function (it) { if (it.kind === "ineqY" || it.kind === "ineqX" || it.kind === "region") shade(it, colorOf(it)); });
      items.forEach(function (it) {
        var col = colorOf(it), F = it.evalFns, segs = null, w = (it.width || 2.5) + (it.id === selected ? 1 : 0);
        try {
          switch (it.kind) {
            case "explicit": case "function": if (it.kind === "function" && it.info.param !== "x") return; segs = sampleExplicit(F.f, false); break;
            case "explicitY": segs = sampleExplicit(F.f, true); break;
            case "polar": (function () { var r = rangeOf(it), k = S.angle === "deg" ? D2R : 1; segs = sampleCurve(function (e) { return F.f(e) * Math.cos(e.theta * k); }, function (e) { return F.f(e) * Math.sin(e.theta * k); }, r[0], r[1], "theta"); })(); break;
            case "parametric": (function () { var r = rangeOf(it); segs = sampleCurve(F.fx, F.fy, r[0], r[1], "t"); })(); break;
            case "implicit": segs = sampleImplicit(F.F); break;
            case "ineqY": segs = sampleExplicit(F.f, false); break;
            case "ineqX": segs = sampleExplicit(F.f, true); break;
            case "region": (function () {
              segs = [];
              var T = F.terms, ops = it.info.cond.ops;
              for (var i = 0; i < ops.length; i++) (function (a, b) { segs = segs.concat(sampleImplicit(function (e) { return a(e) - b(e); })); })(T[i], T[i + 1]);
            })(); break;
            case "table": (function () {
              var cl = function (v, m) { return Math.max(-10 * m, Math.min(11 * m, v)); };
              var pts = (it.points || []).map(function (q) { return [cl(px(q[0]), W), cl(py(q[1]), H)]; });
              if (it.table.lines && pts.length > 1) strokeSegs([pts], col, 2.5);
              pts.forEach(function (P) { dot(P[0], P[1], col, 5); });
              curves[it.id] = { pts: pts, it: it };
            })(); return;
            case "point": (function () { var X = px(it.value[0]), Y = py(it.value[1]); if (isFinite(X) && isFinite(Y)) { dot(X, Y, col, 6); if (o.labels) label("(" + fmt(it.value[0], 4) + ", " + fmt(it.value[1], 4) + ")", X, Y + 18, col); curves[it.id] = { pts: [[X, Y]], it: it }; } })(); return;
            default: return;
          }
        } catch (e) { return; }
        var strict = (it.kind === "ineqY" || it.kind === "ineqX") ? it.info.op.length === 1 : it.kind === "region" ? it.info.cond.ops.every(function (op) { return op.length === 1; }) : false;
        strokeSegs(segs, col, w, strict ? [8, 6] : it.style === "dashed" ? [11, 7] : it.style === "dotted" ? [1, 6] : null);
        if (it.kind === "parametric" || it.kind === "polar") arrows(segs, col);
        curves[it.id] = { segs: segs, it: it };
      });
      layers.forEach(function (L) { ctx.save(); try { L(ctx, api); } catch (e) { if (window.console) console.error(e); } ctx.restore(); });
      pois.forEach(function (p) { dot(px(p.x), py(p.y), colors.poi, 4.5); });
      if (hover) {
        dot(hover.X, hover.Y, hover.color, 6);
        label((hover.name ? hover.name + "  " : "") + "(" + fmt(hover.x, 5) + ", " + fmt(hover.y, 5) + ")", hover.X, hover.Y, hover.color);
      }
      emit("draw", api);
    }

    /* --- points of interest on an explicit curve: zeros, extrema, y-intercept, intersections --- */
    function findPOIs(it) {
      var f = it.evalFns.f, v = getView(), n = 600, out = [];
      var val = function (x) { return f({ x: x, y: NaN }); };
      function bis(g, a, b) { var ga = g(a); for (var k = 0; k < 60; k++) { var m = (a + b) / 2, gm = g(m); if ((gm > 0) === (ga > 0)) { a = m; ga = gm; } else b = m; } return (a + b) / 2; }
      function zeros(g, kind) {
        var px0 = v.xmin, g0 = g(px0);
        for (var i = 1; i <= n; i++) {
          var x1 = v.xmin + (v.xmax - v.xmin) * i / n, g1 = g(x1);
          if (isFinite(g0) && isFinite(g1)) {
            if (g0 === 0) out.push({ x: px0, kind: kind });
            else if ((g0 > 0) !== (g1 > 0) && g1 !== 0) { var r = bis(g, px0, x1); if (Math.abs(g(r)) < 1e-6 * (1 + Math.abs(g0) + Math.abs(g1))) out.push({ x: r, kind: kind }); }
          }
          px0 = x1; g0 = g1;
        }
      }
      zeros(val, "zero");
      var h = (v.xmax - v.xmin) / n / 4;
      zeros(function (x) { return (val(x + h) - val(x - h)) / (2 * h); }, "extremum");
      model.items.forEach(function (o2) {
        if (o2 === it || o2.hidden || !o2.evalFns || !(o2.kind === "explicit" || (o2.kind === "function" && o2.info.param === "x"))) return;
        zeros(function (x) { return val(x) - o2.evalFns.f({ x: x, y: NaN }); }, "intersection");
      });
      var y0 = val(0);
      if (isFinite(y0) && v.xmin <= 0 && v.xmax >= 0) out.push({ x: 0, kind: "y-intercept" });
      var res = [];
      out.forEach(function (p) {
        var y = p.kind === "zero" ? 0 : val(p.x);
        if (!isFinite(y)) return;
        if (p.kind === "extremum") { var l = val(p.x - 1e-4), r = val(p.x + 1e-4); p.kind = y > l && y > r ? "maximum" : y < l && y < r ? "minimum" : null; if (!p.kind) return; }
        if (res.some(function (q) { return Math.abs(px(q.x) - px(p.x)) < 3 && Math.abs(py(q.y) - py(y)) < 3; })) return;
        res.push({ x: Math.abs(p.x) < 1e-9 ? 0 : p.x, y: Math.abs(y) < 1e-9 ? 0 : y, kind: p.kind });
      });
      return res.slice(0, 60);
    }

    /* --- pointer: pan, pinch, trace, select --- */
    var pointers = {}, drag = null, pinch = null;
    function local(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function nearest(X, Y) {
      var best = null, bestD = 14;
      pois.forEach(function (p) { var d = Math.hypot(px(p.x) - X, py(p.y) - Y); if (d < bestD + 4) { bestD = d - 4; best = { X: px(p.x), Y: py(p.y), x: p.x, y: p.y, name: p.kind, color: colors.poi, poi: true }; } });
      Object.keys(curves).forEach(function (id) {
        var c = curves[id], it = c.it, col = colorOf(it);
        if (it.kind === "explicit" || (it.kind === "function" && it.info.param === "x")) {
          var x = wx(X), y = it.evalFns.f({ x: x, y: NaN });
          if (isFinite(y)) { var d = Math.abs(py(y) - Y); if (d < bestD) { bestD = d; best = { X: X, Y: py(y), x: x, y: y, color: col, id: id }; } }
          return;
        }
        if (it.kind === "explicitY") {
          var yy = wy(Y), xx = it.evalFns.f({ y: yy, x: NaN });
          if (isFinite(xx)) { var d2 = Math.abs(px(xx) - X); if (d2 < bestD) { bestD = d2; best = { X: px(xx), Y: Y, x: xx, y: yy, color: col, id: id }; } }
          return;
        }
        var pts = c.pts || [];
        (c.segs || []).forEach(function (s) { pts = pts.concat(s); });
        pts.forEach(function (P) { var d3 = Math.hypot(P[0] - X, P[1] - Y); if (d3 < bestD) { bestD = d3; best = { X: P[0], Y: P[1], x: wx(P[0]), y: wy(P[1]), color: col, id: id }; } });
      });
      return best;
    }
    cv.addEventListener("pointerdown", function (e) {
      pointers[e.pointerId] = local(e);
      try { cv.setPointerCapture(e.pointerId); } catch (err) {}
      var ids = Object.keys(pointers);
      if (ids.length === 1) drag = { start: local(e), view: { cx: view.cx, cy: view.cy }, moved: false };
      clearTimeout(press); hidePoiBtn();
      if (ids.length === 1) { var P0 = local(e); press = setTimeout(function () {
        if (!drag || drag.moved) return; var h0 = nearest(P0[0], P0[1]), it0 = h0 && h0.id && model.get(h0.id);
        if (!it0) return; drag = null; delete pointers[e.pointerId]; selected = it0.id; request(); openStyle(it0, null, P0);
      }, 550); }
      else if (ids.length === 2 && o.zoom) { var a = pointers[ids[0]], b = pointers[ids[1]]; pinch = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), sx: view.sx, sy: view.sy, mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], cx: view.cx, cy: view.cy }; drag = null; }
    });
    cv.addEventListener("pointermove", function (e) {
      var P = local(e);
      if (pointers[e.pointerId]) pointers[e.pointerId] = P;
      var ids = Object.keys(pointers);
      if (pinch && ids.length === 2) {
        var a = pointers[ids[0]], b = pointers[ids[1]], d = Math.hypot(a[0] - b[0], a[1] - b[1]), f = d / pinch.d;
        var x = pinch.cx + (pinch.mid[0] - W / 2) / pinch.sx, y = pinch.cy - (pinch.mid[1] - H / 2) / pinch.sy;
        view.sx = pinch.sx * f; view.sy = o.square ? view.sx : pinch.sy * f;
        var mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        view.cx = x - (mid[0] - W / 2) / view.sx; view.cy = y + (mid[1] - H / 2) / view.sy;
        hover = null; emit("view", getView()); request(); return;
      }
      if (drag && pointers[e.pointerId]) {
        var dx = P[0] - drag.start[0], dy = P[1] - drag.start[1];
        if (!drag.moved && Math.hypot(dx, dy) > 4) { drag.moved = true; clearTimeout(press); }
        if (drag.moved && o.pan) { view.cx = drag.view.cx - dx / view.sx; view.cy = drag.view.cy + dy / view.sy; hover = null; emit("view", getView()); request(); fillWin(); return; }
      }
      emit("pointer", { x: wx(P[0]), y: wy(P[1]), X: P[0], Y: P[1], down: !!pointers[e.pointerId] });
      if (o.trace && e.pointerType !== "touch") { hover = nearest(P[0], P[1]); request(); }
    });
    function up(e) {
      var P = local(e), was = drag; clearTimeout(press);
      if (!pointers[e.pointerId]) return;
      delete pointers[e.pointerId];
      if (Object.keys(pointers).length < 2) pinch = null;
      if (was && !was.moved && Object.keys(pointers).length === 0) {
        var hit = o.trace ? nearest(P[0], P[1]) : null;
        if (hit && !hit.poi && hit.id) {
          selected = hit.id; var it = model.get(hit.id);
          pois = o.pois && it && it.evalFns && (it.kind === "explicit" || (it.kind === "function" && it.info.param === "x")) ? findPOIs(it) : [];
        } else if (!hit) { selected = null; pois = []; }
        hover = hit; request();
        if (hit && hit.poi) showPoiBtn(hit);
        emit("click", { x: wx(P[0]), y: wy(P[1]), hit: hit });
      }
      drag = Object.keys(pointers).length === 1 ? { start: pointers[Object.keys(pointers)[0]], view: { cx: view.cx, cy: view.cy }, moved: true } : null;
    }
    var press = 0, poiBtn = null;
    function hidePoiBtn() { if (poiBtn) { poiBtn.remove(); poiBtn = null; } }
    function showPoiBtn(h) {
      hidePoiBtn(); if (!o.panel) return;
      var r6 = function (v) { var t = String(Math.round(v * 1e6) / 1e6); return t === "-0" ? "0" : t; };
      poiBtn = el("button", "sg-btn sg-poi-add", "\uff0b Add point (" + fmt(h.x, 4) + ", " + fmt(h.y, 4) + ")"); poiBtn.type = "button";
      poiBtn.style.cssText = "position:absolute;z-index:6;left:" + Math.max(4, Math.min(h.X + 10, W - 220)) + "px;top:" + Math.max(4, Math.min(h.Y + 14, H - 40)) + "px";
      poiBtn.addEventListener("pointerdown", function (ev) { ev.stopPropagation(); });
      poiBtn.addEventListener("click", function () { var n = model.add("(" + r6(h.x) + ", " + r6(h.y) + ")", { color: nextColor() }); insertAfter(-1, n); hidePoiBtn(); changed(true); });
      plot.appendChild(poiBtn);
    }
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    cv.addEventListener("pointerleave", function (e) { if (!pointers[e.pointerId] && hover && !hover.poi) { hover = null; request(); } });
    cv.addEventListener("wheel", function (e) {
      if (!o.zoom) return;
      e.preventDefault();
      var P = local(e); zoomAt(Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0015)), P[0], P[1]);
      if (selected) { var it = model.get(selected); if (it && it.evalFns) pois = findPOIs(it); }
    }, { passive: false });
    cv.style.touchAction = "none";

    /* --- small icons (outline, 24 \u00d7 24) --- */
    var ICONS = {
      plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
      undo: '<path d="M9 14l-5-5 5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>', redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13"/>',
      gear: '<path d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 0 0 2.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 0 0 1.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 0 0-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 0 0-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 0 0-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 0 0-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 0 0 1.066-2.573c-.94-1.543.826-3.31 2.37-2.37c1 .608 2.296.07 2.572-1.065z"/><circle cx="12" cy="12" r="3"/>',
      wrench: '<path d="M7 10h3v-3l-3.5-3.5a6 6 0 0 1 8 8l6 6a2 2 0 0 1-3 3l-6-6a6 6 0 0 1-8-8l3.5 3.5"/>',
      full: '<path d="M4 8V6a2 2 0 0 1 2-2h2M4 16v2a2 2 0 0 0 2 2h2M16 4h2a2 2 0 0 1 2 2v2M16 20h2a2 2 0 0 0 2-2v-2"/>',
      unfull: '<path d="M15 19v-2a2 2 0 0 1 2-2h2M15 5v2a2 2 0 0 0 2 2h2M5 15h2a2 2 0 0 1 2 2v2M5 9h2a2 2 0 0 0 2-2V5"/>',
      collapse: '<path d="M11 7l-5 5 5 5M17 7l-5 5 5 5"/>', expand: '<path d="M7 7l5 5-5 5M13 7l5 5-5 5"/>',
      table: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 10h16M4 15h16M10 4v16"/>',
      copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
      close: '<path d="M18 6L6 18M6 6l12 12"/>', home: '<path d="M5 12H3l9-9 9 9h-2M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
      play: '<path d="M8 5v14l11-7z" fill="currentColor"/>', pause: '<path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor" stroke="none"/>',
      quote: '<path d="M10 11H6a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6c0 2.667-1.333 4.333-4 5M19 11h-4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v6c0 2.667-1.333 4.333-4 5"/>',
      equals: '<path d="M7 10h10M7 14h10"/>',
      frac: '<rect x="8.5" y="2.5" width="7" height="6" rx="1"/><path d="M5 12h14"/><rect x="8.5" y="15.5" width="7" height="6" rx="1"/>',
      keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M18 14h.01M9 14h6"/>'
    };
    function icon(name) { return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + "</svg>"; }
    function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
    function iconBtn(name, label, onclick, cls) {
      var b = el("button", "sg-ib" + (cls ? " " + cls : "")); b.type = "button"; b.innerHTML = icon(name); b.title = label; b.setAttribute("aria-label", label);
      if (onclick) b.addEventListener("click", onclick);
      return b;
    }

    /* --- graph corner: settings, full screen, zoom --- */
    var fsBtn = null, showList = null;
    function isFull() { return document.fullscreenElement === root || root.classList.contains("sg-full"); }
    function setFsIcon() {
      if (!fsBtn) return;
      var f = isFull(); fsBtn.innerHTML = icon(f ? "unfull" : "full");
      fsBtn.title = f ? "Leave full screen" : "Full screen"; fsBtn.setAttribute("aria-label", fsBtn.title);
      root.classList.toggle("sg-is-full", f);
    }
    function toggleFull() {
      if (document.fullscreenElement === root) { document.exitFullscreen(); return; }
      if (root.classList.contains("sg-full")) { root.classList.remove("sg-full"); document.documentElement.classList.remove("sg-noscroll"); setFsIcon(); return; }
      var fallback = function () { root.classList.add("sg-full"); document.documentElement.classList.add("sg-noscroll"); setFsIcon(); };
      if (root.requestFullscreen && document.fullscreenEnabled !== false) { try { var pr = root.requestFullscreen(); if (pr && pr.catch) pr.catch(fallback); } catch (e) { fallback(); } }
      else fallback();
    }
    document.addEventListener("fullscreenchange", setFsIcon);
    root.addEventListener("keydown", function (e) { if (e.key === "Escape" && root.classList.contains("sg-full")) toggleFull(); });
    // Home: the graph's own starting window (the standard one unless the page chose another) at the scale it started with.
    // Never the window it was last saved or shared with, so it always brings a lost graph back.
    var square0 = o.square;
    function goHome() {
      o.square = square0; if (setCb.square) setCb.square.checked = o.square;
      setView(homeView || { xmin: -10, xmax: 10, ymin: -7, ymax: 7 }, false); afterZoom(); notify();
    }
    function afterZoom() { if (selected) { var it = model.get(selected); if (it && it.evalFns) pois = findPOIs(it); } }
    if (o.zoomButtons) {
      var zb = el("div", "sg-zoom");
      zb.appendChild(iconBtn("wrench", "Graph settings: window, grid, angles", function () { toggleSettings(); }));
      fsBtn = iconBtn("full", "Full screen", toggleFull); zb.appendChild(fsBtn);
      zb.appendChild(iconBtn("plus", "Zoom in", function () { zoomAt(1.5, W / 2, H / 2); afterZoom(); }));
      zb.appendChild(iconBtn("minus", "Zoom out", function () { zoomAt(1 / 1.5, W / 2, H / 2); afterZoom(); }));
      zb.appendChild(iconBtn("home", "Back to the starting view", goHome));
      plot.appendChild(zb);
    }
    if (o.panel) {
      showList = iconBtn("expand", "Show the list", function () { setCollapsed(false); }, "sg-showlist");
      plot.appendChild(showList);
    }
    function setCollapsed(on) { root.classList.toggle("sg-collapsed", on); }

    /* --- settings box: window, grid, angles, typing --- */
    var setBox = null, segs = {}, winIn = {}, setCb = {};
    function notify() { var st = getState(); emit("change", st); if (o.onChange) o.onChange(st); }
    function mathAvailable() { return o.mathInput && typeof window.MathfieldElement === "function"; }
    function useMath() { return mathAvailable() && S.editor !== false; }
    // Rendered maths (MathLive's static markup) for a LaTeX string; "" when MathLive is not on this page.
    function mathMarkup(latex) { try { return window.MathLive && MathLive.convertLatexToMarkup ? MathLive.convertLatexToMarkup(latex) : ""; } catch (e) { return ""; } }
    function noteMarkup(t) {
      var esc2 = function (x) { return x.replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
      return t.split(/(\$[^$]+\$)/).map(function (part) { if (/^\$[^$]+\$$/.test(part)) { var m = mathMarkup(part.slice(1, -1)); return m || esc2(part.slice(1, -1)); } return esc2(part).replace(/\n/g, "<br>"); }).join("");
    }
    function setSetting(key, val) {
      S[key] = val;
      if (segs[key]) Array.prototype.forEach.call(segs[key].children, function (b) { b.setAttribute("aria-pressed", String(b.dataset.v === val)); });
      if (key === "angle") { model.angle = val; changed(true); return; }
      request(); notify();
    }
    function fillWin() {
      if (!setBox || setBox.hidden) return;
      var v = getView(), f = function (n) { return fmt(n, 4).replace(/\u2212/g, "-"); };
      [["xmin", v.xmin], ["xmax", v.xmax], ["ymin", v.ymin], ["ymax", v.ymax]].forEach(function (q) { if (document.activeElement !== winIn[q[0]]) { winIn[q[0]].value = f(q[1]); winIn[q[0]].classList.remove("sg-bad"); } });
      if (document.activeElement !== winIn.xstep) winIn.xstep.value = S.xstep ? f(S.xstep) : "";
      if (document.activeElement !== winIn.ystep) winIn.ystep.value = S.ystep ? f(S.ystep) : "";
      setCb.square.checked = o.square; setCb.labels.checked = S.labels !== false; if (setCb.editor) setCb.editor.checked = S.editor !== false;
    }
    function toggleSettings(show) {
      if (!setBox) buildSettings();
      setBox.hidden = show === undefined ? !setBox.hidden : !show;
      fillWin();
    }
    function buildSettings() {
      setBox = el("div", "sg-settings"); setBox.hidden = true; setBox.setAttribute("role", "dialog"); setBox.setAttribute("aria-label", "Graph settings");
      var head = el("div", "sg-set-head"); head.appendChild(el("b", null, "Graph settings"));
      var x = el("button", "sg-del", "\u00d7"); x.type = "button"; x.setAttribute("aria-label", "Close settings"); x.addEventListener("click", function () { toggleSettings(false); });
      head.appendChild(x); setBox.appendChild(head);
      function seg(label, key, options) {
        var row = el("div", "sg-set-row"); row.appendChild(el("span", "sg-set-label", label));
        var g = el("div", "sg-seg"); g.setAttribute("role", "group"); g.setAttribute("aria-label", label);
        options.forEach(function (op) { var b = el("button", null, op[1]); b.type = "button"; b.dataset.v = op[0]; b.setAttribute("aria-pressed", String(S[key] === op[0])); b.addEventListener("click", function () { setSetting(key, op[0]); }); g.appendChild(b); });
        row.appendChild(g); setBox.appendChild(row); segs[key] = g;
      }
      seg("Grid", "grid", [["cartesian", "Cartesian"], ["polar", "Polar"], ["none", "None"]]);
      seg("Angles", "angle", [["rad", "Radians"], ["deg", "Degrees"]]);
      var win = el("div", "sg-win");
      win.appendChild(el("span")); ["min", "max", "step"].forEach(function (h) { win.appendChild(el("span", "sg-set-label", h)); });
      function applyWindow() {
        var v = {}, ok = true;
        ["xmin", "xmax", "ymin", "ymax"].forEach(function (k) { try { v[k] = evaluate(winIn[k].value); if (!isFinite(v[k])) throw 0; winIn[k].classList.remove("sg-bad"); } catch (e) { ok = false; winIn[k].classList.add("sg-bad"); } });
        if (!ok) return;
        if (!(v.xmin < v.xmax)) { winIn.xmax.classList.add("sg-bad"); return; }
        if (!(v.ymin < v.ymax)) { winIn.ymax.classList.add("sg-bad"); return; }
        o.square = false; setCb.square.checked = false;
        setView(v, false); notify();
      }
      function applyStep(k) {
        var t = winIn[k].value.trim();
        if (!t) { S[k] = null; winIn[k].classList.remove("sg-bad"); request(); notify(); return; }
        try { var v = evaluate(t); if (!(v > 0)) throw 0; S[k] = v; winIn[k].classList.remove("sg-bad"); request(); notify(); } catch (e) { winIn[k].classList.add("sg-bad"); }
      }
      ["x", "y"].forEach(function (ax) {
        win.appendChild(el("span", "sg-set-label", ax));
        ["min", "max", "step"].forEach(function (part) {
          var k = ax + part, inp = el("input", "sg-num"); inp.type = "text"; inp.inputMode = "decimal"; inp.setAttribute("aria-label", ax + " " + part);
          if (part === "step") inp.placeholder = "auto";
          inp.addEventListener("change", function () { if (part === "step") applyStep(k); else applyWindow(); });
          inp.addEventListener("keydown", function (e) { if (e.key === "Enter") inp.dispatchEvent(new Event("change")); });
          winIn[k] = inp; win.appendChild(inp);
        });
      });
      setBox.appendChild(win);
      function check(key, label, onset) {
        var lb = el("label", "sg-check"), cb = el("input"); cb.type = "checkbox";
        cb.addEventListener("change", function () { onset(cb.checked); });
        lb.appendChild(cb); lb.appendChild(document.createTextNode(" " + label)); setBox.appendChild(lb); setCb[key] = cb;
      }
      check("square", "Same scale on both axes", function (on) { o.square = on; if (on) { view.sy = view.sx; } emit("view", getView()); request(); fillWin(); notify(); });
      check("labels", "Show numbers on the axes", function (on) { S.labels = on; request(); notify(); });
      if (mathAvailable()) check("editor", "Equation editor (fractions, powers, \u221a as you type)", function (on) { S.editor = on; Object.keys(rowsEl).forEach(function (id) { rowsEl[id].box.remove(); }); rowsEl = {}; buildHeader(); renderRows(); notify(); });
      plot.appendChild(setBox);
    }



    /* --- the expression list (Desmos-style: a clean list; the gear switches to edit mode) --- */
    var lastMath = null;
    var rowsEl = {}, changeTimer = 0, editing = false, head = null, addMenu = null, stylePop = null, undoBtn = null, redoBtn = null;
    var hist = [], hpos = -1, histTimer = 0, applying = false;
    function snapshot() { var st = getState(); delete st.view; return JSON.stringify(st); }
    function record(now) {
      if (applying) return;
      clearTimeout(histTimer);
      var go = function () { histTimer = 0; var sn = snapshot(); if (hist[hpos] === sn) return; hist = hist.slice(0, hpos + 1); hist.push(sn); if (hist.length > 150) hist.shift(); hpos = hist.length - 1; updateUndo(); };
      if (now) go(); else histTimer = setTimeout(go, 450);
    }
    function restore(sn) { applying = true; var st = JSON.parse(sn); setState(st); applying = false; updateUndo(); }
    function undo() { if (histTimer) record(true); if (hpos > 0) { hpos--; restore(hist[hpos]); } }
    function redo() { if (hpos < hist.length - 1) { hpos++; restore(hist[hpos]); } }
    function updateUndo() { if (undoBtn) undoBtn.disabled = hpos <= 0 && !histTimer; if (redoBtn) redoBtn.disabled = hpos >= hist.length - 1; }

    function changed(immediate, soft) {
      clearTimeout(changeTimer);
      var go = function () {
        model.analyze();
        if (selected) { var it = model.get(selected); pois = it && it.evalFns && !it.hidden ? findPOIs(it) : []; if (!pois.length && (!it || !it.evalFns)) selected = null; }
        hover = null; renderRows(); request(); record(immediate && !soft); updateUndo();
        var st = getState(); emit("change", st); if (o.onChange) o.onChange(st);
      };
      if (immediate) go(); else changeTimer = setTimeout(go, 160);
    }
    function closePops(except) {
      if (addMenu && addMenu !== except) { addMenu.remove(); addMenu = null; }
      if (stylePop && stylePop !== except) { stylePop.remove(); stylePop = null; }
    }
    document.addEventListener("pointerdown", function (e) {
      if (addMenu && !addMenu.contains(e.target) && !(e.target.closest && e.target.closest(".sg-add"))) closePops();
      if (stylePop && !stylePop.contains(e.target) && !(e.target.closest && e.target.closest(".sg-icon"))) closePops();
    });
    function insertAfter(after, it) { var a = model.items.indexOf(it); model.items.splice(a, 1); model.items.splice(after < 0 ? model.items.length : after + 1, 0, it); }
    // Regression from a table's points (least squares; exponential, power and log fits use the usual log transforms,
    // as graphing calculators do). Adds the fitted equation as a new line and a note with the coefficients and r / r².
    function solveLS(rows, ys) { // normal equations, small systems only
      var n = rows[0].length, A = [], i, j, k;
      for (i = 0; i < n; i++) { A.push([]); for (j = 0; j <= n; j++) { var sum = 0; for (k = 0; k < rows.length; k++) sum += rows[k][i] * (j < n ? rows[k][j] : ys[k]); A[i].push(sum); } }
      for (i = 0; i < n; i++) {
        var piv = i; for (j = i + 1; j < n; j++) if (Math.abs(A[j][i]) > Math.abs(A[piv][i])) piv = j;
        var t = A[i]; A[i] = A[piv]; A[piv] = t; if (Math.abs(A[i][i]) < 1e-12) return null;
        for (j = 0; j < n; j++) if (j !== i) { var m = A[j][i] / A[i][i]; for (k = i; k <= n; k++) A[j][k] -= m * A[i][k]; }
      }
      return A.map(function (row, ix) { return row[n] / row[ix]; });
    }
    function addFit(it, kind) {
      var P = (it.points || []).filter(function (q) { return isFinite(q[0]) && isFinite(q[1]); });
      var need = { lin: 2, quad: 3, cub: 4, exp: 2, pow: 2, log: 2 }[kind];
      if (kind === "exp") P = P.filter(function (q) { return q[1] > 0; });
      if (kind === "pow") P = P.filter(function (q) { return q[0] > 0 && q[1] > 0; });
      if (kind === "log") P = P.filter(function (q) { return q[0] > 0; });
      if (P.length < need) { alert("This fit needs at least " + need + " usable points" + (kind === "exp" || kind === "pow" || kind === "log" ? " (positive values where logarithms are used)." : ".")); return; }
      var X = P.map(function (q) { return q[0]; }), Y = P.map(function (q) { return q[1]; }), c, f, text, label;
      var R = function (v) { return +(+v).toPrecision(6); };
      if (kind === "lin" || kind === "quad" || kind === "cub") {
        var deg = { lin: 1, quad: 2, cub: 3 }[kind];
        c = solveLS(X.map(function (x) { var r = []; for (var d = deg; d >= 0; d--) r.push(Math.pow(x, d)); return r; }), Y); if (!c) { alert("These points can't be fitted (try more different x values)."); return; }
        f = function (x) { var v = 0; c.forEach(function (a, i) { v += a * Math.pow(x, deg - i); }); return v; };
        text = "y = " + c.map(function (a, i) { var p = deg - i; return "(" + R(a) + ")" + (p === 0 ? "" : p === 1 ? "x" : "x^" + p); }).join(" + ");
        label = ["Linear", "Quadratic", "Cubic"][deg - 1];
      } else {
        var tx = kind === "log" ? X.map(Math.log) : kind === "pow" ? X.map(Math.log) : X, ty = kind === "log" ? Y : Y.map(Math.log);
        c = solveLS(tx.map(function (x) { return [x, 1]; }), ty); if (!c) { alert("These points can't be fitted."); return; }
        if (kind === "exp") { var a1 = Math.exp(c[1]), b1 = Math.exp(c[0]); c = [a1, b1]; f = function (x) { return a1 * Math.pow(b1, x); }; text = "y = (" + R(a1) + ")(" + R(b1) + ")^x"; label = "Exponential"; }
        else if (kind === "pow") { var a2 = Math.exp(c[1]), b2 = c[0]; c = [a2, b2]; f = function (x) { return a2 * Math.pow(x, b2); }; text = "y = (" + R(a2) + ")x^(" + R(b2) + ")"; label = "Power"; }
        else { var a3 = c[1], b3 = c[0]; c = [a3, b3]; f = function (x) { return a3 + b3 * Math.log(x); }; text = "y = (" + R(a3) + ") + (" + R(b3) + ")ln(x)"; label = "Logarithmic"; }
      }
      var my = Y.reduce(function (s0, v) { return s0 + v; }, 0) / Y.length, ssr = 0, sst = 0;
      Y.forEach(function (v, i) { ssr += Math.pow(v - f(X[i]), 2); sst += Math.pow(v - my, 2); });
      var tidy = /\de[-+]/.test(text) ? text : text.replace(/\)\(/g, ")*(").replace(/\+ \((-[^()]*)\)/g, "$1").replace(/\(([^()]*)\)/g, "$1").replace(/(\d)(\d*\.?\d*)([a-z(])/g, "$1$2*$3");
      var r2 = sst ? 1 - ssr / sst : 1, info = label + " regression on " + P.length + " points:  $" + (textToLatex(tidy) || tidy) + "$   $R^2 = " + R(r2) + "$";
      if (kind === "lin") { var mx = X.reduce(function (s0, v) { return s0 + v; }, 0) / X.length, sxy = 0, sxx = 0, syy = 0;
        X.forEach(function (x, i) { sxy += (x - mx) * (Y[i] - my); sxx += (x - mx) * (x - mx); syy += (Y[i] - my) * (Y[i] - my); });
        info += "   $r = " + R(sxy / Math.sqrt(sxx * syy || 1)) + "$"; }
      if (kind === "exp" || kind === "pow") info += "   (fitted on ln y, like a graphing calculator)";
      var at = model.items.indexOf(it);
      var line = model.add(text, { color: it.color || nextColor() }); insertAfter(at, line);
      var note = model.add(info, { note: true }); insertAfter(at + 1, note);
      changed(true);
    }
    function addItem(kind) {
      closePops();
      var it = kind === "table" ? model.add("", { color: nextColor(), table: { x: [""], y: [""], formula: "", lines: false } })
        : kind === "note" ? model.add("", { note: true }) : model.add("", { color: nextColor() });
      changed(true); focusRow(it.id);
    }
    function toggleAddMenu(btn) {
      if (addMenu) { closePops(); return; }
      closePops();
      addMenu = el("div", "sg-pop sg-addmenu"); addMenu.setAttribute("role", "menu");
      [["expression", "Expression", "y = x\u00b2, a = 2, (cos t, sin t)"], ["table", "Table", "Points you type, or values of a function"], ["note", "Note", "Words for your students"]].forEach(function (m) {
        var b = el("button", "sg-menuitem"); b.type = "button"; b.setAttribute("role", "menuitem");
        b.appendChild(el("b", null, m[1])); b.appendChild(el("span", null, m[2]));
        b.addEventListener("click", function () { addItem(m[0]); });
        addMenu.appendChild(b);
      });
      panel.appendChild(addMenu);
      var first = addMenu.querySelector("button"); if (first) first.focus();
    }
    function setEditing(on) {
      editing = on; closePops();
      root.classList.toggle("sg-editing", on);
      buildHeader();
      Object.keys(rowsEl).forEach(function (id) { rowsEl[id].sig = null; });
      renderRows();
    }
    function deleteAll() { model.items = []; model.add("", { color: nextColor() }); changed(true); }
    function buildHeader() {
      head.textContent = "";
      if (!editing) {
        var add = iconBtn("plus", "Add an expression, table or note", function () { toggleAddMenu(add); }, "sg-add");
        head.appendChild(add);
      } else {
        var del = el("button", "sg-btn sg-danger", "Delete all"); del.type = "button"; del.addEventListener("click", deleteAll);
        head.appendChild(del);
      }
      undoBtn = iconBtn("undo", "Undo", undo); redoBtn = iconBtn("redo", "Redo", redo);
      head.appendChild(undoBtn); head.appendChild(redoBtn);
      if (useMath() && window.mathVirtualKeyboard) {
        head.appendChild(iconBtn("keyboard", "Math keyboard", function () {
          var kb = window.mathVirtualKeyboard;
          if (kb.visible) { kb.hide(); return; }
          var target = lastMath && lastMath.isConnected ? lastMath : list.querySelector("math-field");
          if (target) target.focus();
          kb.show();
        }));
      }
      head.appendChild(el("span", "sg-spacer"));
      if (!editing) {
        head.appendChild(iconBtn("gear", "Edit the list: make tables, copy lines, colours and slider limits", function () { setEditing(true); }));
        head.appendChild(iconBtn("collapse", "Hide the list", function () { setCollapsed(true); }));
      } else {
        var done = el("button", "sg-btn sg-primary", "Done"); done.type = "button"; done.addEventListener("click", function () { setEditing(false); });
        head.appendChild(done);
      }
      updateUndo();
    }
    function buildPanel() {
      if (!panel) return;
      panel.textContent = "";
      head = el("div", "sg-head"); panel.appendChild(head);
      buildHeader();
      list = el("div", "sg-list"); panel.appendChild(list);
      var hint = el("p", "sg-hint", opts.hint || "Press Enter for a new line. The gear lets you make tables, copy lines and change colours; the wrench on the graph sets the window, grid and angles.");
      panel.appendChild(hint);
      renderRows();
    }
    function focusRow(id) { setTimeout(function () { var r = rowsEl[id]; if (!r) return; if (r.tbl) { var c = r.tbl.querySelector("input"); if (c) c.focus(); } else if (r.input && r.input.focus) r.input.focus(); }, 0); }
    function drawableKind(it) { return (it.evalFns || it.kind === "table") && it.kind !== "value" && it.kind !== "define" && !(it.kind === "function" && it.info.param !== "x"); }
    function isSlider(it) { return it.kind === "define" && it.info && it.info.slider !== null; }
    /* a value a hair away from a whole number (0.9999999999 from rounding) is that whole number */
    function snapInt(v) { var r = Math.round(v); return isFinite(v) && Math.abs(v - r) < 1e-9 * Math.max(1, Math.abs(v)) ? r : v; }
    /* [sign, top, bottom] when v is a simple fraction (not a whole number), else null */
    function fracParts(v) {
      v = snapInt(v);
      if (typeof v !== "number" || !isFinite(v) || Math.round(v) === v) return null;
      var x = Math.abs(v), h1 = 1, h0 = 0, k1 = 0, k0 = 1, b = x;
      for (var i = 0; i < 25; i++) {
        var a = Math.floor(b), h2 = a * h1 + h0, k2 = a * k1 + k0; h0 = h1; h1 = h2; k0 = k1; k1 = k2;
        if (k1 > 100) return null;
        if (Math.abs(x - h1 / k1) < 1e-11 * Math.max(1, x)) return k1 === 1 ? null : [v < 0 ? "\u2212" : "", h1, k1];
        if (b - a < 1e-12) break; b = 1 / (b - a);
      }
      return null;
    }
    function hasExact(it) { return (it.kind === "value" || (it.kind === "define" && !isSlider(it))) && !it.error && !!fracParts(it.value); }
    function asFraction(v) {
      v = snapInt(v);
      if (!isFinite(v) || Math.round(v) === v) return null;
      var x = Math.abs(v), h1 = 1, h0 = 0, k1 = 0, k0 = 1, b = x;
      for (var i = 0; i < 25; i++) {
        var a = Math.floor(b), h2 = a * h1 + h0, k2 = a * k1 + k0; h0 = h1; h1 = h2; k0 = k1; k1 = k2;
        if (k1 > 100) return null;
        if (Math.abs(x - h1 / k1) < 1e-11 * Math.max(1, x)) return k1 === 1 ? null : (v < 0 ? "\u2212" : "") + h1 + "/" + k1;
        if (b - a < 1e-12) break; b = 1 / (b - a);
      }
      return null;
    }
    function duplicate(it) {
      var c = { color: it.color, hidden: it.hidden, style: it.style, width: it.width, decimal: it.decimal, sliderMin: it.sliderMin, sliderMax: it.sliderMax, sliderStep: it.sliderStep };
      if (it.table) c.table = JSON.parse(JSON.stringify(it.table)); if (it.note) c.note = true; if (it.range) c.range = Object.assign({}, it.range);
      var n = model.add(it.text, c);
      insertAfter(model.items.indexOf(it), n); changed(true); focusRow(n.id);
    }
    function openStyle(it, anchor, at) {
      if (stylePop) { var same = stylePop.dataset.id === it.id; closePops(); if (same) return; }
      stylePop = el("div", "sg-pop sg-style"); stylePop.dataset.id = it.id;
      var dots = el("div", "sg-dots");
      PALETTE.forEach(function (c) {
        var b = el("button", "sg-dot" + ((it.color || "ink") === c ? " sg-on" : "")); b.type = "button";
        b.style.setProperty("--c", c === "ink" ? "var(--sg-ink)" : c); b.setAttribute("aria-label", "Colour " + (c === "ink" ? "black" : c));
        b.addEventListener("click", function () { it.color = c; closePops(); changed(true); });
        dots.appendChild(b);
      });
      stylePop.appendChild(dots);
      if (it.kind !== "table" && it.kind !== "point") {
        var seg = el("div", "sg-seg");
        [["solid", "Solid"], ["dashed", "Dashed"], ["dotted", "Dotted"]].forEach(function (st) {
          var b = el("button", null, st[1]); b.type = "button"; b.setAttribute("aria-pressed", String((it.style || "solid") === st[0]));
          b.addEventListener("click", function () { it.style = st[0]; closePops(); changed(true); });
          seg.appendChild(b);
        });
        stylePop.appendChild(seg);
        var th = el("div", "sg-seg");
        [[1.5, "Thin"], [2.5, "Normal"], [4, "Thick"]].forEach(function (t) {
          var b = el("button", null, t[1]); b.type = "button"; b.setAttribute("aria-pressed", String((it.width || 2.5) === t[0]));
          b.addEventListener("click", function () { it.width = t[0] === 2.5 ? undefined : t[0]; closePops(); changed(true); });
          th.appendChild(b);
        });
        stylePop.appendChild(th);
      }
      var hide = el("button", "sg-btn", it.hidden ? "Show this graph" : "Hide this graph"); hide.type = "button";
      hide.addEventListener("click", function () { it.hidden = !it.hidden; closePops(); changed(true); });
      stylePop.appendChild(hide);
      if (at || !panel) { // long press on the graph: the menu opens where the finger / pen is
        plot.appendChild(stylePop);
        stylePop.style.left = Math.max(4, Math.min(at ? at[0] : 8, W - 220)) + "px"; stylePop.style.top = Math.max(4, Math.min(at ? at[1] + 12 : 8, H - 200)) + "px";
        return;
      }
      panel.appendChild(stylePop);
      var pr = panel.getBoundingClientRect(), ar = anchor.getBoundingClientRect();
      stylePop.style.top = Math.max(4, ar.bottom - pr.top + panel.scrollTop + 4) + "px";
      stylePop.style.left = Math.max(4, ar.left - pr.left) + "px";
    }
    function renderRows() {
      if (!list) return;
      var keep = {};
      model.items.forEach(function (it, idx) {
        var r = rowsEl[it.id];
        if (!r) r = rowsEl[it.id] = makeRow(it);
        keep[it.id] = 1;
        if (list.children[idx] !== r.box) list.insertBefore(r.box, list.children[idx] || null);
        r.num.textContent = String(idx + 1);
        if (r.input && !r.tbl && !r.note && document.activeElement !== r.input && !r.input.contains(document.activeElement)) {
          if (r.math) {
            var want = it.latex && it.latexFor === it.text ? it.latex : (textToLatex(it.text) || it.text);
            if (r.input.value !== want) r.input.setValue(want, { silenceNotifications: true });
          } else if (r.input.value !== it.text) r.input.value = it.text;
        }
        if (r.note && document.activeElement !== r.input && r.input.value !== it.text) { r.input.value = it.text; fitNote(r.input); if (r.showView) r.showView(); }
        /* the icon on the left: colour circle, play button, note mark or value mark */
        var kindKey, drawable = drawableKind(it);
        if (it.note) kindKey = "note";
        else if (isSlider(it)) kindKey = it.playing ? "pause" : "play";
        else if (drawable || (it.kind === "error" && it.text.trim())) kindKey = "swatch";
        else kindKey = !it.text.trim() ? "swatch" : hasExact(it) ? (it.decimal ? "dec" : "frac") : "value";
        if (r.iconKey !== kindKey) {
          r.iconKey = kindKey;
          r.icon.innerHTML = kindKey === "note" ? icon("quote") : kindKey === "play" ? icon("play") : kindKey === "pause" ? icon("pause") : kindKey === "value" ? icon("equals") : kindKey === "frac" || kindKey === "dec" ? icon("frac") : "";
          r.icon.className = "sg-icon sg-icon-" + kindKey;
        }
        if (kindKey === "swatch") {
          r.icon.style.setProperty("--c", it.color === "ink" || !it.color ? "var(--sg-ink)" : it.color);
          r.icon.classList.toggle("sg-off", !!it.hidden || !drawable);
          r.icon.setAttribute("aria-label", editing ? "Colour and line style" : it.hidden ? "Show this graph" : "Hide this graph");
          r.icon.disabled = !drawable && !it.hidden && !editing;
        } else {
          r.icon.disabled = kindKey === "note" || kindKey === "value";
          if (kindKey === "frac" || kindKey === "dec") {
            r.icon.setAttribute("aria-pressed", String(kindKey === "frac"));
            r.icon.title = kindKey === "frac" ? "Show as a decimal" : "Show as a fraction";
          } else { r.icon.removeAttribute("aria-pressed"); r.icon.removeAttribute("title"); }
          r.icon.setAttribute("aria-label", kindKey === "frac" ? "Exact fraction shown; switch to decimal" : kindKey === "dec" ? "Decimal shown; switch to exact fraction" : kindKey === "play" ? "Play: move " + it.info.name + " back and forth" : kindKey === "pause" ? "Pause" : kindKey === "note" ? "Note" : "Value");
        }
        r.box.classList.toggle("sg-tabbable", !it.error && (it.kind === "explicit" || (it.kind === "function" && it.info.param === "x")));
        r.box.classList.toggle("sg-has-error", !!it.error && (it.text.trim() !== "" || !!it.table));
        r.box.classList.toggle("sg-is-note", !!it.note);
        subRow(it, r);
      });
      Object.keys(rowsEl).forEach(function (id) { if (!keep[id]) { rowsEl[id].box.remove(); delete rowsEl[id]; } });
    }
    function fitNote(t) { t.style.height = "auto"; t.style.height = Math.max(40, t.scrollHeight) + "px"; }
    function makeRow(it) {
      var r = { box: el("div", "sg-row") };
      r.gut = el("div", "sg-gut"); r.num = el("span", "sg-idx"); r.icon = el("button", "sg-icon"); r.icon.type = "button";
      r.gut.appendChild(r.num); r.gut.appendChild(r.icon);
      r.icon.addEventListener("click", function () {
        if (isSlider(it)) { it.playing = !it.playing; it.dir = it.dir || 1; if (it.playing) animate(it); renderRows(); return; }
        if (hasExact(it)) { it.decimal = !it.decimal; changed(true); return; }
        if (editing && !it.note) { openStyle(it, r.icon); return; }
        it.hidden = !it.hidden; if (it.hidden && selected === it.id) { selected = null; pois = []; } changed(true);
      });
      r.main = el("div", "sg-main"); r.sub = el("div", "sg-sub");
      if (it.table) {
        r.input = el("span", "sg-tlabel", "Table");
        r.tbl = tableUI(it, r);
        r.main.appendChild(r.input); r.main.appendChild(r.tbl);
        var fitSel = el("select", "sg-fit"); fitSel.setAttribute("aria-label", "Fit a regression to this table");
        [["", "Fit a curve (regression)…"], ["lin", "Linear  y = ax + b"], ["quad", "Quadratic  y = ax² + bx + c"], ["cub", "Cubic  y = ax³ + bx² + cx + d"], ["exp", "Exponential  y = a·bˣ"], ["pow", "Power  y = a·xᵇ"], ["log", "Logarithmic  y = a + b·ln x"]]
          .forEach(function (o) { var op = el("option", "", o[1]); op.value = o[0]; fitSel.appendChild(op); });
        fitSel.addEventListener("change", function () { var k = fitSel.value; fitSel.value = ""; if (k) addFit(it, k); });
        r.main.appendChild(fitSel); r.main.appendChild(r.sub);
      } else if (it.note) {
        r.note = true;
        r.input = el("textarea", "sg-note"); r.input.rows = 2; r.input.value = it.text; r.input.placeholder = "Type a note";
        r.input.setAttribute("aria-label", "Note");
        r.input.addEventListener("input", function () { it.text = r.input.value; fitNote(r.input); changed(false); });
        r.view = el("div", "sg-note sg-note-view"); r.view.tabIndex = 0; r.view.title = "Click to edit";
        var showView = function () { var html = it.text.indexOf("$") >= 0 ? noteMarkup(it.text) : ""; r.view.hidden = !html; r.input.hidden = !!html; if (html) r.view.innerHTML = html; };
        r.view.addEventListener("click", function () { r.view.hidden = true; r.input.hidden = false; fitNote(r.input); r.input.focus(); });
        r.input.addEventListener("blur", showView); r.showView = showView;
        r.main.appendChild(r.view); r.main.appendChild(r.input); setTimeout(showView, 0);
        setTimeout(function () { fitNote(r.input); }, 0);
      } else {
        r.math = useMath();
        if (r.math) {
          r.input = document.createElement("math-field"); r.input.className = "sg-input sg-math";
          r.input.mathVirtualKeyboardPolicy = "auto"; r.input.smartFence = true;
          r.input.addEventListener("focus", function () { lastMath = r.input; });
          r.input.addEventListener("copy", function (e) { // copy in Desmos's form, so pasting there adds no "d" slider
            try { var sel = r.input.selection, tx = sel && sel.ranges && sel.ranges[0] && sel.ranges[0][0] !== sel.ranges[0][1] ? r.input.getValue(sel, "latex") : r.input.value;
              if (e.clipboardData && tx) { e.clipboardData.setData("text/plain", desmosTex(tx)); e.preventDefault(); } } catch (x) { /* keep the editor's own copy */ }
          });
        } else {
          r.input = el("input", "sg-input"); r.input.type = "text"; r.input.spellcheck = false; r.input.autocomplete = "off"; r.input.setAttribute("autocapitalize", "off");
        }
        r.input.setAttribute("aria-label", "Expression");
        r.input.addEventListener("input", function () {
          if (r.math) {
            var lx = r.input.value;
            try { it.text = latexToText(lx); it.textError = null; } catch (e) { if (!e.isMath) throw e; it.text = lx; it.textError = e.message; }
            it.latex = lx; it.latexFor = it.text;
          } else { it.text = r.input.value; it.textError = null; }
          changed(false);
        });
        r.input.addEventListener("keydown", function (e) {
          var i = model.items.indexOf(it), empty = r.input.value === "";
          if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); var n = model.add("", { color: nextColor() }); insertAfter(i, n); changed(true); focusRow(n.id); }
          else if (e.key === "Backspace" && empty && model.items.length > 1) { e.preventDefault(); model.items.splice(i, 1); changed(true); var prev = model.items[Math.max(0, i - 1)]; if (prev) focusRow(prev.id); }
          else if (!r.math && e.key === "ArrowDown" && model.items[i + 1]) focusRow(model.items[i + 1].id);
          else if (!r.math && e.key === "ArrowUp" && model.items[i - 1]) focusRow(model.items[i - 1].id);
        }, true);
        r.main.appendChild(r.input); r.main.appendChild(r.sub);
      }
      r.acts = el("div", "sg-acts");
      r.acts.appendChild(iconBtn("table", "Make a table of values", function () { makeTable(it); }, "sg-tblbtn"));
      r.acts.appendChild(iconBtn("copy", "Copy this line", function () { duplicate(it); }, "sg-dup"));
      r.acts.appendChild(iconBtn("close", "Delete this line", function () { var i = model.items.indexOf(it); model.items.splice(i, 1); if (!model.items.length) model.add("", { color: nextColor() }); changed(true); }, "sg-del"));
      r.box.appendChild(r.gut); r.box.appendChild(r.main); r.box.appendChild(r.acts);
      return r;
    }
    function subRow(it, r) {
      var sub = r.sub, sig;
      if (r.tableUpdate) r.tableUpdate();
      if (r.note) return;
      if (it.table) sig = "table|" + (it.error || "");
      else if (!it.text.trim()) sig = "empty";
      else if (it.error) sig = "err|" + it.error + "|" + (it.missing || []).join(",");
      else if (isSlider(it)) {
        var mn0 = it.sliderMin != null ? it.sliderMin : Math.min(-10, it.value), mx0 = it.sliderMax != null ? it.sliderMax : Math.max(10, it.value);
        sig = "slider|" + editing + "|" + it.info.name + "|" + mn0 + "|" + mx0 + "|" + (it.sliderStep || "");
      } else if (it.kind === "parametric" || it.kind === "polar") sig = "range|" + it.kind + "|" + S.angle + "|" + JSON.stringify(it.range || {});
      else sig = "other|" + it.kind + "|" + !!it.decimal + "|" + JSON.stringify(it.value);
      if (sig === r.sig) {
        if (r.rg && document.activeElement !== r.rg && it.value != null) r.rg.value = it.value;
        return;
      }
      r.sig = sig; r.rg = null;
      sub.textContent = "";
      if (it.table) { if (it.error) sub.appendChild(el("span", "sg-err", it.error)); return; }
      if (!it.text.trim()) return;
      if (it.error) {
        sub.appendChild(el("span", "sg-err", it.error));
        if (it.missing && it.missing.length) {
          var b = el("button", "sg-chip", "Add slider" + (it.missing.length > 1 ? "s" : "") + ": " + it.missing.join(", ")); b.type = "button";
          b.addEventListener("click", function () { var i = model.items.indexOf(it); it.missing.forEach(function (n, k) { var s2 = model.add(n + " = 1", { color: it.color }); insertAfter(i - 1 + k, s2); }); changed(true); });
          sub.appendChild(b);
        }
        return;
      }
      var valueBox = function (v) {
        v = snapInt(v);
        var fp = it.decimal ? null : fracParts(v), box = el("span", "sg-val");
        if (fp) {
          box.appendChild(document.createTextNode("= " + fp[0]));
          var fr = el("span", "sg-frac"); fr.appendChild(el("span", "sg-ftop", String(fp[1]))); fr.appendChild(el("span", "sg-fbot", String(fp[2])));
          box.appendChild(fr); box.setAttribute("aria-label", "equals " + (fp[0] ? "minus " : "") + fp[1] + " over " + fp[2]);
          box.title = "\u2248 " + fmt(v, 10);
        } else box.textContent = "= " + fmt(v, 10);
        sub.appendChild(box);
      };
      if (it.kind === "value") { valueBox(it.value); return; }
      if (it.kind === "define") { if (it.info.slider === null) { valueBox(it.value); return; } sliderUI(it, sub); return; }
      if (it.kind === "parametric" || it.kind === "polar") { rangeUI(it, sub, it.kind === "polar" ? "\u03b8" : "t"); return; }
      if (it.kind === "function" && it.info.param !== "x") { sub.appendChild(el("span", "sg-note-text", "Use " + it.info.name + "(" + show(it.info.param) + ") in other lines.")); return; }
      if (it.kind === "point" && it.value) sub.appendChild(el("span", "sg-val", "(" + fmt(it.value[0], 6) + ", " + fmt(it.value[1], 6) + ")"));
    }

    function makeTable(it) {
      var formula = it.kind === "function" ? it.info.name + "(x)" : toText(it.info.f);
      var t = model.add("", { color: it.color, table: { x: ["-2", "-1", "0", "1", "2"], y: [], formula: formula, lines: false } });
      model.items.splice(model.items.indexOf(t), 1); model.items.splice(model.items.indexOf(it) + 1, 0, t);
      changed(true);
    }
    function tableUI(it, r) {
      var T = it.table, box = el("div", "sg-table");
      var head = el("div", "sg-trow sg-thead");
      var thx = el("span", "sg-th"); thx.innerHTML = mathMarkup("x") || "x"; head.appendChild(thx);
      var mathHead = useMath(), fin;
      if (mathHead) { fin = document.createElement("math-field"); fin.className = "sg-tcell sg-tformula sg-math"; fin.mathVirtualKeyboardPolicy = "auto"; fin.placeholder = "y";
        var lx0 = T.formula ? textToLatex(T.formula) : ""; setTimeout(function () { try { fin.value = lx0 || T.formula || ""; } catch (e) {} }, 0); }
      else { fin = el("input", "sg-tcell sg-tformula"); fin.type = "text"; fin.placeholder = "y, or a formula like x^2"; fin.value = T.formula || ""; fin.spellcheck = false; fin.autocomplete = "off"; }
      fin.title = "Type y values below, or a formula in x here (like x^2)"; fin.setAttribute("aria-label", "Second column: type y values below, or a formula in x here");
      head.appendChild(fin); box.appendChild(head);
      var body = el("div", "sg-tbody"); box.appendChild(body);
      var foot = el("label", "sg-check sg-tlines"), cb = el("input"); cb.type = "checkbox"; cb.checked = !!T.lines;
      foot.appendChild(cb); foot.appendChild(document.createTextNode(" Connect the points"));
      cb.addEventListener("change", function () { T.lines = cb.checked; changed(true); });
      box.appendChild(foot);
      var rowsT = [];
      function formulaMode() { return !!(T.formula && T.formula.trim()); }
      function filled(v) { return String(v == null ? "" : v).trim() !== ""; }
      function ensureEnd() { var n = T.x.length; if (!n || filled(T.x[n - 1]) || (!formulaMode() && filled(T.y[n - 1]))) { T.x.push(""); T.y.push(""); addRow(T.x.length - 1); } }
      function cellInput(val, label, onval, next) {
        var c = el("input", "sg-tcell"); c.type = "text"; c.inputMode = "decimal"; c.value = val || ""; c.setAttribute("aria-label", label);
        c.addEventListener("input", function () { onval(c.value); ensureEnd(); changed(false); });
        c.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); ensureEnd(); var n = next(); if (n && n.focus) n.focus(); } });
        return c;
      }
      function yCell(i) {
        if (formulaMode()) return el("span", "sg-tcell sg-tcomp");
        return cellInput(T.y[i], "y in row " + (i + 1), function (v) { T.y[i] = v; }, function () { return rowsT[i + 1] && rowsT[i + 1].y; });
      }
      function addRow(i) {
        var row = el("div", "sg-trow");
        var xi = cellInput(T.x[i], "x in row " + (i + 1), function (v) { T.x[i] = v; }, function () { return rowsT[i + 1] && rowsT[i + 1].x; });
        var yv = yCell(i);
        row.appendChild(xi); row.appendChild(yv); body.appendChild(row);
        rowsT[i] = { x: xi, y: yv, row: row };
      }
      T.x.forEach(function (v, i) { if (T.y[i] === undefined) T.y[i] = ""; addRow(i); });
      ensureEnd();
      var lastMode = formulaMode();
      fin.addEventListener("input", function () {
        if (mathHead) { try { T.formula = fin.value ? latexToText(fin.value) : ""; } catch (e) { if (!e.isMath) throw e; T.formula = fin.value; } }
        else T.formula = fin.value;
        if (formulaMode() !== lastMode) { lastMode = formulaMode(); rowsT.forEach(function (rt, i) { var ny = yCell(i); rt.row.replaceChild(ny, rt.y); rt.y = ny; }); ensureEnd(); }
        changed(false);
      });
      r.tableUpdate = function () {
        rowsT.forEach(function (rt, i) {
          rt.x.classList.toggle("sg-bad", !!(it.cellErrors && it.cellErrors["x" + i]));
          if (formulaMode()) rt.y.textContent = filled(T.x[i]) ? fmt(it.computed ? it.computed[i] : NaN, 6) : "";
          else rt.y.classList.toggle("sg-bad", !!(it.cellErrors && it.cellErrors["y" + i]));
        });
        fin.classList.toggle("sg-bad", !!it.error);
      };
      return box;
    }

    function numBox(value, label, onset) {
      var i = el("input", "sg-num"); i.type = "text"; i.inputMode = "text"; i.value = value; i.setAttribute("aria-label", label); i.title = "Numbers or expressions such as 2pi or pi/2";
      i.addEventListener("change", function () { try { var t = i.value.replace(/pi/gi, "\u03c0"), v = evaluate(i.value); if (!isFinite(v)) throw 0; i.value = t; i.classList.remove("sg-bad"); onset(v, t); } catch (e) { i.classList.add("sg-bad"); } });
      return i;
    }
    function sliderUI(it, sub) {
      var v = it.value, mn = it.sliderMin != null ? it.sliderMin : Math.min(-10, v), mx = it.sliderMax != null ? it.sliderMax : Math.max(10, v);
      var st = it.sliderStep || (mx - mn) / 200, nm = it.info.name, f6 = function (n) { return fmt(n, 6).replace(/\u2212/g, "-"); };
      var rg = el("input"); rg.type = "range"; rg.min = mn; rg.max = mx; rg.step = st; rg.value = v; rg.setAttribute("aria-label", nm);
      rg.addEventListener("input", function () { setVariable(nm, +rg.value, true); });
      rowsEl[it.id].rg = rg;
      if (!editing) {
        var wrap = el("div", "sg-slider");
        wrap.appendChild(el("span", "sg-lim", fmt(mn, 4))); wrap.appendChild(rg); wrap.appendChild(el("span", "sg-lim", fmt(mx, 4)));
        sub.appendChild(wrap); return;
      }
      var lims = el("div", "sg-limits");
      lims.appendChild(numBox(f6(mn), nm + " smallest value", function (val) { it.sliderMin = val; changed(true); }));
      lims.appendChild(el("span", null, "\u2264 " + show(nm) + " \u2264"));
      lims.appendChild(numBox(f6(mx), nm + " largest value", function (val) { it.sliderMax = val; changed(true); }));
      lims.appendChild(el("span", "sg-steplabel", "Step:"));
      var stepIn = numBox(it.sliderStep ? f6(it.sliderStep) : "", nm + " step", function (val) { it.sliderStep = val > 0 ? val : null; changed(true); });
      stepIn.placeholder = "any";
      stepIn.addEventListener("change", function () { if (!stepIn.value.trim()) { it.sliderStep = null; stepIn.classList.remove("sg-bad"); changed(true); } });
      lims.appendChild(stepIn);
      sub.appendChild(lims);
    }
    function animate(it) {
      var last = 0;
      function step(ts) {
        if (!it.playing || model.items.indexOf(it) < 0 || it.kind !== "define") { it.playing = false; return; }
        if (last) {
          var mn = it.sliderMin != null ? it.sliderMin : Math.min(-10, it.value), mx = it.sliderMax != null ? it.sliderMax : Math.max(10, it.value);
          var v = it.value + it.dir * (mx - mn) * (ts - last) / 6000;
          if (v > mx) { v = mx; it.dir = -1; } if (v < mn) { v = mn; it.dir = 1; }
          setVariable(it.info.name, v, true);
        }
        last = ts; requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    function rangeUI(it, sub, name) {
      var r = it.range || {}, wrap = el("div", "sg-limits");
      wrap.appendChild(numBox(r.minText || "0", name + " start", function (v, t) { it.range = Object.assign({}, it.range, { min: v, minText: t || String(+v.toFixed(6)) }); changed(true); }));
      wrap.appendChild(el("span", null, "\u2264 " + name + " \u2264"));
      wrap.appendChild(numBox(r.maxText || (S.angle === "deg" ? "360" : "2\u03c0"), name + " end", function (v, t) { it.range = Object.assign({}, it.range, { max: v, maxText: t || String(+v.toFixed(6)) }); changed(true); }));
      sub.appendChild(wrap);
    }
    function setVariable(name, value, fromSlider) {
      var it = null;
      model.items.forEach(function (x) { if (x.kind === "define" && x.info.name === name) it = x; });
      if (!it) { it = model.add(name + " = " + value, { color: nextColor() }); changed(true); return; }
      var st = it.sliderStep || 0;
      if (st) { var base = it.sliderMin != null ? it.sliderMin : 0; value = base + Math.round((value - base) / st) * st; }
      var shown = Math.abs(value) < 1e-12 ? 0 : +value.toPrecision(st ? 10 : 4);
      it.text = name + " = " + String(shown);
      changed(true, true);
    }

    /* --- state --- */
    function getState() {
      return {
        expressions: model.items.map(function (it) {
          if (it.table) {
            var T = it.table, n = T.x.length;
            while (n > 0 && !String(T.x[n - 1] || "").trim() && !String(T.y[n - 1] || "").trim()) n--;
            var tb = { x: T.x.slice(0, n), y: T.y.slice(0, n), formula: T.formula || "", lines: !!T.lines };
            var ot = { table: tb }; if (it.color) ot.color = it.color; if (it.hidden) ot.hidden = true;
            return ot;
          }
          if (it.note) return { note: it.text };
          var o2 = { text: it.text };
          if (it.color) o2.color = it.color; if (it.hidden) o2.hidden = true; if (it.style && it.style !== "solid") o2.style = it.style; if (it.width && it.width !== 2.5) o2.width = it.width;
          if (it.sliderStep) o2.sliderStep = it.sliderStep; if (it.decimal) o2.decimal = true;
          if (it.range) o2.range = { min: it.range.min, max: it.range.max };
          if (it.sliderMin != null) o2.sliderMin = it.sliderMin; if (it.sliderMax != null) o2.sliderMax = it.sliderMax;
          return o2;
        }),
        view: getView(),
        settings: { grid: S.grid, angle: S.angle, xstep: S.xstep, ystep: S.ystep, labels: S.labels !== false, square: o.square, editor: S.editor !== false }
      };
    }
    function setState(s) {
      model.items = []; colorTurn = 0; selected = null; pois = []; hover = null;
      if (s.settings) {
        var keepEditor = S.editor;
        Object.assign(S, s.settings); o.square = s.settings.square !== false; model.angle = S.angle;
        if (s.settings.editor === undefined) S.editor = keepEditor;
        Object.keys(segs).forEach(function (k) { Array.prototype.forEach.call(segs[k].children, function (b) { b.setAttribute("aria-pressed", String(b.dataset.v === S[k])); }); });
      }
      Object.keys(rowsEl).forEach(function (id) { rowsEl[id].box.remove(); }); rowsEl = {};
      (s.expressions || []).forEach(function (e) {
        var x = typeof e === "string" ? { text: e } : e;
        if (x.note !== undefined) { model.add(String(x.note), { note: true }); return; }
        if (x.table) { model.add("", { color: x.color || nextColor(), hidden: !!x.hidden, table: { x: (x.table.x || []).map(String), y: (x.table.y || []).map(String), formula: x.table.formula || "", lines: !!x.table.lines } }); return; }
        var it = model.add(x.text, { color: x.color || nextColor(), hidden: !!x.hidden, sliderMin: x.sliderMin, sliderMax: x.sliderMax, sliderStep: x.sliderStep, style: x.style, width: Number(x.width) || undefined, decimal: !!x.decimal });
        if (x.range) it.range = { min: x.range.min, max: x.range.max, minText: x.range.min != null ? fmt(x.range.min, 6).replace("\u2212", "-") : undefined, maxText: x.range.max != null ? fmt(x.range.max, 6).replace("\u2212", "-") : undefined };
      });
      if (!model.items.length && o.panel) model.add("", { color: nextColor() });
      changed(true);
      if (s.view) setView(s.view, !!s.home); // a saved or shared window is not the starting view
    }

    function emit(name, data) { (listeners[name] || []).forEach(function (f) { try { f(data); } catch (e) { if (window.console) console.error(e); } }); }

    var api = {
      model: model,
      setExpressions: function (list) { setState({ expressions: list }); return api; },
      addExpression: function (text, o3) { var it = model.add(text, Object.assign({ color: nextColor() }, o3 || {})); changed(true); return it.id; },
      updateExpression: function (id, text) { var it = model.get(id); if (it) { it.text = text; changed(true); } return api; },
      removeExpression: function (id) { var it = model.get(id); if (it) { model.items.splice(model.items.indexOf(it), 1); changed(true); } return api; },
      getExpression: function (id) { return model.get(id); },
      setVariable: function (n, v) { setVariable(n, v); return api; },
      getVariable: function (n) { return model.values[n]; },
      setSettings: function (st) { Object.keys(st).forEach(function (k) { if (k === "square") { o.square = !!st[k]; request(); } else setSetting(k, st[k]); }); fillWin(); return api; },
      getSettings: function () { return Object.assign({}, S, { square: o.square }); },
      openSettings: function (show) { toggleSettings(show !== false); return api; },
      setEditing: function (on) { setEditing(!!on); return api; },
      toggleFullscreen: function () { toggleFull(); return api; },
      undo: function () { undo(); return api; }, redo: function () { redo(); return api; },
      setView: function (v, isHome) { setView(v, isHome); return api; },
      getView: getView,
      getState: getState, setState: function (s) { setState(s); return api; },
      toPx: function (x, y) { return [px(x), py(y)]; },
      toWorld: function (X, Y) { return [wx(X), wy(Y)]; },
      size: function () { return { width: W, height: H }; },
      colors: function () { return colors; },
      addLayer: function (fn) { layers.push(fn); request(); return function () { layers = layers.filter(function (l) { return l !== fn; }); request(); }; },
      on: function (name, fn) { (listeners[name] = listeners[name] || []).push(fn); return api; },
      redraw: function () { request(); return api; },
      toPNG: function () { draw(); return cv.toDataURL("image/png"); },
      element: root, canvas: cv,
      destroy: function () { ro.disconnect(); if (mq && mq.removeEventListener) mq.removeEventListener("change", request); root.remove(); }
    };

    buildPanel();
    var ro = new ResizeObserver(resize); ro.observe(plot);
    var mq = window.matchMedia ? window.matchMedia("(prefers-color-scheme: dark)") : null;
    if (mq && mq.addEventListener) mq.addEventListener("change", request);
    if (opts.view) setView(opts.view, opts.viewIsHome !== false); // viewIsHome: false = a saved or shared window, so Home goes to the standard one
    setState({ expressions: opts.expressions || (o.panel ? [""] : []), view: opts.view, settings: opts.settings });
    record(true);
    return api;
  }

  return { create: create, parse: parse, classify: classify, compile: compile, Model: Model, evaluate: evaluate, format: fmt,
    toText: function (text) { return statementText(parse(text)); }, toLatex: textToLatex, fromEditor: fromEditor, fromLatex: latexToText, version: "1.2.0" };
});
