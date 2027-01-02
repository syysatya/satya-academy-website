// Draws an interactive worksheet (learn-sheet.html, open in a class tab) into the class video, straight from the page:
// no "sharing this tab" question and no bar at the top of the browser. What the teacher alone can see (the grey answers, the answer notes) is left out.
// Every block of the worksheet keeps its own small picture, made again only when that block changes, so it costs next to nothing while nothing happens.
//   const p = SheetPicture(iframe);  p.ready() -> is a worksheet open?  p.draw(ctx, x, y, w, h, top) -> draws what is on screen, without the top px
window.SheetPicture = function (frame) {
  const SKIP = "style,script,noscript,template,.katex-mathml,.flag,.flagask,.padbar,.key,.again,details,#ink,#inknow,#ptr,#seen,[part~=menu-toggle],[part~=virtual-keyboard-toggle],.ML__caret,.ML__sr-only,[aria-live]";
  const GAP = 96, AGAIN = 250; let doc = null, blocks = new Map(), watch = null, k = 1, width = 0, rev = 0, seen = new WeakSet(), paths = new WeakMap();
  const win = () => frame.contentWindow, page = () => { try { const d = frame.contentDocument; return d && d.querySelector(".page .md") ? d : null; } catch (e) { return null; } };
  const px = (v) => parseFloat(v) || 0, clear = (c) => !c || c === "transparent" || /,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c);
  const home = (el) => { for (let e = el; e; e = e.parentNode || e.host) if (blocks.has(e)) return blocks.get(e); return null; };
  const stale = (el) => { const b = el && home(el.nodeType === 1 || el.host ? el : el.parentNode); if (b) b.dirty = true; };
  const spy = (root) => { if (!seen.has(root)) { seen.add(root); watch.observe(root, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class", "style", "src", "hidden"] }); } };
  function attach(d) { // a new worksheet, or the page was loaded again
    if (watch) watch.disconnect(); doc = d; blocks = new Map(); seen = new WeakSet(); width = 0;
    watch = new (win().MutationObserver)((list) => { for (const m of list) { const t = m.target, e = t.nodeType === 1 && t.closest ? t.closest("#ink,#inknow,#ptr,#seen,.flag") : null; if (e) { if (/^ink/.test(e.id)) rev++; continue; } rev++; if (t === d.querySelector(".page .md")) collect(); else stale(t); } });
    spy(d.querySelector(".page")); collect();
    for (const t of ["input", "change", "load"]) d.addEventListener(t, (e) => { rev++; stale(e.target); }, true);
    if (d.fonts) { const all = () => blocks.forEach((b) => (b.dirty = true)); d.fonts.ready.then(all); d.fonts.addEventListener("loadingdone", all); }
  }
  function collect() { const was = blocks; blocks = new Map(); const md = doc.querySelector(".page .md"); [...md.children, ...[...doc.querySelector(".page").children].filter((e) => e !== md && e.tagName === "P")].forEach((e) => blocks.set(e, was.get(e) || { el: e, dirty: true, cv: null, at: 0 })); }

  // ---- one block ----
  function paint(b) {
    const el = b.el, R = el.getBoundingClientRect(), W = Math.ceil((R.width + 2 * GAP) * k), H = Math.min(16000, Math.ceil((R.height + 2 * GAP) * k)), cv = b.cv || doc.createElement("canvas"); // the worksheet's own canvas knows its fonts
    b.dirty = false; b.at = performance.now(); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const c = cv.getContext("2d"), draw = (pics) => { c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H); c.setTransform(k, 0, 0, k, (GAP - R.left) * k, (GAP - R.top) * k); b.pics = 0; box(c, el, pics, b); };
    draw(true);
    if (b.pics && !b.safe) try { c.getImageData(0, 0, 1, 1); b.safe = true; } catch (e) { b.cv = null; b.el._noPics = true; cv.width = 1; return paint(b); } // a picture from another site would stop the recording: leave it out
    b.cv = cv;
  }
  function round(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, Math.max(0, w), Math.max(0, h), Math.max(0, Math.min(r, w / 2, h / 2))); }
  function frameOf(c, cs, r) { // background and borders
    const rad = Math.min(px(cs.borderTopLeftRadius) * (/%$/.test(cs.borderTopLeftRadius) ? r.width / 100 : 1), 999);
    if (!clear(cs.backgroundColor)) { c.fillStyle = cs.backgroundColor; if (rad) { round(c, r.left, r.top, r.width, r.height, rad); c.fill(); } else c.fillRect(r.left, r.top, r.width, r.height); }
    const S = ["Top", "Right", "Bottom", "Left"].map((s) => [cs["border" + s + "Style"] === "none" ? 0 : px(cs["border" + s + "Width"]), cs["border" + s + "Color"]]);
    if (!S.some((s) => s[0] && !clear(s[1]))) return;
    if (S.every((s) => s[0] === S[0][0] && s[1] === S[0][1])) { const w = S[0][0]; c.strokeStyle = S[0][1]; c.lineWidth = w; c.setLineDash(cs.borderTopStyle === "dashed" ? [4, 3] : []); round(c, r.left + w / 2, r.top + w / 2, r.width - w, r.height - w, rad - w / 2); c.stroke(); c.setLineDash([]); return; }
    S.forEach(([w, col], i) => { if (!w || clear(col)) return; c.fillStyle = col; if (i === 0) c.fillRect(r.left, r.top, r.width, w); else if (i === 2) c.fillRect(r.left, r.bottom - w, r.width, w); else if (i === 1) c.fillRect(r.right - w, r.top, w, r.height); else c.fillRect(r.left, r.top, w, r.height); });
  }
  const fontOf = (cs) => `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  function write(c, cs, txt, r) { // one piece of text in its box on the page
    if (cs.textTransform === "uppercase") txt = txt.toUpperCase();
    c.font = fontOf(cs); c.fillStyle = cs.color; c.textBaseline = "alphabetic"; if ("letterSpacing" in c) c.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
    const m = c.measureText(txt), a = m.fontBoundingBoxAscent, d = m.fontBoundingBoxDescent; c.fillText(txt, r.left, r.top + (r.height - a - d) / 2 + a);
  }
  function words(c, cs, node) {
    const t = node.nodeValue; if (!/\S/.test(t)) return; const g = doc.createRange(); g.selectNodeContents(node); const all = g.getClientRects(); if (!all.length) return;
    if (all.length === 1) return write(c, cs, t.replace(/[ \n\t\r]+/g, " ").replace(/^ | $/g, (s, i) => (/^pre/.test(cs.whiteSpace) ? s : all[0].width > 0 && c.canvas && keepsSpace(g, node, t, i) ? s : "")), all[0]);
    const re = /\S+/g; let m; while ((m = re.exec(t))) { g.setStart(node, m.index); g.setEnd(node, m.index + m[0].length); const r = g.getClientRects(); if (r.length === 1) write(c, cs, m[0], r[0]); else for (let i = 0; i < m[0].length; i++) { g.setStart(node, m.index + i); g.setEnd(node, m.index + i + 1); const q = g.getClientRects()[0]; if (q && q.width) write(c, cs, m[0][i], q); } } // a long word broken over two lines
  }
  function keepsSpace(g, node, t, at) { const i = at ? t.length - 1 : 0; g.setStart(node, i); g.setEnd(node, i + 1); const r = g.getClientRects()[0]; return !!r && r.width > 0; } // the space before or after a word takes room on the page
  function shape(c, e) { // one part of a drawing (roots, arrows, strike-outs)
    const cs = win().getComputedStyle(e), m = e.getScreenCTM && e.getScreenCTM(); if (!m || cs.display === "none") return; let p = paths.get(e), key = e.outerHTML;
    if (!p || p.key !== key) { const n = (a) => { const v = e[a] && e[a].baseVal; return v ? v.value : 0; }; p = new Path2D(e.tagName === "path" ? e.getAttribute("d") || "" : ""); p.key = key;
      if (e.tagName === "line") { p.moveTo(n("x1"), n("y1")); p.lineTo(n("x2"), n("y2")); } else if (e.tagName === "rect") p.rect(n("x"), n("y"), n("width"), n("height")); else if (e.tagName === "circle") p.arc(n("cx"), n("cy"), n("r"), 0, 7); paths.set(e, p); }
    c.save(); c.transform(m.a, m.b, m.c, m.d, m.e, m.f); if (cs.fill !== "none" && e.tagName !== "line") { c.fillStyle = cs.fill; c.fill(p); } if (cs.stroke !== "none") { c.strokeStyle = cs.stroke; c.lineWidth = px(cs.strokeWidth) || 1; c.stroke(p); } c.restore();
  }
  function control(c, el, cs, r) { // what is chosen, typed or ticked
    const inner = { left: r.left + px(cs.borderLeftWidth) + px(cs.paddingLeft), height: 0 }, size = px(cs.fontSize);
    if (el.type === "checkbox" || el.type === "radio") { c.fillStyle = el.checked ? "#2d6cdf" : "#fff"; c.strokeStyle = el.checked ? "#2d6cdf" : "#767676"; c.lineWidth = 1; round(c, r.left + .5, r.top + .5, r.width - 1, r.height - 1, el.type === "radio" ? 99 : 2.5); c.fill(); c.stroke();
      if (el.checked) { c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.moveTo(r.left + r.width * .22, r.top + r.height * .52); c.lineTo(r.left + r.width * .42, r.top + r.height * .72); c.lineTo(r.left + r.width * .78, r.top + r.height * .28); c.stroke(); } return; }
    frameOf(c, cs, r); const txt = el.tagName === "SELECT" ? (el.selectedOptions[0] || {}).textContent || "" : el.value || ""; c.save(); c.beginPath(); c.rect(r.left, r.top, r.width - (el.tagName === "SELECT" ? 22 : 4), r.height); c.clip();
    write(c, cs, txt, { left: inner.left + (el.tagName === "SELECT" ? 4 : 0), top: r.top + (r.height - size * 1.2) / 2, height: size * 1.2 }); c.restore();
    if (el.tagName === "SELECT") { const x = r.right - 15, y = r.top + r.height / 2; c.strokeStyle = cs.color; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x - 4, y - 2); c.lineTo(x, y + 2.5); c.lineTo(x + 4, y - 2); c.stroke(); }
  }
  function box(c, el, pics, b) {
    if (el.matches(SKIP)) return; const cs = win().getComputedStyle(el); if (cs.display === "none" || +cs.opacity === 0) return; const show = cs.visibility !== "hidden", tag = el.tagName;
    const r = cs.display === "contents" ? null : el.getBoundingClientRect(), old = c.globalAlpha; c.globalAlpha = old * +cs.opacity;
    if (/^H[23]$/.test(tag)) { const q = win().getComputedStyle(el, "::before"); if (q.position === "absolute" && !clear(q.backgroundColor)) { const x = r.left + px(q.left), y = r.top + px(q.top), w = px(q.width), h = px(q.height); c.fillStyle = q.backgroundColor; round(c, x, y, w, h, 0); c.fill(); c.fillStyle = "rgba(255,255,255,.12)"; for (let i = x + 11; i < x + w; i += 22) for (let j = y + 11; j < y + h; j += 22) { c.beginPath(); c.arc(i, j, 1.5, 0, 7); c.fill(); } } } // the coloured banner behind a heading
    if (show && r) {
      if (tag === "SELECT" || (tag === "INPUT" && el.type !== "button")) { control(c, el, cs, r); c.globalAlpha = old; return; }
      if (tag === "IMG") { let ok = false; try { const u = new URL(el.currentSrc || el.src, doc.baseURI); ok = u.origin === location.origin || u.protocol === "data:"; } catch (e) { /* no picture */ }
        if (ok && pics && !b.el._noPics && el.complete && el.naturalWidth) { const z = Math.min(r.width / el.naturalWidth, r.height / el.naturalHeight), w = el.naturalWidth * z, h = el.naturalHeight * z; b.pics = 1; c.fillStyle = "#fff"; c.fillRect(r.left, r.top, r.width, r.height); c.drawImage(el, r.left + (r.width - w) / 2, r.top + (r.height - h) / 2, w, h); }
        c.globalAlpha = old; return; }
      if (/ML__(frac|sqrt|overline|underline)-line/.test(el.className || "")) { const th = Math.max(1, px(cs.fontSize) * .045); c.fillStyle = cs.color; c.fillRect(r.left, r.top + Math.max(0, r.height - th) / 2, r.width, th); c.globalAlpha = old; return; } // the bar of a fraction or root in an answer box
      if (cs.display === "inline") for (const q of el.getClientRects()) frameOf(c, cs, q); else frameOf(c, cs, r);
      if (el.classList && el.classList.contains("pad")) { c.strokeStyle = "#e3edf9"; c.lineWidth = 1; c.beginPath(); for (let x = r.left + 24; x < r.right; x += 24) { c.moveTo(x, r.top + 2); c.lineTo(x, r.bottom - 2); } for (let y = r.top + 24; y < r.bottom; y += 24) { c.moveTo(r.left + 2, y); c.lineTo(r.right - 2, y); } c.stroke(); }
    }
    const cut = r && cs.overflowX !== "visible" && cs.display !== "inline"; if (cut) { c.save(); c.beginPath(); c.rect(r.left, r.top, r.width, r.height); c.clip(); }
    if (tag === "svg" || tag === "SVG") { if (show) el.querySelectorAll("path,line,rect,circle").forEach((e) => shape(c, e)); }
    else {
      if (tag === "LI" && show && cs.listStyleType !== "none") { const n = el.parentNode.tagName === "OL" ? [...el.parentNode.children].indexOf(el) + (el.parentNode.start || 1) + "." : "•"; c.font = fontOf(cs); write(c, cs, n, { left: r.left - c.measureText(n).width - 8, top: r.top, height: px(cs.lineHeight) || px(cs.fontSize) * 1.6 }); }
      const kids = el.shadowRoot ? el.shadowRoot.childNodes : el.childNodes; if (el.shadowRoot) spy(el.shadowRoot);
      for (const n of kids) if (n.nodeType === 1) box(c, n, pics, b); else if (n.nodeType === 3 && show) words(c, cs, n);
    }
    if (cut) c.restore(); c.globalAlpha = old;
  }

  // ---- pen work, over everything ----
  function ink(c, view) {
    const top = doc.querySelector("#ink"); if (!top || top.classList.contains("off")) return;
    for (const g of [...top.children, ...doc.querySelectorAll("#inknow path")]) {
      if (g.style.display === "none") continue; const list = g.tagName === "g" ? g.children : [g], m = g.getScreenCTM(); if (!m) continue;
      for (const e of list) { const d = e.getAttribute("d"); if (!d) continue; let p = paths.get(e); if (!p || p.key !== d) { p = new Path2D(d); p.key = d; const q = e.getBBox(); p.y0 = q.y; p.y1 = q.y + q.height; paths.set(e, p); }
        if (p.y1 * m.d + m.f < view[0] || p.y0 * m.d + m.f > view[1]) continue; // off the screen
        const hl = e.classList.contains("hl"); c.save(); c.transform(m.a, m.b, m.c, m.d, m.e, m.f); if (hl) { c.globalAlpha = .55; c.globalCompositeOperation = "multiply"; } c.fillStyle = e.getAttribute("fill"); c.fill(p); c.restore(); } }
  }
  return {
    ready: () => !!page(),
    sig() { const d = page(); if (!d || d !== doc) return ""; for (const b of blocks.values()) if (b.dirty && b.cv) return ""; return [rev, win().scrollX, win().scrollY, win().innerWidth, win().innerHeight].join(); }, // the same answer twice: nothing to draw again
    size: () => [win().innerWidth, win().innerHeight],
    draw(c, x, y, w, h, top) {
      const d = page(); if (!d) return false; if (d !== doc) attach(d);
      const vw = win().innerWidth, vh = win().innerHeight, z = Math.round(w / vw * 1000) / 1000, pw = Math.round(d.querySelector(".page").getBoundingClientRect().width); if (!vw) return false;
      if (Math.abs(z - k) > .001 || pw !== width) { k = z; width = pw; blocks.forEach((b) => (b.dirty = true)); }
      const t0 = performance.now(), at = []; blocks.forEach((b) => { const r = b.el.getBoundingClientRect(); if (r.bottom > top - GAP && r.top < vh + GAP) at.push([b, r]); else if (b.cv && (r.bottom < -3 * vh || r.top > 4 * vh)) { b.cv.width = 1; b.cv = null; b.dirty = true; } });
      for (const [b] of at) if (b.dirty && (!b.cv || t0 - b.at > AGAIN) && performance.now() - t0 < 14) paint(b); // a little at a time: the class always comes first
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = "#eef1f6"; c.fillRect(x, y, w, h); c.translate(x, y - top * k); c.scale(k, k);
      const p = d.querySelector(".page").getBoundingClientRect(); c.fillStyle = "#fff"; round(c, p.left, p.top, p.width, p.height, 12); c.fill();
      for (const [b, r] of at) if (b.cv) c.drawImage(b.cv, r.left - GAP, r.top - GAP, b.cv.width / k, b.cv.height / k);
      ink(c, [top, vh]); c.restore(); return true;
    },
  };
};
