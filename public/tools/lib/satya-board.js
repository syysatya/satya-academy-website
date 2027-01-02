/* Satya Board: a maths whiteboard for rough work and homework.
   Pen (pressure from a pen tablet, or from writing speed with a mouse), highlighter, eraser, straight line,
   4 colours, 3 sizes, blank / lined / graph paper, pages, undo and redo, zoom and scroll.
   Works with mouse, trackpad, pen tablet and touch screen. While a pen is near the screen, touches are ignored (a resting
   palm); just after, one finger scrolls; a few seconds later a finger writes again.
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
     With satya-geometry.js loaded first: board.setTool("g-...") draws geometry (see that file), board.setGeometry({ unit, letters }) and
     opts.onGeoHint(text) say what to label and what to do next.
     board.load(strokes, pages, paper)  board.remote(op)  board.setReadOnly(bool)  board.getView()  board.setView(v)   */
(function () {
  "use strict";
  var COLORS = [["#1b1d24", "Black"], ["#1f4fd1", "Blue"], ["#d62828", "Red"], ["#1a8a3a", "Green"]];
  var SIZES = { pen: [3, 6, 11], hl: [18, 28, 40], eraser: [10, 20, 36], line: [3, 6, 11] };
  var GAP = 28, MIN_ZOOM = 0.25, MAX_ZOOM = 5, LASER_MS = 1500; // a laser trail fades out over 1.5 seconds
  var SHAPES = { line: 1, arrow: 1, rect: 1, ellipse: 1, poly: 1 };
  var HOLD_MS = 450, PICK_MS = 450; // hold the pen still: snap to a shape (end of a stroke) or pick up an object (start)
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
  // A geometry drawing is several strokes that belong together: their ids are "g" + 9 letters + "_" + number.
  function groupOf(id) { var m = /^(g[a-z0-9]{9})_\d+$/.exec(id || ""); return m ? m[1] : ""; }
  function newId() { var a = ""; for (var i = 0; i < 14; i++) a += "abcdefghijklmnopqrstuvwxyz0123456789"[Math.floor(Math.random() * 36)]; return a; }
  var ICON = {
    pen: '<path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/>',
    select: '<path d="M4 4h4M12 4h4M20 4v4M20 12v4M4 20h4M12 20h4M4 8v4M4 16v4"/><path d="M13 13l7 3-3 1-1 3z" fill="currentColor"/>',
    lasso: '<path d="M7 17c-3-1.5-4-4-3-6.5C5.5 6 12 4 17 6s4.5 7 0 9c-3 1.3-7 1.3-10 0"/><path d="M7 17c0 2 1 3 2.5 3"/>',
    copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>',
    paste: '<path d="M9 4h6v3H9z"/><path d="M15 5h3v15H6V5h3"/>',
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
    gap: '<path d="M3 8h18M3 16h18M12 10v4M10 12l2 2 2-2"/>',
    set45: '<path d="M4 20V5l15 15z"/><path d="M8 16v-2l2 2z"/>',
    set60: '<path d="M7 21V3l10 18z"/><path d="M10 18v-4l2 4z"/>',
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
    var tool = "pen", color = opts.color || COLORS[0][0], sizeIx = 1, penW = 0, hlInk = null; // penW / hlInk: the pen band's own thickness and highlighter colour (0 / null: the colour and size buttons decide)
    var geo = {}, geoBtns = {}, geoDrag = null, CM = 40;
    var LIVE = !!opts.live, readOnly = false, remoteLive = {}, lasers = {}, lastView = "", textBox = null, cursors = {}, gapDrag = null;
    var undo = [], redo = [];
    var view = { s: 1, tx: 0, ty: 0, zoom: 1 }, fitted = false, inset = 0; // inset: height of a see-through tool row lying over the top of the board
    var hover = null, penAt = 0, spaceDown = false, live = null, erasing = null, pan = null, touches = {};
    var dpr = 1, cw = 0, ch = 0, baseDirty = true, frame = 0;
    var moved = false, patches = [], drawn = null, drawCost = 0, zoomT = 0; // what changed since the last picture: only the view, or only some spots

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
    if (LIVE) TOOLS = TOOLS.concat([["arrow", "Arrow (A)"], ["rect", "Rectangle (R)"], ["ellipse", "Circle or ellipse (O)"], ["text", "Text (T)"], ["laser", "Laser pointer (X)"], ["gap", "Insert space: drag down where you need room"]]);
    TOOLS.push(["select", "Select (S): click or drag a box; then move, resize or rotate"], ["lasso", "Lasso select (Q)"]);
    TOOLS.push(["hand", "Move the page (hold Space)"]);
    var GEO_ON = opts.geometry !== false && (LIVE || opts.geometry);
    TOOLS.forEach(function (t) {
      var b = btn(t[0], t[1], function () { setTool(t[0]); }); b.setAttribute("aria-pressed", "false"); toolBtns[t[0]] = b; bar.appendChild(b);
    });
    bar.appendChild(h("span", "sb-sep"));
    var INKS = COLORS.slice(); if (!INKS.some(function (c) { return c[0] === color; })) INKS.push([color, "My colour"]); // group class: the student's own colour
    var colorBtns = INKS.map(function (c) {
      var b = h("button", "sb-color"); b.type = "button"; b.title = c[1]; b.setAttribute("aria-label", c[1] + " ink"); b.style.setProperty("--ink", c[0]);
      b.addEventListener("click", function () { color = c[0]; hlInk = null; if (tool === "eraser" || tool === "hand") setTool("pen"); paint(); root.focus({ preventScroll: true }); });
      bar.appendChild(b); return b;
    });
    bar.appendChild(h("span", "sb-sep"));
    var sizeBtns = [0, 1, 2].map(function (i) {
      var b = h("button", "sb-size", '<span style="width:' + (4 + i * 4) + "px;height:" + (4 + i * 4) + 'px"></span>'); b.type = "button";
      b.title = ["Thin", "Medium", "Thick"][i]; b.setAttribute("aria-label", b.title);
      b.addEventListener("click", function () { sizeIx = i; penW = 0; hlInk = null; paint(); root.focus({ preventScroll: true }); });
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
      [["ruler", "Ruler: draw along its edge"], ["set45", "Set square 45°: draw along any edge"], ["set60", "Set square 30°–60°: draw along any edge"], ["protractor", "Protractor: measure angles"], ["compass", "Compass: draw circles and arcs"]].forEach(function (g) {
        var b = btn(g[0], g[1], function () { toggleGeo(g[0]); }); geoBtns[g[0]] = b; bar.appendChild(b);
      });
    }
    var pageBtn = btn("page", "Add a page", function () {
      if (LIVE) { var at = opts.pageAt ? opts.pageAt() : null; wantPage = true; send(at == null ? { t: "page" } : { t: "page", at: at }); return; } // the page appears when the board confirms it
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
      colorBtns.forEach(function (b, i) { b.setAttribute("aria-pressed", String(INKS[i][0] === color)); });
      sizeBtns.forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === sizeIx)); });
      undoBtn.disabled = readOnly || !undo.length; redoBtn.disabled = readOnly || !redo.length;
      paperSel.value = paper;
      stage.dataset.tool = tool;
    }
    function setTool(t) { if (readOnly && t !== "hand") return; commitText(); tool = t; gReset(); paint(); }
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
    function fit() { view.zoom = 1; view.s = fitScale(); view.tx = Math.max(16, (cw - W * view.s) / 2); view.ty = inset + 16 - pageTop(currentPageSafe()) * view.s; clamp(); baseDirty = true; request(); }
    function currentPageSafe() { return fitted ? currentPage() : 0; }
    function zoomAt(k, x, y) {
      var z = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, view.zoom * k)); k = z / view.zoom; view.zoom = z;
      view.tx = x - (x - view.tx) * k; view.ty = y - (y - view.ty) * k; view.s *= k; clamp(); moved = true; request();
    }
    function clamp() {
      var totalH = (pages.length * (H + GAP) - GAP) * view.s, pw = W * view.s;
      if (pw <= cw) view.tx = (cw - pw) / 2; else view.tx = Math.min(16, Math.max(cw - pw - 16, view.tx));
      view.ty = Math.min(inset + 16, Math.max(Math.min(inset + 16, ch - totalH - 16), view.ty));
    }
    // The top of the page starts below the tool row, and slides under it when you scroll.
    function setInset(px) { px = Math.max(0, Math.round(px) || 0); if (px === inset) return; view.ty += px - inset; inset = px; if (!fitted) return; clamp(); moved = true; request(); }
    function scrollToPage(i) { view.ty = inset + 16 - pageTop(i) * view.s; clamp(); moved = true; request(); }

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
      var im = { id: newId(), by: opts.me, k: "img", c: "#000000", s: 1, pr: false, t: key, pts: [[r1(left), r1(top), 0.5], [r1(left + iw), r1(top + ih), 0.5]], _n: ++counter };
      act({ t: "add", p: p, st: im });
      sel = { p: p, items: [im] }; request(); // selected: drag it into place, resize or rotate it
    }
    function strokeSize(k, i) { return SIZES[SIZES[k] ? k : k === "hl" ? "hl" : "line"][i]; }
    function textSize(s) { return s === 1 ? 15 : s <= 3 ? 22 : s <= 6 ? 32 : 48; }
    // A box around a stroke (shapes and text are erased by touching their box).
    function bbox(st) {
      var a = st.pts[0], b = st.pts[st.pts.length - 1];
      if (st.k === "text") {
        var rows = textRows(st), wmax = 0, hsum = 0;
        rows.forEach(function (r) { wmax = Math.max(wmax, r.w); hsum += r.h; });
        return [a[0], a[1], a[0] + wmax, a[1] + hsum];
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
        p.moveTo(pts[0][0], pts[0][1]); for (var pi = 1; pi < pts.length; pi++) p.lineTo(pts[pi][0], pts[pi][1]); if (!st.pr) p.closePath(); // pr on a poly: an open dashed line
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
      if (!st._live || st._fixed) st._path = p; // _fixed: someone else's unfinished line, replaced whole at each update
      return p;
    }
    function drawStroke(c, st) {
      if (!st.r) return drawFlat(c, st);
      var cc = center(st); c.save(); c.translate(cc[0], cc[1]); c.rotate(st.r); c.translate(-cc[0], -cc[1]); drawFlat(c, st); c.restore();
    }
    function drawFlat(c, st) {
      var p = outline(st);
      if (SHAPES[st.k]) { c.strokeStyle = st.c; c.lineWidth = st.s; c.lineCap = "round"; c.lineJoin = "round"; if (st.k === "poly" && st.pr) { c.save(); c.setLineDash([st.s * 2 + 4, st.s * 2 + 5]); c.stroke(p); c.restore(); } else c.stroke(p); return; }
      if (st.k === "img") {
        var a = st.pts[0], b = st.pts[st.pts.length - 1], im = picture(st.t);
        if (im.ok) c.drawImage(im.img, a[0], a[1], b[0] - a[0], b[1] - a[1]);
        else { c.fillStyle = "#eef3fb"; c.fillRect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
        return;
      }
      if (st.k === "text") {
        var fs = textSize(st.s); c.fillStyle = st.c; c.font = "500 " + fs + "px Figtree, system-ui, sans-serif"; c.textBaseline = "top";
        var x = st.pts[0][0], y = st.pts[0][1];
        textRows(st).forEach(function (r) { // maths is drawn (plain text until it is ready); each row is as tall as it needs
          if (r.img) c.drawImage(r.img.el, x, y + (r.h - r.img.h * fs) / 2, r.w, r.img.h * fs); else { if (st.s === 1) { c.strokeStyle = "rgba(255,255,255,.9)"; c.lineWidth = 4; c.lineJoin = "round"; c.strokeText(r.t, x, y); } c.fillText(r.t, x, y); } // small numbers on axes keep a white edge, so lines never run through them
          y += r.h;
        });
        return;
      }
      if (st.k === "hl") { c.save(); c.globalAlpha = 0.32; c.fillStyle = st.c; c.fill(p); c.restore(); return; }
      c.fillStyle = st.c; c.fill(p);
    }
    // ---------- text wrapping: a second point on a text stroke is its right edge (wrap width) ----------
    var MEAS = document.createElement("canvas").getContext("2d");
    function textW(st) { return st.pts.length > 1 ? st.pts[1][0] - st.pts[0][0] : 0; }
    var mathN = 0; // goes up when a formula is ready, so rows are measured again
    function mathOf(line, color, all) { // an "=" line in a text that has LaTeX is maths too, so the steps look the same
      var eq = /=/.test(line) && /[\\^]/.test(all); if ((!eq && !/[$\\^]/.test(line)) || !window.MathText) return null; var tex = window.MathText.boardLine(line, eq); return tex ? mathImage(tex, color) : null; }
    function textRows(st) { // one row per line: { t, w, h, img }
      var fs = textSize(st.s), key = textLines(st), n = mathN;
      if (st._rk === key && st._rn === n) return st._rows;
      MEAS.font = "500 " + fs + "px Figtree, system-ui, sans-serif";
      st._rows = key.map(function (t) { var m = mathOf(t, st.c, st.t); return m && m.ok ? { t: t, w: m.w * fs, h: Math.max(fs * 1.25, m.h * fs + fs * 0.25), img: m } : { t: t, w: MEAS.measureText(t).width, h: fs * 1.25, img: null }; });
      st._rk = key; st._rn = n; return st._rows;
    }
    function textLines(st) {
      var fs = textSize(st.s), w = textW(st), key = st.t + "|" + w + "|" + fs + "|" + (/[$\\^]/.test(st.t) ? mathN : "");
      var wide = function (t) { var m = mathOf(t, st.c, st.t); return m && m.ok ? m.w * fs : MEAS.measureText(t).width; };
      MEAS.font = "500 " + fs + "px Figtree, system-ui, sans-serif";
      if (st._wk === key) return st._wl;
      var out = [];
      String(st.t || "").split("\n").forEach(function (para) {
        if (!(w > 20) || (para.indexOf("$") < 0 && /[\\^]/.test(para) && window.MathText && window.MathText.boardLine(para))) { out.push(para); return; } // typed LaTeX stays in one piece
        var toks = [], cur = null; // keep $…$ maths in one piece
        para.split(" ").forEach(function (t) { var odd = (t.match(/\$/g) || []).length % 2;
          if (cur != null) { cur += " " + t; if (odd) { toks.push(cur); cur = null; } } else if (odd) cur = t; else toks.push(t); });
        if (cur != null) toks.push(cur);
        var line = "";
        toks.forEach(function (t) {
          var tryL = line ? line + " " + t : t;
          if (line && wide(tryL) > w) { out.push(line); line = t; } else line = tryL;
          while (line === t && t.length > 1 && t.indexOf("$") < 0 && MEAS.measureText(t).width > w) { // one very long word breaks at the edge, as in the typing box
            var n = t.length - 1; while (n > 1 && MEAS.measureText(t.slice(0, n)).width > w) n--; out.push(t.slice(0, n)); line = t = t.slice(n); }
        });
        out.push(line);
      });
      st._wk = key; st._wl = out; return out;
    }
    // ---------- LaTeX in text ($…$, or a line with \\commands or powers; math-text.js) is drawn with MathJax (SVG), loaded only when a board first needs it ----------
    var MATH = {}, mjLoading = false;
    function mathImage(tex, color) {
      var key = color + "|" + tex, m = MATH[key];
      if (m) return m;
      m = MATH[key] = { ok: false };
      var go = function () {
        try {
          var svg = window.MathJax.tex2svg(tex, { display: false }).querySelector("svg");
          if (svg.querySelector("[data-mjx-error],[data-mml-node=merror]")) { m.bad = true; return; } // not finished or not valid: stays as typed text
          svg.setAttribute("color", color); svg.style.color = color;
          var ex = 0.5, w = parseFloat(svg.getAttribute("width")) * ex, h = parseFloat(svg.getAttribute("height")) * ex; // ex units -> font sizes
          var img = new Image(); img.onload = function () { m.el = img; m.w = w; m.h = h; m.ok = true; mathN++; baseDirty = true; request(); };
          img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(svg).replace(/currentColor/g, color));
        } catch (e) { m.bad = true; }
      };
      if (window.MathJax && window.MathJax.tex2svg) go();
      else {
        (MATH._wait = MATH._wait || []).push(go);
        if (!mjLoading) { mjLoading = true; window.MathJax = { startup: { typeset: false, ready: function () { window.MathJax.startup.defaultReady(); (MATH._wait || []).forEach(function (f) { f(); }); MATH._wait = []; } }, svg: { fontCache: "none" } };
          var sc = document.createElement("script"); sc.src = "https://cdn.jsdelivr.net/npm/mathjax@3.2.2/es5/tex-svg.js"; sc.async = true; document.head.appendChild(sc); }
      }
      return m;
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
    function ox() { return Math.round(view.tx * dpr); }
    function oy() { return Math.round(view.ty * dpr); }
    function pageY(i) { return pageTop(i) * view.s * dpr + oy(); }
    // The box a stroke covers on its page, with room for its thickness and turning.
    function area(st) {
      if (st._box && st._boxN === mathN) return st._box;
      var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, pad = st.s + 4, k = st.k;
      if (k === "text") { var b = bbox(st); x0 = b[0]; y0 = b[1]; x1 = b[2]; y1 = b[3]; pad = 14; }
      else st.pts.forEach(function (q) { if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; });
      if (k === "arrow") pad = Math.max(18, st.s * 4.2);
      if (st.r) { var cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, R = Math.hypot(x1 - x0, y1 - y0); x0 = cx - R; x1 = cx + R; y0 = cy - R; y1 = cy + R; }
      var box = [x0 - pad, y0 - pad, x1 + pad, y1 + pad]; if (!st._live) { st._box = box; st._boxN = mathN; } return box;
    }
    function patch(p, st) { // only this spot needs drawing again
      if (baseDirty) return; patches.push({ p: p, b: area(st) }); if (patches.length > 60) baseDirty = true;
    }
    // Draws one part of the picture (in screen pixels): the desk, the paper and every stroke that touches it.
    function drawPart(X, Y, WD, HT) {
      X = Math.max(0, Math.floor(X)); Y = Math.max(0, Math.floor(Y)); WD = Math.min(base.width, Math.ceil(WD)) - X; HT = Math.min(base.height, Math.ceil(HT)) - Y; if (WD <= 0 || HT <= 0) return;
      var k = view.s * dpr, O = ox();
      bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.save(); bctx.beginPath(); bctx.rect(X, Y, WD, HT); bctx.clip();
      if (opts.transparent) bctx.clearRect(X, Y, WD, HT); // an annotation layer over another tool
      else { bctx.fillStyle = desk || (desk = getComputedStyle(stage).getPropertyValue("--sb-desk").trim() || "#e9eef6"); bctx.fillRect(X, Y, WD, HT); }
      for (var i = 0; i < pages.length; i++) {
        var top = pageY(i), edge = 10 * k;
        if (top - edge > Y + HT || top + H * k + edge < Y) continue;
        bctx.setTransform(k, 0, 0, k, O, top);
        if (!opts.transparent) { bctx.fillStyle = "rgba(12,29,58,.05)"; for (var e = 3; e; e--) bctx.fillRect(-e, -e + 1, W + 2 * e, H + 2 * e); bctx.fillStyle = "#fff"; bctx.fillRect(0, 0, W, H); } // a soft edge (a blurred shadow here was slow)
        bctx.save(); bctx.beginPath(); bctx.rect(0, 0, W, H); bctx.clip();
        if (!opts.transparent) drawPaper(bctx, paper);
        var x0 = (X - O) / k, x1 = (X + WD - O) / k, y0 = (Y - top) / k, y1 = (Y + HT - top) / k;
        var see = pages[i].strokes.filter(function (st) { if (st._hidden) return false; var q = area(st); return q[0] <= x1 && q[2] >= x0 && q[1] <= y1 && q[3] >= y0; });
        // Pictures (PDF pages, graphs) first, so writing always sits on top of them.
        see.forEach(function (st) { if (st.k === "img") drawStroke(bctx, st); });
        see.forEach(function (st) { if (st.k !== "img") drawStroke(bctx, st); });
        bctx.restore();
      }
      bctx.restore();
    }
    var desk = "";
    // Keeps what is already drawn and adds only what is new, so a page full of writing is as quick as an empty one.
    function renderBase() {
      var O = ox(), Q = oy(), w = base.width, hh = base.height, d = drawn, keep = d && d.w === w && d.h === hh && d.dpr === dpr && !baseDirty;
      if (keep && d.s !== view.s) { // zooming: stretch the picture while the fingers move, then draw it sharp
        if (drawCost > 7) {
          var z = view.s / d.s, t = other(); t.fillStyle = desk || "#e9eef6"; if (opts.transparent) t.clearRect(0, 0, w, hh); else t.fillRect(0, 0, w, hh);
          t.setTransform(z, 0, 0, z, O - d.x * z, Q - d.y * z); t.drawImage(d.cv, 0, 0); t.setTransform(1, 0, 0, 1, 0, 0);
          ctx.setTransform(1, 0, 0, 1, 0, 0); if (opts.transparent) ctx.clearRect(0, 0, w, hh); ctx.drawImage(t.canvas, 0, 0);
          clearTimeout(zoomT); zoomT = setTimeout(function () { baseDirty = true; request(); }, 90); return true;
        }
        keep = false;
      }
      if (keep) {
        var dx = O - d.x, dy = Q - d.y;
        if (Math.abs(dx) >= w || Math.abs(dy) >= hh) keep = false;
        else if (dx || dy) { // scrolling: slide the picture and draw the strip that came into view
          var n = other(); n.clearRect(0, 0, w, hh); n.drawImage(base, dx, dy); var old = base; base = n.canvas; bctx = n; spare = old; d.cv = base;
          d.x = O; d.y = Q;
          if (dy > 0) drawPart(0, 0, w, dy); else if (dy < 0) drawPart(0, hh + dy, w, hh);
          if (dx > 0) drawPart(0, 0, dx, hh); else if (dx < 0) drawPart(w + dx, 0, w, hh);
        }
      }
      if (!keep) {
        clearTimeout(zoomT); var t0 = performance.now(); desk = ""; drawPart(0, 0, w, hh); drawCost = performance.now() - t0;
        drawn = { cv: base, x: O, y: Q, s: view.s, dpr: dpr, w: w, h: hh };
      } else if (patches.length) { var k = view.s * dpr; patches.forEach(function (q) { var top = pageY(q.p); drawPart(q.b[0] * k + O - 1, q.b[1] * k + top - 1, q.b[2] * k + O + 1, q.b[3] * k + top + 1); }); }
      patches = []; baseDirty = moved = false; return false;
    }
    var spare = null;
    function other() { if (!spare) spare = document.createElement("canvas"); if (spare.width !== base.width || spare.height !== base.height) { spare.width = base.width; spare.height = base.height; } var c = spare.getContext("2d"); c.setTransform(1, 0, 0, 1, 0, 0); return c; }
    function request() { if (!frame) frame = requestAnimationFrame(render); }
    // The browser pauses drawing when this window is covered or minimised. The class recording calls this, so its picture never stands still.
    function flush() { if (frame) { cancelAnimationFrame(frame); render(); } }
    var renders = 0;
    function render() {
      frame = 0;
      if (!cw) return; renders++;
      if (!(baseDirty || moved || patches.length) || !renderBase()) { ctx.setTransform(1, 0, 0, 1, 0, 0); if (opts.transparent) ctx.clearRect(0, 0, cv.width, cv.height); ctx.drawImage(base, 0, 0); }
      if (live && live.st) {
        ctx.setTransform(view.s * dpr, 0, 0, view.s * dpr, ox(), pageY(live.p));
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); drawStroke(ctx, live.shape || live.st); ctx.restore();
      }
      var now = Date.now(), again = false;
      Object.keys(remoteLive).forEach(function (k) {
        var rl = remoteLive[k]; if (!pages[rl.p]) return;
        ctx.setTransform(view.s * dpr, 0, 0, view.s * dpr, ox(), pageY(rl.p));
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip(); drawStroke(ctx, rl.st); ctx.restore();
      });
      Object.keys(cursors).forEach(function (k) { // other people's pointers, with their name
        var c = cursors[k]; if (now - c.t > 15000 || !pages[c.p]) return;
        var sx = c.x * view.s + view.tx, sy = (pageTop(c.p) + c.y) * view.s + view.ty, col = c.teacher ? "#1f4fd1" : "#1a8a3a";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.globalAlpha = 1; ctx.fillStyle = col; ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy + 17); ctx.lineTo(sx + 4.5, sy + 13); ctx.lineTo(sx + 11, sy + 13); ctx.closePath(); ctx.fill(); ctx.stroke();
        var nm = String(c.name || "").split(" ")[0]; if (nm) { ctx.font = "600 11px system-ui,sans-serif"; var tw = ctx.measureText(nm).width; ctx.fillRect(sx + 10, sy + 15, tw + 10, 17); ctx.fillStyle = "#fff"; ctx.fillText(nm, sx + 15, sy + 27); }
      });
      if (gapDrag) { // insert-space guide: the line and the room being made
        var gy = (pageTop(gapDrag.p) + gapDrag.y) * view.s + view.ty;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = "rgba(31,79,209,.12)"; ctx.fillRect(view.tx, gy, W * view.s, gapDrag.dy * view.s);
        ctx.strokeStyle = "#1f4fd1"; ctx.lineWidth = 2; ctx.setLineDash([6, 4]); ctx.beginPath(); ctx.moveTo(view.tx, gy); ctx.lineTo(view.tx + W * view.s, gy); ctx.stroke(); ctx.setLineDash([]);
      }
      Object.keys(lasers).forEach(function (k) { // a glowing trail that fades out behind the pointer
        var T = lasers[k].filter(function (q) { return now - q.t < LASER_MS && pages[q.p]; });
        if (!T.length) { delete lasers[k]; return; }
        lasers[k] = T; again = true;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.lineCap = "round"; ctx.lineJoin = "round";
        var sp = function (q) { return [q.x * view.s + view.tx, (pageTop(q.p) + q.y) * view.s + view.ty]; };
        for (var li = 1; li < T.length; li++) {
          if (T[li].p !== T[li - 1].p) continue;
          var a0 = sp(T[li - 1]), a1 = sp(T[li]), fade = 1 - (now - T[li].t) / LASER_MS;
          ctx.globalAlpha = Math.max(0, fade); ctx.strokeStyle = "rgba(230,30,30,.35)"; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(a0[0], a0[1]); ctx.lineTo(a1[0], a1[1]); ctx.stroke();
          ctx.strokeStyle = "#e61e1e"; ctx.lineWidth = 4; ctx.stroke();
        }
        var head = T[T.length - 1], hs = sp(head); ctx.globalAlpha = Math.max(0, 1 - (now - head.t) / LASER_MS);
        ctx.fillStyle = "#e61e1e"; ctx.beginPath(); ctx.arc(hs[0], hs[1], 6, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
      });
      drawSel();
      if (again) request();
      drawGeo(); drawGt();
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
    // By id as well as by object: after a reconnect the board holds fresh copies, and the old one must not stay beside the new one.
    function without(list, gone) { var ids = {}; gone.forEach(function (x) { if (x.id) ids[x.id] = 1; }); return list.filter(function (x) { return gone.indexOf(x) < 0 && !ids[x.id]; }); }
    function apply(a, back) {
      if (a.t === "add") { pages[a.p].strokes = without(pages[a.p].strokes, [a.st]); if (!back) pages[a.p].strokes.push(a.st); }
      else if (a.t === "erase" || a.t === "clear") {
        if (sel && !back) { sel.items = sel.items.filter(function (st) { return a.strokes.indexOf(st) < 0; }); if (!sel.items.length) sel = null; }
        if (back) a.strokes.forEach(function (st) { st._hidden = false; if (pages[a.p].strokes.indexOf(st) < 0) pages[a.p].strokes.push(st); });
        else { var gone = {}; a.strokes.forEach(function (st) { gone[st.id || ""] = 1; }); pages[a.p].strokes = pages[a.p].strokes.filter(function (st) { return a.strokes.indexOf(st) < 0 && !(st.id && gone[st.id]); }); }
        if (back) pages[a.p].strokes.sort(function (x, y) { return x._n - y._n; });
      }
      else if (a.t === "move") { // move / resize / rotate / paste: the old strokes are swapped for new ones
        var out = back ? a.to : a.from, inn = back ? a.from : a.to;
        pages[a.p].strokes = without(pages[a.p].strokes, out.concat(inn)).concat(inn);
        pages[a.p].strokes.sort(function (x, y) { return x._n - y._n; });
        if (sel && sel.p === a.p) { sel.items = inn.slice(); if (!sel.items.length) sel = null; }
      }
      else if (a.t === "page") { if (back) pages.splice(a.at, 1); else pages.splice(a.at, 0, { strokes: [] }); }
      else if (a.t === "paper") { paper = back ? a.from : a.to; }
    }
    var counter = 0;
    function spots(a) { // what a change touched: a few strokes, or (pages, paper) everything
      var list = !a ? null : a.t === "add" ? [a.st] : a.t === "erase" || a.t === "clear" ? a.strokes : a.t === "move" ? a.from.concat(a.to) : null;
      if (!list) baseDirty = true; else { moved = true; list.forEach(function (st) { patch(a.p, st); }); }
    }
    function act(a) { apply(a, false); emit(a, false); undo.push(a); if (undo.length > 200) undo.shift(); redo = []; changed(a); }
    function doUndo() { if (readOnly) return; if (gt) { gReset(); return; } // half-drawn geometry: just drop it
      var a = undo.pop(); if (!a) return; apply(a, true); emit(a, true); redo.push(a); changed(a); }
    function doRedo() { if (readOnly) return; var a = redo.pop(); if (!a) return; apply(a, false); emit(a, false); undo.push(a); changed(a); }
    // The server takes at most 500 ids in one message, so a big erase goes out in parts.
    function sendDel(list) { for (var i = 0; i < list.length; i += 500) send({ t: "del", ids: list.slice(i, i + 500).map(function (st) { return st.id; }) }); }
    // Live mode: tell the others. Undoing a new stroke deletes it; undoing an erase puts the strokes back.
    function emit(a, back) {
      if (!LIVE) return;
      if (a.t === "move") {
        var gone = back ? a.to : a.from, come = back ? a.from : a.to;
        sendDel(gone);
        come.forEach(function (st) { send({ t: "add", st: ser(st, a.p) }); });
        return;
      }
      var adding = (a.t === "add") !== back, list = a.t === "add" ? [a.st] : a.strokes || [];
      if (adding) list.forEach(function (st) { send({ t: "add", st: ser(st, a.p) }); });
      else sendDel(list);
    }
    function ser(st, p) {
      var f = []; st.pts.forEach(function (q) { f.push(q[0], q[1], Math.round(q[2] * 100) / 100); });
      var o = { id: st.id, pg: p, k: st.k, c: st.c, s: st.s, pr: st.pr ? 1 : 0, f: f }; if (st.t) o.t = st.t; if (st.r) o.r = Math.round(st.r * 1000) / 1000; return o;
    }
    function unser(o) {
      var pts = []; for (var i = 0; i + 2 < o.f.length; i += 3) pts.push([o.f[i], o.f[i + 1], o.f[i + 2]]);
      return { id: o.id, by: o.by, k: o.k, c: o.c, s: o.s, pr: !!o.pr, pts: pts, t: o.t, r: o.r || 0, _n: o.n || ++counter };
    }
    function changed(a) { clamp(); spots(a); paint(); request(); if (opts.onChange) try { opts.onChange(); } catch (e) { if (window.console) console.error(e); } }


    // ---------- select, lasso, move, resize, rotate, copy and paste ----------
    // A selection lives on one page. Moving, resizing or rotating swaps the strokes for new ones (one "move" step to undo).
    // Pictures, text, rectangles and ellipses keep a rotation (r); ink and lines are turned point by point.
    var sel = null, drag = null, lasso = null, clip = null, ROT = { img: 1, text: 1, rect: 1, ellipse: 1 };
    var selBar = h("div", "sb-selbar"); selBar.hidden = true; stage.appendChild(selBar);
    [["copy", "Copy (Ctrl+C)", function () { copySel(); }], ["page", "Duplicate (Ctrl+D)", function () { copySel(); pasteClip(); }],
     ["paste", "Paste (Ctrl+V)", function () { pasteClip(); }], ["clear", "Delete (Del)", function () { deleteSel(); }]].forEach(function (b) {
      var el = btn(b[0], b[1], b[2]); el.dataset.act = b[0]; selBar.appendChild(el); });
    function center(st) { var b = bbox(st); return [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2]; }
    function turn(q, c, a) { var dx = q[0] - c[0], dy = q[1] - c[1], cs = Math.cos(a), sn = Math.sin(a); return [c[0] + dx * cs - dy * sn, c[1] + dx * sn + dy * cs]; }
    function corners(st) { var b = bbox(st), q = [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]]; if (!st.r) return q; var c = center(st); return q.map(function (x) { return turn(x, c, st.r); }); }
    function boxOf(items) {
      var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      items.forEach(function (st) { corners(st).forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }); });
      var pad = 6; return [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
    }
    // PDF printout pages are the paper itself: never picked, so selecting always finds the ink on top of them.
    function isPaper(st) { return st.k === "img" && /^pdf/.test(st.id || ""); }
    function canPick(st) { return !st._hidden && !isPaper(st) && (!opts.canErase || opts.canErase(st)); }
    function nearInk(st, x, y, reach) {
      var pts = st.pts;
      for (var i = 0; i < pts.length; i++) {
        var a = pts[i], b = pts[i + 1] || a, dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
        var t = L ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)) : 0;
        if (Math.hypot(a[0] + t * dx - x, a[1] + t * dy - y) <= reach) return true;
      }
      return false;
    }
    function mates(p, items) { // whole geometry drawings, even when only one part was touched
      var g = {}, any = false; items.forEach(function (st) { var k = groupOf(st.id); if (k) g[k] = any = true; });
      return any ? pages[p].strokes.filter(function (st) { return items.indexOf(st) >= 0 || (g[groupOf(st.id)] && canPick(st)); }) : items;
    }
    function hitItem(p, x, y) { // the top-most object under the point
      var L = pages[p].strokes, slack = 10 / view.s;
      for (var pass = 0; pass < 2; pass++) for (var i = L.length - 1; i >= 0; i--) { // ink and shapes first, pictures only if nothing else is there
        var st = L[i]; if (!canPick(st) || (st.k === "img") !== (pass === 1)) continue;
        var q = st.r ? turn([x, y], center(st), -st.r) : [x, y], b = bbox(st), pad = st.s / 2 + slack;
        if (q[0] < b[0] - pad || q[0] > b[2] + pad || q[1] < b[1] - pad || q[1] > b[3] + pad) continue;
        if ((st.k === "pen" || st.k === "hl" || st.k === "line" || st.k === "arrow") && !nearInk(st, q[0], q[1], pad)) continue;
        return st;
      }
      return null;
    }
    function xform(st, T, keepId) { // a moved / resized / turned copy of a stroke
      var g0 = keepId ? "" : groupOf(st.id), G = T._g || (T._g = {}); // a moved or pasted drawing stays one drawing
      var n = { id: keepId ? st.id : g0 ? (G[g0] || (G[g0] = "g" + newId().slice(0, 9))) + st.id.slice(10) : newId(), by: keepId ? st.by : opts.me, k: st.k, c: st.c, s: st.s, pr: st.pr, t: st.t, r: st.r || 0, _n: keepId ? st._n : ++counter,
        pts: st.pts.map(function (q) { return q.slice(); }) };
      if (T.dx != null) n.pts.forEach(function (q) { q[0] = r1(q[0] + T.dx); q[1] = r1(q[1] + T.dy); });
      if (T.k != null) { n.pts.forEach(function (q) { q[0] = r1(T.ax + (q[0] - T.ax) * T.k); q[1] = r1(T.ay + (q[1] - T.ay) * T.k); }); if (st.k === "text") n.s = Math.max(1, Math.min(60, Math.round(st.s * T.k))); }
      if (T.a != null) {
        if (ROT[st.k]) { var c = center(st), nc = turn(c, [T.cx, T.cy], T.a); n.pts.forEach(function (q) { q[0] = r1(q[0] + nc[0] - c[0]); q[1] = r1(q[1] + nc[1] - c[1]); }); n.r = (st.r || 0) + T.a; }
        else n.pts.forEach(function (q) { var t = turn(q, [T.cx, T.cy], T.a); q[0] = r1(t[0]); q[1] = r1(t[1]); });
      }
      if (!n.r) delete n.r; if (!n.t) delete n.t;
      return n;
    }
    function toScreen(p, x, y) { return [x * view.s + view.tx, (pageTop(p) + y) * view.s + view.ty]; }
    function handles() { // screen points of the corners and the turn handle
      var b = boxOf(drag && drag.preview ? drag.preview : sel.items), tl = toScreen(sel.p, b[0], b[1]), br = toScreen(sel.p, b[2], b[3]);
      return { box: b, tl: tl, br: br, corners: [[tl[0], tl[1]], [br[0], tl[1]], [br[0], br[1]], [tl[0], br[1]]], rot: [(tl[0] + br[0]) / 2, tl[1] - 28] };
    }
    function drawSel() {
      if (lasso && lasso.pts.length > 1) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.setLineDash([6, 5]); ctx.strokeStyle = "#1f4fd1"; ctx.lineWidth = 1.5; ctx.beginPath();
        if (lasso.rect) { var a = toScreen(lasso.p, lasso.pts[0][0], lasso.pts[0][1]), b = toScreen(lasso.p, lasso.pts[lasso.pts.length - 1][0], lasso.pts[lasso.pts.length - 1][1]); ctx.rect(a[0], a[1], b[0] - a[0], b[1] - a[1]); }
        else lasso.pts.forEach(function (q, i) { var t = toScreen(lasso.p, q[0], q[1]); if (i) ctx.lineTo(t[0], t[1]); else ctx.moveTo(t[0], t[1]); });
        ctx.stroke(); ctx.setLineDash([]);
      }
      selBar.hidden = !sel || !!drag || readOnly;
      if (!sel) return;
      if (drag && drag.preview) {
        ctx.setTransform(view.s * dpr, 0, 0, view.s * dpr, ox(), pageY(sel.p));
        drag.preview.forEach(function (st) { st._path = null; drawStroke(ctx, st); });
      }
      var H2 = handles();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.strokeStyle = "#1f4fd1"; ctx.lineWidth = 1.5; ctx.setLineDash([6, 4]);
      ctx.strokeRect(H2.tl[0], H2.tl[1], H2.br[0] - H2.tl[0], H2.br[1] - H2.tl[1]); ctx.setLineDash([]);
      ctx.beginPath(); ctx.moveTo(H2.rot[0], H2.rot[1] + 7); ctx.lineTo(H2.rot[0], H2.tl[1]); ctx.stroke();
      ctx.fillStyle = "#fff";
      H2.corners.forEach(function (q) { ctx.fillRect(q[0] - 6, q[1] - 6, 12, 12); ctx.strokeRect(q[0] - 6, q[1] - 6, 12, 12); });
      ctx.beginPath(); ctx.arc(H2.rot[0], H2.rot[1], 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (!drag) { selBar.style.left = Math.max(4, Math.min(cw - 190, H2.tl[0])) + "px"; selBar.style.top = Math.max(4, Math.min(ch - 44, H2.br[1] + 10)) + "px"; selBar.querySelector('[data-act="paste"]').disabled = !clip; }
    }
    function selDown(at) { // a press on a selection handle, inside the selection, or with the select / lasso tool
      if (readOnly) return false;
      var b = toBoard(at.x, at.y);
      if (sel) {
        var H2 = handles(), near = function (q, r) { return Math.hypot(at.x - q[0], at.y - q[1]) <= r; };
        var ly = b.y - pageTop(sel.p), bx = H2.box, cc = [(bx[0] + bx[2]) / 2, (bx[1] + bx[3]) / 2];
        if (near(H2.rot, 16)) { drag = { mode: "rot", c: cc, a0: Math.atan2(ly - cc[1], b.x - cc[0]) }; return true; }
        for (var i = 0; i < 4; i++) if (near(H2.corners[i], 16)) {
          var opp = [[bx[2], bx[3]], [bx[0], bx[3]], [bx[0], bx[1]], [bx[2], bx[1]]][i];
          drag = { mode: "scale", anchor: opp, d0: Math.max(1, Math.hypot(b.x - opp[0], ly - opp[1])) }; return true;
        }
        if (at.x >= H2.tl[0] && at.x <= H2.br[0] && at.y >= H2.tl[1] && at.y <= H2.br[1]) { drag = { mode: "move", x0: b.x, y0: ly }; return true; }
        sel = null; request();
      }
      if (tool !== "select" && tool !== "lasso") return false;
      var p = pageAt(b.y); if (p < 0) return false;
      var y = b.y - pageTop(p), hit = hitItem(p, b.x, y);
      if (hit) { sel = { p: p, items: mates(p, [hit]) }; drag = { mode: "move", x0: b.x, y0: y }; request(); return true; }
      lasso = { p: p, rect: tool === "select", pts: [[b.x, y]] }; request(); return true;
    }
    function selMove(at, e) {
      var b = toBoard(at.x, at.y);
      if (lasso) { var ly0 = b.y - pageTop(lasso.p); if (lasso.rect) lasso.pts[1] = [b.x, ly0]; else lasso.pts.push([b.x, ly0]); request(); return; }
      var ly = b.y - pageTop(sel.p), T;
      if (drag.mode === "move") T = { dx: b.x - drag.x0, dy: ly - drag.y0 };
      else if (drag.mode === "scale") T = { k: Math.max(0.05, Math.hypot(b.x - drag.anchor[0], ly - drag.anchor[1]) / drag.d0), ax: drag.anchor[0], ay: drag.anchor[1] };
      else { var a = Math.atan2(ly - drag.c[1], b.x - drag.c[0]) - drag.a0; if (e.shiftKey) a = Math.round(a / (Math.PI / 12)) * (Math.PI / 12); T = { a: a, cx: drag.c[0], cy: drag.c[1] }; }
      drag.T = T;
      if (!drag.hid) { drag.hid = true; sel.items.forEach(function (st) { st._hidden = true; }); baseDirty = true; }
      drag.preview = sel.items.map(function (st) { return xform(st, T, true); });
      request();
    }
    function selUp() {
      if (lasso) {
        var L = lasso; lasso = null;
        var poly = L.rect ? (L.pts[1] ? [L.pts[0], [L.pts[1][0], L.pts[0][1]], L.pts[1], [L.pts[0][0], L.pts[1][1]]] : []) : L.pts;
        var inside = function (q) { var c = false; for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) { var a = poly[i], b = poly[j];
          if ((a[1] > q[1]) !== (b[1] > q[1]) && q[0] < (b[0] - a[0]) * (q[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
        var items = poly.length > 2 ? pages[L.p].strokes.filter(function (st) {
          if (!canPick(st)) return false;
          if (st.pts.length > 4) { var n = 0; st.pts.forEach(function (q) { if (inside(q)) n++; }); return n / st.pts.length >= 0.6; }
          return inside(center(st));
        }) : [];
        sel = items.length ? { p: L.p, items: mates(L.p, items) } : null; request(); return;
      }
      var d = drag; drag = null;
      sel.items.forEach(function (st) { st._hidden = false; }); baseDirty = true;
      if (!d.T || (d.T.dx != null && Math.abs(d.T.dx) + Math.abs(d.T.dy) < 0.5) || (d.T.k != null && Math.abs(d.T.k - 1) < 0.005) || (d.T.a != null && Math.abs(d.T.a) < 0.002)) { request(); return; }
      d.T._g = null; var to = sel.items.map(function (st) { return xform(st, d.T); });
      act({ t: "move", p: sel.p, from: sel.items.slice(), to: to });
    }
    function copySel() { if (sel) clip = { n: 0, items: sel.items.map(function (st) { return xform(st, { dx: 0, dy: 0 }, true); }) }; request(); }
    function pasteClip() {
      if (!clip || readOnly) return;
      clip.n++; var p = sel ? sel.p : currentPage(), off = 24 * clip.n;
      var T0 = { dx: off, dy: off }, to = clip.items.map(function (st) { return xform(st, T0); });
      act({ t: "move", p: p, from: [], to: to }); sel = { p: p, items: to }; request();
    }
    function deleteSel() { if (!sel || readOnly) return; var s0 = sel; sel = null; act({ t: "erase", p: s0.p, strokes: s0.items.slice() }); }
    // Hold the pen still on an object for a moment (before drawing) to pick it up and move it (as in OneNote).
    var pickTimer = 0;
    function armPick(at) {
      clearTimeout(pickTimer);
      pickTimer = setTimeout(function () {
        if (!live || !live.st || live.moved || live.st.pts.length > 3) return;
        var b = toBoard(at.x, at.y), p = pageAt(b.y); if (p < 0) return;
        var hit = hitItem(p, b.x, b.y - pageTop(p)); if (!hit) return;
        cancelStroke(); sel = { p: p, items: mates(p, [hit]) }; drag = { mode: "move", x0: b.x, y0: b.y - pageTop(p) };
        if (navigator.vibrate) try { navigator.vibrate(15); } catch (e) { /* not supported */ }
        request();
      }, PICK_MS);
    }

    // ---------- input ----------
    function pos(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function startStroke(e, at) {
      var b = toBoard(at.x, at.y), p = pageAt(b.y);
      if (p < 0) return false;
      var ly = b.y - pageTop(p);
      if (readOnly || tool === "hand") return false;
      if (tool === "eraser") { erasing = { p: p, strokes: [], at: at }; eraseAt(b.x, ly, p); return true; }
      if (tool === "gap") { gapDrag = { p: p, y: Math.max(0, ly), sy: at.y, dy: 0 }; request(); return true; }
      if (tool === "laser") { laserAt(p, b.x, ly); live = { laser: true, p: p, id: e.pointerId }; return true; }
      if (tool === "text") { var ht = hitItem(p, b.x, ly); openText(p, b.x, ly, ht && ht.k === "text" ? ht : null); return false; }
      var pr = e.pointerType === "pen" && e.pressure > 0 && e.pressure !== 0.5;
      var k = tool === "hl" ? "hl" : SHAPES[tool] ? tool : "pen";
      var st = { id: newId(), by: opts.me, k: k, c: k === "hl" && hlInk ? hlInk.c : color, s: k === "hl" && hlInk ? hlInk.s : k === "pen" && penW ? penW : strokeSize(k === "hl" ? "hl" : k === "pen" ? "pen" : "line", sizeIx), pr: pr || e.pointerType === "pen", pts: [[r1(b.x), r1(ly), e.pointerType === "pen" ? e.pressure || 0.5 : 0.5]], _live: true, _n: ++counter };
      if (SHAPES[k]) st.pts.push(st.pts[0].slice());
      var canSnap = k === "pen" || k === "hl" || k === "line", snapFn = null, snap = null;
      if (canSnap && geo.ruler && (snap = rulerSnap(b.x, b.y))) snapFn = rulerSnap;
      else if (canSnap && (snapFn = squareSnap(b.x, b.y))) snap = snapFn(b.x, b.y);
      else if (canSnap && geo.protractor && (snap = armSnap(b.x, b.y))) snapFn = armSnap; // along the protractor's set angle
      if (snap) { st.k = "line"; st.s = k === "pen" && penW ? penW : strokeSize("line", sizeIx); st.pts = [[r1(snap.x), r1(snap.y - pageTop(p)), 0.5], [r1(snap.x), r1(snap.y - pageTop(p)), 0.5]]; }
      live = { p: p, st: st, id: e.pointerId, touch: e.pointerType === "touch" };
      if (snap) live.ruler = snapFn;
      request(); return true;
    }
    function moveStroke(e) {
      var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; if (!evs.length) evs = [e];
      for (var i = 0; i < evs.length; i++) {
        var at = pos(evs[i]), b = toBoard(at.x, at.y), ly = b.y - pageTop(live ? live.p : erasing.p);
        if (erasing) { erasing.at = at; eraseAt(b.x, ly, erasing.p); continue; }
        if (live.laser) { laserAt(live.p, b.x, ly); continue; }
        var pt = [r1(Math.max(0, Math.min(W, b.x))), r1(Math.max(0, Math.min(H, ly))), evs[i].pointerType === "pen" ? evs[i].pressure || 0.5 : 0.5];
        if (live.ruler) { var sp = live.ruler(b.x, b.y, true); live.st.pts[1] = [r1(sp.x), r1(sp.y - pageTop(live.p)), 0.5]; request(); continue; }
        if (SHAPES[live.st.k]) {
          if (e.shiftKey && live.st.k === "line") { var a0 = live.st.pts[0], dx = pt[0] - a0[0], dy = pt[1] - a0[1], ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4), len = Math.hypot(dx, dy); pt[0] = r1(a0[0] + len * Math.cos(ang)); pt[1] = r1(a0[1] + len * Math.sin(ang)); }
          if (e.shiftKey && (live.st.k === "rect" || live.st.k === "ellipse")) { var q0 = live.st.pts[0], side = Math.max(Math.abs(pt[0] - q0[0]), Math.abs(pt[1] - q0[1])); pt[0] = r1(q0[0] + side * Math.sign(pt[0] - q0[0] || 1)); pt[1] = r1(q0[1] + side * Math.sign(pt[1] - q0[1] || 1)); }
          live.st.pts[1] = pt;
        } else {
          var last = live.st.pts[live.st.pts.length - 1];
          if (Math.abs(last[0] - pt[0]) + Math.abs(last[1] - pt[1]) >= 0.6) live.st.pts.push(pt);
          if (live.st.k === "pen" && (!live.still || Math.hypot(pt[0] - live.still[0], pt[1] - live.still[1]) > 7 / view.s)) {
            live.still = pt; live.shape = null; armHold();
          }
        }
      }
      if (live && live.st) sayLive();
      request();
    }
    var liveT = 0; // the line being written is packed for the others about 15 times a second, not at every movement
    function sayLive() { if (!liveT && opts.onLive) liveT = setTimeout(function () { liveT = 0; if (live && live.st) opts.onLive({ st: ser(live.shape || live.st, live.p) }); }, 60); }
    var holdTimer = 0;
    function armHold() {
      clearTimeout(holdTimer);
      holdTimer = setTimeout(function () {
        if (!live || !live.st || live.st.k !== "pen" || opts.smartShapes === false) return;
        var sh = recognize(live.st.pts);
        if (!sh) return;
        live.shape = { id: live.st.id, by: live.st.by, k: sh.k, c: live.st.c, s: penW || SIZES.line[sizeIx], pr: false, _live: true, _n: live.st._n,
          pts: sh.pts.map(function (q) { return [r1(q[0]), r1(q[1]), 0.5]; }) };
        if (opts.onLive) opts.onLive({ st: ser(live.shape, live.p) });
        request();
      }, HOLD_MS);
    }
    function trail(k, p, x, y) { var T = lasers[k] = Array.isArray(lasers[k]) ? lasers[k] : []; T.push({ p: p, x: x, y: y, t: Date.now() }); if (T.length > 120) T.shift(); }
    function laserAt(p, x, y) {
      trail(opts.me || "me", p, x, y);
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
      delete l.st._live; l.st._path = l.st._box = null;
      if (SHAPES[l.st.k] && Math.hypot(l.st.pts[1][0] - l.st.pts[0][0], l.st.pts[1][1] - l.st.pts[0][1]) < 2) { request(); return; }
      act({ t: "add", p: l.p, st: l.st });
    }
    function cancelStroke() { if (live && live.st && opts.onLive) opts.onLive(null); live = null; if (erasing) { erasing.strokes.forEach(function (st) { st._hidden = false; }); erasing = null; baseDirty = true; } request(); }
    // Everything the eraser could remove on the page in view, in one go (one undo step). Pictures and PDF pages stay.
    function clearInk(by) { // by: only this person's
      if (readOnly) return 0;
      commitText(); if (live || erasing) cancelStroke();
      var p = currentPage(), list = pages[p].strokes.filter(function (st) { return st.k !== "img" && (by == null || st.by === by) && (!opts.canErase || opts.canErase(st)); });
      if (list.length) act({ t: "erase", p: p, strokes: list });
      return list.length;
    }
    function eraseAt(x, y, p) {
      var rad = SIZES.eraser[sizeIx];
      pages[p].strokes.forEach(function (st) {
        if (st._hidden) return;
        if (opts.canErase && !opts.canErase(st)) return;
        if (st.k === "img") return; // pictures are removed with "Clear this page", not the eraser
        if (st.k !== "pen" && st.k !== "hl" && st.k !== "line") {
          var bb = bbox(st), pad = rad + st.s;
          if (x >= bb[0] - pad && x <= bb[2] + pad && y >= bb[1] - pad && y <= bb[3] + pad) { st._hidden = true; erasing.strokes.push(st); patch(p, st); }
          return;
        }
        var reach = rad + st.s / 2, pts = st.pts;
        for (var i = 0; i < pts.length; i++) {
          var a = pts[i], b = pts[i + 1] || a, dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
          var t = L ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)) : 0;
          if (Math.hypot(a[0] + t * dx - x, a[1] + t * dy - y) <= reach) { st._hidden = true; erasing.strokes.push(st); patch(p, st); break; }
        }
      });
      request();
    }

    cv.addEventListener("dblclick", function (e) { // double-click a text to edit it
      if (readOnly || !LIVE) return; var at = pos(e), b = toBoard(at.x, at.y), p = pageAt(b.y); if (p < 0) return;
      var ht = hitItem(p, b.x, b.y - pageTop(p)); if (ht && ht.k === "text") { e.preventDefault(); sel = null; openText(p, 0, 0, ht); }
    });
    // A pen is on or just above the screen: any touch now is the palm.
    var PEN_MS = 4000;
    function penNear() { return Date.now() - penAt < 500 || !!(live && live.st && live.st.pr); }
    // An event from a touch that was ignored (or dropped when the pen came) must not move or end the pen's stroke.
    function stray(e) { return e.pointerType === "touch" && !touches[e.pointerId]; }
    cv.addEventListener("pointerdown", function (e) {
      root.focus({ preventScroll: true });
      var at = pos(e);
      if (e.pointerType === "pen") { // the pen always wins: drop whatever a resting palm had started
        penAt = Date.now(); touches = {};
        if (pan) { pan = null; stage.classList.remove("sb-panning"); }
        if ((live && live.touch) || erasing) cancelStroke();
        if (readOnly && opts.onBlocked) opts.onBlocked();
      }
      if (e.pointerType === "touch") {
        if (penNear()) { e.preventDefault(); return; }
        touches[e.pointerId] = at;
        var ids = Object.keys(touches);
        if (ids.length === 2) { // second finger: this is a scroll or pinch, not writing
          if (live || erasing) cancelStroke();
          if (gt) gReset();
          var t0 = touches[ids[0]], t1 = touches[ids[1]];
          pan = { pinch: true, d: Math.hypot(t0.x - t1.x, t0.y - t1.y), mx: (t0.x + t1.x) / 2, my: (t0.y + t1.y) / 2 };
          return;
        }
        if (Date.now() - penAt < PEN_MS || tool === "hand") { pan = { x: at.x, y: at.y }; cv.setPointerCapture(e.pointerId); return; }
      }
      if (readOnly && e.button === 0 && e.pointerType === "mouse" && opts.onBlocked) opts.onBlocked();
      var wantsPan = tool === "hand" || spaceDown || e.button === 1 || e.button === 2;
      if (wantsPan) { e.preventDefault(); pan = { x: at.x, y: at.y }; cv.setPointerCapture(e.pointerId); stage.classList.add("sb-panning"); return; }
      if (e.button !== 0 && e.pointerType === "mouse") return;
      if (e.pointerType !== "pen" && (live || erasing)) return; // someone is already writing with another pointer
      if (geoDown(e, at)) { cv.setPointerCapture(e.pointerId); e.preventDefault(); return; }
      if (gDown(e, at)) { cv.setPointerCapture(e.pointerId); e.preventDefault(); return; }
      if (selDown(at)) { cv.setPointerCapture(e.pointerId); e.preventDefault(); return; }
      if (startStroke(e, at)) {
        cv.setPointerCapture(e.pointerId); e.preventDefault();
        if (live && live.st && (live.st.k === "pen" || live.st.k === "hl")) { live.down = at; armPick(at); }
      }
    });
    cv.addEventListener("pointermove", function (e) {
      if (stray(e)) return;
      if (e.pointerType === "pen") penAt = Date.now();
      var at = pos(e);
      if (opts.onCursor && e.pointerType !== "touch") { var cb = toBoard(at.x, at.y), cp = pageAt(cb.y); if (cp >= 0) opts.onCursor({ pg: cp, x: r1(cb.x), y: r1(cb.y - pageTop(cp)) }); }
      if (gapDrag) { gapDrag.dy = Math.max(0, (at.y - gapDrag.sy) / view.s); request(); return; }
      if (e.pointerType === "touch" && touches[e.pointerId]) {
        touches[e.pointerId] = at;
        var ids = Object.keys(touches);
        if (pan && pan.pinch && ids.length >= 2) {
          var t0 = touches[ids[0]], t1 = touches[ids[1]], d = Math.hypot(t0.x - t1.x, t0.y - t1.y), mx = (t0.x + t1.x) / 2, my = (t0.y + t1.y) / 2;
          view.tx += mx - pan.mx; view.ty += my - pan.my;
          if (pan.d > 10) zoomAt(d / pan.d, mx, my); else { clamp(); moved = true; request(); }
          pan.d = d; pan.mx = mx; pan.my = my; return;
        }
      }
      if (geoDrag && geoDrag.id === e.pointerId) { geoMove(at); return; }
      if (gt && gMove(e, at)) return;
      if (drag || lasso) { selMove(at, e); return; }
      if (live && live.down && !live.moved && Math.hypot(at.x - live.down.x, at.y - live.down.y) > 6) { live.moved = true; clearTimeout(pickTimer); }
      if (pan && !pan.pinch) { view.tx += at.x - pan.x; view.ty += at.y - pan.y; pan.x = at.x; pan.y = at.y; clamp(); moved = true; request(); return; }
      if ((live && live.id === e.pointerId) || erasing) { moveStroke(e); return; }
      if (tool === "eraser" && e.pointerType !== "touch") { hover = at; request(); }
      // The laser shows only while pressing (pen touching or mouse button held), never on hover.
    });
    cv.addEventListener("pointerleave", function () { if (hover) { hover = null; request(); } if (opts.onCursor) opts.onCursor(null); });
    function up(e) {
      if (stray(e)) return;
      if (e.pointerType === "pen") penAt = Date.now();
      if (gapDrag) { var g = gapDrag; gapDrag = null; if (e.pointerType === "touch") delete touches[e.pointerId]; request(); // a click without dragging makes a medium gap (on a PDF page: a blank page after it)
        if (opts.onOp && !readOnly) opts.onOp({ t: "space", pg: g.p, y: r1(g.y), dy: Math.round(g.dy >= 10 ? Math.min(g.dy, H) : 250) }); return; }
      if (e.pointerType === "touch") { delete touches[e.pointerId]; if (pan && pan.pinch) { if (!Object.keys(touches).length) pan = null; return; } }
      if (pan) { pan = null; stage.classList.remove("sb-panning"); return; }
      if (geoDrag) { geoUp(); return; }
      if (gUp(e)) return;
      clearTimeout(pickTimer);
      if (drag || lasso) { selUp(); return; }
      endStroke();
    }
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", function (e) { if (stray(e)) return; delete touches[e.pointerId]; pan = null; clearTimeout(pickTimer); if (drag) { sel.items.forEach(function (st) { st._hidden = false; }); drag = null; baseDirty = true; } lasso = null; if (gt) gReset(); cancelStroke(); });
    cv.addEventListener("contextmenu", function (e) { e.preventDefault(); });
    cv.addEventListener("wheel", function (e) {
      e.preventDefault();
      var at = pos(e);
      if (e.ctrlKey || e.metaKey) { zoomAt(Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.0025)), at.x, at.y); return; } // trackpad pinch arrives as ctrl+wheel
      var k = e.deltaMode === 1 ? 30 : e.deltaMode === 2 ? ch : 1;
      view.tx -= (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * k; if (!(e.shiftKey && !e.deltaX)) view.ty -= e.deltaY * k;
      clamp(); moved = true; request();
    }, { passive: false });
    root.addEventListener("keydown", function (e) {
      if (e.target !== root && e.target !== cv) return;
      var k = e.key.toLowerCase(), mod = e.ctrlKey || e.metaKey;
      if (mod && k === "z") { e.preventDefault(); if (e.shiftKey) doRedo(); else doUndo(); return; }
      if (mod && k === "y") { e.preventDefault(); doRedo(); return; }
      if (mod && k === "c" && sel) { e.preventDefault(); copySel(); return; }
      if (mod && k === "x" && sel) { e.preventDefault(); copySel(); deleteSel(); return; }
      if (mod && k === "v" && clip) { e.preventDefault(); pasteClip(); return; }
      if (mod && k === "d" && sel) { e.preventDefault(); copySel(); pasteClip(); return; }
      if (mod && k === "a" && (tool === "select" || tool === "lasso")) { e.preventDefault(); var cp0 = currentPage(); var all = pages[cp0].strokes.filter(canPick); sel = all.length ? { p: cp0, items: all } : null; request(); return; }
      if ((k === "delete" || k === "backspace") && sel) { e.preventDefault(); deleteSel(); return; }
      if (k === "escape" && gt) { gReset(); return; }
      if (k === "escape" && sel) { sel = null; request(); return; }
      if (mod || e.altKey) return;
      if (k === " ") { spaceDown = true; stage.classList.add("sb-panning"); e.preventDefault(); return; }
      var map = LIVE ? { v: "select", p: "pen", h: "hl", e: "eraser", l: "line", a: "arrow", r: "rect", o: "ellipse", t: "text", x: "laser", s: "select", q: "lasso" } : { v: "select", p: "pen", h: "hl", e: "eraser", l: "line", s: "select", q: "lasso" };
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
      if (!fitted) { fitted = true; view.zoom = 1; view.s = fitScale(); view.tx = 16; view.ty = inset + 16; }
      else { view.s = fitScale() * view.zoom; view.ty = inset + (view.ty - inset) * (view.s / oldS); if (keep) view.tx = cw / 2 - keep.x * view.s; }
      clamp(); baseDirty = true; render();
    });
    ro.observe(stage);

    // ---------- saving ----------
    function getData() {
      return {
        v: 1, paper: paper, page: { w: W, h: H },
        pages: pages.map(function (pg) {
          return { strokes: pg.strokes.map(function (st) { var flat = []; st.pts.forEach(function (q) { flat.push(q[0], q[1], Math.round(q[2] * 100) / 100); }); var o = { k: st.k, c: st.c, s: st.s, pr: st.pr ? 1 : 0, p: flat }; if (st.t) o.t = st.t; if (st.r) o.r = st.r; return o; }) };
        })
      };
    }
    function setData(d) {
      if (!d || !Array.isArray(d.pages)) return;
      paper = d.paper || paper;
      pages = d.pages.map(function (pg) {
        return { strokes: (pg.strokes || []).map(function (s) { var pts = []; for (var i = 0; i + 2 < s.p.length; i += 3) pts.push([s.p[i], s.p[i + 1], s.p[i + 2]]); return { id: s.id || newId(), by: s.by, k: s.k, c: s.c, s: s.s, pr: !!s.pr, r: s.r || 0, pts: pts, t: s.t, _n: ++counter }; }) };
      });
      if (!pages.length) pages = [{ strokes: [] }];
      undo = []; redo = []; clamp(); baseDirty = true; paint(); request();
    }
    // One image per page. Waits for every picture (PDF pages too, even ones not yet scrolled to) before drawing.
    function toImages(scale, type, quality) {
      scale = scale || 1.6;
      var waits = [];
      pages.forEach(function (pg) { pg.strokes.forEach(function (st) {
        if (st.k !== "img" || !st.t) return; var p = picture(st.t); if (p.ok) return;
        waits.push(new Promise(function (res) { p.img.addEventListener("load", res, { once: true }); p.img.addEventListener("error", res, { once: true }); setTimeout(res, 20000); }));
      }); });
      pages.forEach(function (pg) { pg.strokes.forEach(function (st) { if (st.k === "text") textRows(st); }); }); // formulas too (at most 6 seconds)
      waits.push(new Promise(function (res) { var n = 0; (function look() { var busy = Object.keys(MATH).some(function (k) { return MATH[k] && MATH[k].ok === false && !MATH[k].bad; }); if (!busy || ++n > 60) res(); else setTimeout(look, 100); })(); }));
      return Promise.all(waits).then(function () { return Promise.all(pages.map(function (pg) {
        var c = document.createElement("canvas"); c.width = Math.round(W * scale); c.height = Math.round(H * scale);
        var x = c.getContext("2d"); x.setTransform(scale, 0, 0, scale, 0, 0); drawPaper(x, paper);
        pg.strokes.forEach(function (st) { drawStroke(x, st); });
        return new Promise(function (res) { c.toBlob(res, type || "image/png", quality); });
      })); });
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
        if (k === "set45") geo.set45 = { x: c.x - 5 * CM, y: c.y + 3 * CM, a: 0, w: 7 * CM, h: 7 * CM };
        if (k === "set60") geo.set60 = { x: c.x + CM, y: c.y + 3 * CM, a: 0, w: 5 * CM, h: 5 * Math.sqrt(3) * CM };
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
    // Set squares: the right angle is at (0, 0), the sides run along +u and -v. Pen strokes near an edge follow it.
    function triEdges(S) { return [[[0, 0], [S.w, 0]], [[0, 0], [0, -S.h]], [[S.w, 0], [0, -S.h]]]; }
    function inTri(S, l, m) { return l.u >= m && l.v <= -m && (l.u / S.w - l.v / S.h) <= 1 - m * Math.hypot(S.w, S.h) / (S.w * S.h); } // m: distance kept from every edge
    function squareSnap(x, y) {
      var best = null;
      ["set45", "set60"].forEach(function (k) {
        var S = geo[k]; if (!S) return; var l = local(S, x, y);
        triEdges(S).forEach(function (E) {
          var a = E[0], b = E[1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), du = (b[0] - a[0]) / L, dv = (b[1] - a[1]) / L, t = (l.u - a[0]) * du + (l.v - a[1]) * dv, d = Math.abs((l.u - a[0]) * dv - (l.v - a[1]) * du);
          if (t < -0.3 * CM || t > L + 0.3 * CM || d > (inTri(S, l, 0) ? 0.35 : 0.7) * CM || (best && best.d <= d)) return;
          best = { d: d, fn: function (px, py) { var q = local(S, px, py), s = Math.max(0, Math.min(L, (q.u - a[0]) * du + (q.v - a[1]) * dv)); return world(S, a[0] + s * du, a[1] + s * dv); } };
        });
      });
      return best && best.fn;
    }
    // Lines started on the protractor's green arm follow it, from the centre outwards (past the edge too).
    function armSnap(x, y, force) {
      var P = geo.protractor; if (!P) return null;
      var ta = -P.arm * Math.PI / 180, d = world(P, Math.cos(ta), Math.sin(ta)); d = { x: d.x - P.x, y: d.y - P.y };
      var dx = x - P.x, dy = y - P.y, t = dx * d.x + dy * d.y, off = Math.abs(dx * d.y - dy * d.x);
      if (!force && !(off < 0.3 * CM && t > 0.4 * CM && t < P.r - 0.6 * CM)) return null;
      t = Math.max(0, t); return { x: P.x + d.x * t, y: P.y + d.y * t };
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
        var dot = 0.35 * CM / Math.min(1, view.s);
        if (near(b, armEnd, dot)) hit = { k: "arm" };
        else if (near(b, world(P, P.r + 0.5 * CM, 0), grab)) hit = { k: "rotate", o: P, off: Math.atan2(b.y - P.y, b.x - P.x) - P.a };
        // move it by its straight edge (the bottom strip); inside the half circle the pen writes and marks angles
        else if (Math.abs(l.u) <= P.r && l.v <= 0.2 * CM && l.v >= -0.45 * CM && !armSnap(b.x, b.y)) hit = { k: "move", o: P, dx: b.x - P.x, dy: b.y - P.y };
      }
      if (!hit && R) {
        var lr = local(R, b.x, b.y);
        if (lr.u >= 0 && lr.u <= R.len && lr.v >= 0.35 * CM && lr.v <= R.w) {
          var cx = world(R, R.len / 2, R.w / 2);
          hit = lr.u > R.len - 1.2 * CM ? { k: "rotate", o: R, cx: cx, off: Math.atan2(b.y - cx.y, b.x - cx.x) - R.a } : { k: "move", o: R, dx: b.x - R.x, dy: b.y - R.y };
        }
      }
      ["set60", "set45"].forEach(function (k) {
        var S = geo[k]; if (hit || !S) return;
        if (near(b, world(S, S.w + 0.5 * CM, 0), grab)) hit = { k: "rotate", o: S, off: Math.atan2(b.y - S.y, b.x - S.x) - S.a };
        else if (inTri(S, local(S, b.x, b.y), 0.35 * CM)) hit = { k: "move", o: S, dx: b.x - S.x, dy: b.y - S.y };
      });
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
    // ---------- geometry drawings (satya-geometry.js): tap or drag, with a live preview; corners stick to points already there ----------
    var GEOM = window.SatyaGeometry || null, gt = null, gOpt = { unit: "cm", letters: false };
    function gDef() { return GEOM && GEOM.TOOLS[tool] || null; }
    function gHint() { if (!opts.onGeoHint) return; var d = gDef(); opts.onGeoHint(!d || readOnly ? "" : gt && gt.line && d.h2 ? d.h2 : d.n === 3 && gt && gt.pts.length ? d.h + " (" + gt.pts.length + " of 3)" : d.h); }
    function gReset() { gt = null; request(); gHint(); }
    function gSides(st) { // straight sides of a stroke
      if (st._hidden) return []; if (st.k === "line" || st.k === "arrow") return [[st.pts[0], st.pts[st.pts.length - 1]]];
      if (st.k === "rect") { var q = corners(st); return q.map(function (x, i) { return [x, q[(i + 1) % 4]]; }); }
      if (st.k === "poly" && st.pts.length <= 20) return st.pts.map(function (x, i) { return [x, st.pts[(i + 1) % st.pts.length]]; });
      return [];
    }
    function gLine(p, x, y) { // the side under the finger
      var best = null, d0 = 16 / view.s; pages[p].strokes.forEach(function (st) { gSides(st).forEach(function (E) {
        if (Math.hypot(E[0][0] - E[1][0], E[0][1] - E[1][1]) < 20) return; var fake = { pts: E }, lo = d0; if (!nearInk(fake, x, y, lo)) return;
        var dx = E[1][0] - E[0][0], dy = E[1][1] - E[0][1], t = Math.max(0, Math.min(1, ((x - E[0][0]) * dx + (y - E[0][1]) * dy) / (dx * dx + dy * dy))), d = Math.hypot(E[0][0] + t * dx - x, E[0][1] + t * dy - y);
        if (!best || d < best.d) best = { d: d, at: [E[0][0] + t * dx, E[0][1] + t * dy], line: [E[0].slice(0, 2), E[1].slice(0, 2)] };
      }); }); return best;
    }
    function gSnap(p, x, y) {
      x = Math.max(0, Math.min(W, x)); y = Math.max(0, Math.min(H, y));
      var best = null, d0 = 14 / view.s, tryP = function (q) { var d = Math.hypot(q[0] - x, q[1] - y); if (d <= d0 && (!best || d < best.d)) best = { d: d, q: q }; };
      if (gt) gt.pts.forEach(tryP);
      pages[p].strokes.forEach(function (st) { if (st._hidden) return; if (st.k === "ellipse") tryP(center(st)); else gSides(st).forEach(function (E) { tryP(E[0]); tryP(E[1]); }); });
      if (best) return [r1(best.q[0]), r1(best.q[1]), 1];
      var L = gLine(p, x, y); if (L && L.d < 8 / view.s) return [r1(L.at[0]), r1(L.at[1]), 1];
      if (paper === "grid") { var gx = Math.round(x / 25) * 25, gy = Math.round(y / 25) * 25; if (Math.hypot(gx - x, gy - y) < 7) return [gx, gy, 0]; }
      return [r1(x), r1(y), 0];
    }
    function gLetters(p) { // the capital letters not used on this page yet
      if (!gOpt.letters) return null; var used = {}; pages[p].strokes.forEach(function (st) { if (st.k === "text" && /^[A-Z]$/.test(st.t || "")) used[st.t] = 1; });
      return "ABCDEFGHIJKLMNPQRSTUVWXYZ".split("").filter(function (x) { return !used[x]; });
    }
    function gBuild(pts) { return GEOM.build(gt.tool, pts, { s: Math.min(4, penW || SIZES.line[sizeIx]), unit: gOpt.unit, letters: gt.letters, line: gt.line, w: W, h: H }); }
    function gCommit() {
      var id = "g" + newId().slice(0, 9), list = gBuild(gt.pts).map(function (o, i) {
        var st = { id: id + "_" + i, by: opts.me, k: o.k, c: color, s: o.s, pr: !!o.pr, pts: o.pts.map(function (q) { return [r1(q[0]), r1(q[1]), 0.5]; }), _n: ++counter }; if (o.t) st.t = o.t; return st; });
      var p = gt.p; gt = null; if (list.length) act({ t: "move", p: p, from: [], to: list }); request(); gHint();
    }
    function gDown(e, at) {
      var d = gDef(); if (!d || readOnly) return false;
      var b = toBoard(at.x, at.y), p = gt ? gt.p : pageAt(b.y); if (p < 0) return false; var y = b.y - pageTop(p);
      if (!gt) {
        gt = { tool: tool, p: p, pts: [], letters: gLetters(p) };
        if (d.line) { var L = gLine(p, b.x, y); if (!L) { gt = null; request(); return true; } gt.line = L.line; if (!d.n) { gCommit(); return true; } gHint(); request(); return true; }
        gt.cur = gSnap(p, b.x, y); if (d.drag) gt.pts.push(gt.cur.slice(0, 2));
      } else gt.cur = gSnap(gt.p, b.x, y);
      gt.id = e.pointerId; gt.at0 = at; request(); return true;
    }
    function gMove(e, at) { // also while hovering, so the next corner is previewed
      if (!gt || (gt.id != null && gt.id !== e.pointerId)) return false; var b = toBoard(at.x, at.y); gt.cur = gSnap(gt.p, b.x, b.y - pageTop(gt.p)); request(); return gt.id != null;
    }
    function gUp(e) {
      if (!gt || gt.id !== e.pointerId) return false; var d = gDef(); gt.id = null; if (!d) { gReset(); return true; }
      var q = gt.cur.slice(0, 2), last = gt.pts[gt.pts.length - 1], far = function (z) { return Math.hypot(z[0] - q[0], z[1] - q[1]) * view.s > 8; };
      if (d.free && gt.pts.length >= 3 && !far(gt.pts[0])) { gCommit(); return true; }
      if (!last || far(last)) gt.pts.push(q); // a tap that did not move only sets the first point; the next tap finishes it
      if (gt.pts.length >= d.n) gCommit(); else { gHint(); request(); } return true;
    }
    function drawGt() {
      if (!gt || !gDef()) return; var c = ctx; c.save(); c.setTransform(view.s * dpr, 0, 0, view.s * dpr, ox(), pageY(gt.p));
      if (gt.line) { c.strokeStyle = "rgba(47,111,214,.45)"; c.lineWidth = 10; c.lineCap = "round"; c.beginPath(); c.moveTo(gt.line[0][0], gt.line[0][1]); c.lineTo(gt.line[1][0], gt.line[1][1]); c.stroke(); }
      var pts = gt.pts.slice(); if (gt.cur && pts.length < gDef().n) pts.push(gt.cur.slice(0, 2));
      if (pts.length >= Math.min(2, gDef().n)) { c.globalAlpha = 0.75; gBuild(pts).forEach(function (o) { o.c = color; o._live = true; drawStroke(c, o); }); c.globalAlpha = 1; }
      c.fillStyle = "#2f6fd6"; gt.pts.forEach(function (q) { c.beginPath(); c.arc(q[0], q[1], 4 / view.s, 0, 7); c.fill(); });
      if (gt.cur && gt.cur[2]) { c.strokeStyle = "#2f6fd6"; c.lineWidth = 2 / view.s; c.beginPath(); c.arc(gt.cur[0], gt.cur[1], 9 / view.s, 0, 7); c.stroke(); } // stuck to a point or side
      c.restore();
    }
    function drawGeo() {
      if (!Object.keys(geo).length) return;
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
      ["set45", "set60"].forEach(function (k) {
        var S = geo[k]; if (!S) return; var i, m, hh;
        c.save(); c.translate(S.x, S.y); c.rotate(S.a); c.lineWidth = 1.2; c.fillStyle = "rgba(255,221,150,.62)"; c.strokeStyle = "#a86a10";
        c.beginPath(); c.moveTo(0, 0); c.lineTo(S.w, 0); c.lineTo(0, -S.h); c.closePath();
        var g = 1.15 * CM, z = 1 - g * (S.w + S.h + Math.hypot(S.w, S.h)) / (S.w * S.h); c.moveTo(g, -g); c.lineTo(g, -g - S.h * z); c.lineTo(g + S.w * z, -g); c.closePath(); c.fill("evenodd"); c.stroke();
        c.fillStyle = c.strokeStyle = "#5c3a08"; c.beginPath();
        for (i = 0; i <= S.w / CM * 10; i++) { m = i * CM / 10; hh = i % 10 === 0 ? 0.4 * CM : i % 5 === 0 ? 0.28 * CM : 0.16 * CM; if (hh < (S.w - m) * S.h / S.w) { c.moveTo(m, 0); c.lineTo(m, -hh); } }
        for (i = 0; i <= S.h / CM * 10; i++) { m = i * CM / 10; hh = i % 10 === 0 ? 0.4 * CM : i % 5 === 0 ? 0.28 * CM : 0.16 * CM; if (hh < (S.h - m) * S.w / S.h) { c.moveTo(0, -m); c.lineTo(hh, -m); } }
        c.stroke();
        for (i = 1; i < S.w / CM - 1; i++) c.fillText(String(i), i * CM, -0.62 * CM);
        for (i = 1; i < S.h / CM - 1; i++) c.fillText(String(i), 0.62 * CM, -i * CM);
        c.fillStyle = "#a86a10"; c.beginPath(); c.arc(S.w + 0.5 * CM, 0, 7, 0, 7); c.fill(); c.fillStyle = "#fff"; c.font = "700 10px sans-serif"; c.fillText("↻", S.w + 0.5 * CM, 0);
        c.restore();
      });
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
    // Typing shows live to everyone (like a shared doc); click a text with the Text tool (or double-click it) to edit it.
    function openText(p, x, y, old) {
      commitText();
      if (old) { x = old.pts[0][0]; y = old.pts[0][1]; old._hidden = true; baseDirty = true; request(); }
      var s0 = old ? old.s : SIZES.line[sizeIx], c0 = old ? old.c : color, fs = textSize(s0);
      var wB = old && textW(old) > 20 ? textW(old) : Math.max(160, Math.min(520, W - x - 20));
      var ta = h("textarea", "sb-text"); ta.rows = 1; ta.setAttribute("aria-label", "Type text. Enter for a new line; click outside or Ctrl+Enter to finish");
      ta.style.cssText = "position:absolute;z-index:3;box-sizing:content-box;border:1.5px dashed " + c0 + ";background:rgba(255,255,255,.92);color:" + c0 +
        ";font:500 " + fs * view.s + "px Figtree,system-ui,sans-serif;line-height:1.25;padding:0;resize:horizontal;overflow:hidden;white-space:pre-wrap;overflow-wrap:break-word;outline:none;width:" + wB * view.s + "px;left:" + (x * view.s + view.tx) + "px;top:" + ((pageTop(p) + y) * view.s + view.ty) + "px";
      if (old) ta.value = old.t || "";
      stage.appendChild(ta);
      var tb = textBox = { ta: ta, p: p, x: x, y: y, s: s0, c: c0, old: old, id: old ? old.id : newId() };
      var fit = function () { ta.style.height = "auto"; ta.style.height = ta.scrollHeight + "px"; };
      var lt = 0, liveSend = function () { clearTimeout(lt); lt = setTimeout(function () { if (textBox !== tb || !opts.onLive) return; var st = textStroke(tb); opts.onLive(st ? { st: ser(st, tb.p), ed: old ? old.id : null } : null); }, 120); };
      ta.addEventListener("keydown", function (e) {
        e.stopPropagation();
        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); commitText(); }
        else if (e.key === "Escape") { textBox = null; ta.remove(); if (old) { old._hidden = false; baseDirty = true; request(); } if (opts.onLive) opts.onLive(null); }
      });
      ta.addEventListener("input", function () { fit(); liveSend(); });
      if (window.ResizeObserver) new ResizeObserver(function () { fit(); liveSend(); }).observe(ta);
      ta.addEventListener("blur", function () { setTimeout(function () { if (textBox === tb) commitText(); }, 0); }); // never closes the next box
      setTimeout(function () { fit(); ta.focus(); if (old) ta.setSelectionRange(ta.value.length, ta.value.length); }, 0);
    }
    function textStroke(tb) {
      var t = tb.ta.value.replace(/\s+$/, ""); if (!t) return null;
      var w = r1(Math.max(40, tb.ta.clientWidth / view.s));
      return { id: tb.id, by: opts.me, k: "text", c: tb.c, s: tb.s, pr: false, t: t.slice(0, 2000), r: tb.old ? tb.old.r || 0 : 0, pts: [[r1(tb.x), r1(tb.y), 0.5], [r1(tb.x + w), r1(tb.y), 0.5]], _n: tb.old ? tb.old._n : ++counter };
    }
    function commitText() {
      if (!textBox) return;
      var tb = textBox; textBox = null;
      var st = textStroke(tb); tb.ta.remove();
      if (opts.onLive) opts.onLive(null);
      if (tb.old) {
        tb.old._hidden = false; baseDirty = true;
        if (st && st.t === tb.old.t && textW(st) === textW(tb.old)) { request(); return; }
        if (st) st.id = newId();
        act({ t: "move", p: tb.p, from: [tb.old], to: st ? [st] : [] }); return;
      }
      if (st) act({ t: "add", p: tb.p, st: st });
    }
    // ---------- live mode: others' changes ----------
    function load(list, n, pp) {
      pages = []; for (var i = 0; i < Math.max(1, n); i++) pages.push({ strokes: [] });
      paper = pp || paper;
      (list || []).forEach(function (o) { if (pages[o.pg]) pages[o.pg].strokes.push(unser(o)); });
      undo = []; redo = []; remoteLive = {}; gt = null; clamp(); baseDirty = true; paint(); request();
    }
    function ensurePages(n) { var grew = false; while (pages.length < n) { pages.push({ strokes: [] }); grew = true; } return grew; }
    function expectPages() { wantPage = true; }
    function endLive(by) { var l = remoteLive[by]; if (!l) return; if (l.ed && !(textBox && textBox.old === l.ed)) l.ed._hidden = false; delete remoteLive[by]; if (l.ed) patch(l.p, l.ed); request(); } // the line being written lies on top: the page under it stays as it is
    function remote(op) {
      if (op.t === "add") {
        var grew = ensurePages(op.st.pg + 1); if (grew) baseDirty = true;
        var exists = pages[op.st.pg].strokes.some(function (x) { return x.id === op.st.id; });
        var fresh = exists ? null : unser(op.st); if (fresh) { pages[op.st.pg].strokes.push(fresh); patch(op.st.pg, fresh); }
        endLive(op.st.by); // it is finished, so the "being typed" copy goes
        clamp(); moved = true; if (grew) paint(); request(); return;
      } else if (op.t === "del") {
        var gone = {}; op.ids.forEach(function (id) { gone[id] = 1; });
        pages.forEach(function (pg, i) { pg.strokes = pg.strokes.filter(function (x) { if (!gone[x.id]) return true; patch(i, x); return false; }); });
        if (sel) { sel.items = sel.items.filter(function (x) { return !gone[x.id]; }); if (!sel.items.length) sel = null; }
        request(); return;
      } else if (op.t === "repage") { // a page inserted or deleted in the middle: everything after it moves
        if (op.op === "ins") pages.splice(op.at, 0, { strokes: [] }); else if (pages.length > 1) pages.splice(op.at, 1);
        ensurePages(op.pages); sel = null;
        if (wantPage && op.op === "ins") { wantPage = false; scrollToPage(op.at); }
      } else if (op.t === "pages") {
        ensurePages(op.pages);
        if (wantPage) { wantPage = false; scrollToPage(op.first != null ? op.first : pages.length - 1); }
      } else if (op.t === "paper") { paper = op.to; }
      else if (op.t === "live") {
        endLive(op.by);
        if (op.st) { var st = unser(op.st); st._live = st._fixed = true; var ed = null;
          if (op.ed && pages[op.st.pg]) { ed = pages[op.st.pg].strokes.filter(function (x) { return x.id === op.ed; })[0] || null; if (ed) { ed._hidden = true; patch(op.st.pg, ed); } }
          remoteLive[op.by] = { p: op.st.pg, st: st, id: op.st.id, ed: ed }; }
        request(); return;
      } else if (op.t === "laser") { trail(op.by, op.pg, op.x, op.y); request(); return; }
      else if (op.t === "cur") { if (op.x == null) delete cursors[op.by]; else cursors[op.by] = { p: op.pg, x: op.x, y: op.y, name: op.name, teacher: op.teacher, t: Date.now() }; request(); return; }
      else if (op.t === "space") { // same move the server made: listed strokes go down, or to the new page after
        if (op.ins) pages.splice(op.pg + 1, 0, { strokes: [] });
        ensurePages(op.pages);
        if (op.ids && op.ids.length && pages[op.pg]) {
          var mv = {}; op.ids.forEach(function (id) { mv[id] = 1; });
          var keep = [], go = [];
          pages[op.pg].strokes.forEach(function (x) { if (mv[x.id]) { x.pts.forEach(function (q) { q[1] = Math.round((q[1] + op.off) * 10) / 10; }); x._path = x._box = null; (op.move ? go : keep).push(x); } else keep.push(x); });
          pages[op.pg].strokes = keep; if (go.length) pages[op.pg + 1].strokes = pages[op.pg + 1].strokes.concat(go);
        }
        sel = null;
      }
      clamp(); baseDirty = true; paint(); request();
    }
    function setReadOnly(on) {
      readOnly = !!on; if (readOnly) { commitText(); if (live || erasing) cancelStroke(); tool = "hand"; sel = null; drag = null; lasso = null; gReset(); } else if (tool === "hand") tool = "pen";
      root.classList.toggle("sb-readonly", readOnly);
      Object.keys(toolBtns).forEach(function (k) { if (k !== "hand") toolBtns[k].disabled = readOnly; });
      [undoBtn, redoBtn, pageBtn].forEach(function (b) { b.disabled = readOnly; }); colorBtns.concat(sizeBtns).forEach(function (b) { b.disabled = readOnly; });
      paint(); request();
    }
    function getView() { var c = toBoard(cw / 2, inset); return { cx: c.x, ty: c.y, z: view.zoom }; }
    function setView(v) {
      if (!v || !cw) return;
      view.zoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, v.z)); view.s = fitScale() * view.zoom;
      view.tx = cw / 2 - v.cx * view.s; view.ty = inset - v.ty * view.s; clamp(); moved = true; request();
    }

    if (opts.data) setData(opts.data);
    paint();
    return {
      load: load, remote: remote, setReadOnly: setReadOnly, getView: getView, setView: setView, setInset: setInset, flush: flush, drawn: function () { return renders; },
      clearCursors: function () { cursors = {}; request(); },
      // People still here (ids): anything half-typed by someone who left is taken away.
      keepLive: function (ids) { Object.keys(remoteLive).forEach(function (k) { if (ids.indexOf(Number(k)) < 0) endLive(k); }); },
      // Handwriting -> maths: a white PNG of the selected ink, then swap that ink for typed maths in the same place.
      hasSelection: function () { return !!(sel && sel.items.length); },
      selectionImage: function () {
        if (!sel || !sel.items.length) return null;
        var b = boxOf(sel.items), pad = 16, bw = b[2] - b[0] + pad * 2, bh = b[3] - b[1] + pad * 2, k = Math.min(2, 900 / Math.max(bw, bh));
        var c = document.createElement("canvas"); c.width = Math.max(8, Math.round(bw * k)); c.height = Math.max(8, Math.round(bh * k));
        var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.setTransform(k, 0, 0, k, (pad - b[0]) * k, (pad - b[1]) * k);
        sel.items.forEach(function (st) { drawStroke(x, st); });
        return { image: c.toDataURL("image/png"), box: b, p: sel.p, items: sel.items.slice() };
      },
      replaceWithMath: function (shot, latex) {
        if (readOnly || !shot || !pages[shot.p]) return false;
        var still = shot.items.filter(function (st) { return pages[shot.p].strokes.indexOf(st) >= 0; }); if (!still.length) return false;
        var lines = String(latex).split(/\\\\/).map(function (l) { return l.trim(); }).filter(Boolean);
        var lh = (shot.box[3] - shot.box[1]) / Math.max(1, lines.length), sz = lh > 60 ? 11 : lh > 35 ? 6 : 3;
        var col = (still.filter(function (st) { return st.k === "pen"; })[0] || still[0]).c;
        var st = { id: newId(), by: opts.me, k: "text", c: col, s: sz, pr: false, t: lines.map(function (l) { return "$" + l.replace(/\$/g, "") + "$"; }).join("\n").slice(0, 2000),
          pts: [[r1(shot.box[0]), r1(shot.box[1]), 0.5]], _n: ++counter };
        act({ t: "move", p: shot.p, from: still, to: [st] }); sel = { p: shot.p, items: [st] }; request(); return true;
      },
      // Pointers seen in the last 15 s: [{ by, name, teacher }]; findCursor(by) centres the view on that person.
      cursorList: function () { var now = Date.now(); return Object.keys(cursors).filter(function (k) { return now - cursors[k].t < 15000; }).map(function (k) { return { by: k, name: cursors[k].name, teacher: !!cursors[k].teacher }; }); },
      findCursor: function (by) { var c = cursors[by]; if (!c || !pages[c.p]) return false; view.tx = cw / 2 - c.x * view.s; view.ty = ch / 2 - (pageTop(c.p) + c.y) * view.s; clamp(); moved = true; request(); return true; },
      addImage: addImage, expectPages: expectPages, page: { w: W, h: H }, scrollToPage: scrollToPage, currentPage: function () { return currentPage(); },
      getData: getData, setData: setData, toImages: toImages,
      isEmpty: function () { return pages.every(function (p) { return !p.strokes.length; }); },
      // Pen band: a pen or highlighter with its own colour and thickness. quiet: remember it without picking the tool up.
      setInk: function (k, c, sz, quiet) { if (k === "hl") hlInk = { c: c, s: sz }; else { color = c; penW = sz; } if (quiet) paint(); else setTool(k); },
      ink: function () { return { tool: tool, color: color, hl: hlInk ? hlInk.c : color }; },
      setGeometry: function (o) { if (o.unit != null) gOpt.unit = o.unit; if (o.letters != null) gOpt.letters = !!o.letters; request(); },
      setTool: setTool, clearInk: clearInk, undo: doUndo, redo: doRedo, focus: function () { root.focus({ preventScroll: true }); },
      destroy: function () { ro.disconnect(); root.innerHTML = ""; root.classList.remove("sb"); }
    };
  }

  window.SatyaBoard = { create: create };
})();
