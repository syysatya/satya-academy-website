/* On-screen pen: the Pen button lets a student write straight on the page (pen, highlighter, eraser).
   Its "Blank page" button opens the Scratchpad: a floating window with a Satya Board for rough work, and a basic calculator.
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
  btn.type = "button"; btn.className = "sp-open"; btn.setAttribute("aria-expanded", "false"); btn.title = "Write on the page";
  btn.innerHTML = icon("pen") + "<span>Pen</span>";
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
    win.hidden = !open; document.documentElement.classList.toggle("sp-on", open);
    if (!open) { (P.on ? bar.querySelector('[data-act="page"]') : btn).focus(); return; }
    place(false);
    load().then(function () {
      if (!board) board = window.SatyaBoard.create(win.querySelector(".sp-board"), { page: { w: 800, h: 1100 }, paper: "grid" });
      if (!calcOn) board.focus();
    }, function () { win.querySelector(".sp-board").textContent = "The scratchpad could not load. Check your internet connection and try again."; loading = null; });
  }

  // ---------- On-screen pen: write straight on the page ----------
  // Each stroke belongs to the card it was started on and is kept from that card's top-left corner, so it moves with the page.
  // A card with data-ink="<key>" gets its ink back when it is drawn again (a quiz question after Check); other keys stay hidden.
  var INKS = [["ink", "Black (white on a dark page)"], ["#e03131", "Red"], ["#2f7bff", "Blue"], ["#16a34a", "Green"]];
  var P = { on: false, tool: "pen", color: "#e03131", list: [], cur: null, raf: 0, stylus: false, touches: {}, id: null };
  var cv = document.createElement("canvas"); cv.className = "sp-ink"; cv.hidden = true; cv.setAttribute("aria-hidden", "true");
  var bar = document.createElement("div"); bar.className = "sp-bar"; bar.hidden = true; bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", "On-screen pen");
  var TI = {
    mouse: '<path d="m4 3 7 17 2-7 7-2z"/>', hl: '<path d="m9 11-6 6v3h3l6-6M22 12l-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4"/>',
    eraser: '<path d="m7 21-4-4L14 6l7 7-8 8zM22 21H7"/>', undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-4"/>',
    clear: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>', page: '<path d="M6 3h9l3 3v15H6z"/><path d="M9 11h6M9 15h6"/>'
  };
  Object.keys(TI).forEach(function (k) { I[k] = TI[k]; });
  function bb(attr, title, inner) { return '<button type="button" ' + attr + ' title="' + title + '" aria-label="' + title + '">' + inner + "</button>"; }
  bar.innerHTML = bb('data-tool="mouse"', "Mouse: use the page (your writing stays)", icon("mouse")) + bb('data-tool="pen"', "Pen", icon("pen")) + bb('data-tool="hl"', "Highlighter", icon("hl")) + bb('data-tool="eraser"', "Eraser", icon("eraser")) + "<i></i>" +
    INKS.map(function (c) { return bb('data-ink-color="' + c[0] + '"', c[1], '<span class="sp-dot" style="background:' + (c[0] === "ink" ? "var(--sa-text,var(--ink,#0c1d3a))" : c[0]) + '"></span>'); }).join("") + "<i></i>" +
    bb('data-act="undo"', "Undo", icon("undo")) + bb('data-act="clear"', "Clear all my writing", icon("clear")) + bb('data-act="page"', "Blank page and calculator", icon("page")) + bb('data-act="close"', "Close the pen", icon("x"));

  function anchorAt(x, y) {
    var el = under(x, y), a = el && el.closest("[data-ink]") || el && el.closest(".card,main") || document.body;
    return a;
  }
  function anchorOf(st) { // where this stroke's card is now; null = not on the page
    if (st.key) return document.querySelector('[data-ink="' + st.key + '"]');
    return st.el.isConnected ? st.el : null;
  }
  function under(x, y) { cv.style.pointerEvents = "none"; var el = document.elementFromPoint(x, y); cv.style.pointerEvents = ""; return el; }
  function paint() {
    P.raf = 0; if (cv.hidden) return;
    var d = Math.min(2, window.devicePixelRatio || 1), w = document.documentElement.clientWidth, h = window.innerHeight, cx = cv.getContext("2d");
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + "px"; cv.style.height = h + "px"; }
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height); cx.lineCap = cx.lineJoin = "round";
    var ink = getComputedStyle(document.body).color;
    P.list.concat(P.cur ? [P.cur] : []).forEach(function (st) {
      var a = anchorOf(st); if (!a) return; var r = a.getBoundingClientRect(), p = st.p;
      cx.setTransform(d, 0, 0, d, r.left * d, r.top * d);
      cx.globalAlpha = st.hl ? 0.35 : 1; cx.strokeStyle = st.c === "ink" ? ink : st.c; cx.lineWidth = st.hl ? 16 : 2.6;
      cx.beginPath(); cx.moveTo(p[0], p[1]);
      for (var i = 2; i < p.length - 2; i += 2) cx.quadraticCurveTo(p[i], p[i + 1], (p[i] + p[i + 2]) / 2, (p[i + 1] + p[i + 3]) / 2);
      cx.lineTo(p[p.length - 2] + (p.length === 2 ? 0.1 : 0), p[p.length - 1]); cx.stroke();
    });
    cx.globalAlpha = 1;
  }
  function redraw() { if (!P.raf) P.raf = requestAnimationFrame(paint); }
  function setTool(t) {
    P.tool = t; cv.classList.toggle("sp-off", t === "mouse"); cv.dataset.tool = t;
    bar.querySelectorAll("[data-tool]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.tool === t)); });
    bar.querySelectorAll("[data-ink-color]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.inkColor === P.color)); });
  }
  function pen(on) {
    P.on = on; bar.hidden = cv.hidden = !on; btn.setAttribute("aria-expanded", String(on)); document.documentElement.classList.toggle("sp-pen", on);
    if (on) { setTool("pen"); paint(); bar.querySelector('[data-tool="pen"]').focus({ preventScroll: true }); } else { P.cur = null; P.touches = {}; btn.focus({ preventScroll: true }); }
  }
  function rub(e) {
    var n = P.list.length;
    P.list = P.list.filter(function (st) {
      var a = anchorOf(st); if (!a) return true; var r = a.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, tol = st.hl ? 14 : 10, p = st.p;
      for (var i = 0; i < p.length; i += 2) { // distance to each piece of the line, so fast strokes with few points are caught too
        var j = Math.min(i + 2, p.length - 2), dx = p[j] - p[i], dy = p[j + 1] - p[i + 1], L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((x - p[i]) * dx + (y - p[i + 1]) * dy) / L)) : 0;
        if (Math.hypot(p[i] + t * dx - x, p[i + 1] + t * dy - y) < tol) return false;
      }
      return true;
    });
    if (P.list.length !== n) redraw();
  }
  function tap(e) { // a plain tap on a button, answer, link or box still works while the pen is on
    var el = under(e.clientX, e.clientY), t = el && el.closest("button,a[href],summary,label,input,textarea,select,math-field,[role=button],[role=radio]");
    if (!t) return false;
    if (/^(TEXTAREA|SELECT|MATH-FIELD)$/.test(t.tagName) || (t.tagName === "INPUT" && !/^(checkbox|radio|button|submit)$/.test(t.type))) { setTool("mouse"); t.focus(); } else t.click();
    return true;
  }
  cv.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) return;
    if (e.pointerType === "pen") P.stylus = true;
    if (e.pointerType === "touch") {
      P.touches[e.pointerId] = e.clientY;
      if (P.stylus || Object.keys(P.touches).length > 1) { P.cur = null; P.id = null; cv.setPointerCapture(e.pointerId); redraw(); return; } // two fingers, or a finger beside a stylus: scroll
    }
    e.preventDefault(); cv.setPointerCapture(e.pointerId); P.id = e.pointerId; P.start = [e.clientX, e.clientY]; P.moved = false;
    if (P.tool === "eraser") return rub(e);
    var a = anchorAt(e.clientX, e.clientY), r = a.getBoundingClientRect();
    P.cur = { key: a.dataset.ink || "", el: a, hl: P.tool === "hl", c: P.tool === "hl" ? "#facc15" : P.color, p: [e.clientX - r.left, e.clientY - r.top] }; redraw();
  });
  cv.addEventListener("pointermove", function (e) {
    if (e.pointerType === "touch" && P.touches[e.pointerId] !== undefined && e.pointerId !== P.id) {
      var n = Object.keys(P.touches).length; window.scrollBy(0, (P.touches[e.pointerId] - e.clientY) / n); P.touches[e.pointerId] = e.clientY; return;
    }
    if (e.pointerId !== P.id) return;
    if (Math.hypot(e.clientX - P.start[0], e.clientY - P.start[1]) > 4) P.moved = true;
    if (P.tool === "eraser") return rub(e);
    var a = P.cur && anchorOf(P.cur); if (!a) return; var r = a.getBoundingClientRect();
    (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(function (v) { var p = P.cur.p, x = v.clientX - r.left, y = v.clientY - r.top; if (Math.hypot(x - p[p.length - 2], y - p[p.length - 1]) > 1.2) p.push(Math.round(x * 10) / 10, Math.round(y * 10) / 10); });
    redraw();
  });
  function lift(e) {
    delete P.touches[e.pointerId]; if (e.pointerId !== P.id) return; P.id = null;
    var st = P.cur; P.cur = null;
    if (e.type === "pointerup" && !P.moved && tap(e)) return redraw();
    if (st) P.list.push(st); redraw();
  }
  cv.addEventListener("pointerup", lift); cv.addEventListener("pointercancel", lift);
  bar.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; var a = b.dataset.act;
    if (b.dataset.tool) return setTool(b.dataset.tool);
    if (b.dataset.inkColor) { P.color = b.dataset.inkColor; return setTool("pen"); }
    if (a === "undo") { for (var i = P.list.length - 1; i >= 0; i--) if (anchorOf(P.list[i])) { P.list.splice(i, 1); break; } return redraw(); } // the last stroke still on the page
    if (a === "clear") { P.list = []; return redraw(); }
    if (a === "page") return toggle(true);
    if (a === "close") pen(false);
  });
  document.addEventListener("keydown", function (e) {
    if (!P.on || open || /^(INPUT|TEXTAREA|SELECT|MATH-FIELD)$/.test(e.target.tagName)) return;
    if (e.key === "Escape") pen(false);
    else if ((e.ctrlKey || e.metaKey) && !e.shiftKey && e.key.toLowerCase() === "z") { e.preventDefault(); bar.querySelector('[data-act="undo"]').click(); }
  });
  window.addEventListener("scroll", redraw, { passive: true, capture: true }); window.addEventListener("resize", redraw);
  function watch() { new MutationObserver(function () { if (P.on) redraw(); }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "hidden", "open", "style"] }); if (window.ResizeObserver) new ResizeObserver(redraw).observe(document.body); }
  btn.addEventListener("click", function () { pen(true); });
  win.querySelector(".sp-close").addEventListener("click", function () { toggle(false); });
  win.addEventListener("keydown", function (e) { if (e.key === "Escape") toggle(false); });
  window.addEventListener("resize", function () { if (open) place(false); });

  function mount() { document.body.appendChild(cv); document.body.appendChild(btn); document.body.appendChild(bar); document.body.appendChild(win); watch(); }
  if (document.body) mount(); else document.addEventListener("DOMContentLoaded", mount);
  window.SatyaPen = { open: function () { pen(true); }, close: function () { pen(false); } };
  window.SatyaScratchpad = { open: function () { toggle(true); }, close: function () { toggle(false); }, evaluate: evaluate };
})();
