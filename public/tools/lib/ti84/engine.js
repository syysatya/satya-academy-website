// Satya Calculator engine: a TI-84-style calculator written from scratch for Satya Academy (no TI code).
// Input is a list of tokens (what each key types). parse() builds a tree, run() works it out, show() formats the answer
// the way the TI-84 Plus CE does: 10 significant digits, no leading zero (.5), ᴇ for powers of ten, fractions on request.
(function (root) {
  "use strict";

  // ---------- tokens ----------
  var FUNCS = ["sin(", "cos(", "tan(", "sin⁻¹(", "cos⁻¹(", "tan⁻¹(", "sinh(", "cosh(", "tanh(", "sinh⁻¹(", "cosh⁻¹(", "tanh⁻¹(",
    "log(", "ln(", "10^(", "e^(", "√(", "³√(", "abs(", "round(", "iPart(", "fPart(", "int(", "min(", "max(", "lcm(", "gcd(", "remainder(",
    "logBASE(", "nDeriv(", "fMin(", "fMax(", "fnInt(", "Σ(", "randInt(", "real(", "imag(", "conj(", "angle(", "P►Rx(", "P►Ry(", "R►Pr(", "R►Pθ(", "not(",
    "dim(", "sum(", "prod(", "mean(", "median(", "stdDev(", "variance(", "seq(", "cumSum(", "ΔList(", "SortA(", "SortD(", "augment(",
    "normalpdf(", "normalcdf(", "invNorm(", "invT(", "tpdf(", "tcdf(", "χ²pdf(", "χ²cdf(", "Fpdf(", "Fcdf(", "binompdf(", "binomcdf(", "poissonpdf(", "poissoncdf(", "geometpdf(", "geometcdf(",
    "ANOVA(", "det(", "identity(", "ref(", "rref(", "rowSwap(", "row+(", "*row(", "*row+(", "randM("];
  var CONV = ["►Frac", "►Dec", "►DMS", "►F◄►D", "►n/d◄►Un/d", "►Rect", "►Polar"];
  var POST = ["²", "³", "⁻¹", "!", "°", "ʳ", "′", "″", "ᵀ"];
  var WORDS = [" nPr ", " nCr ", " and ", " or ", " xor ", "ˣ√", "Ans", "rand", "→", "⁄", "ᴇ", "π", "e", "i", "⁻", "θ",
    "+", "−", "×", "÷", "^", "(", ")", ",", ".", "=", "≠", ">", "≥", "<", "≤"];
  var LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  var MS = ["[A]", "[B]", "[C]", "[D]", "[E]", "[F]", "[G]", "[H]", "[I]", "[J]"]; // matrices
  var LS = ["L₁", "L₂", "L₃", "L₄", "L₅", "L₆"]; // lists
  var YS = ["Y₁", "Y₂", "Y₃", "Y₄", "Y₅", "Y₆", "Y₇", "Y₈", "Y₉", "Y₀"]; // the Y= functions
  var ALL = FUNCS.concat(CONV, POST, WORDS, LETTERS.split(""), "0123456789".split(""), YS, LS, MS, ["{", "}", "[", "]"]).sort(function (a, b) { return b.length - a.length; });

  // Text -> tokens (for typing on a computer keyboard, pasting and tests). Spaces are allowed around words.
  function tokenize(s) {
    s = String(s).replace(/\*row/g, "\u0003").replace(/►n\/d◄►Un\/d/g, "\u0002").replace(/\*/g, "×").replace(/\//g, "÷").replace(/\u0002/g, "►n/d◄►Un/d").replace(/\u0003/g, "*row").replace(/sqrt\(/g, "√(").replace(/pi/g, "π").replace(/E(?=[-−⁻]?\d)/g, function (m, i, all) { return /[\d.]/.test(all[i - 1] || "") ? "ᴇ" : m; })
      .replace(/->/g, "→").replace(/nPr/g, " nPr ").replace(/nCr/g, " nCr ").replace(/\band\b/g, " and ").replace(/\bxor\b/g, " xor ").replace(/\bor\b/g, " or ");
    var out = [], i = 0;
    while (i < s.length) {
      if (s[i] === " " && !ALL.some(function (t) { return t[0] === " " && s.substr(i, t.length) === t; })) { i++; continue; }
      if (s[i] === "-") { var prev = out[out.length - 1]; out.push(prev && endsValue(prev) ? "−" : "⁻"); i++; continue; }
      var hit = null;
      for (var k = 0; k < ALL.length; k++) if (s.substr(i, ALL[k].length) === ALL[k]) { hit = ALL[k]; break; }
      if (!hit) throw new CalcError("SYNTAX", out.length);
      out.push(hit); i += hit.length;
    }
    return out;
  }
  function endsValue(t) { return /^[0-9.A-Zθπei)²³!°ʳ′″]$/.test(t) || t === "Ans" || t === "rand" || t === "⁻¹" || YS.indexOf(t) >= 0 || LS.indexOf(t) >= 0 || MS.indexOf(t) >= 0 || t === "}" || t === "]" || t === "ᵀ"; }
  function startsValue(t) { return t != null && (/^[0-9.A-Zθπeiᴇ(⁻]$/.test(t) || t === "Ans" || t === "rand" || FUNCS.indexOf(t) >= 0 || YS.indexOf(t) >= 0 || LS.indexOf(t) >= 0 || MS.indexOf(t) >= 0 || t === "{" || t === "["); }

  function CalcError(name, pos) { this.name = name; this.pos = pos == null ? -1 : pos; this.message = "ERR:" + name; }
  CalcError.prototype = Object.create(Error.prototype);
  function err(name, pos) { throw new CalcError(name, pos); }

  // ---------- parser (TI-84 order of operations) ----------
  function parse(toks) {
    var i = 0, hasI = false;
    var peek = function () { return toks[i]; }, next = function () { return toks[i++]; };
    function expect2(t) { if (toks[i] === t) { i++; return; } if (i >= toks.length || toks[i] === "→") return; err("SYNTAX", i); }
    function expect(t) { if (toks[i] === t) { i++; return; } if (i >= toks.length && t === ")") return; err("SYNTAX", i); } // closing ")" may be left off at the end
    function top() {
      var e = orX();
      while (CONV.indexOf(peek()) >= 0) e = { t: "conv", op: next(), a: e };
      if (peek() === "→") { next(); var v = next(); if (!v || !(LETTERS.indexOf(v) >= 0 || v === "θ" || LS.indexOf(v) >= 0 || MS.indexOf(v) >= 0)) err("SYNTAX", i - 1); e = { t: "store", a: e, n: v }; }
      if (i < toks.length) err("SYNTAX", i);
      return e;
    }
    function bin(fn, ops) { return function () { var a = fn(); while (ops.indexOf(peek()) >= 0) { var o = next(); a = { t: "bin", op: o, a: a, b: fn() }; } return a; }; }
    function mul() {
      var a = perm();
      for (;;) {
        var p = peek();
        if (p === "×" || p === "÷") { next(); a = { t: "bin", op: p, a: a, b: perm() }; }
        else if (startsValue(p) && p !== "⁻") { var b = perm(); a = isDms(a) && b.t === "post" && (b.op === "′" || b.op === "″") ? { t: "bin", op: "+", a: a, b: b, dms: 1 } : { t: "bin", op: "×", a: a, b: b, imp: 1 }; }
        else if (p === "⁻" && i > 0) { var b2 = perm(); a = { t: "bin", op: "×", a: a, b: b2, imp: 1 }; } // 2(−)3 = 2 × −3
        else return a;
      }
    }
    function isDms(n) { return n.dms || n.t === "post" && (n.op === "°" || n.op === "′"); }
    var add = bin(mul, ["+", "−"]), rel = bin(add, ["=", "≠", ">", "≥", "<", "≤"]), andX = bin(rel, [" and "]), orX = bin(andX, [" or ", " xor "]);
    function perm() { var a = neg(); while (peek() === " nPr " || peek() === " nCr ") { var o = next(); a = { t: "bin", op: o, a: a, b: neg() }; } return a; }
    function neg() { if (peek() === "⁻") { next(); return { t: "neg", a: neg() }; } return pow(); }
    function pow() {
      var a = post();
      while (peek() === "^" || peek() === "ˣ√") { var o = next(), b = peek() === "⁻" ? (next(), { t: "neg", a: post() }) : post(); a = { t: "bin", op: o, a: a, b: b }; }
      return a;
    }
    function post() {
      var a = prim();
      for (;;) {
        var p = peek();
        if (POST.indexOf(p) >= 0) { next(); a = { t: "post", op: p, a: a }; }
        else if (p === "⁄") { next(); var b = peek() === "⁻" ? (next(), { t: "neg", a: prim() }) : prim(); a = { t: "frac", a: a, b: b }; }
        else return a;
      }
    }
    function num() {
      var s = "", at = i, dot = false;
      while (/^[0-9.]$/.test(peek() || "")) { var d = next(); if (d === ".") { if (dot) err("SYNTAX", i - 1); dot = true; } s += d; }
      if (s === ".") err("SYNTAX", at);
      if (peek() === "ᴇ") {
        next(); var e = "";
        if (peek() === "⁻") { next(); e = "-"; }
        var ds = ""; while (/^[0-9]$/.test(peek() || "")) ds += next();
        if (!ds) err("SYNTAX", i);
        s = (s || "1") + "e" + e + ds;
      }
      return { t: "num", v: Number(s) };
    }
    function prim() {
      var p = peek(), at = i;
      if (p == null) err("SYNTAX", i);
      if (/^[0-9.ᴇ]$/.test(p)) return num();
      if (LETTERS.indexOf(p) >= 0 || p === "θ") { next(); return { t: "var", n: p }; }
      if (p === "π" || p === "e") { next(); return { t: "const", n: p }; }
      if (p === "i") { next(); hasI = true; return { t: "const", n: "i" }; }
      if (p === "Ans") { next(); return { t: "ans" }; }
      if (p === "{") { next(); var items = []; if (peek() !== "}") { items.push(orX()); while (peek() === ",") { next(); items.push(orX()); } } expect2("}"); return { t: "lit", items: items, at: at }; }
      if (p === "[") { // [[1,2][3,4]]
        next(); var rows = [];
        while (peek() === "[") { next(); var row = [orX()]; while (peek() === ",") { next(); row.push(orX()); } expect2("]"); rows.push(row); }
        if (!rows.length) err("SYNTAX", at); expect2("]"); return { t: "mlit", rows: rows, at: at };
      }
      if (MS.indexOf(p) >= 0) { next(); var mi = null; if (peek() === "(") { next(); mi = [orX()]; if (peek() === ",") { next(); mi.push(orX()); } expect(")"); } return { t: "mat", n: p, ix: mi, at: at }; }
      if (LS.indexOf(p) >= 0) { next(); var ix = null; if (peek() === "(") { next(); ix = orX(); expect(")"); } return { t: "list", n: p, ix: ix, at: at }; }
      if (YS.indexOf(p) >= 0) { // Y₁ is its value at the current X; Y₁(3) is its value at 3
        next(); var arg = null; if (peek() === "(") { next(); arg = orX(); expect(")"); }
        return { t: "yfn", n: p, arg: arg, at: at };
      }
      if (p === "rand") { next(); return { t: "rand" }; }
      if (p === "(") { next(); var e = orX(); expect(")"); return { t: "group", a: e }; }
      if (FUNCS.indexOf(p) >= 0) {
        next(); var args = [];
        if (peek() !== ")" && peek() != null) { args.push(orX()); while (peek() === ",") { next(); args.push(orX()); } }
        expect(")");
        return { t: "call", f: p, args: args, at: at };
      }
      err("SYNTAX", at);
    }
    var tree = top();
    tree.hasI = hasI;
    return tree;
  }

  // ---------- numbers: real (JS number) or complex {re, im} ----------
  function C(re, im) { return im === 0 ? re : { re: re, im: im }; }
  var isC = function (v) { return typeof v === "object" && v !== null && !Array.isArray(v) && !v.mat; };
  var isM = function (v) { return v != null && typeof v === "object" && !!v.mat; };
  function M(rows) { return { mat: rows }; }
  var re = function (v) { return isC(v) ? v.re : v; }, im = function (v) { return isC(v) ? v.im : 0; };
  function cAdd(a, b) { return C(re(a) + re(b), im(a) + im(b)); }
  function cSub(a, b) { return C(re(a) - re(b), im(a) - im(b)); }
  function cMul(a, b) { return C(re(a) * re(b) - im(a) * im(b), re(a) * im(b) + im(a) * re(b)); }
  function cDiv(a, b) {
    var d = re(b) * re(b) + im(b) * im(b); if (d === 0) err("DIVIDE BY 0");
    if (!isC(a) && !isC(b)) return a / b;
    return C((re(a) * re(b) + im(a) * im(b)) / d, (im(a) * re(b) - re(a) * im(b)) / d);
  }
  var cAbs = function (v) { return Math.hypot(re(v), im(v)); }, cArg = function (v) { return Math.atan2(im(v), re(v)); };
  function cExp(v) { var m = Math.exp(re(v)); return C(m * Math.cos(im(v)), m * Math.sin(im(v))); }
  function cLn(v) { return C(Math.log(cAbs(v)), cArg(v)); }

  // Fractions: the closest p/q with q ≤ 9999 that matches to the calculator's precision, or null.
  function toFrac(x, maxDen) {
    maxDen = maxDen || 9999;
    if (!isFinite(x) || Number.isInteger(x)) return null;
    var h0 = 1, h1 = 0, k0 = 0, k1 = 1, b = x;
    for (var n = 0; n < 40; n++) {
      var a = Math.floor(b), h2 = a * h0 + h1, k2 = a * k0 + k1;
      if (k2 > maxDen) break;
      h1 = h0; h0 = h2; k1 = k0; k0 = k2;
      if (Math.abs(x - h0 / k0) <= 1e-12 * Math.max(1, Math.abs(x))) return k0 === 1 ? null : { n: h0, d: k0 };
      if (b === a) break; b = 1 / (b - a);
    }
    return null;
  }

  // Functions of a single number: given a list, they work on each item.
  var ELEM = {}; ["sin(", "cos(", "tan(", "sin⁻¹(", "cos⁻¹(", "tan⁻¹(", "sinh(", "cosh(", "tanh(", "sinh⁻¹(", "cosh⁻¹(", "tanh⁻¹(", "log(", "ln(", "10^(", "e^(", "√(", "³√(", "abs(", "round(", "iPart(", "fPart(", "int(",
    "lcm(", "gcd(", "remainder(", "real(", "imag(", "conj(", "angle(", "not(", "P►Rx(", "P►Ry(", "R►Pr(", "R►Pθ(", "logBASE("].forEach(function (f) { ELEM[f] = 1; });

  // ---------- probability distributions ----------
  var DIST = (function () {
    function lgamma(x) { // Lanczos
      var g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
      if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x);
      x -= 1; var a = c[0], t = x + g + 0.5; for (var i = 1; i < 9; i++) a += c[i] / (x + i);
      return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
    }
    function erfc(x) { // series near 0, continued fraction in the tails: about 15 correct digits
      if (x < 0) return 2 - erfc(-x);
      if (x < 3) { var sum = x, term = x, x2 = x * x; for (var n = 1; n < 200; n++) { term *= 2 * x2 / (2 * n + 1); sum += term; if (term < sum * 1e-17) break; } return 1 - 2 / Math.sqrt(Math.PI) * Math.exp(-x2) * sum; }
      var f = x, C0 = x, D = 0, tiny = 1e-300; // Lentz: x + 1/2/(x + 1/(x + 3/2/(x + ...)))
      for (var k = 1; k < 300; k++) { var an = k / 2; D = x + an * D; D = D === 0 ? tiny : 1 / D; C0 = x + an / C0; if (C0 === 0) C0 = tiny; var del = C0 * D; f *= del; if (Math.abs(del - 1) < 1e-16) break; }
      return Math.exp(-x * x) / Math.sqrt(Math.PI) / f;
    }
    function Phi(z) { return 0.5 * erfc(-z / Math.SQRT2); }
    function normCdf(a, b, mu, s) { var za = (a - mu) / s, zb = (b - mu) / s; if (za > 0) return Math.max(0, 0.5 * erfc(za / Math.SQRT2) - 0.5 * erfc(zb / Math.SQRT2)); return Math.max(0, Phi(zb) - Phi(za)); }
    function invNorm(p) { // Acklam's start, then Newton steps on the exact cdf
      var a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239], b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572],
        c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783], d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416], q, r, x;
      if (p < 0.02425) { q = Math.sqrt(-2 * Math.log(p)); x = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
      else if (p > 1 - 0.02425) { q = Math.sqrt(-2 * Math.log(1 - p)); x = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
      else { q = p - 0.5; r = q * q; x = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1); }
      for (var k = 0; k < 3; k++) { var e = Phi(x) - p, u = e * Math.sqrt(2 * Math.PI) * Math.exp(x * x / 2); x = x - u / (1 + x * u / 2); }
      return x;
    }
    function betacf(a, b, x) {
      var qab = a + b, qap = a + 1, qam = a - 1, c = 1, d = 1 - qab * x / qap, tiny = 1e-300; if (Math.abs(d) < tiny) d = tiny; d = 1 / d; var h = d;
      for (var m = 1; m <= 500; m++) { var m2 = 2 * m, aa = m * (b - m) * x / ((qam + m2) * (a + m2));
        d = 1 + aa * d; if (Math.abs(d) < tiny) d = tiny; c = 1 + aa / c; if (Math.abs(c) < tiny) c = tiny; d = 1 / d; h *= d * c;
        aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2)); d = 1 + aa * d; if (Math.abs(d) < tiny) d = tiny; c = 1 + aa / c; if (Math.abs(c) < tiny) c = tiny; d = 1 / d; var del = d * c; h *= del; if (Math.abs(del - 1) < 1e-16) break; }
      return h;
    }
    function betai(a, b, x) { // regularized incomplete beta I_x(a, b)
      if (x <= 0) return 0; if (x >= 1) return 1;
      var bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
      return x < (a + 1) / (a + b + 2) ? bt * betacf(a, b, x) / a : 1 - bt * betacf(b, a, 1 - x) / b;
    }
    function gammp(a, x) { // regularized lower incomplete gamma P(a, x)
      if (x <= 0) return 0;
      var gln = lgamma(a);
      if (x < a + 1) { var ap = a, sum = 1 / a, del = sum; for (var n = 0; n < 1000; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 1e-16) break; } return sum * Math.exp(-x + a * Math.log(x) - gln); }
      var b = x + 1 - a, c = 1 / 1e-300, d = 1 / b, h = d;
      for (var i = 1; i < 1000; i++) { var an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d; var dl = d * c; h *= dl; if (Math.abs(dl - 1) < 1e-16) break; }
      return 1 - Math.exp(-x + a * Math.log(x) - gln) * h;
    }
    function tCdf(t, df) { if (t === Infinity || t >= 1e99) return 1; if (t <= -1e99) return 0; var x = df / (df + t * t), p = 0.5 * betai(df / 2, 0.5, x); return t > 0 ? 1 - p : p; }
    function tPdf(t, df) { return Math.exp(lgamma((df + 1) / 2) - lgamma(df / 2) - 0.5 * Math.log(df * Math.PI) - (df + 1) / 2 * Math.log(1 + t * t / df)); }
    function invT(p, df) { var lo = -1e3, hi = 1e3; for (var k = 0; k < 200; k++) { var m = (lo + hi) / 2; if (tCdf(m, df) < p) lo = m; else hi = m; if (hi - lo < 1e-14 * Math.max(1, Math.abs(m))) break; } return (lo + hi) / 2; }
    function chiCdf(x, df) { return x <= 0 ? 0 : x >= 1e99 ? 1 : gammp(df / 2, x / 2); }
    function chiPdf(x, df) { return x <= 0 ? 0 : Math.exp((df / 2 - 1) * Math.log(x) - x / 2 - df / 2 * Math.log(2) - lgamma(df / 2)); }
    function fCdf(x, d1, d2) { return x <= 0 ? 0 : x >= 1e99 ? 1 : betai(d1 / 2, d2 / 2, d1 * x / (d1 * x + d2)); }
    function fPdf(x, d1, d2) { return x <= 0 ? 0 : Math.exp(0.5 * (d1 * Math.log(d1 * x) + d2 * Math.log(d2) - (d1 + d2) * Math.log(d1 * x + d2)) - Math.log(x) - (lgamma(d1 / 2) + lgamma(d2 / 2) - lgamma((d1 + d2) / 2))); }
    function normPdf(x, mu, s) { var z = (x - mu) / s; return Math.exp(-z * z / 2) / (s * Math.sqrt(2 * Math.PI)); }
    function lchoose(n, k) { return lgamma(n + 1) - lgamma(k + 1) - lgamma(n - k + 1); }
    return { lgamma: lgamma, normCdf: normCdf, normPdf: normPdf, invNorm: invNorm, tCdf: tCdf, tPdf: tPdf, invT: invT, chiCdf: chiCdf, chiPdf: chiPdf, fCdf: fCdf, fPdf: fPdf, lchoose: lchoose };
  })();

  // ---------- statistics: 1-Var, 2-Var and regressions, worked out the way the TI-84 does ----------
  var STAT = (function () {
    function expand(xs, fs) {
      if (!xs.length) throw new CalcError("INVALID DIM");
      if (fs && fs.length !== xs.length) throw new CalcError("DIM MISMATCH");
      var w = fs ? fs.slice() : xs.map(function () { return 1; });
      if (w.some(function (f) { return f < 0 || !isFinite(f); })) throw new CalcError("DOMAIN");
      return w;
    }
    function median(sorted, from, to) { var n = to - from; if (n <= 0) return NaN; var m = from + Math.floor(n / 2); return n % 2 ? sorted[m] : (sorted[m - 1] + sorted[m]) / 2; }
    function oneVar(xs, fs) {
      var w = expand(xs, fs), n = 0, sx = 0, sx2 = 0;
      xs.forEach(function (x, i) { n += w[i]; sx += w[i] * x; sx2 += w[i] * x * x; });
      if (n === 0) throw new CalcError("STAT");
      var mean = sx / n, ss = Math.max(0, sx2 - sx * sx / n);
      // quartiles: medians of the lower and upper halves (the middle value left out when n is odd); whole-number frequencies
      var all = []; xs.forEach(function (x, i) { for (var k = 0; k < Math.round(w[i]) && all.length < 1e5; k++) all.push(x); }); all.sort(function (a, b) { return a - b; });
      var N = all.length, half = Math.floor(N / 2);
      return { n: n, mean: mean, sum: sx, sum2: sx2, Sx: n > 1 ? Math.sqrt(ss / (n - 1)) : NaN, sx: Math.sqrt(ss / n), min: Math.min.apply(null, xs), max: Math.max.apply(null, xs),
        Q1: N > 1 ? median(all, 0, half) : NaN, med: median(all, 0, N), Q3: N > 1 ? median(all, N - half, N) : NaN };
    }
    function twoVar(xs, ys, fs) {
      if (xs.length !== ys.length) throw new CalcError("DIM MISMATCH");
      var w = expand(xs, fs), n = 0, sx = 0, sy = 0, sx2 = 0, sy2 = 0, sxy = 0;
      xs.forEach(function (x, i) { var y = ys[i], f = w[i]; n += f; sx += f * x; sy += f * y; sx2 += f * x * x; sy2 += f * y * y; sxy += f * x * y; });
      if (n === 0) throw new CalcError("STAT");
      var ssx = Math.max(0, sx2 - sx * sx / n), ssy = Math.max(0, sy2 - sy * sy / n);
      return { n: n, xmean: sx / n, sumx: sx, sumx2: sx2, Sx: n > 1 ? Math.sqrt(ssx / (n - 1)) : NaN, sx: Math.sqrt(ssx / n), ymean: sy / n, sumy: sy, sumy2: sy2, Sy: n > 1 ? Math.sqrt(ssy / (n - 1)) : NaN, sy: Math.sqrt(ssy / n),
        sumxy: sxy, minX: Math.min.apply(null, xs), maxX: Math.max.apply(null, xs), minY: Math.min.apply(null, ys), maxY: Math.max.apply(null, ys) };
    }
    function solveLin(M, v) { // Gaussian elimination with pivoting
      var n = v.length; M = M.map(function (r, i) { return r.concat([v[i]]); });
      for (var c = 0; c < n; c++) { var p = c; for (var r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[p][c])) p = r; var t = M[c]; M[c] = M[p]; M[p] = t;
        if (Math.abs(M[c][c]) < 1e-300) throw new CalcError("SINGULAR MAT");
        for (var r2 = 0; r2 < n; r2++) if (r2 !== c) { var k = M[r2][c] / M[c][c]; for (var j = c; j <= n; j++) M[r2][j] -= k * M[c][j]; } }
      return M.map(function (r, i) { return r[n] / r[i]; });
    }
    function linFit(xs, ys, w) {
      var n = 0, sx = 0, sy = 0, sxx = 0, sxy = 0, syy = 0; xs.forEach(function (x, i) { var y = ys[i], f = w[i]; n += f; sx += f * x; sy += f * y; sxx += f * x * x; sxy += f * x * y; syy += f * y * y; });
      var d = n * sxx - sx * sx; if (n < 2 || d === 0) throw new CalcError("STAT");
      var b = (n * sxy - sx * sy) / d, a = (sy - b * sx) / n, r = (n * sxy - sx * sy) / Math.sqrt(d * (n * syy - sy * sy));
      return { slope: b, icept: a, r: isFinite(r) ? r : 0 };
    }
    // type: lin (ax+b), lina (a+bx), quad, cubic, quart, ln, exp, pwr. Returns coefficients, r/R², and the equation as tokens for Y=.
    function regress(type, xs, ys, fs) {
      if (xs.length !== ys.length) throw new CalcError("DIM MISMATCH");
      var w = expand(xs, fs);
      if (type === "lin" || type === "lina") { var L = linFit(xs, ys, w); return type === "lin" ? { eq: "y=ax+b", a: L.slope, b: L.icept, r: L.r, r2: L.r * L.r, f: function (x) { return L.slope * x + L.icept; } }
        : { eq: "y=a+bx", a: L.icept, b: L.slope, r: L.r, r2: L.r * L.r, f: function (x) { return L.icept + L.slope * x; } }; }
      if (type === "ln") { if (xs.some(function (x) { return x <= 0; })) throw new CalcError("DOMAIN"); var Ln = linFit(xs.map(Math.log), ys, w); return { eq: "y=a+b·ln(x)", a: Ln.icept, b: Ln.slope, r: Ln.r, r2: Ln.r * Ln.r, f: function (x) { return Ln.icept + Ln.slope * Math.log(x); } }; }
      if (type === "exp") { if (ys.some(function (y) { return y <= 0; })) throw new CalcError("DOMAIN"); var Le = linFit(xs, ys.map(Math.log), w), ea = Math.exp(Le.icept), eb = Math.exp(Le.slope); return { eq: "y=a·b^x", a: ea, b: eb, r: Le.r, r2: Le.r * Le.r, f: function (x) { return ea * Math.pow(eb, x); } }; }
      if (type === "pwr") { if (xs.some(function (x) { return x <= 0; }) || ys.some(function (y) { return y <= 0; })) throw new CalcError("DOMAIN"); var Lp = linFit(xs.map(Math.log), ys.map(Math.log), w), pa = Math.exp(Lp.icept), pb = Lp.slope; return { eq: "y=a·x^b", a: pa, b: pb, r: Lp.r, r2: Lp.r * Lp.r, f: function (x) { return pa * Math.pow(x, pb); } }; }
      if (type === "med") { // median-median line, the TI-84 way: three groups by x, medians of each
        var pts = []; xs.forEach(function (x, k) { for (var c = 0; c < Math.round(w[k]); c++) pts.push([x, ys[k]]); }); pts.sort(function (p, q) { return p[0] - q[0]; });
        var N = pts.length; if (N < 3) throw new CalcError("DIM MISMATCH");
        var k3 = Math.floor(N / 3), sz = N % 3 === 0 ? [k3, k3, k3] : N % 3 === 1 ? [k3, k3 + 1, k3] : [k3 + 1, k3, k3 + 1];
        var g = [pts.slice(0, sz[0]), pts.slice(sz[0], sz[0] + sz[1]), pts.slice(sz[0] + sz[1])];
        var md = function (arr) { arr = arr.slice().sort(function (p, q) { return p - q; }); var m = arr.length >> 1; return arr.length % 2 ? arr[m] : (arr[m - 1] + arr[m]) / 2; };
        var P = g.map(function (gr) { return [md(gr.map(function (p) { return p[0]; })), md(gr.map(function (p) { return p[1]; }))]; });
        if (P[2][0] === P[0][0]) throw new CalcError("DIVIDE BY 0");
        var sl = (P[2][1] - P[0][1]) / (P[2][0] - P[0][0]), bb = ((P[0][1] - sl * P[0][0]) + (P[1][1] - sl * P[1][0]) + (P[2][1] - sl * P[2][0])) / 3;
        return { eq: "y=ax+b", a: sl, b: bb, f: function (x) { return sl * x + bb; } };
      }
      var deg = { quad: 2, cubic: 3, quart: 4 }[type], n = 0; w.forEach(function (f) { n += f; });
      if (n < deg + 1) throw new CalcError("DIM MISMATCH");
      var M = [], v = [];
      for (var i = 0; i <= deg; i++) { M.push([]); v.push(0); for (var j = 0; j <= deg; j++) M[i].push(0); }
      xs.forEach(function (x, k) { for (var i = 0; i <= deg; i++) { v[i] += w[k] * ys[k] * Math.pow(x, deg - i); for (var j = 0; j <= deg; j++) M[i][j] += w[k] * Math.pow(x, 2 * deg - i - j); } });
      var co = solveLin(M, v), fn = function (x) { var y = 0; co.forEach(function (c) { y = y * x + c; }); return y; };
      var my = 0; xs.forEach(function (x, k) { my += w[k] * ys[k]; }); my /= n;
      var sse = 0, sst = 0; xs.forEach(function (x, k) { sse += w[k] * Math.pow(ys[k] - fn(x), 2); sst += w[k] * Math.pow(ys[k] - my, 2); });
      var names = "abcde".split(""), out = { eq: ["y=ax²+bx+c", "y=ax³+bx²+cx+d", "y=ax⁴+bx³+cx²+dx+e"][deg - 2], R2: sst ? 1 - sse / sst : 1, f: fn };
      var big = Math.max.apply(null, co.map(Math.abs)); co.forEach(function (c, k) { out[names[k]] = Math.abs(c) < 1e-12 * big ? 0 : c; });
      return out;
    }
    return { oneVar: oneVar, twoVar: twoVar, regress: regress };
  })();

  // ---------- evaluation ----------
  var DEG = Math.PI / 180;
  function run(tree, ctx) {
    var angle = ctx.mode && ctx.mode.angle === "deg" ? "deg" : "rad";
    var complexOk = ctx.mode && ctx.mode.cplx && ctx.mode.cplx !== "real";
    var hint = null;
    var toRad = function (x) { return angle === "deg" ? x * DEG : x; }, fromRad = function (x) { return angle === "deg" ? x / DEG : x; };
    function real(v, at) { if (isC(v)) err("DATA TYPE", at); return v; }
    function int(v, at) { v = real(v, at); if (!Number.isInteger(v)) err("DOMAIN", at); return v; }
    function check(v) {
      if (Array.isArray(v)) return v.map(check);
      if (isM(v)) return M(v.mat.map(function (r) { return r.map(check); }));
      if (isC(v)) { if (!isFinite(v.re) || !isFinite(v.im)) err(isNaN(v.re) || isNaN(v.im) ? "DOMAIN" : "OVERFLOW"); if (Math.abs(v.im) < 1e-13 * Math.abs(v.re)) return v.re; return v; }
      if (isNaN(v)) err("DOMAIN"); if (!isFinite(v) || Math.abs(v) >= 1e100) err("OVERFLOW"); return v;
    }
    function tidyTrig(v) { return Math.abs(v) < 1e-13 ? 0 : v; }
    function powR(a, b) {
      if (a === 0 && b === 0) err("DOMAIN");
      if (a === 0 && b < 0) err("DIVIDE BY 0");
      if (a < 0 && !Number.isInteger(b)) {
        var f = toFrac(b, 999); // odd roots of negatives stay real: (−8)^(1/3) = −2
        if (f && Math.abs(f.d) % 2 === 1) return (Math.abs(f.n) % 2 ? -1 : 1) * Math.pow(-a, b);
        if (complexOk) return cExp(cMul(b, cLn(a)));
        err("NONREAL ANS");
      }
      return Math.pow(a, b);
    }
    function pow(a, b) {
      if (!isC(a) && !isC(b)) return powR(a, b);
      if (!isC(b) && Number.isInteger(b) && Math.abs(b) <= 64) { var r = 1, x = b < 0 ? cDiv(1, a) : a; for (var k = 0; k < Math.abs(b); k++) r = cMul(r, x); return r; }
      if (re(a) === 0 && im(a) === 0) return 0;
      return cExp(cMul(b, cLn(a)));
    }
    function sqrt(v) {
      if (isC(v)) return pow(v, 0.5);
      if (v < 0) { if (complexOk) return C(0, Math.sqrt(-v)); err("NONREAL ANS"); }
      return Math.sqrt(v);
    }
    function lnF(v, base) {
      if (!isC(v) && v === 0) err("DOMAIN");
      if (!isC(v) && v < 0 && !complexOk) err("NONREAL ANS");
      var r = !isC(v) && v > 0 ? Math.log(v) : cLn(v);
      return base ? cDiv(r, Math.log(base)) : r;
    }
    function fact(n) {
      n = real(n); if (n < 0 || !Number.isInteger(n)) err("DOMAIN"); if (n > 69) err("OVERFLOW");
      var p = 1; for (var k = 2; k <= n; k++) p *= k; return p;
    }
    function withVar(name, val, fn) { var old = ctx.vars[name]; ctx.vars[name] = val; try { return fn(); } finally { if (old === undefined) delete ctx.vars[name]; else ctx.vars[name] = old; } }
    function varName(node, at) { if (!node || node.t !== "var") err("SYNTAX", at); return node.n; }
    function call(n) {
      var f = n.f, A = n.args, at = n.at, v = function (k) { if (!A[k]) err("ARGUMENT", at); return ev(A[k]); };
      var need = function (lo, hi) { if (A.length < lo || A.length > (hi || lo)) err("ARGUMENT", at); };
      var list = function (k) { var x = v(k); if (!Array.isArray(x)) err("DATA TYPE", at); return x; };
      if (ELEM[f] && A.length) { // functions of one number work on each item of a list
        var vals = A.map(ev);
        if (vals.some(Array.isArray)) {
          var len = -1; vals.forEach(function (x) { if (Array.isArray(x)) { if (len >= 0 && x.length !== len) err("DIM MISMATCH", at); len = x.length; } });
          var out = []; for (var q = 0; q < len; q++) out.push(call({ f: f, at: at, args: vals.map(function (x) { return { t: "num", v: Array.isArray(x) ? x[q] : x }; }) }));
          return out;
        }
        A = vals.map(function (x) { return { t: "num", v: x }; });
      }
      switch (f) {
        case "sin(": need(1); return tidyTrig(Math.sin(toRad(real(v(0), at))));
        case "cos(": need(1); return tidyTrig(Math.cos(toRad(real(v(0), at))));
        case "tan(": { need(1); var x = real(v(0), at), c = tidyTrig(Math.cos(toRad(x))); if (c === 0) err("DOMAIN", at); return tidyTrig(Math.sin(toRad(x))) / c; }
        case "sin⁻¹(": case "cos⁻¹(": { need(1); var y = real(v(0), at); if (Math.abs(y) > 1) err("DOMAIN", at); return fromRad(f === "sin⁻¹(" ? Math.asin(y) : Math.acos(y)); }
        case "tan⁻¹(": need(1); return fromRad(Math.atan(real(v(0), at)));
        case "sinh(": need(1); return Math.sinh(real(v(0), at));
        case "cosh(": need(1); return Math.cosh(real(v(0), at));
        case "tanh(": need(1); return Math.tanh(real(v(0), at));
        case "sinh⁻¹(": need(1); return Math.asinh(real(v(0), at));
        case "cosh⁻¹(": { need(1); var ch = real(v(0), at); if (ch < 1) err("DOMAIN", at); return Math.acosh(ch); }
        case "tanh⁻¹(": { need(1); var th = real(v(0), at); if (Math.abs(th) >= 1) err("DOMAIN", at); return Math.atanh(th); }
        case "log(": need(1, 2); return A.length === 2 ? lnF(v(0), real(v(1), at)) : cDiv(lnF(v(0)), Math.LN10);
        case "logBASE(": { need(2); var bs = real(v(1), at); if (bs <= 0 || bs === 1) err("DOMAIN", at); return lnF(v(0), bs); }
        case "ln(": need(1); return lnF(v(0));
        case "10^(": need(1); return pow(10, v(0));
        case "e^(": need(1); { var ex = v(0); return isC(ex) ? cExp(ex) : Math.exp(ex); }
        case "√(": need(1); return sqrt(v(0));
        case "³√(": need(1); return Math.cbrt(real(v(0), at));
        case "abs(": need(1); return cAbs(v(0));
        case "round(": { need(1, 2); var rv = real(v(0), at), d = A.length > 1 ? int(v(1), at) : 9; if (d < 0 || d > 9) err("DOMAIN", at); var m = Math.pow(10, d); return Math.sign(rv) * Math.round(Math.abs(rv) * m + 1e-9) / m; }
        case "iPart(": need(1); return Math.trunc(real(v(0), at));
        case "fPart(": { need(1); var fv = real(v(0), at); return fv - Math.trunc(fv); }
        case "int(": need(1); return Math.floor(real(v(0), at) + 1e-12 * 0);
        case "min(": case "max(": {
          need(1, 2); var m0 = v(0);
          if (A.length === 1) { if (!Array.isArray(m0)) err("DATA TYPE", at); return (f === "min(" ? Math.min : Math.max).apply(null, m0.map(function (x) { return real(x, at); })); }
          var m1 = v(1); return lift2(m0, m1, function (a, b) { return (f === "min(" ? Math.min : Math.max)(real(a, at), real(b, at)); });
        }
        case "dim(": { need(1); var dv = v(0); if (isM(dv)) return mdim(dv); if (!Array.isArray(dv)) err("DATA TYPE", at); return dv.length; }
        case "ANOVA(": { // one-way analysis of variance on 2 to 20 lists
          if (A.length < 2 || A.length > 20) err("ARGUMENT", at);
          var groups = A.map(function (_, k) { return list(k).map(function (x) { return real(x, at); }); }), Nn = 0, tot = 0;
          groups.forEach(function (g) { if (!g.length) err("INVALID DIM", at); Nn += g.length; g.forEach(function (x) { tot += x; }); });
          var GM = tot / Nn, ssf = 0, sse = 0;
          groups.forEach(function (g) { var m = g.reduce(function (a, b) { return a + b; }, 0) / g.length; ssf += g.length * (m - GM) * (m - GM); g.forEach(function (x) { sse += (x - m) * (x - m); }); });
          var dff = groups.length - 1, dfe = Nn - groups.length; if (dfe < 1) err("DIVIDE BY 0", at);
          var msf = ssf / dff, mse = sse / dfe, Fa = mse ? msf / mse : Infinity;
          ctx.extra = { F: Fa, p: isFinite(Fa) ? 1 - DIST.fCdf(Fa, dff, dfe) : 0, dff: dff, ssf: ssf, msf: msf, dfe: dfe, sse: sse, mse: mse, sxp: Math.sqrt(mse) };
          hint = "anova"; return Fa;
        }
        case "det(": { need(1); var dm = v(0); if (!isM(dm)) err("DATA TYPE", at); return det(dm); }
        case "identity(": { need(1); var idn = int(v(0), at); if (idn < 1 || idn > 99) err("INVALID DIM", at); return ident(idn); }
        case "ref(": case "rref(": { need(1); var rm = v(0); if (!isM(rm)) err("DATA TYPE", at); return rrefM(rm, f === "rref(").m; }
        case "randM(": { need(2); var rr2 = int(v(0), at), cc2 = int(v(1), at); if (rr2 < 1 || cc2 < 1 || rr2 > 99 || cc2 > 99) err("INVALID DIM", at); var out2 = []; for (var i2 = 0; i2 < rr2; i2++) { out2.push([]); for (var j3 = 0; j3 < cc2; j3++) out2[i2].push(Math.floor(Math.random() * 19) - 9); } return M(out2); }
        case "rowSwap(": case "row+(": case "*row(": case "*row+(": {
          var sc = f === "*row(" || f === "*row+(" ? v(0) : null, mm2 = v(sc != null ? 1 : 0); if (!isM(mm2)) err("DATA TYPE", at);
          var base = sc != null ? 2 : 1, ri1 = int(v(base), at), ri2 = f === "*row(" ? 0 : int(v(base + 1), at), Rw = mm2.mat.map(function (r) { return r.slice(); }), nr = Rw.length;
          need(f === "*row(" ? 3 : f === "*row+(" ? 4 : 3);
          if (ri1 < 1 || ri1 > nr || (f !== "*row(" && (ri2 < 1 || ri2 > nr))) err("INVALID DIM", at);
          if (f === "rowSwap(") { var tmp = Rw[ri1 - 1]; Rw[ri1 - 1] = Rw[ri2 - 1]; Rw[ri2 - 1] = tmp; }
          else if (f === "row+(") Rw[ri2 - 1] = Rw[ri2 - 1].map(function (x, j) { return cAdd(x, Rw[ri1 - 1][j]); });
          else if (f === "*row(") Rw[ri1 - 1] = Rw[ri1 - 1].map(function (x) { return cMul(sc, x); });
          else Rw[ri2 - 1] = Rw[ri2 - 1].map(function (x, j) { return cAdd(x, cMul(sc, Rw[ri1 - 1][j])); });
          return M(Rw);
        }
        case "sum(": case "prod(": { need(1, 3); var sl = list(0), a1 = A.length > 1 ? int(v(1), at) : 1, b1 = A.length > 2 ? int(v(2), at) : sl.length; if (a1 < 1 || b1 > sl.length) err("INVALID DIM", at);
          var acc = f === "sum(" ? 0 : 1; for (var q2 = a1 - 1; q2 < b1; q2++) acc = f === "sum(" ? cAdd(acc, sl[q2]) : cMul(acc, sl[q2]); return acc; }
        case "mean(": case "median(": case "stdDev(": case "variance(": {
          need(1, 2); var xs = list(0).map(function (x) { return real(x, at); }), fq = A.length > 1 ? list(1).map(function (x) { return real(x, at); }) : null;
          var st = STAT.oneVar(xs, fq);
          if (f === "mean(") return st.mean; if (f === "median(") return st.med;
          if (st.n < 2) err("DIVIDE BY 0", at); return f === "stdDev(" ? st.Sx : st.Sx * st.Sx;
        }
        case "seq(": {
          need(4, 5); var qv = varName(A[1], at), s0 = real(v(2), at), s1 = real(v(3), at), stp = A.length > 4 ? real(v(4), at) : 1;
          if (stp === 0 || (s1 - s0) / stp > 999) err("INVALID DIM", at);
          var res = []; for (var x = s0; stp > 0 ? x <= s1 + 1e-12 : x >= s1 - 1e-12; x += stp) { var xx = Number(x.toPrecision(12)); res.push(withVar(qv, xx, function () { return ev(A[0]); })); }
          return res;
        }
        case "cumSum(": { need(1); var cs = 0; return list(0).map(function (x) { cs = cAdd(cs, x); return cs; }); }
        case "ΔList(": { need(1); var dl = list(0); if (dl.length < 2) err("INVALID DIM", at); return dl.slice(1).map(function (x, k) { return cSub(x, dl[k]); }); }
        case "augment(": { need(2); var g0 = v(0), g1 = v(1);
          if (isM(g0) && isM(g1)) { if (g0.mat.length !== g1.mat.length) err("DIM MISMATCH", at); return M(g0.mat.map(function (r, i) { return r.concat(g1.mat[i]); })); }
          if (!Array.isArray(g0) || !Array.isArray(g1)) err("DATA TYPE", at); return g0.concat(g1); }
        case "SortA(": case "SortD(": {
          need(1); var nm = A[0].t === "list" && !A[0].ix ? A[0].n : null; if (!nm) err("SYNTAX", at);
          var srt = list(0).map(function (x) { return real(x, at); }).sort(function (a, b) { return f === "SortA(" ? a - b : b - a; }); ctx.lists[nm] = srt; hint = "done"; return 0;
        }
        case "normalpdf(": { need(1, 3); var mu = A.length > 1 ? real(v(1), at) : 0, sg = A.length > 2 ? real(v(2), at) : 1; if (sg <= 0) err("DOMAIN", at); return DIST.normPdf(real(v(0), at), mu, sg); }
        case "normalcdf(": { need(2, 4); var mu2 = A.length > 2 ? real(v(2), at) : 0, sg2 = A.length > 3 ? real(v(3), at) : 1; if (sg2 <= 0) err("DOMAIN", at);
          return DIST.normCdf(real(v(0), at), real(v(1), at), mu2, sg2); }
        case "invNorm(": { need(1, 3); var ar = real(v(0), at), mu3 = A.length > 1 ? real(v(1), at) : 0, sg3 = A.length > 2 ? real(v(2), at) : 1; if (ar <= 0 || ar >= 1 || sg3 <= 0) err("DOMAIN", at); return mu3 + sg3 * DIST.invNorm(ar); }
        case "invT(": { need(2); var at2 = real(v(0), at), df0 = real(v(1), at); if (at2 <= 0 || at2 >= 1 || df0 <= 0) err("DOMAIN", at); return DIST.invT(at2, df0); }
        case "tpdf(": { need(2); var dft = real(v(1), at); if (dft <= 0) err("DOMAIN", at); return DIST.tPdf(real(v(0), at), dft); }
        case "tcdf(": { need(3); var dft2 = real(v(2), at); if (dft2 <= 0) err("DOMAIN", at); return DIST.tCdf(real(v(1), at), dft2) - DIST.tCdf(real(v(0), at), dft2); }
        case "χ²pdf(": { need(2); var dfc = real(v(1), at); if (dfc <= 0) err("DOMAIN", at); return DIST.chiPdf(real(v(0), at), dfc); }
        case "χ²cdf(": { need(3); var dfc2 = real(v(2), at); if (dfc2 <= 0) err("DOMAIN", at); return DIST.chiCdf(real(v(1), at), dfc2) - DIST.chiCdf(real(v(0), at), dfc2); }
        case "Fpdf(": { need(3); var d1 = real(v(1), at), d2 = real(v(2), at); if (d1 <= 0 || d2 <= 0) err("DOMAIN", at); return DIST.fPdf(real(v(0), at), d1, d2); }
        case "Fcdf(": { need(4); var e1 = real(v(2), at), e2 = real(v(3), at); if (e1 <= 0 || e2 <= 0) err("DOMAIN", at); return DIST.fCdf(real(v(1), at), e1, e2) - DIST.fCdf(real(v(0), at), e1, e2); }
        case "binompdf(": case "binomcdf(": {
          need(2, 3); var bn = int(v(0), at), bp = real(v(1), at); if (bn < 0 || bp < 0 || bp > 1) err("DOMAIN", at);
          var pmf = function (k) { return Math.exp(DIST.lchoose(bn, k) + (k ? k * Math.log(bp) : 0) + (bn - k ? (bn - k) * Math.log(1 - bp) : 0)); };
          var one = function (k) { if (!Number.isInteger(k)) k = Math.floor(k); if (k < 0) return 0; if (k > bn) return f === "binomcdf(" ? 1 : 0; if (f === "binompdf(") return pmf(k); var t = 0; for (var j = 0; j <= k; j++) t += pmf(j); return Math.min(1, t); };
          if (A.length < 3) { var all = []; for (var j2 = 0; j2 <= bn && j2 <= 998; j2++) all.push(one(j2)); return all; }
          return lift1(v(2), function (k) { return one(real(k, at)); });
        }
        case "poissonpdf(": case "poissoncdf(": {
          need(2); var lam = real(v(0), at); if (lam <= 0) err("DOMAIN", at);
          var pp = function (k) { return Math.exp(-lam + k * Math.log(lam) - DIST.lgamma(k + 1)); };
          return lift1(v(1), function (k) { k = Math.floor(real(k, at)); if (k < 0) return 0; if (f === "poissonpdf(") return pp(k); var t = 0; for (var j = 0; j <= k; j++) t += pp(j); return Math.min(1, t); });
        }
        case "geometpdf(": case "geometcdf(": {
          need(2); var gp = real(v(0), at); if (gp <= 0 || gp > 1) err("DOMAIN", at);
          return lift1(v(1), function (k) { k = real(k, at); if (k < 1 || !Number.isInteger(k)) err("DOMAIN", at); return f === "geometpdf(" ? gp * Math.pow(1 - gp, k - 1) : 1 - Math.pow(1 - gp, k); });
        }
        case "lcm(": case "gcd(": {
          need(2); var a = int(v(0), at), b = int(v(1), at); if (a < 0 || b < 0 || a > 1e12 || b > 1e12) err("DOMAIN", at);
          var g = function (x, y) { while (y) { var t = y; y = x % y; x = t; } return x; }, gg = g(a, b);
          return f === "gcd(" ? gg : gg === 0 ? 0 : a / gg * b;
        }
        case "remainder(": { need(2); var ra = int(v(0), at), rb = int(v(1), at); if (rb === 0) err("DIVIDE BY 0", at); if (ra < 0 || rb < 0) err("DOMAIN", at); return ra % rb; }
        case "randInt(": { need(2); var lo = int(v(0), at), hi = int(v(1), at); if (lo > hi) { var t = lo; lo = hi; hi = t; } return lo + Math.floor(Math.random() * (hi - lo + 1)); }
        case "real(": need(1); return re(v(0));
        case "imag(": need(1); return im(v(0));
        case "conj(": { need(1); var cv = v(0); return C(re(cv), -im(cv)); }
        case "angle(": need(1); return fromRad(cArg(v(0)));
        case "P►Rx(": need(2); return tidyTrig(real(v(0), at) * Math.cos(toRad(real(v(1), at))));
        case "P►Ry(": need(2); return tidyTrig(real(v(0), at) * Math.sin(toRad(real(v(1), at))));
        case "R►Pr(": need(2); return Math.hypot(real(v(0), at), real(v(1), at));
        case "R►Pθ(": need(2); return fromRad(Math.atan2(real(v(1), at), real(v(0), at)));
        case "not(": need(1); return real(v(0), at) === 0 ? 1 : 0;
        case "nDeriv(": { // symmetric difference, as on the TI-84: (f(x+h) − f(x−h)) / 2h, h = 0.001
          need(3, 4); var nv = varName(A[1], at), x0 = real(v(2), at), h = A.length > 3 ? real(v(3), at) : 1e-3; if (h === 0) err("DOMAIN", at);
          var fx = function (x) { return real(withVar(nv, x, function () { return ev(A[0]); }), at); };
          return (fx(x0 + h) - fx(x0 - h)) / (2 * h);
        }
        case "fnInt(": {
          need(4, 5); var iv = varName(A[1], at), a0 = real(v(2), at), b0 = real(v(3), at);
          var fi = function (x) { return real(withVar(iv, x, function () { return ev(A[0]); }), at); };
          return integrate(fi, a0, b0);
        }
        case "fMin(": case "fMax(": {
          need(4, 5); var mv = varName(A[1], at), lo2 = real(v(2), at), hi2 = real(v(3), at), sgn = f === "fMin(" ? 1 : -1;
          if (lo2 >= hi2) err("DOMAIN", at);
          var fm = function (x) { return sgn * real(withVar(mv, x, function () { return ev(A[0]); }), at); };
          return golden(fm, lo2, hi2);
        }
        case "Σ(": {
          need(4); var sv = varName(A[1], at), s0 = int(v(2), at), s1 = int(v(3), at);
          if (s1 - s0 > 100000) err("DOMAIN", at);
          var sum = 0; for (var k = s0; k <= s1; k++) sum = cAdd(sum, withVar(sv, k, function () { return ev(A[0]); }));
          return sum;
        }
      }
      err("SYNTAX", at);
    }
    function ev(n) {
      switch (n.t) {
        case "num": return n.v;
        case "group": return ev(n.a);
        case "var": return ctx.vars[n.n] !== undefined ? ctx.vars[n.n] : 0;
        case "const": return n.n === "π" ? Math.PI : n.n === "e" ? Math.E : C(0, 1);
        case "ans": return ctx.ans !== undefined ? ctx.ans : 0;
        case "yfn": {
          var tree2 = ctx.funcs && ctx.funcs[n.n]; if (!tree2) err("UNDEFINED", n.at);
          ctx.depth = (ctx.depth || 0) + 1; if (ctx.depth > 12) { ctx.depth = 0; err("INVALID", n.at); }
          try { return n.arg ? withVar("X", real(ev(n.arg), n.at), function () { return ev(tree2); }) : ev(tree2); } finally { ctx.depth--; }
        }
        case "rand": return Math.random();
        case "neg": { var a = ev(n.a); var ng = function (x) { return isC(x) ? C(-x.re, -x.im) : -x; }; return isM(a) ? mmap(a, ng) : lift1(a, ng); }
        case "frac": return check(lift2(ev(n.a), ev(n.b), cDiv));
        case "mlit": {
          var rr = n.rows.map(function (r) { return r.map(function (it) { var x = ev(it); if (Array.isArray(x) || isM(x)) err("DATA TYPE", n.at); return x; }); });
          if (rr.some(function (r) { return r.length !== rr[0].length; })) err("INVALID DIM", n.at); return M(rr);
        }
        case "mat": {
          var mm = ctx.mats && ctx.mats[n.n]; if (!mm) err("UNDEFINED", n.at);
          if (!n.ix) return M(mm.map(function (r) { return r.slice(); }));
          if (n.ix.length !== 2) err("SYNTAX", n.at);
          var ri = int(ev(n.ix[0]), n.at), ci = int(ev(n.ix[1]), n.at); if (ri < 1 || ci < 1 || ri > mm.length || ci > mm[0].length) err("INVALID DIM", n.at); return mm[ri - 1][ci - 1];
        }
        case "lit": { var arr = n.items.map(function (it) { var v = ev(it); if (Array.isArray(v)) err("DATA TYPE", n.at); return v; }); if (arr.length > 999) err("INVALID DIM", n.at); return arr; }
        case "list": {
          var L = ctx.lists && ctx.lists[n.n]; if (!L || !L.length) err("INVALID DIM", n.at);
          if (!n.ix) return L.slice();
          var k = int(ev(n.ix), n.at); if (k < 1 || k > L.length) err("INVALID DIM", n.at); return L[k - 1];
        }
        case "call": return check(call(n));
        case "conv": {
          var cv = ev(n.a);
          hint = n.op === "►F◄►D" ? (hint === "frac" ? "dec" : hint === "dec" ? "frac" : "toggle") : n.op === "►n/d◄►Un/d" ? "mixtoggle" : { "►Frac": "frac", "►Dec": "dec", "►DMS": "dms", "►Rect": "rect", "►Polar": "polar" }[n.op];
          return cv;
        }
        case "store": { var sv = ev(n.a); if (MS.indexOf(n.n) >= 0) { if (!isM(sv)) err("DATA TYPE"); ctx.mats = ctx.mats || {}; ctx.mats[n.n] = sv.mat.map(function (r) { return r.slice(); }); return sv; }
          if (isM(sv)) err("DATA TYPE"); if (LS.indexOf(n.n) >= 0) { if (!Array.isArray(sv)) err("DATA TYPE"); ctx.lists = ctx.lists || {}; ctx.lists[n.n] = sv.slice(); } else { if (Array.isArray(sv)) err("DATA TYPE"); ctx.vars[n.n] = sv; } return sv; }
        case "post": return lift1(ev(n.a), function (x) { return postop(n.op, x); });
        case "bin": { var A0 = ev(n.a), B0 = ev(n.b); return lift2(A0, B0, function (A, B) { return binop(n.op, A, B); }); }
      }
      err("SYNTAX");
    }
    function lift1(a, fn) { return Array.isArray(a) ? a.map(fn) : fn(a); }
    // ---------- matrices ----------
    function mdim(a) { return [a.mat.length, a.mat[0].length]; }
    function mmap(a, fn) { return M(a.mat.map(function (r) { return r.map(fn); })); }
    function mmul(a, b) {
      var A = a.mat, B = b.mat; if (A[0].length !== B.length) err("DIM MISMATCH");
      return M(A.map(function (r) { return B[0].map(function (_, j) { var s = 0; for (var k = 0; k < B.length; k++) s = cAdd(s, cMul(r[k], B[k][j])); return s; }); }));
    }
    function ident(n) { var r = []; for (var i = 0; i < n; i++) { r.push([]); for (var j = 0; j < n; j++) r[i].push(i === j ? 1 : 0); } return M(r); }
    function rrefM(a, full) { // row echelon by Gauss-Jordan with partial pivoting; returns { m, det }
      var A = a.mat.map(function (r) { return r.map(function (x) { return real(x); }); }), R = A.length, Cn = A[0].length, lead = 0, det = 1;
      for (var r = 0; r < R && lead < Cn; r++, lead++) {
        var p = r; for (var k = r + 1; k < R; k++) if (Math.abs(A[k][lead]) > Math.abs(A[p][lead])) p = k;
        if (Math.abs(A[p][lead]) < 1e-13) { det = 0; r--; continue; }
        if (p !== r) { var t = A[p]; A[p] = A[r]; A[r] = t; det = -det; }
        var pv = A[r][lead]; det *= pv; A[r] = A[r].map(function (x) { return x / pv; });
        for (var k2 = full ? 0 : r + 1; k2 < R; k2++) if (k2 !== r) { var f = A[k2][lead]; if (f) A[k2] = A[k2].map(function (x, j) { return x - f * A[r][j]; }); }
      }
      A = A.map(function (row) { return row.map(function (x) { return Math.abs(x) < 1e-13 ? 0 : x; }); });
      return { m: M(A), det: det };
    }
    function det(a) { var d = mdim(a); if (d[0] !== d[1]) err("INVALID DIM"); var r = rrefM(a, false), dd = r.det; for (var i = 0; i < d[0]; i++) if (r.m.mat[i][i] === 0) return 0; return Math.abs(dd) < 1e-13 ? 0 : dd; }
    function minv(a) {
      var d = mdim(a); if (d[0] !== d[1]) err("INVALID DIM");
      var aug = M(a.mat.map(function (r, i) { return r.concat(ident(d[0]).mat[i]); })), r = rrefM(aug, true);
      for (var i = 0; i < d[0]; i++) if (Math.abs(r.m.mat[i][i] - 1) > 1e-9) err("SINGULAR MAT");
      return M(r.m.mat.map(function (row) { return row.slice(d[0]); }));
    }
    function matBin(op, A, B) {
      var am = isM(A), bm = isM(B);
      if (am && bm) {
        if (op === "×") return mmul(A, B);
        if (op === "+" || op === "−") { var da = mdim(A), db = mdim(B); if (da[0] !== db[0] || da[1] !== db[1]) err("DIM MISMATCH"); return M(A.mat.map(function (r, i) { return r.map(function (x, j) { return op === "+" ? cAdd(x, B.mat[i][j]) : cSub(x, B.mat[i][j]); }); })); }
        if (op === "=" || op === "≠") { var same = JSON.stringify(A.mat) === JSON.stringify(B.mat); return (op === "=") === same ? 1 : 0; }
        err("DATA TYPE");
      }
      if (am && op === "^") { var n = real(B); if (!Number.isInteger(n) || n < 0 || mdim(A)[0] !== mdim(A)[1]) err("DOMAIN"); var r = ident(mdim(A)[0]); for (var k = 0; k < n; k++) r = mmul(r, A); return r; }
      if (op === "×") return am ? mmap(A, function (x) { return cMul(x, B); }) : mmap(B, function (x) { return cMul(A, x); });
      if (op === "÷" && am) return mmap(A, function (x) { return cDiv(x, B); });
      err("DATA TYPE");
    }
    function lift2(a, b, fn) {
      var la = Array.isArray(a), lb = Array.isArray(b);
      if (la && lb) { if (a.length !== b.length) err("DIM MISMATCH"); return a.map(function (x, k) { return fn(x, b[k]); }); }
      if (la) return a.map(function (x) { return fn(x, b); });
      if (lb) return b.map(function (y) { return fn(a, y); });
      return fn(a, b);
    }
    function postop(op, x) {
          if (isM(x)) { if (op === "ᵀ") return M(x.mat[0].map(function (_, j) { return x.mat.map(function (r) { return r[j]; }); })); if (op === "⁻¹") return minv(x); if (op === "²") return mmul(x, x); if (op === "³") return mmul(mmul(x, x), x); err("DATA TYPE"); }
          switch (op) {
            case "ᵀ": err("DATA TYPE");
            case "²": return check(isC(x) ? cMul(x, x) : x * x);
            case "³": return check(pow(x, 3));
            case "⁻¹": return check(cDiv(1, x));
            case "!": return fact(x);
            case "°": return angle === "deg" ? real(x) : real(x) * DEG;
            case "′": return (angle === "deg" ? 1 : DEG) * real(x) / 60;
            case "″": return (angle === "deg" ? 1 : DEG) * real(x) / 3600;
            case "ʳ": return angle === "deg" ? real(x) / DEG : real(x);
          }
    }
    function binop(op, A, B) {
          if (isM(A) || isM(B)) return matBin(op, A, B);
          switch (op) {
            case "+": return check(cAdd(A, B));
            case "−": return check(cSub(A, B));
            case "×": return check(cMul(A, B));
            case "÷": return check(cDiv(A, B));
            case "^": return check(pow(A, B));
            case "ˣ√": { var rt = real(A), rad = real(B); if (rt === 0) err("DOMAIN"); if (rad < 0 && Number.isInteger(rt) && Math.abs(rt) % 2 === 1) return -Math.pow(-rad, 1 / rt); return check(pow(B, 1 / rt)); }
            case " nPr ": case " nCr ": {
              var nn = real(A), rr = real(B); if (!Number.isInteger(nn) || !Number.isInteger(rr) || nn < 0 || rr < 0) err("DOMAIN");
              if (rr > nn) return 0; var p = 1; for (var k = 0; k < rr; k++) p *= (nn - k); if (op === " nCr ") { p = 1; for (var j = 1; j <= rr; j++) p = p * (nn - rr + j) / j; p = Math.round(p); }
              return check(p);
            }
            case "=": return re(A) === re(B) && im(A) === im(B) ? 1 : 0;
            case "≠": return re(A) === re(B) && im(A) === im(B) ? 0 : 1;
            case ">": return real(A) > real(B) ? 1 : 0;
            case "≥": return real(A) >= real(B) ? 1 : 0;
            case "<": return real(A) < real(B) ? 1 : 0;
            case "≤": return real(A) <= real(B) ? 1 : 0;
            case " and ": return real(A) !== 0 && real(B) !== 0 ? 1 : 0;
            case " or ": return real(A) !== 0 || real(B) !== 0 ? 1 : 0;
            case " xor ": return (real(A) !== 0) !== (real(B) !== 0) ? 1 : 0;
          }
          err("SYNTAX");
    }
    var value = check(ev(tree));
    if ((isC(value) || Array.isArray(value) && value.some(isC)) && !tree.hasI && !complexOk) err("NONREAL ANS");
    return { value: value, hint: hint, usedFrac: hasFrac(tree), extra: ctx.extra };
  }
  function hasFrac(n) { if (!n || typeof n !== "object") return false; if (n.t === "frac") return true; return ["a", "b"].some(function (k) { return hasFrac(n[k]); }) || (n.args || []).some(hasFrac); }
  function integrate(f, a, b) { // adaptive Simpson
    if (a === b) return 0;
    function simp(a, b, fa, fm, fb) { return (b - a) / 6 * (fa + 4 * fm + fb); }
    function rec(a, b, fa, fm, fb, whole, eps, depth) {
      var m = (a + b) / 2, lm = (a + m) / 2, rm = (m + b) / 2, flm = f(lm), frm = f(rm);
      var left = simp(a, m, fa, flm, fm), right = simp(m, b, fm, frm, fb);
      if (depth <= 0 || Math.abs(left + right - whole) <= 15 * eps) return left + right + (left + right - whole) / 15;
      return rec(a, m, fa, flm, fm, left, eps / 2, depth - 1) + rec(m, b, fm, frm, fb, right, eps / 2, depth - 1);
    }
    var fa = f(a), fb = f(b), fm = f((a + b) / 2);
    var r = rec(a, b, fa, fm, fb, simp(a, b, fa, fm, fb), 1e-11, 40);
    if (!isFinite(r)) err("DOMAIN");
    return r;
  }
  function golden(f, a, b) {
    var g = (Math.sqrt(5) - 1) / 2, c = b - g * (b - a), d = a + g * (b - a), fc = f(c), fd = f(d);
    for (var k = 0; k < 200 && b - a > 1e-9; k++) {
      if (fc < fd) { b = d; d = c; fd = fc; c = b - g * (b - a); fc = f(c); } else { a = c; c = d; fc = fd; d = a + g * (b - a); fd = f(d); }
    }
    var x = (a + b) / 2, r = Math.round(x * 1e6) / 1e6; return Math.abs(r - x) < 2e-6 ? r : x;
  }

  // ---------- showing answers ----------
  // mode: { fmt: "normal"|"sci"|"eng", fix: -1 (FLOAT) or 0..9, ans: "auto"|"dec"|"frac", fracType: "n/d"|"Un/d", cplx: "real"|"a+bi"|"polar", angle }
  function numText(x, mode) {
    mode = mode || {};
    if (x === 0) return "0";
    var fix = mode.fix == null ? -1 : mode.fix, fmt = mode.fmt || "normal", neg = x < 0, ax = Number(Math.abs(x).toPrecision(10));
    var e = Math.floor(Math.log10(ax)); if (ax / Math.pow(10, e) >= 10) e++; if (ax / Math.pow(10, e) < 1) e--;
    var lead = function (s) { return (neg ? "-" : "") + s.replace(/^0(?=\.)/, ""); };
    if (fmt === "normal" && e < 10 && (e >= -3 || fix >= 0)) {
      if (fix >= 0) { var r = Number(ax.toFixed(fix)); if (r === 0 && fix < 10 && e < -fix - 1) { /* too small for FIX: show in ᴇ form */ } else return lead(r.toFixed(fix)); }
      else { var s = ax.toFixed(Math.max(0, 9 - e)).replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, ""); return lead(s); }
    }
    var ee = fmt === "eng" ? Math.floor(e / 3) * 3 : e, m = ax / Math.pow(10, ee);
    var ms = fix >= 0 ? m.toFixed(fix) : Number(m.toPrecision(10)).toString();
    return lead(ms) + "ᴇ" + ee;
  }
  function fracParts(x, mode, mixed) {
    var f = toFrac(x); if (!f) return null;
    var neg = f.n < 0, n = Math.abs(f.n), d = f.d;
    if (mixed && n > d) return { neg: neg, w: Math.floor(n / d), n: n % d, d: d };
    return { neg: neg, n: n, d: d };
  }
  // Returns { text (plain), html (MathPrint look) } for an answer.
  function show(res, mode) {
    mode = mode || {};
    if (res.hint === "done") return { text: "Done", html: "Done" };
    if (res.hint === "anova" && res.extra) {
      var x = res.extra, N = function (v) { return isFinite(v) ? numText(v, mode) : "undef"; };
      var L = ["One-way ANOVA", "F=" + N(x.F), "p=" + N(x.p), "Factor", " df=" + N(x.dff), " SS=" + N(x.ssf), " MS=" + N(x.msf), "Error", " df=" + N(x.dfe), " SS=" + N(x.sse), " MS=" + N(x.mse), "Sxp=" + N(x.sxp)];
      return { text: "F=" + N(x.F), html: L.map(function (l) { return "<div>" + esc(l).replace(/^ /, "&nbsp;&nbsp;") + "</div>"; }).join(""), block: true };
    }
    if (isM(res.value)) {
      var cells = res.value.mat.map(function (r) { return r.map(function (x) { return show({ value: x, hint: res.hint, usedFrac: res.usedFrac }, mode); }); });
      return { text: "[" + cells.map(function (r) { return "[" + r.map(function (c) { return c.text; }).join(" ") + "]"; }).join("") + "]",
        html: '<table class="mx">' + cells.map(function (r) { return "<tr>" + r.map(function (c) { return "<td>" + c.html + "</td>"; }).join("") + "</tr>"; }).join("") + "</table>" };
    }
    if (Array.isArray(res.value)) {
      var parts = res.value.map(function (x) { return show({ value: x, hint: res.hint, usedFrac: res.usedFrac }, mode); });
      return { text: "{" + parts.map(function (p) { return p.text; }).join(" ") + "}", html: "{" + parts.map(function (p) { return p.html; }).join(" ") + "}" };
    }
    var v = res.value, hint = res.hint, mp = mode.print !== "classic";
    var mixed = mode.fracType === "Un/d"; if (hint === "mixtoggle") mixed = !mixed;
    if (isC(v) || hint === "rect" || hint === "polar") {
      var polar = hint === "polar" || hint !== "rect" && mode.cplx === "polar";
      if (polar) {
        var r = cAbs(v), t = cArg(v), rt = numText(r, mode);
        if (t === 0) return { text: rt, html: esc(rt) };
        var tt = numText(t, mode); return { text: rt + "e^(" + tt + "i)", html: esc(rt) + "e<sup>" + esc(tt) + "i</sup>" };
      }
      var a = re(v), b = im(v), at = a ? numText(a, mode) : "", bt = b === 1 ? "" : b === -1 ? "-" : numText(b, mode);
      var txt = b === 0 ? numText(a, mode) : at + (at && b > 0 ? "+" : "") + bt + "i";
      return { text: txt, html: esc(txt) };
    }
    if (hint === "dms") {
      var neg = v < 0, x = Math.abs(v), dd = Math.floor(x), mm = Math.floor((x - dd) * 60), ss = Number(((x - dd) * 3600 - mm * 60).toPrecision(8));
      if (ss >= 60) { ss -= 60; mm++; } if (mm >= 60) { mm -= 60; dd++; }
      var tx = (neg ? "-" : "") + dd + "°" + mm + "′" + numText(ss, {}) + "″"; return { text: tx, html: esc(tx) };
    }
    var wantFrac = hint === "frac" || hint === "mixtoggle" || hint === "toggle" || hint !== "dec" && (mode.ans === "frac" || (mode.ans || "auto") === "auto" && res.usedFrac);
    if (wantFrac) {
      var p = fracParts(v, mode, mixed);
      if (p) {
        var sign = p.neg ? "-" : "", plain = sign + (p.w ? p.w + " " : "") + p.n + "/" + p.d;
        var html = mp ? sign + (p.w ? p.w : "") + '<span class="fr"><span>' + p.n + "</span><span>" + p.d + "</span></span>" : esc(sign + (p.w ? p.w + "ᵤ" : "") + p.n + "/" + p.d);
        return { text: plain, html: html };
      }
    }
    var t2 = numText(v, mode); return { text: t2, html: esc(t2) };
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }

  // Pretty (MathPrint) view of an entered line, for the history: fractions stacked, powers raised, roots drawn.
  function pretty(toks) {
    var out = "", i = 0;
    function grab() { // one operand after ^ or ⁄: a group in brackets, a function call, or a run of digits / a name
      var s = i, depth = 0;
      if (toks[i] === "⁻") i++;
      if (toks[i] === "(" || FUNCS.indexOf(toks[i]) >= 0) { do { if (toks[i] === "(" || FUNCS.indexOf(toks[i]) >= 0) depth++; else if (toks[i] === ")") depth--; i++; } while (i < toks.length && depth > 0); }
      else if (/^[0-9.]$/.test(toks[i] || "")) { while (/^[0-9.ᴇ]$/.test(toks[i] || "")) i++; }
      else i++;
      var part = toks.slice(s, i); if (part[0] === "(" && part[part.length - 1] === ")" && part.length > 2) part = part.slice(1, -1);
      return pretty(part);
    }
    while (i < toks.length) {
      var t = toks[i];
      if (t === "^" ) { i++; out += "<sup>" + grab() + "</sup>"; continue; }
      if (t === "⁄") { // numerator = what was just written (last operand)
        var j = out.lastIndexOf("\u0001"); var num = j >= 0 ? out.slice(j + 1) : out; out = j >= 0 ? out.slice(0, j) : "";
        i++; out += '<span class="fr"><span>' + num + "</span><span>" + grab() + "</span></span>"; continue;
      }
      if (t === "√(") { i++; var s0 = i, dep = 1; while (i < toks.length && dep) { if (toks[i] === "(" || FUNCS.indexOf(toks[i]) >= 0) dep++; else if (toks[i] === ")") dep--; i++; } var inner = toks.slice(s0, dep ? i : i - 1); out += '√<span class="ov">' + pretty(inner) + "</span>"; continue; }
      if (/^[0-9.]$/.test(t) && !/^[0-9.]$/.test(toks[i - 1] || "")) out += "\u0001"; // start of a number: a fraction can take it as its top
      else if (!/^[0-9.ᴇ]$/.test(t)) out += "\u0001";
      out += esc(t.trim() === t ? t : t); i++;
      if (t === ")") { /* a closing bracket ends a group that a fraction could take whole */ }
    }
    return out.replace(/\u0001/g, "");
  }

  // f(x) for graphs and tables: the value of a Y= tree at x (real numbers only), or NaN where it is undefined.
  function fx(tree, x, ctx) {
    var c = { vars: Object.assign({}, ctx.vars, { X: x }), ans: ctx.ans, mode: ctx.mode, funcs: ctx.funcs };
    try { var r = run(tree, c).value; return typeof r === "number" ? r : NaN; } catch (e) { return NaN; }
  }
  // ---------- STAT TESTS and intervals (AP Statistics), as the TI-84 works them out ----------
  var TESTS = (function () {
    function p2(z, alt, cdf) { var c = cdf(z); return alt === "<" ? c : alt === ">" ? 1 - c : 2 * Math.min(c, 1 - c); }
    var zc = function (z) { return DIST.normCdf(-1e99, z, 0, 1); }, tc = function (df) { return function (t) { return DIST.tCdf(t, df); }; };
    var zcrit = function (C) { return DIST.invNorm(0.5 + C / 2); }, tcrit = function (C, df) { return DIST.invT(0.5 + C / 2, df); };
    function welchDf(s1, n1, s2, n2) { var a = s1 * s1 / n1, b = s2 * s2 / n2; return (a + b) * (a + b) / (a * a / (n1 - 1) + b * b / (n2 - 1)); }
    function chiFromMats(O) { // observed matrix -> expected, χ², df
      var R = O.length, Cc = O[0].length, rs = O.map(function (r) { return r.reduce(function (a, b) { return a + b; }, 0); }), cs = O[0].map(function (_, j) { return O.reduce(function (a, r) { return a + r[j]; }, 0); }), T = rs.reduce(function (a, b) { return a + b; }, 0);
      if (R < 2 || Cc < 2 || !T) throw new CalcError("INVALID DIM");
      var E = rs.map(function (r) { return cs.map(function (c) { return r * c / T; }); }), x2 = 0;
      O.forEach(function (r, i) { r.forEach(function (o, j) { x2 += (o - E[i][j]) * (o - E[i][j]) / E[i][j]; }); });
      var df = (R - 1) * (Cc - 1); return { E: E, x2: x2, df: df, p: 1 - DIST.chiCdf(x2, df) };
    }
    return { p2: p2, zc: zc, tc: tc, zcrit: zcrit, tcrit: tcrit, welchDf: welchDf, chiFromMats: chiFromMats };
  })();

  var API = { MS: MS, TESTS: TESTS, YS: YS, LS: LS, STAT: STAT, DIST: DIST, fx: fx, integrate: function (f, a, b) { return integrate(f, a, b); }, golden: function (f, a, b) { return golden(f, a, b); }, tokenize: tokenize, parse: parse, run: run, show: show, numText: numText, toFrac: toFrac, pretty: pretty, CalcError: CalcError, FUNCS: FUNCS, CONV: CONV, endsValue: endsValue,
    // One call for tests and quick use: text in, answer text out (or "ERR:…").
    calc: function (src, ctx) {
      ctx = ctx || {}; ctx.vars = ctx.vars || {}; ctx.mode = ctx.mode || {};
      try { var r = run(parse(Array.isArray(src) ? src : tokenize(src)), ctx); ctx.ans = r.value; return show(r, ctx.mode).text; }
      catch (e) { if (e instanceof CalcError) return e.message; throw e; }
    } };
  root.SatyaCalc = API;
  if (typeof module !== "undefined" && module.exports) module.exports = API;
})(typeof window !== "undefined" ? window : globalThis);
