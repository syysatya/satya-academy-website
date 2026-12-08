/* Satya Board: a maths whiteboard for rough work and homework.
   Pen (pressure from a pen tablet, or from writing speed with a mouse), highlighter, eraser, straight line,
   4 colours, 3 sizes, blank / lined / graph paper, pages, undo and redo, zoom and scroll.
   Works with mouse, trackpad, pen tablet and touch screen. While a pen is in use, touches only scroll (palm rejection).
   Needs /tools/lib/vendor/perfect-freehand/perfect-freehand.min.js (MIT) loaded first, and satya-board.css.

     var board = SatyaBoard.create(element, {
       page: { w: 1000, h: 1414 },   // size of one page in board units (default A4 shape)
       paper: "grid",                // "blank" | "lines" | "grid"
       data: savedData,              // optional, from board.getData()
       onChange: function () {}      // called after every change (to save a draft)
     });
     board.getData()  -> plain JSON to save;   board.setData(data)
     board.toImages() -> Promise of PNG Blobs, one per page (for sending homework)   */
(function () {
  "use strict";
  var COLORS = [["#1b1d24", "Black"], ["#1f4fd1", "Blue"], ["#d62828", "Red"], ["#1a8a3a", "Green"]];
  var SIZES = { pen: [3, 6, 11], hl: [18, 28, 40], eraser: [10, 20, 36], line: [3, 6, 11] };
  var GAP = 28, MIN_ZOOM = 0.25, MAX_ZOOM = 5;
  var ICON = {
    pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
    hl: '<path d="M9 14l-4 4h6l2-2"/><path d="M9 14l7-9 4 4-9 7z"/>',
    eraser: '<path d="M7 20h11"/><path d="M5 15l9-10 6 6-8 9H8z"/><path d="M10 10l6 6"/>',
    line: '<path d="M5 19L19 5"/><circle cx="5" cy="19" r="1.5"/><circle cx="19" cy="5" r="1.5"/>',
    hand: '<path d="M8 13V6a1.5 1.5 0 013 0v5"/><path d="M11 11V4.5a1.5 1.5 0 013 0V11"/><path d="M14 11V6a1.5 1.5 0 013 0v7c0 4-2.5 7-6 7-3 0-4.5-1.5-6-4l-1.6-2.7a1.5 1.5 0 012.6-1.5L8 13"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>',
    redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 000 12h3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>',
    fit: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    page: '<path d="M6 3h9l4 4v14H6z"/><path d="M12 11v6M9 14h6"/>',
    clear: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'
  };
  function icon(name) { return '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[name] + "</svg>"; }
  function h(tag, cls, html) { var n = document.createElement(tag); if (cls) n.className = cls; if (html != null) n.innerHTML = html; return n; }
  function r1(v) { return Math.round(v * 10) / 10; }

  function create(root, opts) {
    opts = opts || {};
    if (!window.PerfectFreehand) throw new Error("Load perfect-freehand.min.js before satya-board.js");
    var getStroke = window.PerfectFreehand.getStroke;
    var W = (opts.page && opts.page.w) || 1000, H = (opts.page && opts.page.h) || 1414;
    var pages = [{ strokes: [] }], paper = opts.paper || "grid";
    var tool = "pen", color = COLORS[0][0], sizeIx = 1;
    var undo = [], redo = [];
    var view = { s: 1, tx: 0, ty: 0, zoom: 1 }, fitted = false;
    var hover = null, penSeen = false, spaceDown = false, live = null, erasing = null, pan = null, touches = {};
    var dpr = 1, cw = 0, ch = 0, baseDirty = true, frame = 0;

    // ---------- layout ----------
    root.classList.add("sb");
    root.tabIndex = 0;
    root.setAttribute("aria-label", "Whiteboard. Shortcuts: P pen, H highlighter, E eraser, L line, Ctrl+Z undo.");
    var bar = h("div", "sb-bar"); bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", "Whiteboard tools");
    var stage = h("div", "sb-stage");
    var cv = h("canvas", "sb-canvas"); cv.setAttribute("role", "img"); cv.setAttribute("aria-label", "Writing area");
    var base = document.createElement("canvas");
    stage.appendChild(cv);
    var pageLabel = h("div", "sb-pageno"); stage.appendChild(pageLabel);
    root.appendChild(bar); root.appendChild(stage);
    var ctx = cv.getContext("2d"), bctx = base.getContext("2d");

    function btn(name, label, on) {
      var b = h("button", "sb-btn", icon(name)); b.type = "button"; b.title = label; b.setAttribute("aria-label", label);
      b.addEventListener("click", function () { on(); root.focus({ preventScroll: true }); }); return b;
    }
    var toolBtns = {};
    [["pen", "Pen (P)"], ["hl", "Highlighter (H)"], ["eraser", "Eraser (E)"], ["line", "Straight line (L)"], ["hand", "Move the page (hold Space)"]].forEach(function (t) {
      var b = btn(t[0], t[1], function () { setTool(t[0]); }); b.setAttribute("aria-pressed", "false"); toolBtns[t[0]] = b; bar.appendChild(b);
    });
    bar.appendChild(h("span", "sb-sep"));
    var colorBtns = COLORS.map(function (c) {
      var b = h("button", "sb-color"); b.type = "button"; b.title = c[1]; b.setAttribute("aria-label", c[1] + " ink"); b.style.setProperty("--ink", c[0]);
      b.addEventListener("click", function () { color = c[0]; if (tool === "eraser" || tool === "hand") setTool("pen"); paint(); root.focus({ preventScroll: true }); });
      bar.appendChild(b); return b;
    });
    bar.appendChild(h("span", "sb-sep"));
    var sizeBtns = [0, 1, 2].map(function (i) {
      var b = h("button", "sb-size", '<span style="width:' + (4 + i * 4) + "px;height:" + (4 + i * 4) + 'px"></span>'); b.type = "button";
      b.title = ["Thin", "Medium", "Thick"][i]; b.setAttribute("aria-label", b.title);
      b.addEventListener("click", function () { sizeIx = i; paint(); root.focus({ preventScroll: true }); });
      bar.appendChild(b); return b;
    });
    bar.appendChild(h("span", "sb-sep"));
    var undoBtn = btn("undo", "Undo (Ctrl+Z)", doUndo), redoBtn = btn("redo", "Redo (Ctrl+Y)", doRedo);
    bar.appendChild(undoBtn); bar.appendChild(redoBtn);
    bar.appendChild(h("span", "sb-sep"));
    var paperSel = h("select", "sb-paper"); paperSel.setAttribute("aria-label", "Paper");
    [["grid", "Graph paper"], ["lines", "Lined paper"], ["blank", "Blank paper"]].forEach(function (p) { var o = h("option", "", p[1]); o.value = p[0]; paperSel.appendChild(o); });
    paperSel.addEventListener("change", function () { act({ t: "paper", from: paper, to: paperSel.value }); });
    bar.appendChild(paperSel);
    bar.appendChild(btn("page", "Add a page", function () { act({ t: "page", at: pages.length }); scrollToPage(pages.length - 1); }));
    bar.appendChild(btn("clear", "Clear this page", function () {
      var p = currentPage(); if (!pages[p].strokes.length) return;
      if (confirm("Clear everything on page " + (p + 1) + "?")) act({ t: "clear", p: p, strokes: pages[p].strokes.slice() });
    }));
    bar.appendChild(h("span", "sb-grow"));
    // Zoom buttons (hidden on phones, where two fingers zoom)
    [["minus", "Zoom out", function () { zoomAt(1 / 1.25, cw / 2, ch / 2); }], ["fit", "Fit page width", function () { fit(); }], ["plus", "Zoom in", function () { zoomAt(1.25, cw / 2, ch / 2); }]]
      .forEach(function (z) { var b = btn(z[0], z[1], z[2]); b.classList.add("sb-zoom"); bar.appendChild(b); });

    function paint() {
      Object.keys(toolBtns).forEach(function (k) { toolBtns[k].setAttribute("aria-pressed", String(k === tool)); });
      colorBtns.forEach(function (b, i) { b.setAttribute("aria-pressed", String(COLORS[i][0] === color)); });
      sizeBtns.forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === sizeIx)); });
      undoBtn.disabled = !undo.length; redoBtn.disabled = !redo.length;
      paperSel.value = paper;
      stage.dataset.tool = tool;
    }
    function setTool(t) { tool = t; paint(); }

    // ---------- geometry ----------
    function pageTop(i) { return i * (H + GAP); }
    function toBoard(x, y) { return { x: (x - view.tx) / view.s, y: (y - view.ty) / view.s }; }
    function pageAt(by) { var i = Math.floor(by / (H + GAP)); return i >= 0 && i < pages.length && by - pageTop(i) <= H ? i : -1; }
    function currentPage() {
      var mid = toBoard(cw / 2, ch / 2).y, i = Math.max(0, Math.min(pages.length - 1, Math.floor(mid / (H + GAP))));
      return i;
    }
    function fitScale() { return Math.max(0.05, (cw - 32) / W); }
    function fit() { view.zoom = 1; view.s = fitScale(); view.tx = Math.max(16, (cw - W * view.s) / 2); view.ty = 16 - pageTop(currentPageSafe()) * view.s; clamp(); baseDirty = true; request(); }
    function currentPageSafe() { return fitted ? currentPage() : 0; }
    function zoomAt(k, x, y) {
      var z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, view.zoom * k)); k = z / view.zoom; view.zoom = z;
      view.tx = x - (x - view.tx) * k; view.ty = y - (y - view.ty) * k; view.s *= k; clamp(); baseDirty = true; request();
    }
    function clamp() {
      var totalH = (pages.length * (H + GAP) - GAP) * view.s, pw = W * view.s;
      if (pw <= cw) view.tx = (cw - pw) / 2; else view.tx = Math.min(16, Math.max(cw - pw - 16, view.tx));
      view.ty = Math.min(16, Math.max(Math.min(16, ch - totalH - 16), view.ty));
    }
    function scrollToPage(i) { view.ty = 16 - pageTop(i) * view.s; clamp(); baseDirty = true; request(); }

    // ---------- strokes ----------
    function strokeSize(k, i) { return SIZES[k][i]; }
    function outline(st) {
      if (st._path) return st._path;
      var p = new Path2D(), pts = st.pts;
      if (st.k === "line") {
        p.moveTo(pts[0][0], pts[0][1]); p.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
      } else {
        var o = getStroke(pts, st.k === "hl"
          ? { size: st.s, thinning: 0, smoothing: 0.5, streamline: 0.4, simulatePressure: false, last: !st._live, start: { cap: false }, end: { cap: false } }
          : { size: st.s, thinning: st.pr ? 0.65 : 0.5, smoothing: 0.55, streamline: 0.45, simulatePressure: !st.pr, last: !st._live });
        if (!o.length) return p;
        p.moveTo(o[0][0], o[0][1]);
        for (var i = 1; i < o.length; i++) { var a = o[i], b = o[(i + 1) % o.length]; p.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
        p.closePath();
      }
      if (!st._live) st._path = p;
      return p;
    }
    function drawStroke(c, st) {
      var p = outline(st);
      if (st.k === "line") { c.strokeStyle = st.c; c.lineWidth = st.s; c.lineCap = "round"; c.stroke(p); return; }
      if (st.k === "hl") { c.save(); c.globalAlpha = 0.32; c.fillStyle = st.c; c.fill(p); c.restore(); return; }
      c.fillStyle = st.c; c.fill(p);
    }
    function drawPaper(c, kind) {
      c.fillStyle = "#ffffff"; c.fillRect(0, 0, W, H);
      if (kind === "blank") return;
      c.lineWidth = 1;
      if (kind === "lines") {
        c.strokeStyle = "#c7d6ec"; c.beginPath();
        for (var y = 90; y < H - 30; y += 36) { c.moveTo(30, y); c.lineTo(W - 30, y); }
        c.stroke();
        c.strokeStyle = "#f0b3b3"; c.beginPath(); c.moveTo(90, 30); c.lineTo(90, H - 30); c.stroke();
        return;
      }
      var step = 25;
      c.strokeStyle = "#e3ebf7"; c.beginPath();
      for (var x = step; x < W; x += step) { c.moveTo(x, 0); c.lineTo(x, H); }
      for (var yy = step; yy < H; yy += step) { c.moveTo(0, yy); c.lineTo(W, yy); }
      c.stroke();
      c.strokeStyle = "#c6d5ec"; c.beginPath();
      for (x = step * 4; x < W; x += step * 4) { c.moveTo(x, 0); c.lineTo(x, H); }
      for (yy = step * 4; yy < H; yy += step * 4) { c.moveTo(0, yy); c.lineTo(W, yy); }
      c.stroke();
    }
    function renderBase() {
      bctx.setTransform(1, 0, 0, 1, 0, 0);
      bctx.fillStyle = getComputedStyle(stage).getPropertyValue("--sb-desk").trim() || "#e9eef6";
      bctx.fillRect(0, 0, base.width, base.height);
      for (var i = 0; i < pages.length; i++) {
        var top = pageTop(i) * view.s + view.ty;
        if (top > ch || top + H * view.s < 0) continue;
        bctx.setTransform(view.s * dpr, 0, 0, view.s * dpr, view.tx * dpr, top * dpr);
        bctx.save(); bctx.shadowColor = "rgba(12,29,58,.18)"; bctx.shadowBlur = 8 * view.s; bctx.fillStyle = "#fff"; bctx.fillRect(0, 0, W, H); bctx.restore();
        bctx.save(); bctx.beginPath(); bctx.rect(0, 0, W, H); bctx.clip();
        drawPaper(bctx, paper);
        pages[i].strokes.forEach(function (st) { if (!st._hidden) drawStroke(bctx, st); });
        bctx.restore();
      }
      baseDirty = false;
    }
    function request() { if (!frame) frame = requestAnimationFrame(render); }
    function render() {
      frame = 0;
      if (!cw) return;
      if (baseDirty) renderBase();
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(base, 0, 0);
      if (live) {
        ctx.setTransform(view.s * dpr, 0, 0, view.s * dpr, view.tx * dpr, (pageTop(live.p) * view.s + view.ty) * dpr);
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); drawStroke(ctx, live.st); ctx.restore();
      }
      var ring = (erasing && erasing.at) || (tool === "eraser" && hover);
      if (ring) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.strokeStyle = "rgba(12,29,58,.55)"; ctx.lineWidth = 1.5; ctx.beginPath();
        ctx.arc(ring.x, ring.y, SIZES.eraser[sizeIx] * view.s, 0, Math.PI * 2); ctx.stroke();
      }
      var cp = currentPage();
      pageLabel.textContent = "Page " + (cp + 1) + " of " + pages.length;
    }

    // ---------- undo / redo ----------
    function apply(a, back) {
      if (a.t === "add") { if (back) pages[a.p].strokes.splice(pages[a.p].strokes.indexOf(a.st), 1); else pages[a.p].strokes.push(a.st); }
      else if (a.t === "erase" || a.t === "clear") {
        if (back) a.strokes.forEach(function (st) { st._hidden = false; if (pages[a.p].strokes.indexOf(st) < 0) pages[a.p].strokes.push(st); });
        else pages[a.p].strokes = pages[a.p].strokes.filter(function (st) { return a.strokes.indexOf(st) < 0; });
        if (back) pages[a.p].strokes.sort(function (x, y) { return x._n - y._n; });
      }
      else if (a.t === "page") { if (back) pages.splice(a.at, 1); else pages.splice(a.at, 0, { strokes: [] }); }
      else if (a.t === "paper") { paper = back ? a.from : a.to; }
    }
    var counter = 0;
    function act(a) { apply(a, false); undo.push(a); if (undo.length > 200) undo.shift(); redo = []; changed(); }
    function doUndo() { var a = undo.pop(); if (!a) return; apply(a, true); redo.push(a); changed(); }
    function doRedo() { var a = redo.pop(); if (!a) return; apply(a, false); undo.push(a); changed(); }
    function changed() { clamp(); baseDirty = true; paint(); request(); if (opts.onChange) try { opts.onChange(); } catch (e) { if (window.console) console.error(e); } }

    // ---------- input ----------
    function pos(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function startStroke(e, at) {
      var b = toBoard(at.x, at.y), p = pageAt(b.y);
      if (p < 0) return false;
      var ly = b.y - pageTop(p);
      if (tool === "eraser") { erasing = { p: p, strokes: [], at: at }; eraseAt(b.x, ly, p); return true; }
      var pr = e.pointerType === "pen" && e.pressure > 0 && e.pressure !== 0.5;
      var st = { k: tool === "hl" ? "hl" : tool === "line" ? "line" : "pen", c: color, s: strokeSize(tool === "hl" ? "hl" : tool === "line" ? "line" : "pen", sizeIx), pr: pr || e.pointerType === "pen", pts: [[r1(b.x), r1(ly), e.pointerType === "pen" ? e.pressure || 0.5 : 0.5]], _live: true, _n: ++counter };
      if (st.k === "line") st.pts.push(st.pts[0].slice());
      live = { p: p, st: st, id: e.pointerId };
      request(); return true;
    }
    function moveStroke(e) {
      var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; if (!evs.length) evs = [e];
      for (var i = 0; i < evs.length; i++) {
        var at = pos(evs[i]), b = toBoard(at.x, at.y), ly = b.y - pageTop(live ? live.p : erasing.p);
        if (erasing) { erasing.at = at; eraseAt(b.x, ly, erasing.p); continue; }
        var pt = [r1(Math.max(0, Math.min(W, b.x))), r1(Math.max(0, Math.min(H, ly))), evs[i].pointerType === "pen" ? evs[i].pressure || 0.5 : 0.5];
        if (live.st.k === "line") {
          if (e.shiftKey) { var a0 = live.st.pts[0], dx = pt[0] - a0[0], dy = pt[1] - a0[1], ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4), len = Math.hypot(dx, dy); pt[0] = r1(a0[0] + len * Math.cos(ang)); pt[1] = r1(a0[1] + len * Math.sin(ang)); }
          live.st.pts[1] = pt;
        } else {
          var last = live.st.pts[live.st.pts.length - 1];
          if (Math.abs(last[0] - pt[0]) + Math.abs(last[1] - pt[1]) >= 0.6) live.st.pts.push(pt);
        }
      }
      request();
    }
    function endStroke() {
      if (erasing) {
        var er = erasing; erasing = null;
        if (er.strokes.length) act({ t: "erase", p: er.p, strokes: er.strokes }); else request();
        return;
      }
      if (!live) return;
      var l = live; live = null;
      delete l.st._live; l.st._path = null;
      if (l.st.k === "line" && Math.hypot(l.st.pts[1][0] - l.st.pts[0][0], l.st.pts[1][1] - l.st.pts[0][1]) < 2) { request(); return; }
      act({ t: "add", p: l.p, st: l.st });
    }
    function cancelStroke() { live = null; if (erasing) { erasing.strokes.forEach(function (st) { st._hidden = false; }); erasing = null; baseDirty = true; } request(); }
    function eraseAt(x, y, p) {
      var rad = SIZES.eraser[sizeIx], hit = false;
      pages[p].strokes.forEach(function (st) {
        if (st._hidden) return;
        var reach = rad + st.s / 2, pts = st.pts;
        for (var i = 0; i < pts.length; i++) {
          var a = pts[i], b = pts[i + 1] || a, dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
          var t = L ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)) : 0;
          if (Math.hypot(a[0] + t * dx - x, a[1] + t * dy - y) <= reach) { st._hidden = true; erasing.strokes.push(st); hit = true; break; }
        }
      });
      if (hit) baseDirty = true;
      request();
    }

    cv.addEventListener("pointerdown", function (e) {
      root.focus({ preventScroll: true });
      var at = pos(e);
      if (e.pointerType === "pen") penSeen = true;
      if (e.pointerType === "touch") {
        touches[e.pointerId] = at;
        var ids = Object.keys(touches);
        if (ids.length === 2) { // second finger: this is a scroll or pinch, not writing
          if (live || erasing) cancelStroke();
          var t0 = touches[ids[0]], t1 = touches[ids[1]];
          pan = { pinch: true, d: Math.hypot(t0.x - t1.x, t0.y - t1.y), mx: (t0.x + t1.x) / 2, my: (t0.y + t1.y) / 2 };
          return;
        }
        if (penSeen || tool === "hand") { pan = { x: at.x, y: at.y }; cv.setPointerCapture(e.pointerId); return; }
      }
      var wantsPan = tool === "hand" || spaceDown || e.button === 1 || e.button === 2;
      if (wantsPan) { e.preventDefault(); pan = { x: at.x, y: at.y }; cv.setPointerCapture(e.pointerId); stage.classList.add("sb-panning"); return; }
      if (e.button !== 0 && e.pointerType === "mouse") return;
      if (startStroke(e, at)) { cv.setPointerCapture(e.pointerId); e.preventDefault(); }
    });
    cv.addEventListener("pointermove", function (e) {
      var at = pos(e);
      if (e.pointerType === "touch" && touches[e.pointerId]) {
        touches[e.pointerId] = at;
        var ids = Object.keys(touches);
        if (pan && pan.pinch && ids.length >= 2) {
          var t0 = touches[ids[0]], t1 = touches[ids[1]], d = Math.hypot(t0.x - t1.x, t0.y - t1.y), mx = (t0.x + t1.x) / 2, my = (t0.y + t1.y) / 2;
          view.tx += mx - pan.mx; view.ty += my - pan.my;
          if (pan.d > 10) zoomAt(d / pan.d, mx, my); else { clamp(); baseDirty = true; request(); }
          pan.d = d; pan.mx = mx; pan.my = my; return;
        }
      }
      if (pan && !pan.pinch) { view.tx += at.x - pan.x; view.ty += at.y - pan.y; pan.x = at.x; pan.y = at.y; clamp(); baseDirty = true; request(); return; }
      if ((live && live.id === e.pointerId) || erasing) { moveStroke(e); return; }
      if (tool === "eraser" && e.pointerType !== "touch") { hover = at; request(); }
    });
    cv.addEventListener("pointerleave", function () { if (hover) { hover = null; request(); } });
    function up(e) {
      if (e.pointerType === "touch") { delete touches[e.pointerId]; if (pan && pan.pinch) { if (!Object.keys(touches).length) pan = null; return; } }
      if (pan) { pan = null; stage.classList.remove("sb-panning"); return; }
      endStroke();
    }
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", function (e) { delete touches[e.pointerId]; pan = null; cancelStroke(); });
    cv.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    cv.addEventListener("wheel", function (e) {
      e.preventDefault();
      var at = pos(e);
      if (e.ctrlKey || e.metaKey) { zoomAt(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0025)), at.x, at.y); return; } // trackpad pinch arrives as ctrl+wheel
      var k = e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? ch : 1;
      view.tx -= (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * k; if (!(e.shiftKey && !e.deltaX)) view.ty -= e.deltaY * k;
      clamp(); baseDirty = true; request();
    }, { passive: false });
    root.addEventListener("keydown", function (e) {
      if (e.target !== root && e.target !== cv) return;
      var k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
      if (mod && k === "z") { e.preventDefault(); if (e.shiftKey) doRedo(); else doUndo(); return; }
      if (mod && k === "y") { e.preventDefault(); doRedo(); return; }
      if (mod || e.altKey) return;
      if (k === " ") { spaceDown = true; stage.classList.add("sb-panning"); e.preventDefault(); return; }
      var map = { p: "pen", h: "hl", e: "eraser", l: "line" };
      if (map[k]) { setTool(map[k]); e.preventDefault(); }
      else if (k === "+" || k === "=") zoomAt(1.25, cw / 2, ch / 2);
      else if (k === "-") zoomAt(1 / 1.25, cw / 2, ch / 2);
    });
    root.addEventListener("keyup", function (e) { if (e.key === " ") { spaceDown = false; stage.classList.remove("sb-panning"); } });

    var ro = new ResizeObserver(function () {
      var r = stage.getBoundingClientRect(); if (!r.width || !r.height) return;
      var keep = fitted ? toBoard(cw / 2, 0) : null, oldS = view.s;
      dpr = window.devicePixelRatio || 1; cw = r.width; ch = r.height;
      cv.width = base.width = Math.round(cw * dpr); cv.height = base.height = Math.round(ch * dpr);
      if (!fitted) { fitted = true; view.zoom = 1; view.s = fitScale(); view.tx = 16; view.ty = 16; }
      else { view.s = fitScale() * view.zoom; view.ty = view.ty * (view.s / oldS); if (keep) view.tx = cw / 2 - keep.x * view.s; }
      clamp(); baseDirty = true; render();
    });
    ro.observe(stage);

    // ---------- saving ----------
    function getData() {
      return {
        v: 1, paper: paper, page: { w: W, h: H },
        pages: pages.map(function (pg) {
          return { strokes: pg.strokes.map(function (st) { var flat = []; st.pts.forEach(function (q) { flat.push(q[0], q[1], Math.round(q[2] * 100) / 100); }); return { k: st.k, c: st.c, s: st.s, pr: st.pr ? 1 : 0, p: flat }; }) };
        })
      };
    }
    function setData(d) {
      if (!d || !Array.isArray(d.pages)) return;
      paper = d.paper || paper;
      pages = d.pages.map(function (pg) {
        return { strokes: (pg.strokes || []).map(function (s) { var pts = []; for (var i = 0; i + 2 < s.p.length; i += 3) pts.push([s.p[i], s.p[i + 1], s.p[i + 2]]); return { k: s.k, c: s.c, s: s.s, pr: !!s.pr, pts: pts, _n: ++counter }; }) };
      });
      if (!pages.length) pages = [{ strokes: [] }];
      undo = []; redo = []; clamp(); baseDirty = true; paint(); request();
    }
    function toImages(scale) {
      scale = scale || 1.6;
      return Promise.all(pages.map(function (pg) {
        var c = document.createElement("canvas"); c.width = Math.round(W * scale); c.height = Math.round(H * scale);
        var x = c.getContext("2d"); x.setTransform(scale, 0, 0, scale, 0, 0); drawPaper(x, paper);
        pg.strokes.forEach(function (st) { drawStroke(x, st); });
        return new Promise(function (res) { c.toBlob(res, "image/png"); });
      }));
    }
    if (opts.data) setData(opts.data);
    paint();
    return {
      getData: getData, setData: setData, toImages: toImages,
      isEmpty: function () { return pages.every(function (p) { return !p.strokes.length; }); },
      setTool: setTool, undo: doUndo, redo: doRedo, focus: function () { root.focus({ preventScroll: true }); },
      destroy: function () { ro.disconnect(); root.innerHTML = ""; root.classList.remove("sb"); }
    };
  }

  window.SatyaBoard = { create: create };
})();
