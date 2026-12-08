/* Scratchpad: a floating window with a Satya Board for rough work, and a basic calculator.
   Drag it by its title bar, resize it from the bottom-right corner, or shrink it to just the title bar.
   Rough work is NOT saved: it stays while the page is open and is gone when the page is closed.
   (Only the window's position and size are remembered on this device.)
   Add to a page with:  <script src="/tools/lib/scratchpad.js" defer></script>
   The board itself loads only when the student first opens the Scratchpad. */
(function () {
  "use strict";
  if (window.SatyaScratchpad) return;
  var LIB = "/tools/lib/", KEY = "sa-scratchpad.win.v1";
  var loading = null, board = null, open = false, mini = false, calcOn = false;

  function css(href) { if (!document.querySelector('link[href="' + href + '"]')) { var l = document.createElement("link"); l.rel = "stylesheet"; l.href = href; document.head.appendChild(l); } }
  function js(src) { return new Promise(function (res, rej) { var s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
  function load() {
    if (!loading) {
      loading = (window.PerfectFreehand ? Promise.resolve() : js(LIB + "vendor/perfect-freehand/perfect-freehand.min.js"))
        .then(function () { return window.SatyaBoard ? null : js(LIB + "satya-board.js"); });
    }
    return loading;
  }
  css(LIB + "satya-board.css");
  var I = {
    pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
    calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01"/>',
    min: '<path d="M6 12h12"/>', max: '<rect x="5" y="5" width="14" height="14" rx="2"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>'
  };
  function icon(n) { return '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[n] + "</svg>"; }

  // ---------- the calculator (numbers, + − × ÷, decimals; × and ÷ before + and −) ----------
  function evaluate(expr) {
    var toks = expr.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").match(/\d*\.?\d+|\d+\.|[-+*/]/g);
    if (!toks) return null;
    var nums = [], ops = [], expectNum = true, sign = 1;
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      if (expectNum) {
        if (t === "-") { sign = -sign; continue; }
        if (t === "+") continue;
        if (/[*/]/.test(t)) return null;
        nums.push(sign * parseFloat(t)); sign = 1; expectNum = false;
      } else { ops.push(t); expectNum = true; }
    }
    if (expectNum) ops.pop();                       // "5 + " → 5
    var stackN = [nums[0]], stackO = [];
    for (i = 0; i < ops.length; i++) {
      var b = nums[i + 1];
      if (ops[i] === "*") stackN.push(stackN.pop() * b);
      else if (ops[i] === "/") { if (b === 0) return "÷0"; stackN.push(stackN.pop() / b); }
      else { stackO.push(ops[i]); stackN.push(b); }
    }
    var v = stackN[0];
    for (i = 0; i < stackO.length; i++) v = stackO[i] === "+" ? v + stackN[i + 1] : v - stackN[i + 1];
    if (!isFinite(v)) return null;
    return parseFloat(v.toPrecision(12));        // 0.1 + 0.2 shows 0.3
  }
  function show(v) {
    if (typeof v !== "number") return String(v);
    var a = Math.abs(v);
    return a !== 0 && (a >= 1e12 || a < 1e-9) ? v.toExponential(6).replace(/\.?0+e/, "e") : String(v);
  }

  function buildCalc() {
    var box = document.createElement("div");
    box.className = "spc"; box.setAttribute("role", "group"); box.setAttribute("aria-label", "Calculator"); box.hidden = true;
    box.innerHTML = '<div class="spc-screen"><div class="spc-expr" aria-hidden="true"></div><output class="spc-out" aria-live="polite">0</output></div><div class="spc-keys"></div>';
    var keys = [["C", "clear", "Clear"], ["⌫", "back", "Delete"], ["÷", "op"], ["×", "op"],
      ["7"], ["8"], ["9"], ["−", "op"], ["4"], ["5"], ["6"], ["+", "op"], ["1"], ["2"], ["3"], ["=", "eq", "Equals"], ["0", "zero"], [".", "dot", "Decimal point"]];
    var pad = box.querySelector(".spc-keys"), exprEl = box.querySelector(".spc-expr"), out = box.querySelector(".spc-out");
    var expr = "", justDone = false;
    function render(result) {
      exprEl.textContent = justDone ? expr + " =" : expr;
      if (result !== undefined) out.textContent = result;
      else { var v = evaluate(expr); out.textContent = expr ? (v === "÷0" ? "Can’t divide by 0" : v === null ? "0" : show(v)) : "0"; }
      out.classList.toggle("spc-err", out.textContent.indexOf("divide") >= 0);
    }
    function press(k) {
      var last = expr.slice(-1), isOp = /[+−×÷]/.test(k);
      if (k === "C") { expr = ""; justDone = false; return render("0"); }
      if (k === "⌫") { if (justDone) { justDone = false; } else expr = expr.slice(0, -1); return render(); }
      if (k === "=") {
        if (!expr) return;
        var v = evaluate(expr);
        if (v === "÷0") return render("Can’t divide by 0");
        if (v === null) return;
        justDone = true; render(show(v)); expr = show(v).indexOf("e") >= 0 ? String(v) : show(v); return;
      }
      if (justDone) { justDone = false; if (!isOp) expr = ""; }
      if (isOp) {
        if (!expr) { if (k === "−") expr = "−"; return render(); }
        if (/[+−×÷]/.test(last)) { if (k === "−" && /[×÷]/.test(last)) expr += k; else if (expr.length > 1 || k === "−") expr = expr.replace(/[+−×÷]+$/, "") + k; return render(); }
        expr += k; return render();
      }
      if (k === ".") { var cur = expr.split(/[+−×÷]/).pop(); if (cur.indexOf(".") >= 0) return; if (!cur) k = "0."; }
      if (expr.length >= 60) return;
      expr += k; render();
    }
    keys.forEach(function (k) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = k[0];
      b.className = "spc-k" + (k[1] ? " spc-" + k[1] : "");
      b.setAttribute("aria-label", k[2] || ({ "÷": "Divide", "×": "Multiply", "−": "Minus", "+": "Plus" }[k[0]] || k[0]));
      b.addEventListener("click", function () { press(k[0]); });
      pad.appendChild(b);
    });
    box.addEventListener("keydown", function (e) {
      var map = { "*": "×", "x": "×", "/": "÷", "-": "−", "+": "+", "Enter": "=", "=": "=", "Backspace": "⌫", "Delete": "C", ",": "." };
      var k = /^[0-9.]$/.test(e.key) ? e.key : map[e.key];
      if (!k || e.ctrlKey || e.metaKey || e.altKey) return;
      e.preventDefault(); e.stopPropagation(); press(k);
    });
    box.tabIndex = -1;
    return box;
  }

  // ---------- the floating window ----------
  var btn = document.createElement("button");
  btn.type = "button"; btn.className = "sp-open"; btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "sp-panel");
  btn.innerHTML = icon("pen") + "<span>Scratchpad</span>";
  var win = document.createElement("section");
  win.id = "sp-panel"; win.className = "sp-panel"; win.hidden = true; win.setAttribute("aria-label", "Scratchpad for rough work");
  win.innerHTML = '<div class="sp-head" title="Drag to move"><span class="sp-grip" aria-hidden="true">⋮⋮</span><b>Scratchpad</b><span class="sp-note">Rough work, not saved</span>' +
    '<button type="button" class="sp-hb sp-calc-btn" aria-pressed="false" title="Calculator">' + icon("calc") + '<span>Calculator</span></button>' +
    '<button type="button" class="sp-hb sp-min" aria-label="Shrink to the title bar" title="Shrink">' + icon("min") + '</button>' +
    '<button type="button" class="sp-hb sp-close" aria-label="Close the scratchpad" title="Close">' + icon("x") + '</button></div>' +
    '<div class="sp-body"><div class="sp-board"></div></div><div class="sp-resize" title="Drag to resize" aria-hidden="true"></div>';
  var head = win.querySelector(".sp-head"), body = win.querySelector(".sp-body"), calc = buildCalc();
  body.appendChild(calc);

  var rect = null;
  function defaults() {
    var vw = window.innerWidth, vh = window.innerHeight, w = Math.min(560, vw - 16), h = Math.min(640, vh - 96);
    return { x: Math.max(8, vw - w - 24), y: Math.max(8, Math.min(72, vh - h - 8)), w: w, h: h };
  }
  try { rect = JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { rect = null; }
  if (!rect || !(rect.w > 0)) rect = defaults();
  function place(save) {
    var vw = window.innerWidth, vh = window.innerHeight;
    rect.w = Math.max(Math.min(300, vw - 16), Math.min(rect.w, vw - 16));
    rect.h = Math.max(Math.min(320, vh - 16), Math.min(rect.h, vh - 16));
    var hh = mini ? head.offsetHeight || 48 : rect.h;
    rect.x = Math.max(8 - rect.w + 120, Math.min(rect.x, vw - 120));     // always leave part of the window on screen to grab
    rect.y = Math.max(0, Math.min(rect.y, vh - Math.min(hh, 48)));
    win.style.left = rect.x + "px"; win.style.top = rect.y + "px"; win.style.width = rect.w + "px";
    win.style.height = mini ? "auto" : rect.h + "px";
    body.classList.toggle("sp-stack", rect.w < 520);
    if (save) try { localStorage.setItem(KEY, JSON.stringify(rect)); } catch (e) { /* private mode */ }
  }
  function drag(el, onMove) {
    el.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 || e.target.closest("button")) return;
      e.preventDefault(); el.setPointerCapture(e.pointerId);
      var sx = e.clientX, sy = e.clientY, start = { x: rect.x, y: rect.y, w: rect.w, h: rect.h };
      win.classList.add("sp-moving");
      function move(ev) { onMove(start, ev.clientX - sx, ev.clientY - sy); place(false); }
      function up() { el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up); win.classList.remove("sp-moving"); place(true); }
      el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    });
  }
  drag(head, function (s, dx, dy) { rect.x = s.x + dx; rect.y = s.y + dy; });
  drag(win.querySelector(".sp-resize"), function (s, dx, dy) { rect.w = s.w + dx; rect.h = s.h + dy; });
  head.addEventListener("dblclick", function (e) { if (!e.target.closest("button")) setMini(!mini); });
  head.addEventListener("keydown", function (e) { // move with arrow keys when the title bar is focused
    var step = e.shiftKey ? 40 : 10, d = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
    if (!d || e.target !== head) return; e.preventDefault(); rect.x += d[0]; rect.y += d[1]; place(true);
  });
  head.tabIndex = 0; head.setAttribute("aria-label", "Scratchpad title bar. Use the arrow keys to move the window.");

  function setMini(v) {
    mini = v; win.classList.toggle("sp-mini", mini);
    var b = win.querySelector(".sp-min"); b.innerHTML = icon(mini ? "max" : "min");
    b.setAttribute("aria-label", mini ? "Show the scratchpad again" : "Shrink to the title bar"); b.title = mini ? "Show again" : "Shrink";
    place(true);
  }
  win.querySelector(".sp-min").addEventListener("click", function () { setMini(!mini); });
  win.querySelector(".sp-calc-btn").addEventListener("click", function (e) {
    calcOn = !calcOn; calc.hidden = !calcOn; e.currentTarget.setAttribute("aria-pressed", String(calcOn));
    if (mini) setMini(false);
    if (calcOn) calc.focus();
  });

  function toggle(show) {
    open = show === undefined ? !open : show;
    win.hidden = !open; btn.setAttribute("aria-expanded", String(open)); document.documentElement.classList.toggle("sp-on", open);
    if (!open) { btn.focus(); return; }
    place(false);
    load().then(function () {
      if (!board) board = window.SatyaBoard.create(win.querySelector(".sp-board"), { page: { w: 800, h: 1100 }, paper: "grid" });
      if (!calcOn) board.focus();
    }, function () { win.querySelector(".sp-board").textContent = "The scratchpad could not load. Check your internet connection and try again."; loading = null; });
  }
  btn.addEventListener("click", function () { toggle(); });
  win.querySelector(".sp-close").addEventListener("click", function () { toggle(false); });
  win.addEventListener("keydown", function (e) { if (e.key === "Escape") toggle(false); });
  window.addEventListener("resize", function () { if (open) place(false); });

  function mount() { document.body.appendChild(btn); document.body.appendChild(win); }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
  window.SatyaScratchpad = { open: function () { toggle(true); }, close: function () { toggle(false); }, evaluate: evaluate };
})();
