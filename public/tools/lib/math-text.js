/* Simple typed maths -> LaTeX, for written answers and text on the class board.
     MathText.toTex("(x+1)/(x-2) >= sqrt(pi)")  -> "\frac{x+1}{x-2}\ge \sqrt{\pi }"
     MathText.html("Let u = x^2")               -> HTML: words as words, maths drawn with KaTeX (plain text if KaTeX is missing)
     MathText.boardLine(line)                   -> LaTeX for one line of board text, or null when the line is just words
   Real LaTeX (\frac{1}{2}, $x^2$) also works. The student's own typing is never changed: this only draws it. */
(function (root) {
  var FN = /^(sin|cos|tan|sec|csc|cot|arcsin|arccos|arctan|sinh|cosh|tanh|ln|log|exp|lim|max|min|det|gcd)$/;
  var GREEK = /^(alpha|beta|gamma|delta|epsilon|zeta|eta|theta|kappa|lambda|mu|nu|xi|pi|rho|sigma|tau|phi|chi|psi|omega|Gamma|Delta|Theta|Lambda|Sigma|Phi|Psi|Omega)$/;
  var NAMED = { inf: "\\infty ", infinity: "\\infty ", infty: "\\infty ", integral: "\\int ", int: "\\int ", sum: "\\sum " };
  var SHORT = /^(is|of|so|to|at|in|if|or|by|we|as|on|an|it|be|no|do|up|my|he)$/i; // two-letter words; other pairs (dx, xy) are maths
  var OPS = [["<->", "\\leftrightarrow "], ["->", "\\to "], ["=>", "\\Rightarrow "], ["<=", "\\le "], [">=", "\\ge "], ["!=", "\\ne "], ["+-", "\\pm "], ["~=", "\\approx "], ["*", "\\cdot "], ["×", "\\times "], ["÷", "\\div "], ["·", "\\cdot "],
    ["≤", "\\le "], ["≥", "\\ge "], ["≠", "\\ne "], ["±", "\\pm "], ["→", "\\to "], ["≈", "\\approx "], ["∞", "\\infty "], ["∫", "\\int "], ["Σ", "\\sum "], ["π", "\\pi "], ["θ", "\\theta "], ["%", "\\%"], ["#", "\\#"], ["&", "\\&"], ["~", "\\sim "]];

  // Reads s into pieces: { k: "word" | "sp" | "op" | "atom" | "punct", tex, raw }
  function read(s, i, close) {
    var out = [];
    function atomAt(j) { // one thing after ^, _ or /
      while (s[j] === " ") j++;
      var sign = "";
      if (s[j] === "-" || s[j] === "+") { sign = s[j]; j++; }
      var n = /^\d+(\.\d+)?/.exec(s.slice(j));
      if (n) return { tex: sign + n[0], i: j + n[0].length };
      var w = /^[A-Za-z]+/.exec(s.slice(j));
      if (w && !FN.test(w[0]) && !GREEK.test(w[0]) && !NAMED[w[0]] && !/^(sqrt|cbrt|abs)$/.test(w[0]) && !/^d[a-z]$/.test(w[0])) return { tex: sign + w[0][0], i: j + 1 };
      var r = one(j); return r ? { tex: sign + (r.inner != null ? r.inner : r.tex), i: r.i } : { tex: sign, i: j };
    }
    function group(j, end) { var r = read(s, j + 1, end); return { inner: join(r.out), i: r.i, closed: r.closed }; }
    function one(j) { // a single piece starting at j
      var c = s[j], m, g;
      if (c === undefined) return null;
      if (c === "\\") {
        m = /^\\([A-Za-z]+|.)/.exec(s.slice(j)); if (!m) return { k: "op", tex: "\\backslash ", i: j + 1 };
        j += m[0].length;
        if (/^(text|textbf|textit|mathrm|mathbf|operatorname|begin|end|color)$/.test(m[1])) {
          var v = /^\s*\{([^{}]*)\}/.exec(s.slice(j));
          if (v) { j += v[0].length;
            if (/^text/.test(m[1]) && /\\[A-Za-z]/.test(v[1])) return { k: "atom", tex: join(read(v[1], 0, "").out), i: j }; // \text{\Theta, r}: the commands inside must be drawn too
            return { k: "atom", tex: m[0] + "{" + v[1] + "}", i: j }; }
        }
        return { k: "atom", tex: /[A-Za-z]$/.test(m[0]) ? m[0] + " " : m[0], i: j };
      }
      if (c === "{") { g = group(j, "}"); return { k: "atom", tex: "{" + g.inner + "}", inner: g.inner, i: g.i }; }
      if (c === "(") { g = group(j, ")"); return g.closed ? { k: "atom", tex: "\\left(" + g.inner + "\\right)", inner: g.inner, i: g.i } : { k: "op", tex: "(", i: j + 1 }; }
      if (c === "[" && s[j + 1] === "[") {
        m = /^\[\s*\[[^\[\]]*\](\s*,\s*\[[^\[\]]*\])*\s*\]/.exec(s.slice(j));
        if (m) return { k: "atom", tex: "\\begin{bmatrix}" + m[0].slice(1, -1).match(/\[[^\[\]]*\]/g).map(function (r) { return r.slice(1, -1).split(",").map(function (x) { return join(read(x.trim(), 0, "").out); }).join(" & "); }).join("\\\\") + "\\end{bmatrix}", i: j + m[0].length };
      }
      if (c === "√") { g = s[j + 1] === "(" ? group(j + 1, ")") : null; if (g && g.closed) return { k: "atom", tex: "\\sqrt{" + g.inner + "}", i: g.i }; g = atomAt(j + 1); return { k: "atom", tex: "\\sqrt{" + g.tex + "}", i: g.i }; }
      m = /^(\d+(\.\d+)?|\.\d+)/.exec(s.slice(j)); if (m) return { k: "atom", tex: m[0], i: j + m[0].length };
      m = /^[A-Za-z]+(['’][a-z]+)?/.exec(s.slice(j));
      if (m) {
        var w = m[0], e = j + w.length;
        if (/^(sqrt|cbrt|abs)$/.test(w) && s[e] === "(") { g = group(e, ")"); if (g.closed) return { k: "atom", tex: w === "abs" ? "\\left|" + g.inner + "\\right|" : (w === "cbrt" ? "\\sqrt[3]{" : "\\sqrt{") + g.inner + "}", i: g.i }; }
        if (FN.test(w)) return { k: "atom", fn: true, tex: "\\" + w + " ", i: e };
        if (GREEK.test(w)) return { k: "atom", tex: "\\" + w + " ", i: e };
        if (NAMED[w]) return { k: "atom", fn: true, tex: NAMED[w], i: e };
        if ((w.length > 2 && /[aeiouy]/i.test(w) && !/^(.)d\1$/.test(w)) || SHORT.test(w)) return { k: "word", tex: "\\text{" + w + "}", raw: w, i: e };
        return { k: "atom", tex: w, one: w.length === 1 ? w : "", i: e };
      }
      for (var o = 0; o < OPS.length; o++) if (s.substr(j, OPS[o][0].length) === OPS[o][0]) return { k: "op", tex: OPS[o][1], i: j + OPS[o][0].length };
      if (/[.,;:?!"]/.test(c)) return { k: "punct", tex: c === '"' ? "\\text{\"}" : c, raw: c, i: j + 1 };
      if (c === "$") return { k: "op", tex: "\\$", i: j + 1 };
      if (c === "}") return { k: "op", tex: "\\}", i: j + 1 };
      if (/[^\x00-\x7f]/.test(c)) { m = /^[^\x00-\x7f]+/.exec(s.slice(j)); return { k: "word", tex: "\\text{" + m[0] + "}", raw: m[0], i: j + m[0].length }; }
      return { k: c === "'" || c === "!" ? "atom" : "op", tex: c, i: j + 1 };
    }
    while (i < s.length) {
      var c = s[i];
      if (close && c === close) return { out: out, i: i + 1, closed: true };
      if (/\s/.test(c)) { out.push({ k: "sp", tex: " ", raw: " " }); while (/\s/.test(s[i] || "")) i++; continue; }
      if ((c === "^" || c === "_") && i + 1 < s.length) { var a = atomAt(i + 1), t = c + "{" + a.tex + "}", last = out[out.length - 1]; i = a.i;
        if (last && last.k === "atom") { last.tex += t; last.inner = null; last.one = ""; } else out.push({ k: "atom", tex: "{}" + t }); continue; }
      if (c === "/" && s[i + 1] !== "/" && out.length && s[i + 1] && !/\s/.test(s[i + 1])) {
        var k = out.length; while (k > 0 && out[k - 1].k === "atom") k--; while (k < out.length && out[k].fn && k === out.length - 1) k++; // everything joined on, like 2x in 2x/3
        if (k < out.length) { var top = out.splice(k), num = top.length === 1 && top[0].inner != null ? top[0].inner : join(top), d = one(i + 1);
          if (d && d.k !== "op" && d.k !== "punct") { i = d.i; var den = d.inner != null ? d.inner : d.tex;
            if ((s[i] === "^" || s[i] === "_") && i + 1 < s.length) { var x = atomAt(i + 1); den = d.tex + s[i] + "{" + x.tex + "}"; i = x.i; }
            if (d.fn && s[i] === "(") { var ar = one(i); if (ar) { den += ar.tex; i = ar.i; } }
            out.push({ k: "atom", tex: "\\frac{" + num + "}{" + den + "}" }); continue; }
          out = out.concat(top); }
      }
      var p = one(i); if (!p) break; i = p.i; out.push(p);
    }
    return { out: out, i: i, closed: false };
  }
  function join(list) { // words keep the spaces around them; TeX does its own spacing between maths
    return list.map(function (p, i) { if (p.k !== "sp") return p.tex; var a = list[i - 1], b = list[i + 1]; return (a && (a.k === "word" || a.k === "punct")) || (b && b.k === "word") ? "\\ " : " "; }).join("");
  }
  function pieces(line) { // "a" and "I" next to a word are words
    var L = read(line, 0, "").out;
    L.forEach(function (p, i) { if ((p.one === "a" || p.one === "A" || p.one === "I") && L[i + 1] && L[i + 1].k === "sp" && L[i + 2] && L[i + 2].k === "word" && (!i || (L[i - 2] && L[i - 2].k === "word"))) { p.k = "word"; p.raw = p.one; p.tex = "\\text{" + p.one + "}"; } });
    return L;
  }
  function toTex(line) { if (/\\begin\{/.test(line)) return String(line); // a full LaTeX block is used as it is
    return join(pieces(String(line))); }
  // \( \), \[ \] and $$ $$ are the same as $ $; \text{…} that hides commands is opened up.
  function dollars(s) { return String(s).replace(/\\\(|\\\)|\\\[|\\\]/g, "$").replace(/\$\$/g, "$"); }
  function fixTex(t) { return t.replace(/\\text\{([^{}]*\\[A-Za-z][^{}]*)\}/g, function (_, x) { return "{" + toTex(x) + "}"; }); }
  function boardLine(line, maths) {
    line = dollars(line);
    if (/\$[^$]+\$/.test(line)) return line.split("$").map(function (p, i) { return i % 2 ? fixTex(p) : p ? "\\text{" + p.replace(/[\\{}]/g, "").replace(/[%&#_^]/g, "\\$&") + "}" : ""; }).join("");
    return maths || /\\[A-Za-z]{2,}/.test(line) || /[A-Za-z0-9)\]}]\^[\w({\-]/.test(line) ? toTex(line.replace(/\$/g, "")) : null;
  }
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); };
  function draw(tex, plain) {
    if (!root.katex) return esc(plain);
    try { return root.katex.renderToString(tex, { throwOnError: true }); } catch (e) { return esc(plain); }
  }
  function lineHtml(line) {
    line = dollars(line);
    if (/\$[^$]+\$/.test(line)) return line.split("$").map(function (p, i) { return i % 2 ? draw(fixTex(p), p) : esc(p); }).join("");
    if (/\\begin\{/.test(line)) return draw(line, line);
    var L = pieces(line), out = "", run = [];
    var flush = function () { if (!run.length) return; var tail = ""; while (run.length && run[run.length - 1].k === "sp") { run.pop(); tail = " "; } if (run.length) out += draw(join(run), join(run)); out += tail; run = []; };
    L.forEach(function (p) { if (p.k === "word" || ((p.k === "punct" || p.k === "sp") && !run.length)) { flush(); out += esc(p.raw); } else run.push(p); });
    flush(); return out;
  }
  function html(s) { return String(s).split("\n").map(function (l) { return "<div>" + (l.trim() ? lineHtml(l) : "&nbsp;") + "</div>"; }).join(""); }
  var api = { toTex: toTex, boardLine: boardLine, html: html };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.MathText = api;
})(typeof window !== "undefined" ? window : globalThis);
