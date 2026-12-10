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
     board.toImages() -> Promise of PNG Blobs, one per page (for sending homework)
   Live mode (the class board), with opts.live = true:
     opts.me (user id), opts.teacher, opts.color, opts.onOp(op) for each change to send, opts.onLive(drawing|null),
     opts.onLaser(point), opts.onView(view), opts.canErase(stroke). Extra tools: arrow, rectangle, ellipse, text, laser.
     board.load(strokes, pages, paper)  board.remote(op)  board.setReadOnly(bool)  board.getView()  board.setView(v)   */
(function () {
  "use strict";
  var COLORS = [["#1b1d24", "Black"], ["#1f4fd1", "Blue"], ["#d62828", "Red"], ["#1a8a3a", "Green"]];
  var SIZES = { pen: [3, 6, 11], hl: [18, 28, 40], eraser: [10, 20, 36], line: [3, 6, 11] };
  var GAP = 28, MIN_ZOOM = 0.25, MAX_ZOOM = 5, LASER_MS = 1400;
  var SHAPES = { line: 1, arrow: 1, rect: 1, ellipse: 1, poly: 1 };
  var HOLD_MS = 500;
  // ---------- smart shapes: hold the pen still at the end of a stroke and it snaps to a clean shape ----------
  function rdp(pts, eps) { // Ramer-Douglas-Peucker on [x,y] points
    if (pts.length < 3) return pts.slice();
    var a = pts[0], b = pts[pts.length - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, far = 0, idx = 0;
    for (var i = 1; i < pts.length - 1; i++) { var d = Math.abs(dy * pts[i][0] - dx * pts[i][1] + b[0] * a[1] - b[1] * a[0]) / L; if (d > far) { far = d; idx = i; } }
    if (far <= eps) return [a, b];
    var l = rdp(pts.slice(0, idx + 1), eps), r = rdp(pts.slice(idx), eps);
    return l.slice(0, -1).concat(r);
  }
  function recognize(raw) {
    var pts = raw.map(function (q) { return [q[0], q[1]]; });
    if (pts.length < 6) return null;
    var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity, len = 0;
    pts.forEach(function (q, i) { minX = Math.min(minX, q[0]); minY = Math.min(minY, q[1]); maxX = Math.max(maxX, q[0]); maxY = Math.max(maxY, q[1]); if (i) len += Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]); });
    var w = maxX - minX, h = maxY - minY, diag = Math.hypot(w, h);
    if (diag < 20) return null;
    var a = pts[0], b = pts[pts.length - 1], gap = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (gap / len > 0.9) { // a straight line; nearly level or upright lines snap exactly
      var ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, e = b.slice();
      if (Math.abs(Math.sin(ang * Math.PI / 180)) < 0.12) e[1] = a[1]; else if (Math.abs(Math.cos(ang * Math.PI / 180)) < 0.12) e[0] = a[0];
      return { k: "line", pts: [a, e] };
    }
    if (gap > 0.25 * Math.max(w, h)) return null; // open curve: leave it as it was drawn
    var cx = (minX + maxX) / 2, cy = (minY + maxY) / 2, rx = w / 2 || 1, ry = h / 2 || 1, err = 0;
    pts.forEach(function (q) { err += Math.abs(Math.hypot((q[0] - cx) / rx, (q[1] - cy) / ry) - 1); });
    err /= pts.length;
    // Corners of the closed shape: split at the point farthest from the start, simplify each half.
    var ring = pts.concat([pts[0]]), fi = 0, fd = 0;
    ring.forEach(function (q, i) { var dd = Math.hypot(q[0] - ring[0][0], q[1] - ring[0][1]); if (dd > fd) { fd = dd; fi = i; } });
    var corners = rdp(ring.slice(0, fi + 1), diag * 0.07).slice(0, -1).concat(rdp(ring.slice(fi), diag * 0.07));
    if (Math.hypot(corners[0][0] - corners[corners.length - 1][0], corners[0][1] - corners[corners.length - 1][1]) < diag * 0.12) corners.pop();
    var n = corners.length;
    if (err < 0.12 && n > 4) { // circle or ellipse; nearly round becomes a true circle
      if (Math.abs(w - h) < 0.15 * Math.max(w, h)) { var rr = (w + h) / 4; return { k: "ellipse", pts: [[cx - rr, cy - rr], [cx + rr, cy + rr]] }; }
      return { k: "ellipse", pts: [[minX, minY], [maxX, maxY]] };
    }
    if (n === 3) return { k: "poly", pts: corners };
    if (n === 4) {
      if (Math.abs(w - h) < 0.12 * Math.max(w, h)) { var sq = (w + h) / 2; return { k: "rect", pts: [[cx - sq / 2, cy - sq / 2], [cx + sq / 2, cy + sq / 2]] }; }
      return { k: "rect", pts: [[minX, minY], [maxX, maxY]] };
    }
    if (err < 0.2) return { k: "ellipse", pts: [[minX, minY], [maxX, maxY]] };
    return null;
  }
  var pictures = {};
  function newId() { var a = ""; for (var i = 0; i < 14; i++) a += "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)]; return a; }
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
    clear: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    arrow: '<path d="M5 19L19 5"/><path d="M10 5h9v9"/>',
    rect: '<rect x="4" y="6" width="16" height="12" rx="1"/>',
    ellipse: '<ellipse cx="12" cy="12" rx="8" ry="6"/>',
    text: '<path d="M5 6V4h14v2"/><path d="M12 4v16M9 20h6"/>',
    laser: '<circle cx="12" cy="12" r="3" fill="currentColor"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>',
    ruler: '<rect x="2" y="8" width="20" height="8" rx="1" transform="rotate(-30 12 12)"/><path d="M7 9.5l1 1.7M10 7.8l1 1.7M13 6.1l1 1.7"/>',
    protractor: '<path d="M3 17a9 9 0 0 1 18 0z"/><path d="M12 17l5-6"/>',
    compass: '<circle cx="12" cy="4" r="1.6"/><path d="M11.2 5.4L6 20M12.8 5.4L18 20"/>'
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
    var tool = "pen", color = opts.color || COLORS[0][0], sizeIx = 1;
    var geo = {}, geoBtns = {}, geoDrag = null, CM = 40;
    var LIVE = !!opts.live, readOnly = false, remoteLive = {}, lasers = {}, lastView = "", textBox = null;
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
    var TOOLS = [["pen", "Pen (P)"], ["hl", "Highlighter (H)"], ["eraser", "Eraser (E)"], ["line", "Straight line (L)"]];
    if (LIVE) TOOLS = TOOLS.concat([["arrow", "Arrow (A)"], ["rect", "Rectangle (R)"], ["ellipse", "Circle or ellipse (O)"], ["text", "Text (T)"], ["laser", "Laser pointer (X)"]]);
    TOOLS.push(["hand", "Move the page (hold Space)"]);
    var GEO_ON = opts.geometry !== false && (LIVE || opts.geometry);
    TOOLS.forEach(function (t) {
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
    [["grid", "Graph paper"], ["lines", "Ruled paper"], ["blank", "Plain paper"]].forEach(function (p) { var o = h("option", "", p[1]); o.value = p[0]; paperSel.appendChild(o); });
    paperSel.addEventListener("change", function () {
      if (LIVE) { paper = paperSel.value; send({ t: "paper", to: paper }); changed(); } else act({ t: "paper", from: paper, to: paperSel.value });
    });
    if (GEO_ON) {
      bar.appendChild(h("span", "sb-sep"));
      [["ruler", "Ruler: draw along its edge"], ["protractor", "Protractor: measure angles"], ["compass", "Compass: draw circles and arcs"]].forEach(function (g) {
        var b = btn(g[0], g[1], function () { toggleGeo(g[0]); }); geoBtns[g[0]] = b; bar.appendChild(b);
      });
    }
    var pageBtn = btn("page", "Add a page", function () {
      if (LIVE) { wantPage = true; send({ t: "page" }); return; } // the page appears when the board confirms it
      act({ t: "page", at: pages.length }); scrollToPage(pages.length - 1);
    });
    var clearBtn = btn("clear", "Clear this page", function () {
      var p = currentPage(); if (!pages[p].strokes.length) return;
      if (!confirm("Clear everything on page " + (p + 1) + "?")) return;
      if (LIVE) send({ t: "clear", pg: p }); else act({ t: "clear", p: p, strokes: pages[p].strokes.slice() });
    });
    var wantPage = false;
    if (!LIVE || opts.teacher) { bar.appendChild(paperSel); bar.appendChild(clearBtn); }
    bar.appendChild(pageBtn);
    bar.appendChild(h("span", "sb-grow"));
    // Zoom buttons (hidden on phones, where two fingers zoom)
    [["minus", "Zoom out", function () { zoomAt(1 / 1.25, cw / 2, ch / 2); }], ["fit", "Fit page width", function () { fit(); }], ["plus", "Zoom in", function () { zoomAt(1.25, cw / 2, ch / 2); }]]
      .forEach(function (z) { var b = btn(z[0], z[1], z[2]); b.classList.add("sb-zoom"); bar.appendChild(b); });

    function paint() {
      Object.keys(toolBtns).forEach(function (k) { toolBtns[k].setAttribute("aria-pressed", String(k === tool)); });
      colorBtns.forEach(function (b, i) { b.setAttribute("aria-pressed", String(COLORS[i][0] === color)); });
      sizeBtns.forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === sizeIx)); });
      undoBtn.disabled = readOnly || !undo.length; redoBtn.disabled = readOnly || !redo.length;
      paperSel.value = paper;
      stage.dataset.tool = tool;
    }
    function setTool(t) { if (readOnly && t !== "hand") return; commitText(); tool = t; paint(); }
    function send(op) { if (opts.onOp) try { opts.onOp(op); } catch (e) { if (window.console) console.error(e); } }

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
    // Pictures are loaded once and shared by every board on the page.
    function picture(key) {
      var p = pictures[key];
      if (!p) {
        p = pictures[key] = { img: new Image(), ok: false };
        p.img.onload = function () { p.ok = true; baseDirty = true; request(); };
        p.img.src = opts.imageUrl ? opts.imageUrl(key) : key;
      } else if (!p.ok) p.img.addEventListener("load", function () { baseDirty = true; request(); }, { once: true });
      return p;
    }
    // Adds a picture to the middle of the page in view (w x h is its natural size).
    function addImage(key, w, h) {
      if (readOnly) return;
      var p = currentPage(), k = Math.min(1, (W * 0.8) / w, (H * 0.6) / h), iw = w * k, ih = h * k;
      var top = Math.max(20, Math.min(H - ih - 20, toBoard(cw / 2, ch / 2).y - pageTop(p) - ih / 2)), left = (W - iw) / 2;
      act({ t: "add", p: p, st: { id: newId(), by: opts.me, k: "img", c: "#000000", s: 1, pr: false, t: key, pts: [[r1(left), r1(top), 0.5], [r1(left + iw), r1(top + ih), 0.5]], _n: ++counter } });
    }
    function strokeSize(k, i) { return SIZES[SIZES[k] ? k : k === "hl" ? "hl" : "line"][i]; }
    function textSize(s) { return s <= 3 ? 22 : s <= 6 ? 32 : 48; }
    // A box around a stroke (shapes and text are erased by touching their box).
    function bbox(st) {
      var a = st.pts[0], b = st.pts[st.pts.length - 1];
      if (st.k === "text") {
        var fs = textSize(st.s), lines = String(st.t || "").split("\n"), wmax = 0;
        lines.forEach(function (l) { wmax = Math.max(wmax, l.length * fs * 0.55); });
        return [a[0], a[1], a[0] + wmax, a[1] + lines.length * fs * 1.25];
      }
      if (st.k === "poly") { var xs = st.pts.map(function (q) { return q[0]; }), ys = st.pts.map(function (q) { return q[1]; }); return [Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys)]; }
      return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
    }
    function outline(st) {
      if (st._path) return st._path;
      var p = new Path2D(), pts = st.pts;
      var a0 = pts[0], a1 = pts[pts.length - 1];
      if (st.k === "line") {
        p.moveTo(a0[0], a0[1]); p.lineTo(a1[0], a1[1]);
      } else if (st.k === "arrow") {
        p.moveTo(a0[0], a0[1]); p.lineTo(a1[0], a1[1]);
        var ang = Math.atan2(a1[1] - a0[1], a1[0] - a0[0]), hl = Math.max(14, st.s * 3.2);
        p.moveTo(a1[0] - hl * Math.cos(ang - 0.45), a1[1] - hl * Math.sin(ang - 0.45)); p.lineTo(a1[0], a1[1]);
        p.lineTo(a1[0] - hl * Math.cos(ang + 0.45), a1[1] - hl * Math.sin(ang + 0.45));
      } else if (st.k === "rect") {
        p.rect(Math.min(a0[0], a1[0]), Math.min(a0[1], a1[1]), Math.abs(a1[0] - a0[0]), Math.abs(a1[1] - a0[1]));
      } else if (st.k === "poly") {
        p.moveTo(pts[0][0], pts[0][1]); for (var pi = 1; pi < pts.length; pi++) p.lineTo(pts[pi][0], pts[pi][1]); p.closePath();
      } else if (st.k === "ellipse") {
        p.ellipse((a0[0] + a1[0]) / 2, (a0[1] + a1[1]) / 2, Math.abs(a1[0] - a0[0]) / 2 || 0.5, Math.abs(a1[1] - a0[1]) / 2 || 0.5, 0, 0, Math.PI * 2);
      } else if (st.k === "text" || st.k === "img") {
        return p;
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
      if (SHAPES[st.k]) { c.strokeStyle = st.c; c.lineWidth = st.s; c.lineCap = "round"; c.lineJoin = "round"; c.stroke(p); return; }
      if (st.k === "img") {
        var a = st.pts[0], b = st.pts[st.pts.length - 1], im = picture(st.t);
        if (im.ok) c.drawImage(im.img, a[0], a[1], b[0] - a[0], b[1] - a[1]);
        else { c.fillStyle = "#eef3fb"; c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
        return;
      }
      if (st.k === "text") {
        var fs = textSize(st.s); c.fillStyle = st.c; c.font = "500 " + fs + "px Figtree, system-ui, sans-serif"; c.textBaseline = "top";
        String(st.t || "").split("\n").forEach(function (line, i) { c.fillText(line, st.pts[0][0], st.pts[0][1] + i * fs * 1.25); });
        return;
      }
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
      c.strokeStyle = "#d6e6fb"; c.beginPath();
      for (var x = step; x < W; x += step) { c.moveTo(x, 0); c.lineTo(x, H); }
      for (var yy = step; yy < H; yy += step) { c.moveTo(0, yy); c.lineTo(W, yy); }
      c.stroke();
      c.strokeStyle = "#a9c8f2"; c.beginPath();
      for (x = step * 4; x < W; x += step * 4) { c.moveTo(x, 0); c.lineTo(x, H); }
      for (yy = step * 4; yy < H; yy += step * 4) { c.moveTo(0, yy); c.lineTo(W, yy); }
      c.stroke();
    }
    function renderBase() {
      bctx.setTransform(1, 0, 0, 1, 0, 0);
      if (opts.transparent) bctx.clearRect(0, 0, base.width, base.height); // an annotation layer over another tool
      else { bctx.fillStyle = getComputedStyle(stage).getPropertyValue("--sb-desk").trim() || "#e9eef6"; bctx.fillRect(0, 0, base.width, base.height); }
      for (var i = 0; i < pages.length; i++) {
        var top = pageTop(i) * view.s + view.ty;
        if (top > ch || top + H * view.s < 0) continue;
        bctx.setTransform(view.s * dpr, 0, 0, view.s * dpr, view.tx * dpr, top * dpr);
        if (!opts.transparent) { bctx.save(); bctx.shadowColor = "rgba(12,29,58,.18)"; bctx.shadowBlur = 8 * view.s; bctx.fillStyle = "#fff"; bctx.fillRect(0, 0, W, H); bctx.restore(); }
        bctx.save(); bctx.beginPath(); bctx.rect(0, 0, W, H); bctx.clip();
        if (!opts.transparent) drawPaper(bctx, paper);
        // Pictures (PDF pages, graphs) first, so writing always sits on top of them.
        pages[i].strokes.forEach(function (st) { if (!st._hidden && st.k === "img") drawStroke(bctx, st); });
        pages[i].strokes.forEach(function (st) { if (!st._hidden && st.k !== "img") drawStroke(bctx, st); });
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
      if (live && live.st) {
        ctx.setTransform(view.s * dpr, 0, 0, view.s * dpr, view.tx * dpr, (pageTop(live.p) * view.s + view.ty) * dpr);
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); drawStroke(ctx, live.shape || live.st); ctx.restore();
      }
      var now = Date.now(), again = false;
      Object.keys(remoteLive).forEach(function (k) {
        var rl = remoteLive[k]; if (!pages[rl.p]) return;
        ctx.setTransform(view.s * dpr, 0, 0, view.s * dpr, view.tx * dpr, (pageTop(rl.p) * view.s + view.ty) * dpr);
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); drawStroke(ctx, rl.st); ctx.restore();
      });
      Object.keys(lasers).forEach(function (k) {
        var L = lasers[k], age = now - L.t;
        if (age > LASER_MS || !pages[L.p]) { delete lasers[k]; return; }
        again = true;
        var sx = L.x * view.s + view.tx, sy = (pageTop(L.p) + L.y) * view.s + view.ty;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1 - age / LASER_MS;
        ctx.fillStyle = "rgba(230,30,30,.35)"; ctx.beginPath(); ctx.arc(sx, sy, 14, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#e61e1e"; ctx.beginPath(); ctx.arc(sx, sy, 6, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      });
      if (again) request();
      drawGeo();
      if (opts.onView) { var v = getView(), key = v.cx.toFixed(0) + "," + v.ty.toFixed(0) + "," + v.z.toFixed(2); if (key !== lastView) { lastView = key; try { opts.onView(v); } catch (e) { /* page code */ } } }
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
        else { var gone = {}; a.strokes.forEach(function (st) { gone[st.id || ""] = 1; }); pages[a.p].strokes = pages[a.p].strokes.filter(function (st) { return a.strokes.indexOf(st) < 0 && !(st.id && gone[st.id]); }); }
        if (back) pages[a.p].strokes.sort(function (x, y) { return x._n - y._n; });
      }
      else if (a.t === "page") { if (back) pages.splice(a.at, 1); else pages.splice(a.at, 0, { strokes: [] }); }
      else if (a.t === "paper") { paper = back ? a.from : a.to; }
    }
    var counter = 0;
    function act(a) { apply(a, false); emit(a, false); undo.push(a); if (undo.length > 200) undo.shift(); redo = []; changed(); }
    function doUndo() { if (readOnly) return; var a = undo.pop(); if (!a) return; apply(a, true); emit(a, true); redo.push(a); changed(); }
    function doRedo() { if (readOnly) return; var a = redo.pop(); if (!a) return; apply(a, false); emit(a, false); undo.push(a); changed(); }
    // Live mode: tell the others. Undoing a new stroke deletes it; undoing an erase puts the strokes back.
    function emit(a, back) {
      if (!LIVE) return;
      var adding = (a.t === "add") !== back, list = a.t === "add" ? [a.st] : a.strokes || [];
      if (adding) list.forEach(function (st) { send({ t: "add", st: ser(st, a.p) }); });
      else if (list.length) send({ t: "del", ids: list.map(function (st) { return st.id; }) });
    }
    function ser(st, p) {
      var f = []; st.pts.forEach(function (q) { f.push(q[0], q[1], Math.round(q[2] * 100) / 100); });
      var o = { id: st.id, pg: p, k: st.k, c: st.c, s: st.s, pr: st.pr ? 1 : 0, f: f }; if (st.t) o.t = st.t; return o;
    }
    function unser(o) {
      var pts = []; for (var i = 0; i + 2 < o.f.length; i += 3) pts.push([o.f[i], o.f[i + 1], o.f[i + 2]]);
      return { id: o.id, by: o.by, k: o.k, c: o.c, s: o.s, pr: !!o.pr, pts: pts, t: o.t, _n: o.n || ++counter };
    }
    function changed() { clamp(); baseDirty = true; paint(); request(); if (opts.onChange) try { opts.onChange(); } catch (e) { if (window.console) console.error(e); } }

    // ---------- input ----------
    function pos(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function startStroke(e, at) {
      var b = toBoard(at.x, at.y), p = pageAt(b.y);
      if (p < 0) return false;
      var ly = b.y - pageTop(p);
      if (readOnly || tool === "hand") return false;
      if (tool === "eraser") { erasing = { p: p, strokes: [], at: at }; eraseAt(b.x, ly, p); return true; }
      if (tool === "laser") { laserAt(p, b.x, ly); live = { laser: true, p: p, id: e.pointerId }; return true; }
      if (tool === "text") { openText(p, b.x, ly); return false; }
      var pr = e.pointerType === "pen" && e.pressure > 0 && e.pressure !== 0.5;
      var k = tool === "hl" ? "hl" : SHAPES[tool] ? tool : "pen";
      var st = { id: newId(), by: opts.me, k: k, c: color, s: strokeSize(k === "hl" ? "hl" : k === "pen" ? "pen" : "line", sizeIx), pr: pr || e.pointerType === "pen", pts: [[r1(b.x), r1(ly), e.pointerType === "pen" ? e.pressure || 0.5 : 0.5]], _live: true, _n: ++counter };
      if (SHAPES[k]) st.pts.push(st.pts[0].slice());
      var snap = geo.ruler && (k === "pen" || k === "hl" || k === "line") ? rulerSnap(b.x, b.y) : null;
      if (snap) { st.k = "line"; st.s = strokeSize("line", sizeIx); st.pts = [[r1(snap.x), r1(snap.y - pageTop(p)), 0.5], [r1(snap.x), r1(snap.y - pageTop(p)), 0.5]]; }
      live = { p: p, st: st, id: e.pointerId };
      if (snap) live.ruler = true;
      request(); return true;
    }
    function moveStroke(e) {
      var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; if (!evs.length) evs = [e];
      for (var i = 0; i < evs.length; i++) {
        var at = pos(evs[i]), b = toBoard(at.x, at.y), ly = b.y - pageTop(live ? live.p : erasing.p);
        if (erasing) { erasing.at = at; eraseAt(b.x, ly, erasing.p); continue; }
        if (live.laser) { laserAt(live.p, b.x, ly); continue; }
        var pt = [r1(Math.max(0, Math.min(W, b.x))), r1(Math.max(0, Math.min(H, ly))), evs[i].pointerType === "pen" ? evs[i].pressure || 0.5 : 0.5];
        if (live.ruler) { var sp = rulerSnap(b.x, b.y, true); live.st.pts[1] = [r1(sp.x), r1(sp.y - pageTop(live.p)), 0.5]; request(); continue; }
        if (SHAPES[live.st.k]) {
          if (e.shiftKey && live.st.k === "line") { var a0 = live.st.pts[0], dx = pt[0] - a0[0], dy = pt[1] - a0[1], ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4), len = Math.hypot(dx, dy); pt[0] = r1(a0[0] + len * Math.cos(ang)); pt[1] = r1(a0[1] + len * Math.sin(ang)); }
          if (e.shiftKey && (live.st.k === "rect" || live.st.k === "ellipse")) { var q0 = live.st.pts[0], side = Math.max(Math.abs(pt[0] - q0[0]), Math.abs(pt[1] - q0[1])); pt[0] = r1(q0[0] + side * Math.sign(pt[0] - q0[0] || 1)); pt[1] = r1(q0[1] + side * Math.sign(pt[1] - q0[1] || 1)); }
          live.st.pts[1] = pt;
        } else {
          var last = live.st.pts[live.st.pts.length - 1];
          if (Math.abs(last[0] - pt[0]) + Math.abs(last[1] - pt[1]) >= 0.6) live.st.pts.push(pt);
          if (live.st.k === "pen" && (!live.still || Math.hypot(pt[0] - live.still[0], pt[1] - live.still[1]) > 4 / view.s)) {
            live.still = pt; live.shape = null; armHold();
          }
        }
      }
      if (opts.onLive && live && live.st) opts.onLive({ st: ser(live.st, live.p) });
      request();
    }
    var holdTimer = 0;
    function armHold() {
      clearTimeout(holdTimer);
      holdTimer = setTimeout(function () {
        if (!live || !live.st || live.st.k !== "pen" || opts.smartShapes === false) return;
        var sh = recognize(live.st.pts);
        if (!sh) return;
        live.shape = { id: live.st.id, by: live.st.by, k: sh.k, c: live.st.c, s: SIZES.line[sizeIx], pr: false, _live: true, _n: live.st._n,
          pts: sh.pts.map(function (q) { return [r1(q[0]), r1(q[1]), 0.5]; }) };
        if (opts.onLive) opts.onLive({ st: ser(live.shape, live.p) });
        request();
      }, HOLD_MS);
    }
    function laserAt(p, x, y) {
      lasers[opts.me || "me"] = { p: p, x: x, y: y, t: Date.now() };
      if (opts.onLaser) opts.onLaser({ pg: p, x: r1(x), y: r1(y) });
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
      if (l.laser) return;
      clearTimeout(holdTimer);
      if (l.shape) l.st = l.shape; // the stroke snapped to a shape while the pen was held still
      if (opts.onLive) opts.onLive(null);
      delete l.st._live; l.st._path = null;
      if (SHAPES[l.st.k] && Math.hypot(l.st.pts[1][0] - l.st.pts[0][0], l.st.pts[1][1] - l.st.pts[0][1]) < 2) { request(); return; }
      act({ t: "add", p: l.p, st: l.st });
    }
    function cancelStroke() { if (live && live.st && opts.onLive) opts.onLive(null); live = null; if (erasing) { erasing.strokes.forEach(function (st) { st._hidden = false; }); erasing = null; baseDirty = true; } request(); }
    function eraseAt(x, y, p) {
      var rad = SIZES.eraser[sizeIx], hit = false;
      pages[p].strokes.forEach(function (st) {
        if (st._hidden) return;
        if (opts.canErase && !opts.canErase(st)) return;
        if (st.k === "img") return; // pictures are removed with "Clear this page", not the eraser
        if (st.k !== "pen" && st.k !== "hl" && st.k !== "line") {
          var bb = bbox(st), pad = rad + st.s;
          if (x >= bb[0] - pad && x <= bb[2] + pad && y >= bb[1] - pad && y <= bb[3] + pad) { st._hidden = true; erasing.strokes.push(st); hit = true; }
          return;
        }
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
      if (geoDown(e, at)) { cv.setPointerCapture(e.pointerId); e.preventDefault(); return; }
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
      if (geoDrag && geoDrag.id === e.pointerId) { geoMove(at); return; }
      if (pan && !pan.pinch) { view.tx += at.x - pan.x; view.ty += at.y - pan.y; pan.x = at.x; pan.y = at.y; clamp(); baseDirty = true; request(); return; }
      if ((live && live.id === e.pointerId) || erasing) { moveStroke(e); return; }
      if (tool === "eraser" && e.pointerType !== "touch") { hover = at; request(); }
      if (tool === "laser" && e.pointerType === "mouse") { var hb = toBoard(at.x, at.y), hp = pageAt(hb.y); if (hp >= 0) laserAt(hp, hb.x, hb.y - pageTop(hp)); }
    });
    cv.addEventListener("pointerleave", function () { if (hover) { hover = null; request(); } });
    function up(e) {
      if (e.pointerType === "touch") { delete touches[e.pointerId]; if (pan && pan.pinch) { if (!Object.keys(touches).length) pan = null; return; } }
      if (pan) { pan = null; stage.classList.remove("sb-panning"); return; }
      if (geoDrag) { geoUp(); return; }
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
      var map = LIVE ? { p: "pen", h: "hl", e: "eraser", l: "line", a: "arrow", r: "rect", o: "ellipse", t: "text", x: "laser" } : { p: "pen", h: "hl", e: "eraser", l: "line" };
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
          return { strokes: pg.strokes.map(function (st) { var flat = []; st.pts.forEach(function (q) { flat.push(q[0], q[1], Math.round(q[2] * 100) / 100); }); var o = { k: st.k, c: st.c, s: st.s, pr: st.pr ? 1 : 0, p: flat }; if (st.t) o.t = st.t; return o; }) };
        })
      };
    }
    function setData(d) {
      if (!d || !Array.isArray(d.pages)) return;
      paper = d.paper || paper;
      pages = d.pages.map(function (pg) {
        return { strokes: (pg.strokes || []).map(function (s) { var pts = []; for (var i = 0; i + 2 < s.p.length; i += 3) pts.push([s.p[i], s.p[i + 1], s.p[i + 2]]); return { id: s.id || newId(), by: s.by, k: s.k, c: s.c, s: s.s, pr: !!s.pr, pts: pts, t: s.t, _n: ++counter }; }) };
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
    // ---------- geometry instruments: ruler, protractor, compass ----------
    // They float over the page in board units (CM = 40 units). Lines drawn near the ruler's edge snap to it;
    // the compass draws arcs as ordinary ink, so they sync and erase like any other stroke.
    function centerView() { var c = toBoard(cw / 2, ch / 2); return { x: c.x, y: c.y }; }
    function toggleGeo(k) {
      if (geo[k]) delete geo[k];
      else {
        var c = centerView();
        if (k === "ruler") geo.ruler = { x: c.x - 7.5 * CM, y: c.y - CM, a: 0, len: 15 * CM, w: 1.6 * CM };
        if (k === "protractor") geo.protractor = { x: c.x, y: c.y + 2 * CM, a: 0, r: 4.5 * CM, arm: 60 };
        if (k === "compass") geo.compass = { x: c.x, y: c.y, r: 4 * CM, ang: 0 };
      }
      if (geoBtns[k]) geoBtns[k].setAttribute("aria-pressed", String(!!geo[k]));
      request();
    }
    function local(o, x, y) { var dx = x - o.x, dy = y - o.y, c = Math.cos(o.a || 0), sn = Math.sin(o.a || 0); return { u: dx * c + dy * sn, v: -dx * sn + dy * c }; }
    function world(o, u, v) { var c = Math.cos(o.a || 0), sn = Math.sin(o.a || 0); return { x: o.x + u * c - v * sn, y: o.y + u * sn + v * c }; }
    function rulerSnap(x, y, force) { // the drawing edge is the ruler's top side (v = 0)
      var R = geo.ruler; if (!R) return null;
      var l = local(R, x, y);
      if (!force && !(l.u >= -0.3 * CM && l.u <= R.len + 0.3 * CM && l.v > -0.7 * CM && l.v < 0.35 * CM)) return null;
      return world(R, Math.max(0, Math.min(R.len, l.u)), 0);
    }
    function near(p, q, rad) { return Math.hypot(p.x - q.x, p.y - q.y) <= rad; }
    function geoDown(e, at) {
      if (readOnly) return false;
      var b = toBoard(at.x, at.y), hit = null, grab = 0.55 * CM / Math.min(1, view.s);
      var C = geo.compass, P = geo.protractor, R = geo.ruler;
      if (C) {
        var pen = { x: C.x + C.r * Math.cos(C.ang), y: C.y + C.r * Math.sin(C.ang) }, mid = { x: (C.x + pen.x) / 2, y: (C.y + pen.y) / 2 };
        if (near(b, pen, grab)) hit = { k: "arc", start: C.ang, last: C.ang, total: 0 };
        else if (near(b, mid, grab)) hit = { k: "radius" };
        else if (near(b, C, grab)) hit = { k: "move", o: C, dx: b.x - C.x, dy: b.y - C.y };
      }
      if (!hit && P) {
        var l = local(P, b.x, b.y), armEnd = world(P, P.r * Math.cos(-P.arm * Math.PI / 180), P.r * Math.sin(-P.arm * Math.PI / 180));
        if (near(b, armEnd, grab)) hit = { k: "arm" };
        else if (near(b, world(P, P.r + 0.5 * CM, 0), grab)) hit = { k: "rotate", o: P, off: Math.atan2(b.y - P.y, b.x - P.x) - P.a };
        else if (Math.hypot(l.u, l.v) <= P.r && l.v <= 0.2 * CM) hit = { k: "move", o: P, dx: b.x - P.x, dy: b.y - P.y };
      }
      if (!hit && R) {
        var lr = local(R, b.x, b.y);
        if (lr.u >= 0 && lr.u <= R.len && lr.v >= 0.35 * CM && lr.v <= R.w) {
          var cx = world(R, R.len / 2, R.w / 2);
          hit = lr.u > R.len - 1.2 * CM ? { k: "rotate", o: R, cx: cx, off: Math.atan2(b.y - cx.y, b.x - cx.x) - R.a } : { k: "move", o: R, dx: b.x - R.x, dy: b.y - R.y };
        }
      }
      if (!hit) return false;
      hit.id = e.pointerId; if (hit.k === "arc") hit.pts = [[pen.x, pen.y]];
      geoDrag = hit; return true;
    }
    function geoMove(at) {
      var b = toBoard(at.x, at.y), g = geoDrag, C = geo.compass, P = geo.protractor;
      if (g.k === "move") { g.o.x = b.x - g.dx; g.o.y = b.y - g.dy; }
      else if (g.k === "rotate") {
        var c = g.cx || g.o, ang = Math.atan2(b.y - c.y, b.x - c.x) - g.off, snapA = Math.round(ang / (Math.PI / 12)) * (Math.PI / 12);
        if (Math.abs(ang - snapA) < 0.03) ang = snapA; // gentle snap to every 15 degrees
        if (g.cx) { var keep = world(g.o, g.o.len / 2, g.o.w / 2); g.o.a = ang; var now = world(g.o, g.o.len / 2, g.o.w / 2); g.o.x += keep.x - now.x; g.o.y += keep.y - now.y; } else g.o.a = ang;
      } else if (g.k === "arm") { var l = local(P, b.x, b.y), d = -Math.atan2(l.v, l.u) * 180 / Math.PI; P.arm = Math.max(0, Math.min(180, Math.round(d))); }
      else if (g.k === "radius") { C.r = Math.max(0.3 * CM, Math.round(2 * Math.hypot(b.x - C.x, b.y - C.y) / (CM / 10)) * (CM / 10)); C.ang = Math.atan2(b.y - C.y, b.x - C.x); }
      else if (g.k === "arc") {
        var a = Math.atan2(b.y - C.y, b.x - C.x), da = a - g.last; da = Math.atan2(Math.sin(da), Math.cos(da));
        var steps = Math.max(1, Math.ceil(Math.abs(da) / 0.05));
        for (var i = 1; i <= steps; i++) { var t = g.last + (da * i) / steps; g.pts.push([C.x + C.r * Math.cos(t), C.y + C.r * Math.sin(t)]); }
        g.last += da; g.total += da; C.ang = g.last;
      }
      request();
    }
    function geoUp() {
      var g = geoDrag; geoDrag = null;
      if (g && g.k === "arc" && g.pts.length > 2 && Math.abs(g.total) > 0.02) {
        var p = pageAt(geo.compass.y); if (p < 0) p = Math.max(0, Math.min(pages.length - 1, currentPage()));
        var top = pageTop(p);
        act({ t: "add", p: p, st: { id: newId(), by: opts.me, k: "pen", c: color, s: strokeSize("line", sizeIx), pr: false, _n: ++counter,
          pts: g.pts.map(function (q) { return [r1(q[0]), r1(q[1] - top), 0.5]; }) } });
      }
      request();
    }
    function drawGeo() {
      if (!geo.ruler && !geo.protractor && !geo.compass) return;
      var c = ctx; c.save(); c.setTransform(view.s * dpr, 0, 0, view.s * dpr, view.tx * dpr, view.ty * dpr);
      c.font = "600 11px Figtree, system-ui, sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
      var R = geo.ruler;
      if (R) {
        c.save(); c.translate(R.x, R.y); c.rotate(R.a);
        c.fillStyle = "rgba(214,232,182,.78)"; c.strokeStyle = "#6b8a3a"; c.lineWidth = 1.2; c.fillRect(0, 0, R.len, R.w); c.strokeRect(0, 0, R.len, R.w);
        c.strokeStyle = "#2f3d1c"; c.fillStyle = "#2f3d1c";
        for (var mm = 0; mm <= R.len / CM * 10; mm++) { var x = mm * CM / 10, hgt = mm % 10 === 0 ? 0.55 * CM : mm % 5 === 0 ? 0.38 * CM : 0.22 * CM; c.beginPath(); c.moveTo(x, 0); c.lineTo(x, hgt); c.stroke(); if (mm % 10 === 0 && mm) c.fillText(String(mm / 10), x, 0.8 * CM); }
        c.fillStyle = "rgba(47,61,28,.55)"; c.fillText("↻", R.len - 0.6 * CM, R.w - 0.45 * CM); c.restore();
      }
      var P = geo.protractor;
      if (P) {
        c.save(); c.translate(P.x, P.y); c.rotate(P.a);
        c.fillStyle = "rgba(205,214,250,.6)"; c.strokeStyle = "#5560b8"; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(-P.r, 0); c.arc(0, 0, P.r, Math.PI, 2 * Math.PI); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = "#2d346e"; c.strokeStyle = "#2d346e";
        for (var d = 0; d <= 180; d++) { var t = -d * Math.PI / 180, l1 = d % 10 === 0 ? 0.5 * CM : d % 5 === 0 ? 0.32 * CM : 0.18 * CM; c.beginPath(); c.moveTo(P.r * Math.cos(t), P.r * Math.sin(t)); c.lineTo((P.r - l1) * Math.cos(t), (P.r - l1) * Math.sin(t)); c.stroke(); if (d % 30 === 0) c.fillText(String(d), (P.r - 0.85 * CM) * Math.cos(t), (P.r - 0.85 * CM) * Math.sin(t)); }
        var ta = -P.arm * Math.PI / 180;
        c.strokeStyle = "#1a8a3a"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(P.r * Math.cos(ta), P.r * Math.sin(ta)); c.moveTo(0, 0); c.lineTo(P.r, 0); c.stroke();
        c.beginPath(); c.arc(0, 0, 0.9 * CM, ta, 0); c.stroke();
        c.fillStyle = "#1a8a3a"; c.beginPath(); c.arc(P.r * Math.cos(ta), P.r * Math.sin(ta), 6, 0, 7); c.fill();
        c.font = "700 14px Figtree, system-ui, sans-serif"; c.fillText(P.arm + "°", 1.5 * CM * Math.cos(ta / 2), 1.5 * CM * Math.sin(ta / 2));
        c.fillStyle = "#5560b8"; c.beginPath(); c.arc(P.r + 0.5 * CM, 0, 7, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = "700 10px sans-serif"; c.fillText("↻", P.r + 0.5 * CM, 0);
        c.restore();
      }
      var C = geo.compass;
      if (C) {
        var px = C.x + C.r * Math.cos(C.ang), py = C.y + C.r * Math.sin(C.ang);
        if (geoDrag && geoDrag.k === "arc") { c.strokeStyle = color; c.lineWidth = strokeSize("line", sizeIx); c.beginPath(); geoDrag.pts.forEach(function (q, i) { if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.stroke(); }
        c.setLineDash([6, 6]); c.strokeStyle = "rgba(120,60,180,.35)"; c.lineWidth = 1; c.beginPath(); c.arc(C.x, C.y, C.r, 0, 7); c.stroke(); c.setLineDash([]);
        c.strokeStyle = "#7d8592"; c.lineWidth = 6; c.lineCap = "round"; c.beginPath(); c.moveTo(C.x, C.y); c.lineTo(px, py); c.stroke();
        c.fillStyle = "#c62828"; c.beginPath(); c.arc(C.x, C.y, 7, 0, 7); c.fill();
        c.fillStyle = "#1a8a3a"; c.beginPath(); c.arc(px, py, 8, 0, 7); c.fill();
        c.fillStyle = "#3a6fd8"; c.beginPath(); c.arc((C.x + px) / 2, (C.y + py) / 2, 6, 0, 7); c.fill();
        c.fillStyle = "#111"; c.font = "700 13px Figtree, system-ui, sans-serif"; c.fillText((C.r / CM).toFixed(1) + " cm", (C.x + px) / 2 + 14 * Math.sin(C.ang) + 22, (C.y + py) / 2 - 14 * Math.cos(C.ang));
      }
      c.restore();
    }

    // ---------- text (live mode) ----------
    function openText(p, x, y) {
      commitText();
      var ta = h("textarea", "sb-text"); ta.rows = 1; ta.setAttribute("aria-label", "Type text, then press Enter");
      var fs = textSize(SIZES.line[sizeIx]);
      ta.style.cssText = "position:absolute;z-index:3;min-width:160px;border:1.5px dashed " + color + ";background:rgba(255,255,255,.92);color:" + color +
        ";font:500 " + fs * view.s + "px Figtree,system-ui,sans-serif;line-height:1.25;padding:0;resize:none;outline:none;left:" + (x * view.s + view.tx) + "px;top:" + ((pageTop(p) + y) * view.s + view.ty) + "px";
      stage.appendChild(ta);
      textBox = { ta: ta, p: p, x: x, y: y, s: SIZES.line[sizeIx], c: color };
      ta.addEventListener("keydown", function (e) {
        e.stopPropagation();
        if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); commitText(); }
        else if (e.key === "Escape") { textBox = null; ta.remove(); }
      });
      ta.addEventListener("input", function () { ta.style.height = "auto"; ta.style.height = ta.scrollHeight + "px"; });
      ta.addEventListener("blur", function () { setTimeout(commitText, 0); });
      setTimeout(function () { ta.focus(); }, 0);
    }
    function commitText() {
      if (!textBox) return;
      var tb = textBox; textBox = null;
      var t = tb.ta.value.replace(/\s+$/, ""); tb.ta.remove();
      if (!t) return;
      act({ t: "add", p: tb.p, st: { id: newId(), by: opts.me, k: "text", c: tb.c, s: tb.s, pr: false, t: t.slice(0, 300), pts: [[r1(tb.x), r1(tb.y), 0.5]], _n: ++counter } });
    }
    // ---------- live mode: others' changes ----------
    function load(list, n, pp) {
      pages = []; for (var i = 0; i < Math.max(1, n); i++) pages.push({ strokes: [] });
      paper = pp || paper;
      (list || []).forEach(function (o) { if (pages[o.pg]) pages[o.pg].strokes.push(unser(o)); });
      undo = []; redo = []; remoteLive = {}; clamp(); baseDirty = true; paint(); request();
    }
    function ensurePages(n) { var grew = false; while (pages.length < n) { pages.push({ strokes: [] }); grew = true; } return grew; }
    function expectPages() { wantPage = true; }
    function remote(op) {
      if (op.t === "add") {
        ensurePages(op.st.pg + 1);
        var exists = pages[op.st.pg].strokes.some(function (x) { return x.id === op.st.id; });
        if (!exists) pages[op.st.pg].strokes.push(unser(op.st));
        if (remoteLive[op.st.by] && remoteLive[op.st.by].id === op.st.id) delete remoteLive[op.st.by];
      } else if (op.t === "del") {
        var gone = {}; op.ids.forEach(function (id) { gone[id] = 1; });
        pages.forEach(function (pg) { pg.strokes = pg.strokes.filter(function (x) { return !gone[x.id]; }); });
      } else if (op.t === "pages") {
        ensurePages(op.pages);
        if (wantPage) { wantPage = false; scrollToPage(op.first != null ? op.first : pages.length - 1); }
      } else if (op.t === "paper") { paper = op.to; }
      else if (op.t === "live") {
        if (op.st) { var st = unser(op.st); st._live = true; remoteLive[op.by] = { p: op.st.pg, st: st, id: op.st.id }; } else delete remoteLive[op.by];
        request(); return;
      } else if (op.t === "laser") { lasers[op.by] = { p: op.pg, x: op.x, y: op.y, t: Date.now() }; request(); return; }
      clamp(); baseDirty = true; paint(); request();
    }
    function setReadOnly(on) {
      readOnly = !!on; if (readOnly) { commitText(); if (live || erasing) cancelStroke(); tool = "hand"; } else if (tool === "hand") tool = "pen";
      root.classList.toggle("sb-readonly", readOnly);
      Object.keys(toolBtns).forEach(function (k) { if (k !== "hand") toolBtns[k].disabled = readOnly; });
      [undoBtn, redoBtn, pageBtn].forEach(function (b) { b.disabled = readOnly; }); colorBtns.concat(sizeBtns).forEach(function (b) { b.disabled = readOnly; });
      paint(); request();
    }
    function getView() { var c = toBoard(cw / 2, 0); return { cx: c.x, ty: c.y, z: view.zoom }; }
    function setView(v) {
      if (!v || !cw) return;
      view.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, v.z)); view.s = fitScale() * view.zoom;
      view.tx = cw / 2 - v.cx * view.s; view.ty = -v.ty * view.s; clamp(); baseDirty = true; request();
    }

    if (opts.data) setData(opts.data);
    paint();
    return {
      load: load, remote: remote, setReadOnly: setReadOnly, getView: getView, setView: setView,
      addImage: addImage, expectPages: expectPages, page: { w: W, h: H }, scrollToPage: scrollToPage, currentPage: function () { return currentPage(); },
      getData: getData, setData: setData, toImages: toImages,
      isEmpty: function () { return pages.every(function (p) { return !p.strokes.length; }); },
      setTool: setTool, undo: doUndo, redo: doRedo, focus: function () { root.focus({ preventScroll: true }); },
      destroy: function () { ro.disconnect(); root.innerHTML = ""; root.classList.remove("sb"); }
    };
  }

  window.SatyaBoard = { create: create };
})();
