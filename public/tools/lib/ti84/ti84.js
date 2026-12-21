// Satya Calculator: TI-84-style keys, screen, menus and MODE, on top of engine.js (SatyaCalc).
// SatyaTI84.mount(element, { key: "storage name" }) draws one calculator. Our own code; no TI software or artwork.
(function () {
  "use strict";
  var E = window.SatyaCalc;
  var SOON = "@soon";
  // [class, main label, 2nd label, alpha label, main action, 2nd action, alpha action]
  // An action is a token to type, or "@name" for a command.
  var F = [
    ["fn", "y=", "stat plot", "f1", SOON, SOON, "@menu:frac"], ["fn", "window", "tblset", "f2", SOON, SOON, "@menu:func"],
    ["fn", "zoom", "format", "f3", SOON, SOON, SOON], ["fn", "trace", "calc", "f4", SOON, SOON, SOON], ["fn", "graph", "table", "f5", SOON, SOON, SOON]];
  var BLK = [
    ["k2", "2nd", "", "", "@2nd", "@2nd", "@2nd"], ["", "mode", "quit", "", "@mode", "@quit", "@mode"], ["", "del", "ins", "", "@del", "@ins", "@del"],
    ["ka", "alpha", "A-lock", "", "@alpha", "@alock", "@alpha"], ["", "X,T,θ,n", "link", "", "X", SOON, "X"], ["", "stat", "list", "", SOON, SOON, SOON]];
  var K = [
    ["", "math", "test", "A", "@menu:math", "@menu:test", "A"], ["", "apps", "angle", "B", SOON, "@menu:angle", "B"], ["", "prgm", "draw", "C", SOON, SOON, "C"],
    ["", "vars", "distr", "", SOON, SOON, SOON], ["", "clear", "", "", "@clear", "@clear", "@clear"],
    ["", "x⁻¹", "matrix", "D", "⁻¹", SOON, "D"], ["", "sin", "sin⁻¹", "E", "sin(", "sin⁻¹(", "E"], ["", "cos", "cos⁻¹", "F", "cos(", "cos⁻¹(", "F"], ["", "tan", "tan⁻¹", "G", "tan(", "tan⁻¹(", "G"], ["op", "^", "π", "H", "^", "π", "H"],
    ["", "x²", "√", "I", "²", "√(", "I"], ["", ",", "EE", "J", ",", "ᴇ", "J"], ["", "(", "{", "K", "(", SOON, "K"], ["", ")", "}", "L", ")", SOON, "L"], ["op", "÷", "e", "M", "÷", "e", "M"],
    ["", "log", "10ˣ", "N", "log(", "10^(", "N"], ["num", "7", "u", "O", "7", SOON, "O"], ["num", "8", "v", "P", "8", SOON, "P"], ["num", "9", "w", "Q", "9", SOON, "Q"], ["op", "×", "[", "R", "×", SOON, "R"],
    ["", "ln", "eˣ", "S", "ln(", "e^(", "S"], ["num", "4", "L4", "T", "4", SOON, "T"], ["num", "5", "L5", "U", "5", SOON, "U"], ["num", "6", "L6", "V", "6", SOON, "V"], ["op", "−", "]", "W", "−", SOON, "W"],
    ["", "sto→", "rcl", "X", "→", "@rcl", "X"], ["num", "1", "L1", "Y", "1", SOON, "Y"], ["num", "2", "L2", "Z", "2", SOON, "Z"], ["num", "3", "L3", "θ", "3", SOON, "θ"], ["op", "+", "mem", "\"", "+", "@menu:mem", "@none"],
    ["", "on", "off", "", "@quit", "@quit", "@quit"], ["num", "0", "catalog", "␣", "0", "@catalog", "@none"], ["num", ".", "i", ":", ".", "i", "@none"], ["num", "(−)", "ans", "?", "⁻", "Ans", "@none"], ["op", "enter", "entry", "solve", "@enter", "@entry", SOON]];

  // Menus: tabs of [label shown, token or command]
  var MENUS = {
    math: [["MATH", [["►Frac", "►Frac"], ["►Dec", "►Dec"], ["³", "³"], ["³√(", "³√("], ["ˣ√", "ˣ√"], ["fMin(", "fMin("], ["fMax(", "fMax("], ["nDeriv(", "nDeriv("], ["fnInt(", "fnInt("], ["summation Σ(", "Σ("], ["logBASE(", "logBASE("]]],
      ["NUM", [["abs(", "abs("], ["round(", "round("], ["iPart(", "iPart("], ["fPart(", "fPart("], ["int(", "int("], ["min(", "min("], ["max(", "max("], ["lcm(", "lcm("], ["gcd(", "gcd("], ["remainder(", "remainder("], ["►n/d◄►Un/d", "►n/d◄►Un/d"], ["►F◄►D", "►F◄►D"]]],
      ["CMPLX", [["conj(", "conj("], ["real(", "real("], ["imag(", "imag("], ["angle(", "angle("], ["abs(", "abs("], ["►Rect", "►Rect"], ["►Polar", "►Polar"]]],
      ["PROB", [["rand", "rand"], ["nPr", " nPr "], ["nCr", " nCr "], ["!", "!"], ["randInt(", "randInt("]]],
      ["FRAC", [["n/d", "⁄"], ["►F◄►D", "►F◄►D"], ["►n/d◄►Un/d", "►n/d◄►Un/d"]]]],
    frac: [["FRAC", [["n/d", "⁄"], ["►F◄►D", "►F◄►D"], ["►n/d◄►Un/d", "►n/d◄►Un/d"]]]],
    func: [["FUNC", [["summation Σ(", "Σ("], ["nDeriv(", "nDeriv("], ["fnInt(", "fnInt("], ["logBASE(", "logBASE("]]]],
    test: [["TEST", [["=", "="], ["≠", "≠"], [">", ">"], ["≥", "≥"], ["<", "<"], ["≤", "≤"]]], ["LOGIC", [["and", " and "], ["or", " or "], ["xor", " xor "], ["not(", "not("]]]],
    angle: [["ANGLE", [["°", "°"], ["′", "′"], ["ʳ", "ʳ"], ["►DMS", "►DMS"], ["R►Pr(", "R►Pr("], ["R►Pθ(", "R►Pθ("], ["P►Rx(", "P►Rx("], ["P►Ry(", "P►Ry("]]]],
    mem: [["MEMORY", [["About", "@about"], ["Clear Home screen", "@clrhome"], ["Clear variables A–Z", "@clrvars"], ["Reset (RAM cleared)", "@reset"]]]]
  };
  var CATALOG = E.FUNCS.concat(E.CONV, ["Ans", "rand", " nPr ", " nCr ", " and ", " or ", " xor ", "ˣ√", "i", "π", "e", "→", "°", "′", "″", "ʳ", "!", "=", "≠", ">", "≥", "<", "≤"])
    .filter(function (t, i, a) { return a.indexOf(t) === i; }).sort(function (a, b) { return a.trim().replace(/^►/, "").localeCompare(b.trim().replace(/^►/, ""), "en", { sensitivity: "base" }); });
  var MODES = [
    ["print", [["mp", "MATHPRINT"], ["classic", "CLASSIC"]]],
    ["fmt", [["normal", "NORMAL"], ["sci", "SCI"], ["eng", "ENG"]]],
    ["fix", [[-1, "FLOAT"], [0, "0"], [1, "1"], [2, "2"], [3, "3"], [4, "4"], [5, "5"], [6, "6"], [7, "7"], [8, "8"], [9, "9"]]],
    ["angle", [["rad", "RADIAN"], ["deg", "DEGREE"]]],
    ["graph", [["func", "FUNCTION"], ["par", "PARAMETRIC"], ["pol", "POLAR"], ["seq", "SEQ"]]],
    ["cplx", [["real", "REAL"], ["a+bi", "a+bi"], ["polar", "re^(θi)"]]],
    ["fracType", [["n/d", "n/d"], ["Un/d", "Un/d"]], "FRACTION TYPE:"],
    ["ans", [["auto", "AUTO"], ["dec", "DEC"], ["frac", "FRAC-APPROX"]], "ANSWERS:"]];
  var DEF_MODE = { print: "mp", fmt: "normal", fix: -1, angle: "rad", graph: "func", cplx: "real", fracType: "n/d", ans: "auto" };
  var esc = function (s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); };

  function mount(root, opts) {
    opts = opts || {};
    var KEY = opts.key || "satya-calc84";
    var S = { mode: Object.assign({}, DEF_MODE), vars: {}, ans: 0, hist: [], entry: [], cur: 0, shift: "", alock: false, ins: true,
      screen: "home", menu: null, sel: -1, err: null, msg: null, entries: [], entryAt: -1, modeAt: [0, 0], cat: 0 };
    try { var sv = JSON.parse(localStorage.getItem(KEY) || "null"); if (sv) { Object.assign(S.mode, sv.mode || {}); S.vars = sv.vars || {}; S.ans = sv.ans != null ? sv.ans : 0; S.hist = (sv.hist || []).slice(-40); S.entries = (sv.entries || []).slice(-20); } } catch (e) {}
    var save = function () { try { localStorage.setItem(KEY, JSON.stringify({ mode: S.mode, vars: S.vars, ans: S.ans, hist: S.hist.slice(-40), entries: S.entries.slice(-20) })); } catch (e) {} };

    root.classList.add("sc84");
    root.setAttribute("role", "application"); root.setAttribute("aria-label", "Satya Calculator, TI-84 style. You can also type on your keyboard.");
    root.tabIndex = 0;
    var keyHtml = function (k, i, grp) { return '<div class="sc84-k ' + k[0] + '"><div class="lb"><span class="l2">' + esc(k[2]) + '</span><span class="la">' + esc(k[3]) + '</span></div><button type="button" data-g="' + grp + '" data-i="' + i + '">' + esc(k[1]) + "</button></div>"; };
    root.innerHTML = '<div class="sc84-brand"><b>Satya <i>Calc</i> 84</b><span><img src="/logo.webp" alt="">SATYA ACADEMY</span></div>'
      + '<div class="sc84-scr"><div class="sc84-bar"></div><div class="sc84-body" aria-live="polite"></div></div>'
      + '<div class="sc84-keys">' + F.map(function (k, i) { return keyHtml(k, i, "F"); }).join("")
      + '<div class="sc84-blk">' + BLK.map(function (k, i) { return keyHtml(k, i, "B"); }).join("") + "</div>"
      + '<div class="sc84-pad"><div class="ring"></div><div class="mid"></div><button type="button" data-a="@up" style="left:0;right:0;margin:auto;top:0" aria-label="Up">▲</button><button type="button" data-a="@down" style="left:0;right:0;margin:auto;bottom:0" aria-label="Down">▼</button><button type="button" data-a="@left" style="top:0;bottom:0;margin:auto;left:calc(50% - 43px*var(--s))" aria-label="Left">◀</button><button type="button" data-a="@right" style="top:0;bottom:0;margin:auto;right:calc(50% - 43px*var(--s))" aria-label="Right">▶</button></div>'
      + K.map(function (k, i) { return keyHtml(k, i, "K"); }).join("") + "</div>";
    var bar = root.querySelector(".sc84-bar"), body = root.querySelector(".sc84-body");
    var GROUPS = { F: F, B: BLK, K: K };

    root.addEventListener("pointerdown", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      e.preventDefault(); root.focus({ preventScroll: true });
      if (b.dataset.a) return press(b.dataset.a);
      var k = GROUPS[b.dataset.g][+b.dataset.i];
      var act = S.shift === "2nd" ? k[5] : S.shift === "alpha" || S.alock ? k[6] : k[4];
      if (k[4] === "@2nd" || k[4] === "@alpha") act = k[4];
      if (S.shift === "2nd" && k[4] === "@alpha") act = "@alock";
      press(act, k);
    });

    // ---------- commands ----------
    function press(a, k) {
      var shifted = S.shift; if (a !== "@2nd" && a !== "@alpha") S.shift = "";
      if (a === "@2nd") { S.shift = shifted === "2nd" ? "" : "2nd"; return draw(); }
      if (a === "@alpha") { if (S.alock) { S.alock = false; S.shift = ""; } else S.shift = shifted === "alpha" ? "" : "alpha"; return draw(); }
      if (a === "@alock") { S.alock = true; S.shift = ""; return draw(); }
      if (a === "@none") return draw();
      if (a === SOON) { S.msg = { title: (k ? (shifted === "2nd" ? k[2] : shifted === "alpha" ? k[3] : k[1]) : "").toUpperCase(), text: "Graphs, tables, lists, statistics, matrices and programs are coming in the next updates of Satya Calc 84.", back: S.screen === "msg" ? "home" : S.screen }; S.screen = "msg"; return draw(); }
      if (S.screen === "msg") { S.screen = "home"; if (a === "@clear" || a === "@quit" || a === "@enter") return draw(); }
      if (a === "@quit") { S.screen = "home"; S.menu = null; S.sel = -1; return draw(); }
      if (S.screen === "err") return errKey(a);
      if (S.screen === "menu") return menuKey(a);
      if (S.screen === "mode") return modeKey(a);
      if (a === "@mode") { S.screen = "mode"; S.modeAt = [0, 0]; return draw(); }
      if (a.indexOf("@menu:") === 0) { S.menu = { id: a.slice(6), tab: 0, at: 0 }; S.screen = "menu"; return draw(); }
      if (a === "@catalog") { S.menu = { id: "catalog", tab: 0, at: S.cat }; S.screen = "menu"; return draw(); }
      if (a === "@rcl") { S.msg = { title: "RCL", text: "Recall is coming soon. Type the letter (alpha + key) to use a stored value.", back: "home" }; S.screen = "msg"; return draw(); }
      homeKey(a);
    }
    function homeKey(a) {
      if (S.sel >= 0) { // a line of the history is picked with ▲ ▼
        if (a === "@up") { S.sel = Math.min(S.sel + 1, S.hist.length * 2 - 1); return draw(); }
        if (a === "@down") { S.sel--; return draw(); }
        if (a === "@enter") { var h = S.hist[S.hist.length - 1 - (S.sel >> 1)], t = S.sel % 2 === 0 ? (h.err ? [] : safeTok(h.out.text)) : h.in.slice(); S.sel = -1; t.forEach(typeTok); return draw(); }
        S.sel = -1; if (a === "@clear") return draw();
      }
      switch (a) {
        case "@up": if (S.hist.length) S.sel = 0; return draw();
        case "@down": return draw();
        case "@left": S.cur = Math.max(0, S.cur - 1); return draw();
        case "@right": S.cur = Math.min(S.entry.length, S.cur + 1); return draw();
        case "@del": if (S.cur < S.entry.length) S.entry.splice(S.cur, 1); else if (S.cur > 0) { S.entry.splice(S.cur - 1, 1); S.cur--; } return draw();
        case "@back": if (S.cur > 0) { S.entry.splice(S.cur - 1, 1); S.cur--; } return draw();
        case "@ins": S.ins = !S.ins; return draw();
        case "@clear": if (S.entry.length) { S.entry = []; S.cur = 0; } else S.hist = []; S.entryAt = -1; save(); return draw();
        case "@entry": if (!S.entries.length) return draw(); S.entryAt = (S.entryAt + 1) % S.entries.length; S.entry = S.entries[S.entries.length - 1 - S.entryAt].slice(); S.cur = S.entry.length; return draw();
        case "@enter": return enter();
        case "@about": case "@clrhome": case "@clrvars": case "@reset": return memCmd(a);
      }
      if (a[0] === "@") return draw();
      typeTok(a); draw();
    }
    function safeTok(text) { try { return E.tokenize(String(text).replace(/ /g, "").replace(/ᴇ-/g, "ᴇ⁻")); } catch (e) { return []; } }
    function typeTok(t) {
      // A new line that starts with an operator works on the last answer, as on the TI-84.
      if (!S.entry.length && ["+", "−", "×", "÷", "^", "²", "⁻¹", "!", "→", "³", " nPr ", " nCr ", "►Frac", "►Dec", "►DMS", "►F◄►D", "►n/d◄►Un/d", "►Rect", "►Polar"].indexOf(t) >= 0 && S.hist.length) { S.entry = ["Ans"]; S.cur = 1; }
      if (S.ins || S.cur >= S.entry.length) S.entry.splice(S.cur, 0, t); else S.entry[S.cur] = t;
      S.cur++; S.entryAt = -1;
    }
    function enter() {
      var toks = S.entry.length ? S.entry.slice() : S.entries.length ? S.entries[S.entries.length - 1].slice() : [];
      if (!toks.length) return draw();
      var ctx = { vars: S.vars, ans: S.ans, mode: S.mode };
      try {
        var r = E.run(E.parse(toks), ctx);
        S.ans = r.value; S.hist.push({ in: toks, out: E.show(r, S.mode) });
        S.entry = []; S.cur = 0;
      } catch (e) {
        if (!(e instanceof E.CalcError)) { console.error(e); e = new E.CalcError("SYNTAX"); }
        S.err = { name: e.name, pos: e.pos, toks: toks, at: 0 }; S.screen = "err";
      }
      S.entries.push(toks); if (S.entries.length > 20) S.entries.shift(); S.entryAt = -1;
      if (S.hist.length > 40) S.hist.shift();
      save(); draw();
    }
    function errKey(a) {
      var go = function (quit) {
        S.screen = "home";
        if (quit) { S.entry = []; S.cur = 0; }
        else { S.entry = S.err.toks.slice(); S.cur = S.err.pos >= 0 ? Math.min(S.err.pos, S.entry.length) : S.entry.length; }
        S.err = null; draw();
      };
      if (a === "1" || a === "@quit" || a === "@clear") return go(true);
      if (a === "2") return go(false);
      if (a === "@up" || a === "@down") { S.err.at = 1 - S.err.at; return draw(); }
      if (a === "@enter") return go(S.err.at === 0);
      draw();
    }
    function menuItems() {
      if (S.menu.id === "catalog") return [["CATALOG", CATALOG.map(function (t) { return [t.trim() || t, t]; })]];
      return MENUS[S.menu.id];
    }
    function menuKey(a) {
      var tabs = menuItems(), m = S.menu, items = tabs[m.tab][1];
      var pick = function (i) { var it = items[i]; if (!it) return draw(); if (m.id === "catalog") S.cat = i; S.screen = "home"; S.menu = null; if (it[1][0] === "@") return homeKey(it[1]); typeTok(it[1]); draw(); };
      if (a === "@clear") { S.screen = "home"; S.menu = null; return draw(); }
      if (a === "@up") { m.at = (m.at - 1 + items.length) % items.length; return draw(); }
      if (a === "@down") { m.at = (m.at + 1) % items.length; return draw(); }
      if (a === "@left" || a === "@right") { m.tab = (m.tab + (a === "@left" ? -1 : 1) + tabs.length) % tabs.length; m.at = 0; return draw(); }
      if (a === "@enter") return pick(m.at);
      if (m.id === "catalog" && /^[A-Zθ]$/.test(a)) { var j = items.findIndex(function (it) { return it[0].replace(/^►/, "").toUpperCase().indexOf(a) === 0; }); if (j >= 0) m.at = j; return draw(); }
      var n = "1234567890ABCDEFGHIJ".indexOf(a); if (n >= 0 && m.id !== "catalog") return pick(n);
      if (a.indexOf("@menu:") === 0) { S.menu = { id: a.slice(6), tab: 0, at: 0 }; return draw(); }
      draw();
    }
    function modeKey(a) {
      var at = S.modeAt, row = MODES[at[0]];
      if (a === "@clear" || a === "@mode") { S.screen = "home"; return draw(); }
      if (a === "@up") { at[0] = (at[0] - 1 + MODES.length) % MODES.length; at[1] = cur(at[0]); }
      else if (a === "@down") { at[0] = (at[0] + 1) % MODES.length; at[1] = cur(at[0]); }
      else if (a === "@left") at[1] = Math.max(0, at[1] - 1);
      else if (a === "@right") at[1] = Math.min(row[1].length - 1, at[1] + 1);
      else if (a === "@enter") { S.mode[row[0]] = row[1][at[1]][0]; save(); }
      draw();
      function cur(r) { var R = MODES[r]; return Math.max(0, R[1].findIndex(function (o) { return o[0] === S.mode[R[0]]; })); }
    }
    function memCmd(a) {
      if (a === "@about") { S.msg = { title: "ABOUT", text: "Satya Calc 84 · version 1 (home screen maths). A TI-84-style calculator made by Satya Academy for students. satyaacademy.org", back: "home" }; S.screen = "msg"; return draw(); }
      if (a === "@clrhome") S.hist = [];
      if (a === "@clrvars") { S.vars = {}; S.hist.push({ in: ["Clear variables"], out: { text: "Done", html: "Done" }, label: 1 }); }
      if (a === "@reset") { S.vars = {}; S.ans = 0; S.hist = []; S.entries = []; S.mode = Object.assign({}, DEF_MODE); S.msg = { title: "", text: "RAM Cleared", back: "home", center: 1 }; S.screen = "msg"; }
      save(); draw();
    }

    // ---------- drawing ----------
    function statusBar() {
      var m = S.mode, R = function (k) { var row = MODES.find(function (r) { return r[0] === k; }); var o = row[1].find(function (x) { return x[0] === m[k]; }); return o ? o[1] : ""; };
      var ind = S.shift === "2nd" ? "2ND" : S.shift === "alpha" ? "ALPHA" : S.alock ? "A-LOCK" : "";
      bar.innerHTML = [R("fmt"), m.fix < 0 ? "FLOAT" : "FIX " + m.fix, R("ans"), R("cplx").toUpperCase(), R("angle"), m.print === "classic" ? "CL" : "MP"].map(esc).join(" ") + (ind ? '<span class="ind">' + ind + "</span>" : "");
    }
    function tokText(t) { return t === "⁄" ? "/" : t; }
    function entryHtml() {
      var cls = S.shift === "2nd" ? "k2" : S.shift === "alpha" || S.alock ? "ka" : S.ins ? "" : "over";
      var mark = S.shift === "2nd" ? "↑" : S.shift === "alpha" || S.alock ? "A" : "";
      var curH = '<span class="sc84-cur ' + cls + '">' + mark + "</span>";
      var s = "";
      S.entry.forEach(function (t, i) { if (i === S.cur) s += curH; s += esc(tokText(t)); });
      if (S.cur >= S.entry.length) s += curH;
      return s;
    }
    function lineIn(h) { return h.label ? esc(h.in.join("")) : S.mode.print === "classic" ? esc(h.in.map(tokText).join("")) : E.pretty(h.in); }
    function draw() {
      statusBar();
      var html = "";
      if (S.screen === "home") {
        S.hist.forEach(function (h, i) {
          var back = (S.hist.length - 1 - i) * 2;
          html += '<div class="sc84-in' + (S.sel === back + 1 ? " sc84-sel" : "") + '">' + lineIn(h) + "</div>";
          html += '<div class="sc84-out' + (S.sel === back ? " sc84-sel" : "") + '">' + (h.out.html || "") + "</div>";
        });
        html += '<div class="sc84-in">' + entryHtml() + "</div>";
        body.innerHTML = html;
        var s = body.querySelector(".sc84-sel"); if (s) s.scrollIntoView({ block: "nearest" }); else body.scrollTop = body.scrollHeight;
        return;
      }
      if (S.screen === "msg") {
        body.innerHTML = S.msg.center ? '<div style="text-align:center;margin-top:4.5em">' + esc(S.msg.text) + "</div>"
          : (S.msg.title ? '<div class="sc84-err"><h4>' + esc(S.msg.title) + "</h4></div>" : "") + '<div class="soon">' + esc(S.msg.text) + "</div><div style=\"margin-top:.6em\">Press CLEAR.</div>";
        return;
      }
      if (S.screen === "err") {
        body.innerHTML = '<div class="sc84-err"><h4>ERROR</h4><div>ERR:' + esc(S.err.name) + '</div><div style="margin-top:.4em">' + ["1:Quit", "2:Goto"].map(function (t, i) { return '<div class="sc84-menu"><div class="it' + (S.err.at === i ? " on" : "") + '"><b>' + t.slice(0, 2) + "</b>" + t.slice(2) + "</div></div>"; }).join("") + "</div></div>";
        return;
      }
      if (S.screen === "menu") {
        var tabs = menuItems(), m = S.menu, items = tabs[m.tab][1], top = Math.max(0, Math.min(m.at - 4, items.length - 9));
        html = '<div class="sc84-menu"><div class="tabs">' + tabs.map(function (t, i) { return '<span class="' + (i === m.tab ? "on" : "") + '">' + esc(t[0]) + "</span>"; }).join("") + "</div>";
        items.slice(top, top + 9).forEach(function (it, j) {
          var i = top + j, key = m.id === "catalog" ? "" : ("1234567890ABCDEFGHIJ"[i] + ":");
          html += '<div class="it' + (i === m.at ? " on" : "") + '"><b>' + (key || (i === m.at ? "►" : "&nbsp;")) + "</b>" + esc(it[0]) + "</div>";
        });
        body.innerHTML = html + "</div>";
        return;
      }
      if (S.screen === "mode") {
        html = '<div class="sc84-mode">';
        MODES.forEach(function (row, r) {
          html += '<div class="row">' + (row[2] ? "<em>" + esc(row[2]) + "</em> " : "") + row[1].map(function (o, c) {
            var cls = (S.mode[row[0]] === o[0] ? "set" : "") + (S.modeAt[0] === r && S.modeAt[1] === c ? " at" : "");
            return '<span class="' + cls + '">' + esc(o[1]) + "</span>";
          }).join("") + "</div>";
        });
        body.innerHTML = html + "</div>";
      }
    }

    // ---------- computer keyboard ----------
    root.addEventListener("keydown", function (e) {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      var k = e.key, map = { Enter: "@enter", Backspace: "@back", Delete: "@del", Escape: "@clear", ArrowUp: "@up", ArrowDown: "@down", ArrowLeft: "@left", ArrowRight: "@right",
        "+": "+", "*": "×", "/": "÷", "^": "^", "(": "(", ")": ")", ".": ".", ",": ",", "!": "!", "=": "=", "<": "<", ">": ">" };
      var a = map[k];
      if (!a && /^[0-9]$/.test(k)) a = k;
      if (!a && k === "-") a = S.entry.length && S.cur > 0 && E.endsValue(S.entry[S.cur - 1]) ? "−" : S.entry.length || !S.hist.length ? "⁻" : "−";
      if (!a && /^[a-zA-Z]$/.test(k)) a = k.toUpperCase();
      if (!a) return;
      e.preventDefault(); S.shift = ""; press(a);
    });

    draw();
    return { press: press, state: S, draw: draw };
  }
  window.SatyaTI84 = { mount: mount };
})();
