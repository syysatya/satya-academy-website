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
    arcsin: Math.asin, arccos: Math.acos, arctan: Math.atan, asin: Math.asin, acos: Math.acos, atan: Math.atan,
    arcsec: function (v) { return Math.acos(1 / v); }, arccsc: function (v) { return Math.asin(1 / v); }, arccot: function (v) { return Math.PI / 2 - Math.atan(v); },
    sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh,
    exp: Math.exp, ln: Math.log, log: Math.log10, sqrt: Math.sqrt, cbrt: Math.cbrt, abs: Math.abs,
    floor: Math.floor, ceil: Math.ceil, round: Math.round, sign: Math.sign, sgn: Math.sign
  };
  var FN2 = {
    min: function (a, b) { return Math.min(a, b); }, max: function (a, b) { return Math.max(a, b); },
    mod: function (a, b) { return ((a % b) + b) % b; },
    nthroot: function (x, n) { return x < 0 && Math.round(n) === n && n % 2 === 1 ? -Math.pow(-x, 1 / n) : Math.pow(x, 1 / n); },
    logb: function (b, x) { return Math.log(x) / Math.log(b); }
  };
  var INVERSE = { sin: "arcsin", cos: "arccos", tan: "arctan", sec: "arcsec", csc: "arccsc", cot: "arccot" };
  var CONST = { pi: Math.PI, e: Math.E, tau: TAU };
  var RESERVED = { x: 1, y: 1, t: 1, theta: 1, r: 1 };
  var WORDS = Object.keys(FN1).concat(Object.keys(FN2), Object.keys(CONST), ["theta"]).sort(function (a, b) { return b.length - a.length; });

  function MathError(msg) { var e = new Error(msg); e.isMath = true; return e; }

  function normalize(s) {
    return String(s == null ? "" : s)
      .replace(/[\u2212\u2013\u2014]/g, "-").replace(/[\u00b7\u00d7\u2219\u22c5]/g, "*").replace(/\u00f7/g, "/")
      .replace(/\u2264/g, "<=").replace(/\u2265/g, ">=")
      .replace(/\u03b8/g, " theta ").replace(/\u03c0/g, " pi ").replace(/\u03c4/g, " tau ").replace(/\u221a/g, " sqrt ")
      .replace(/\u207b\u00b9/g, "^(-1)").replace(/\u00b2/g, "^2").replace(/\u00b3/g, "^3")
      .replace(/[\u2032\u2019]/g, "'").replace(/\u2033/g, "''");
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
      if (/[A-Za-z]/.test(c)) {
        m = /^[A-Za-z]+/.exec(s.slice(i)); var run = m[0], j = 0;
        while (j < run.length) {
          var word = null;
          for (var w = 0; w < WORDS.length; w++) if (run.substr(j, WORDS[w].length).toLowerCase() === WORDS[w]) { word = WORDS[w]; break; }
          if (word) { out.push({ k: (word in FN1 || word in FN2) ? "fn" : "id", v: word }); j += word.length; }
          else { out.push({ k: "id", v: run[j] }); j++; }
        }
        i += run.length;
        var sub = /^_\{?([A-Za-z0-9]+)\}?/.exec(s.slice(i));
        if (sub && out.length && out[out.length - 1].k === "id") { out[out.length - 1].v += "_" + sub[1]; i += sub[0].length; }
        continue;
      }
      var two = s.substr(i, 2);
      if (two === "<=" || two === ">=" || two === "**") { out.push({ k: "op", v: two === "**" ? "^" : two }); i += 2; continue; }
      if ("+-*/^(),|{}:=<>'[]".indexOf(c) >= 0) { out.push({ k: "op", v: c === "[" ? "(" : c === "]" ? ")" : c }); i++; continue; }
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
        var name = tk.v, powAfter = null;
        if (isOp("^")) {
          p++; var ex = unary();
          var inv = ex.t === "neg" && ex.a.t === "num" && ex.a.v === 1;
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
    while (isOp("{")) { p++; var pw = piecewise(); restr.push(pw); }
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
        if (node.fn in FN1) { var f1 = FN1[node.fn], a1 = args[0]; return function (e) { return f1(a1(e)); }; }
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
    }
    throw MathError("I can't work this out.");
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
  function Model() { this.items = []; this.values = {}; this.fns = {}; this.nextId = 1; }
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
    var scope = { values: this.values, fns: this.fns, getFn: null };
    this.items.forEach(function (it) {
      it.error = null; it.kind = "empty"; it.missing = []; it.value = null; it.evalFns = null; it.ast = null; it.info = null;
      try {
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
    /* everything else */
    this.items.forEach(function (it) {
      if (it.kind === "error" || it.kind === "empty" || it.kind === "define") return;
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
      onChange: opts.onChange || null
    };
    var model = new Model(), listeners = {}, layers = [], colorTurn = 0;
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
      var xr = v.xmax - v.xmin, yr = v.ymax - v.ymin;
      view.cx = (v.xmin + v.xmax) / 2; view.cy = (v.ymin + v.ymax) / 2;
      if (W && H) {
        if (o.square) { var s = Math.min(W / xr, H / yr); view.sx = view.sy = s; }
        else { view.sx = W / xr; view.sy = H / yr; }
      } else { view.pendingRange = v; }
      if (isHome !== false) homeView = { xmin: v.xmin, xmax: v.xmax, ymin: v.ymin, ymax: v.ymax };
      emit("view", getView()); request();
    }
    function getView() { return { xmin: view.cx - W / 2 / view.sx, xmax: view.cx + W / 2 / view.sx, ymin: view.cy - H / 2 / view.sy, ymax: view.cy + H / 2 / view.sy }; }
    function px(x) { return W / 2 + (x - view.cx) * view.sx; }
    function py(y) { return H / 2 - (y - view.cy) * view.sy; }
    function wx(p) { return view.cx + (p - W / 2) / view.sx; }
    function wy(p) { return view.cy - (p - H / 2) / view.sy; }
    function zoomAt(f, ax, ay) {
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
    function nextColor() { var c = PALETTE[colorTurn % PALETTE.length]; colorTurn++; return c; }

    /* --- drawing --- */
    function request() { if (!pending) pending = requestAnimationFrame(function () { pending = 0; draw(); }); }
    function resize() {
      var r = plot.getBoundingClientRect(), d = window.devicePixelRatio || 1;
      if (!r.width || !r.height) return;
      var first = !W;
      W = r.width; H = r.height; DPR = d;
      cv.width = Math.round(W * d); cv.height = Math.round(H * d);
      if (view.pendingRange) { var pr = view.pendingRange; view.pendingRange = null; setView(pr, true); }
      else if (first && !homeView) setView({ xmin: -10, xmax: 10, ymin: -7, ymax: 7 });
      draw();
    }
    function drawGrid() {
      var v = getView(), major = niceStep(110 / view.sx), majorY = o.square ? major : niceStep(90 / view.sy);
      var mm = major / Math.pow(10, Math.floor(Math.log10(major))), minor = major / (Math.round(mm) === 2 ? 4 : 5);
      var mmY = majorY / Math.pow(10, Math.floor(Math.log10(majorY))), minorY = majorY / (Math.round(mmY) === 2 ? 4 : 5);
      function lines(sx, sy, color) {
        ctx.strokeStyle = color; ctx.lineWidth = 1; ctx.beginPath();
        for (var x = Math.ceil(v.xmin / sx) * sx; x <= v.xmax; x += sx) { var X = Math.round(px(x)) + 0.5; ctx.moveTo(X, 0); ctx.lineTo(X, H); }
        for (var y = Math.ceil(v.ymin / sy) * sy; y <= v.ymax; y += sy) { var Y = Math.round(py(y)) + 0.5; ctx.moveTo(0, Y); ctx.lineTo(W, Y); }
        ctx.stroke();
      }
      lines(minor, minorY, colors.grid); lines(major, majorY, colors.major);
      var ax = px(0), ay = py(0), axC = Math.min(Math.max(ax, 0), W), ayC = Math.min(Math.max(ay, 0), H);
      ctx.strokeStyle = colors.axis; ctx.lineWidth = 1.5; ctx.beginPath();
      if (ay >= 0 && ay <= H) { ctx.moveTo(0, ay); ctx.lineTo(W, ay); }
      if (ax >= 0 && ax <= W) { ctx.moveTo(ax, 0); ctx.lineTo(ax, H); }
      ctx.stroke();
      if (!o.labels) return;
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
    function rangeOf(it, name) {
      var r = it.range || {};
      return [isFinite(r.min) ? r.min : 0, isFinite(r.max) ? r.max : TAU];
    }
    function draw() {
      if (!W || !H) return;
      readColors();
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      ctx.fillStyle = colors.bg; ctx.fillRect(0, 0, W, H);
      drawGrid();
      curves = {};
      var items = model.items.filter(function (it) { return !it.hidden && it.evalFns; });
      items.forEach(function (it) { if (it.kind === "ineqY" || it.kind === "ineqX" || it.kind === "region") shade(it, colorOf(it)); });
      items.forEach(function (it) {
        var col = colorOf(it), F = it.evalFns, segs = null, w = it.id === selected ? 3.5 : 2.5;
        try {
          switch (it.kind) {
            case "explicit": case "function": if (it.kind === "function" && it.info.param !== "x") return; segs = sampleExplicit(F.f, false); break;
            case "explicitY": segs = sampleExplicit(F.f, true); break;
            case "polar": (function () { var r = rangeOf(it); segs = sampleCurve(function (e) { return F.f(e) * Math.cos(e.theta); }, function (e) { return F.f(e) * Math.sin(e.theta); }, r[0], r[1], "theta"); })(); break;
            case "parametric": (function () { var r = rangeOf(it); segs = sampleCurve(F.fx, F.fy, r[0], r[1], "t"); })(); break;
            case "implicit": segs = sampleImplicit(F.F); break;
            case "ineqY": segs = sampleExplicit(F.f, false); break;
            case "ineqX": segs = sampleExplicit(F.f, true); break;
            case "region": (function () {
              segs = [];
              var T = F.terms, ops = it.info.cond.ops;
              for (var i = 0; i < ops.length; i++) (function (a, b) { segs = segs.concat(sampleImplicit(function (e) { return a(e) - b(e); })); })(T[i], T[i + 1]);
            })(); break;
            case "point": (function () { var X = px(it.value[0]), Y = py(it.value[1]); if (isFinite(X) && isFinite(Y)) { dot(X, Y, col, 6); if (o.labels) label("(" + fmt(it.value[0], 4) + ", " + fmt(it.value[1], 4) + ")", X, Y + 18, col); curves[it.id] = { pts: [[X, Y]], it: it }; } })(); return;
            default: return;
          }
        } catch (e) { return; }
        var strict = (it.kind === "ineqY" || it.kind === "ineqX") ? it.info.op.length === 1 : it.kind === "region" ? it.info.cond.ops.every(function (op) { return op.length === 1; }) : false;
        strokeSegs(segs, col, w, strict ? [8, 6] : null);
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
        if (!drag.moved && Math.hypot(dx, dy) > 4) drag.moved = true;
        if (drag.moved && o.pan) { view.cx = drag.view.cx - dx / view.sx; view.cy = drag.view.cy + dy / view.sy; hover = null; emit("view", getView()); request(); return; }
      }
      emit("pointer", { x: wx(P[0]), y: wy(P[1]), X: P[0], Y: P[1], down: !!pointers[e.pointerId] });
      if (o.trace && e.pointerType !== "touch") { hover = nearest(P[0], P[1]); request(); }
    });
    function up(e) {
      var P = local(e), was = drag;
      delete pointers[e.pointerId];
      if (Object.keys(pointers).length < 2) pinch = null;
      if (was && !was.moved && Object.keys(pointers).length === 0) {
        var hit = o.trace ? nearest(P[0], P[1]) : null;
        if (hit && !hit.poi && hit.id) {
          selected = hit.id; var it = model.get(hit.id);
          pois = o.pois && it && it.evalFns && (it.kind === "explicit" || (it.kind === "function" && it.info.param === "x")) ? findPOIs(it) : [];
        } else if (!hit) { selected = null; pois = []; }
        hover = hit; request();
        emit("click", { x: wx(P[0]), y: wy(P[1]), hit: hit });
      }
      drag = Object.keys(pointers).length === 1 ? { start: pointers[Object.keys(pointers)[0]], view: { cx: view.cx, cy: view.cy }, moved: true } : null;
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

    /* zoom buttons */
    if (o.zoomButtons) {
      var zb = document.createElement("div"); zb.className = "sg-zoom";
      [["+", "Zoom in", function () { zoomAt(1.5, W / 2, H / 2); }], ["\u2212", "Zoom out", function () { zoomAt(1 / 1.5, W / 2, H / 2); }], ["\u2302", "Back to the starting view", function () { if (homeView) setView(homeView, false); }]].forEach(function (b) {
        var bt = document.createElement("button"); bt.type = "button"; bt.textContent = b[0]; bt.title = b[1]; bt.setAttribute("aria-label", b[1]);
        bt.addEventListener("click", function () { b[2](); if (selected) { var it = model.get(selected); if (it && it.evalFns) pois = findPOIs(it); } });
        zb.appendChild(bt);
      });
      plot.appendChild(zb);
    }

    /* --- the expression list --- */
    var rowsEl = {}, changeTimer = 0;
    function changed(immediate) {
      clearTimeout(changeTimer);
      var go = function () { model.analyze(); if (selected) { var it = model.get(selected); pois = it && it.evalFns && !it.hidden ? findPOIs(it) : []; if (!pois.length && (!it || !it.evalFns)) selected = null; } hover = null; renderRows(); request(); emit("change", getState()); if (o.onChange) o.onChange(getState()); };
      if (immediate) go(); else changeTimer = setTimeout(go, 160);
    }
    function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
    function buildPanel() {
      if (!panel) return;
      panel.textContent = "";
      var bar = el("div", "sg-bar");
      var add = el("button", "sg-btn", "+ Add"); add.type = "button"; add.title = "Add an expression";
      add.addEventListener("click", function () { var it = model.add("", { color: nextColor() }); changed(true); focusRow(it.id); });
      bar.appendChild(add);
      if (o.examples && o.examples.length) {
        var sel = el("select", "sg-select"); sel.setAttribute("aria-label", "Examples");
        var first = el("option", null, "Examples\u2026"); first.value = ""; sel.appendChild(first);
        o.examples.forEach(function (ex, i) { var op = el("option", null, ex.name); op.value = String(i); sel.appendChild(op); });
        sel.addEventListener("change", function () { var ex = o.examples[+sel.value]; sel.value = ""; if (!ex) return; setState({ expressions: ex.expressions, view: ex.view }); });
        bar.appendChild(sel);
      }
      (opts.toolbar || []).forEach(function (b) { var bt = el("button", "sg-btn", b.label); bt.type = "button"; if (b.title) bt.title = b.title; bt.addEventListener("click", function () { b.onClick(api, bt); }); bar.appendChild(bt); });
      panel.appendChild(bar);
      list = el("div", "sg-list"); panel.appendChild(list);
      var hint = el("p", "sg-hint", opts.hint || "Type y = x\u00b2, x\u00b2 + y\u00b2 = 25, (cos t, sin t), r = 1 + cos \u03b8, y < 2x + 1 or a = 2. Press Enter for a new line.");
      panel.appendChild(hint);
      renderRows();
    }
    function focusRow(id) { setTimeout(function () { var r = rowsEl[id]; if (r) r.input.focus(); }, 0); }
    function renderRows() {
      if (!list) return;
      var keep = {};
      model.items.forEach(function (it, idx) {
        var r = rowsEl[it.id];
        if (!r) {
          r = { box: el("div", "sg-row") };
          r.swatch = el("button", "sg-swatch"); r.swatch.type = "button";
          r.swatch.addEventListener("click", function () { it.hidden = !it.hidden; if (it.hidden && selected === it.id) { selected = null; pois = []; } changed(true); });
          r.main = el("div", "sg-main");
          r.input = el("input", "sg-input"); r.input.type = "text"; r.input.spellcheck = false; r.input.autocomplete = "off"; r.input.setAttribute("autocapitalize", "off");
          r.input.setAttribute("aria-label", "Expression " + (idx + 1));
          r.input.addEventListener("input", function () { it.text = r.input.value; changed(false); });
          r.input.addEventListener("keydown", function (e) {
            var i = model.items.indexOf(it);
            if (e.key === "Enter") { e.preventDefault(); var n = model.add("", { color: nextColor() }); model.items.splice(model.items.indexOf(n), 1); model.items.splice(i + 1, 0, n); changed(true); focusRow(n.id); }
            else if (e.key === "Backspace" && r.input.value === "" && model.items.length > 1) { e.preventDefault(); model.items.splice(i, 1); changed(true); var prev = model.items[Math.max(0, i - 1)]; if (prev) focusRow(prev.id); }
            else if (e.key === "ArrowDown" && model.items[i + 1]) focusRow(model.items[i + 1].id);
            else if (e.key === "ArrowUp" && model.items[i - 1]) focusRow(model.items[i - 1].id);
          });
          r.sub = el("div", "sg-sub");
          r.main.appendChild(r.input); r.main.appendChild(r.sub);
          r.del = el("button", "sg-del", "\u00d7"); r.del.type = "button"; r.del.setAttribute("aria-label", "Delete this line");
          r.del.addEventListener("click", function () { var i = model.items.indexOf(it); model.items.splice(i, 1); if (!model.items.length) model.add("", { color: nextColor() }); changed(true); });
          r.box.appendChild(r.swatch); r.box.appendChild(r.main); r.box.appendChild(r.del);
          rowsEl[it.id] = r;
        }
        keep[it.id] = 1;
        if (list.children[idx] !== r.box) list.insertBefore(r.box, list.children[idx] || null);
        if (document.activeElement !== r.input && r.input.value !== it.text) r.input.value = it.text;
        var drawable = it.evalFns && it.kind !== "value" && it.kind !== "define" && !(it.kind === "function" && it.info.param !== "x");
        r.swatch.style.setProperty("--c", it.color === "ink" || !it.color ? "var(--sg-ink)" : it.color);
        r.swatch.classList.toggle("sg-off", !!it.hidden || !drawable);
        r.swatch.disabled = !drawable && !it.hidden;
        r.swatch.setAttribute("aria-label", it.hidden ? "Show this graph" : "Hide this graph");
        r.box.classList.toggle("sg-has-error", !!it.error && it.text.trim() !== "");
        subRow(it, r);
      });
      Object.keys(rowsEl).forEach(function (id) { if (!keep[id]) { rowsEl[id].box.remove(); delete rowsEl[id]; } });
    }
    function subRow(it, r) {
      var sub = r.sub, sig;
      if (!it.text.trim()) sig = "empty";
      else if (it.error) sig = "err|" + it.error + "|" + (it.missing || []).join(",");
      else if (it.kind === "define" && it.info.slider !== null) {
        var mn0 = it.sliderMin != null ? it.sliderMin : Math.min(-10, it.value), mx0 = it.sliderMax != null ? it.sliderMax : Math.max(10, it.value);
        sig = "slider|" + it.info.name + "|" + mn0 + "|" + mx0 + "|" + !!it.playing;
      } else if (it.kind === "parametric" || it.kind === "polar") sig = "range|" + it.kind + "|" + JSON.stringify(it.range || {});
      else sig = "other|" + it.kind + "|" + JSON.stringify(it.value);
      if (sig === r.sig) {
        if (r.rg && document.activeElement !== r.rg && it.value != null) r.rg.value = it.value;
        return;
      }
      r.sig = sig; r.rg = null;
      sub.textContent = "";
      if (!it.text.trim()) return;
      if (it.error) {
        sub.appendChild(el("span", "sg-err", it.error));
        if (it.missing && it.missing.length) {
          var b = el("button", "sg-chip", "Add slider" + (it.missing.length > 1 ? "s" : "") + ": " + it.missing.join(", ")); b.type = "button";
          b.addEventListener("click", function () { var i = model.items.indexOf(it); it.missing.forEach(function (n, k) { model.items.splice(i + k, 0, model.add(n + " = 1", { color: it.color })); model.items.pop(); }); changed(true); });
          sub.appendChild(b);
        }
        return;
      }
      if (it.kind === "value") { sub.appendChild(el("span", "sg-val", "= " + fmt(it.value, 8))); return; }
      if (it.kind === "define") {
        if (it.info.slider === null) { sub.appendChild(el("span", "sg-val", "= " + fmt(it.value, 8))); return; }
        sliderUI(it, sub); return;
      }
      if (it.kind === "parametric" || it.kind === "polar") { rangeUI(it, sub, it.kind === "polar" ? "\u03b8" : "t"); return; }
      if (it.kind === "function" && it.info.param !== "x") { sub.appendChild(el("span", "sg-note", "Defined: use " + it.info.name + "(" + show(it.info.param) + ") in other lines.")); return; }
      if (it.kind === "point" && it.value) sub.appendChild(el("span", "sg-val", "(" + fmt(it.value[0], 6) + ", " + fmt(it.value[1], 6) + ")"));
    }
    function numBox(value, label, onset) {
      var i = el("input", "sg-num"); i.type = "text"; i.inputMode = "decimal"; i.value = value; i.setAttribute("aria-label", label);
      i.addEventListener("change", function () { try { var v = evaluate(i.value); if (!isFinite(v)) throw 0; i.classList.remove("sg-bad"); onset(v); } catch (e) { i.classList.add("sg-bad"); } });
      return i;
    }
    function sliderUI(it, sub) {
      var v = it.value, mn = it.sliderMin != null ? it.sliderMin : Math.min(-10, v), mx = it.sliderMax != null ? it.sliderMax : Math.max(10, v);
      var st = it.sliderStep || (mx - mn) / 200;
      var wrap = el("div", "sg-slider");
      var play = el("button", "sg-play", it.playing ? "\u275a\u275a" : "\u25b6"); play.type = "button"; play.setAttribute("aria-label", it.playing ? "Pause" : "Play");
      var lo = numBox(fmt(mn, 6).replace("\u2212", "-"), it.info.name + " minimum", function (val) { it.sliderMin = val; renderRows(); });
      var rg = el("input"); rg.type = "range"; rg.min = mn; rg.max = mx; rg.step = st; rg.value = v; rg.setAttribute("aria-label", it.info.name);
      var hi = numBox(fmt(mx, 6).replace("\u2212", "-"), it.info.name + " maximum", function (val) { it.sliderMax = val; renderRows(); });
      rg.addEventListener("input", function () { setVariable(it.info.name, +rg.value, true); });
      rowsEl[it.id].rg = rg;
      play.addEventListener("click", function () { it.playing = !it.playing; it.dir = it.dir || 1; if (it.playing) animate(it); renderRows(); });
      wrap.appendChild(play); wrap.appendChild(lo); wrap.appendChild(rg); wrap.appendChild(hi);
      sub.appendChild(wrap);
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
      var r = it.range || {}, wrap = el("div", "sg-range");
      wrap.appendChild(el("span", null, name + " from"));
      wrap.appendChild(numBox(r.minText || "0", name + " start", function (v) { it.range = Object.assign({}, it.range, { min: v, minText: String(v) }); changed(true); }));
      wrap.appendChild(el("span", null, "to"));
      wrap.appendChild(numBox(r.maxText || "2\u03c0", name + " end", function (v) { it.range = Object.assign({}, it.range, { max: v, maxText: String(+v.toFixed(6)) }); changed(true); }));
      sub.appendChild(wrap);
    }
    function setVariable(name, value, fromSlider) {
      var it = null;
      model.items.forEach(function (x) { if (x.kind === "define" && x.info.name === name) it = x; });
      if (!it) { it = model.add(name + " = " + value, { color: nextColor() }); changed(true); return; }
      var st = it.sliderStep || 0, shown = Math.abs(value) < 1e-12 ? 0 : +value.toPrecision(st ? 10 : 4);
      it.text = name + " = " + String(shown);
      changed(true);
    }

    /* --- state --- */
    function getState() {
      return {
        expressions: model.items.map(function (it) {
          var o2 = { text: it.text };
          if (it.color) o2.color = it.color; if (it.hidden) o2.hidden = true;
          if (it.range) o2.range = { min: it.range.min, max: it.range.max };
          if (it.sliderMin != null) o2.sliderMin = it.sliderMin; if (it.sliderMax != null) o2.sliderMax = it.sliderMax;
          return o2;
        }),
        view: getView()
      };
    }
    function setState(s) {
      model.items = []; colorTurn = 0; selected = null; pois = []; hover = null;
      Object.keys(rowsEl).forEach(function (id) { rowsEl[id].box.remove(); }); rowsEl = {};
      (s.expressions || []).forEach(function (e) {
        var x = typeof e === "string" ? { text: e } : e;
        var it = model.add(x.text, { color: x.color || nextColor(), hidden: !!x.hidden, sliderMin: x.sliderMin, sliderMax: x.sliderMax });
        if (x.range) it.range = { min: x.range.min, max: x.range.max, minText: x.range.min != null ? fmt(x.range.min, 6).replace("\u2212", "-") : undefined, maxText: x.range.max != null ? fmt(x.range.max, 6).replace("\u2212", "-") : undefined };
      });
      if (!model.items.length && o.panel) model.add("", { color: nextColor() });
      changed(true);
      if (s.view) setView(s.view);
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
      setView: function (v) { setView(v); return api; },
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
    if (opts.view) setView(opts.view);
    setState({ expressions: opts.expressions || (o.panel ? [""] : []), view: opts.view });
    return api;
  }

  return { create: create, parse: parse, classify: classify, compile: compile, Model: Model, evaluate: evaluate, format: fmt, version: "1.0.0" };
});
