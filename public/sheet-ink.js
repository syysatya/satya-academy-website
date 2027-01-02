// Rough work on an interactive sheet (learn-sheet.html): pen, highlighter and eraser on top of the page, and rough-work spaces under questions.
// Every stroke belongs to the student's copy: both people see it live, and it is saved on the student's account (table sheet_ink) until erased.
// A stroke is tied to the paragraph it starts on (or to a rough space), so it stays with its question when answers change the page's height,
// and it is measured from that paragraph, graph or space and scaled with its width, so it lands on the same spot on a phone. Uses L (the live connection), F.els (paragraphs) and api() from learn-sheet.html.
window.SheetInk = (function () {
  const COLORS = ["#14213d", "#1d4ed8", "#d62839", "#0f7a43", "#7c3aed", "#f5a524", "#e8710a", "#1f4e79"], HL = ["#ffe14d", "#7dd3fc", "#fda4af", "#86efac", "#d8b4fe", "#fdba74"], SIZES = [2, 3.5, 6], NS = "http://www.w3.org/2000/svg";
  const CONTROL = "select,input,button,a,math-field,label,summary,textarea";
  const S = { box: null, svg: null, bar: null, ok: false, tool: "", c: 0, s: 1, strokes: new Map(), groups: new Map(), pads: {}, undo: [], redo: [], q: null, cur: null, live: new Map(), sketches: new Map(), frame: 0, later: 0, penSeen: false, gl: 0, gr: 0, sideWait: 0, go: [], touches: new Map(), n: 0, hidden: false };
  const $1 = (s) => S.bar.querySelector(s), newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7), copy = () => (L.d.owner ? L.desk : L.d.me), me = () => (L.d.owner ? "t" : "s");
  const newQueue = () => ({ student: copy(), add: new Map(), del: new Set(), pads: null, timer: 0, busy: false, wait: 1500 });

  const css = `
.page{padding-bottom:max(7rem,var(--below,0px))!important}.top{left:0;width:var(--vw,100%)}#ink{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:3}#ink.off{display:none}#ink .hl{mix-blend-mode:multiply;opacity:.55}#inknow{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:3;will-change:transform}#inknow .hl{opacity:.45}
.page.drawing{touch-action:none;cursor:crosshair;user-select:none;-webkit-user-select:none}.page.drawing.erase{cursor:cell}.page.drawing img{-webkit-user-drag:none}
.page.drawing::before,.page.drawing::after{content:"";position:absolute;top:0;bottom:0;background:rgba(255,255,255,.55)}.page.drawing::before{right:100%;width:var(--gl,0)}.page.drawing::after{left:100%;width:var(--gr,0)}
.sidego{position:fixed;top:50%;z-index:19;width:34px;height:56px;margin-top:-28px;border:1px solid #d7deea;border-radius:12px;background:#fff;color:#0b2a55;font-size:1rem;cursor:pointer;box-shadow:0 3px 12px rgba(20,33,61,.2);opacity:.85}.sidego[hidden]{display:none}.sidego:hover{opacity:1}
.pad{position:relative;margin:.8rem 0 0;border:1.5px solid #b9c6d8;border-radius:12px;background:#fff linear-gradient(#e3edf9 1px,transparent 1px) 0 -1px/24px 24px;background-image:linear-gradient(#e3edf9 1px,transparent 1px),linear-gradient(90deg,#e3edf9 1px,transparent 1px);background-size:24px 24px}
.pad i{position:absolute;left:10px;top:4px;font:600 .72rem Figtree,sans-serif;color:#8a97ab;pointer-events:none}.padbar{display:flex;gap:.4rem;justify-content:flex-end;margin-top:.5rem}
.padbar button{font:600 .78rem Figtree,sans-serif;border:1px dashed #6b7a90;border-radius:999px;padding:.2rem .7rem;background:rgba(255,255,255,.7);color:#0b2a55;cursor:pointer}
#pen{position:fixed;left:0;right:0;margin:0 auto;width:max-content;bottom:14px;z-index:20;display:flex;gap:.3rem;align-items:center;flex-wrap:wrap;justify-content:center;max-width:calc(100vw - 16px);background:#fff;border:1px solid #d7deea;border-radius:18px;padding:.4rem .6rem;box-shadow:0 6px 24px rgba(20,33,61,.22)}#pen[hidden]{display:none}
#pen button{font:600 .85rem Figtree,sans-serif;min-width:36px;height:36px;border:0;border-radius:10px;background:transparent;color:#14213d;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:.35rem;padding:0 .5rem}
#pen button:hover{background:#eef1f6}#pen button[aria-pressed=true]{background:#0b2a55;color:#fff}#pen button:disabled{opacity:.35;cursor:default}#pen .sep{width:1px;height:24px;background:#d7deea;margin:0 .15rem}
#pen .col{min-width:28px;width:28px;height:28px;padding:0;border-radius:50%}#pen .col[aria-pressed=true]{background:transparent;box-shadow:0 0 0 2.5px #0b2a55}#pen .col b{width:18px;height:18px;border-radius:50%;display:block}
#pen .siz b{border-radius:50%;background:currentColor;display:block}#pen .st{font-size:.75rem;color:#6b7a90;min-width:62px;text-align:center}#pen .st.bad{color:#c0392b;font-weight:700}
#pen:not(.open) .more{display:none}.inclass #pen:not(.trouble){display:none}.inclass #pen>:not(.st){display:none}.inclass #pen .st{display:block}@media print{#pen,.padbar,.sidego{display:none!important}}`;

  function setup(box, d) {
    const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    S.box = box; S.ro = !!d.readOnly;
    S.svg = document.createElementNS(NS, "svg"); S.svg.id = "ink"; S.svg.setAttribute("aria-hidden", "true"); box.appendChild(S.svg);
    S.now = document.createElementNS(NS, "svg"); S.now.id = "inknow"; S.now.setAttribute("aria-hidden", "true"); box.appendChild(S.now); // the line being drawn has a layer of its own, so the page under it is not painted again at every movement
    // rough-work spaces: one under every question box (numbered the same on both screens; the teacher's hidden answer blocks don't count)
    S.boxes = [...box.querySelectorAll(".box:not(.objectives)")].filter((e) => !e.closest("details"));
    S.boxes.forEach((b, i) => { const w = document.createElement("div"); w.dataset.r = "r" + i; w.innerHTML = `<div class="pad" hidden><i>Rough work</i></div><div class="padbar"><button type="button" data-more>✏️ Rough space</button><button type="button" data-less hidden>Close space</button></div>`; b.appendChild(w);
      w.querySelector("[data-more]").onclick = () => { const h = S.pads["r" + i] || 0; setPad("r" + i, h ? h + 200 : 260); if (!h && !S.tool) tool("pen"); };
      w.querySelector("[data-less]").onclick = () => setPad("r" + i, 0); if (S.ro) w.querySelector(".padbar").hidden = true; });
    const bar = S.bar = document.createElement("div"); bar.id = "pen"; bar.hidden = true; bar.setAttribute("role", "toolbar"); bar.setAttribute("aria-label", "Pen tools");
    bar.innerHTML = `<button type="button" data-t="" title="Answer and scroll">👆 Answer</button><button type="button" data-t="pen" title="Pen">✏️ Pen</button><button type="button" class="more" data-t="hl" title="Highlighter" aria-label="Highlighter">🖍️</button><button type="button" class="more" data-t="er" title="Eraser: rub over a line to remove it">🧽 Erase</button><span class="sep more"></span>
      ${COLORS.slice(0, 6).map((c, i) => `<button type="button" class="col more" data-c="${i}" aria-label="Colour ${i + 1}"><b></b></button>`).join("")}<span class="sep more"></span>${SIZES.map((s, i) => `<button type="button" class="siz more" data-s="${i}" aria-label="${["Thin", "Medium", "Thick"][i]}" title="${["Thin", "Medium", "Thick"][i]}"><b style="width:${6 + i * 5}px;height:${6 + i * 5}px"></b></button>`).join("")}
      <span class="sep more"></span><button type="button" class="more" data-a="undo" title="Undo" aria-label="Undo">↩</button><button type="button" class="more" data-a="redo" title="Redo" aria-label="Redo">↪</button><button type="button" class="more" data-a="hide" title="Hide or show the drawing">🙈</button><button type="button" class="more" data-a="clear" title="Clear all my drawing on this worksheet">🗑</button><span class="st more" aria-live="polite"></span>`;
    document.body.appendChild(bar);
    S.go = ["Move left", "Move right"].map((t, i) => { const b = document.createElement("button"); b.type = "button"; b.className = "sidego"; b.hidden = true; b.title = t; b.setAttribute("aria-label", t); b.textContent = i ? "▶" : "◀"; b.style[i ? "right" : "left"] = "6px"; b.onclick = () => scrollBy({ left: (i ? 1 : -1) * document.documentElement.clientWidth * .5, behavior: "smooth" }); document.body.appendChild(b); return b; });
    addEventListener("scroll", arrows, { passive: true });
    bar.addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.t != null) tool(b.dataset.t); else if (b.dataset.c) { S.c = +b.dataset.c; if (S.tool === "er") tool("pen"); paint(); } else if (b.dataset.s) { S.s = +b.dataset.s; paint(); } else act(b.dataset.a); });
    addEventListener("keydown", (e) => { if (S.tool && (e.ctrlKey || e.metaKey) && /^[zy]$/i.test(e.key) && !e.target.closest("input,math-field,textarea")) { e.preventDefault(); act(/y/i.test(e.key) || e.shiftKey ? "redo" : "undo"); } if (S.tool && e.key === "Escape") tool(""); });
    box.addEventListener("pointerdown", down); addEventListener("pointermove", move, { passive: false }); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    box.addEventListener("touchstart", (e) => { if (S.tool && !e.target.closest(CONTROL)) e.preventDefault(); }, { passive: false }); // iPad: no page scrolling or magnifier under the pen
    addEventListener("pagehide", () => flush(true)); document.addEventListener("visibilitychange", () => document.hidden && flush(true));
    addEventListener("beforeunload", (e) => { if (S.q && (S.q.add.size || S.q.del.size || S.q.pads) && S.bad) e.preventDefault(); });
    if (window.ResizeObserver) new ResizeObserver(place).observe(box); addEventListener("resize", sides);
    load();
  }
  const status = (txt, bad) => { S.bad = !!bad; const el = $1(".st"); S.bar.classList.toggle("trouble", !!bad); el.textContent = txt; el.classList.toggle("bad", !!bad); };

  // ----- load, save, live -----
  async function load() {
    const who = copy(); S.bar.hidden = !who || S.ro; if (!who) { wipe(); return tool(""); }
    if (!S.q || S.q.student !== who) S.q = newQueue();
    let r; try { r = await api("/api/lsheet/" + L.token + "/ink" + (L.d.owner ? "?s=" + who : "")); } catch (e) { return status("Can't load drawing", true); }
    if (copy() !== who) return;
    if (S.cur || S.rub) { clearTimeout(S.again); S.again = setTimeout(load, 500); return; } // never redraw under a moving pen (the connection came back mid-line)
    wipe(); S.pads = r.pads || {}; drawPads(); r.strokes.filter((s) => !S.q.del.has(s.i)).forEach((s) => put(s)); S.q.add.forEach((s) => put(s)); paint(); S.ok = true; status("Saved ✓");
  }
  function wipe() { S.strokes.clear(); S.live.clear(); S.sketches.clear(); S.groups.clear(); if (S.svg) S.svg.textContent = S.now.textContent = ""; S.pads = {}; drawPads(); S.cur = null; sides(); }
  function leave() { flush(true); S.undo = []; S.redo = []; S.q = null; S.ok = false; wipe(); }
  function queue(add, del) { const q = S.q; add.forEach((s) => { q.del.delete(s.i); q.add.set(s.i, s); }); del.forEach((s) => { q.add.delete(s.i); q.del.add(s.i); }); soon(q); }
  function soon(q, ms = 400) { if (q === S.q) status("Saving…"); clearTimeout(q.timer); q.timer = setTimeout(() => send(q), ms); }
  async function send(q, closing) {
    if (q.busy && !closing) return soon(q);
    const add = [...q.add.values()].slice(0, 60), del = [...q.del].slice(0, 150), pads = q.pads; if (!add.length && !del.length && !pads) return;
    // an erase must not overtake a stroke still on its way: both go in one message, deletes first, and ids are never reused for a different stroke
    q.busy = true; add.forEach((s) => q.add.delete(s.i)); del.forEach((i) => q.del.delete(i)); q.pads = null;
    const body = JSON.stringify({ add, del, pads: pads || undefined, cid: CID, ...(L.d.owner ? { student: q.student } : {}) });
    try {
      const r = await fetch("/api/lsheet/" + L.token + "/ink", { method: "POST", headers: { "Content-Type": "application/json" }, body, keepalive: closing && body.length < 60000 });
      if (!r.ok) { const j = await r.json().catch(() => ({})); throw Object.assign(new Error(j.error || "Not saved"), { stop: r.status === 413 || r.status === 403 }); }
      q.wait = 1500; q.busy = false; if (q.add.size || q.del.size || q.pads) soon(q, 100); else if (q === S.q) status("Saved ✓");
    } catch (e) { // nothing is lost: put it back and try again
      q.busy = false; add.forEach((s) => { if (!q.del.has(s.i) && !q.add.has(s.i)) q.add.set(s.i, s); }); del.forEach((i) => { if (!q.add.has(i)) q.del.add(i); }); q.pads = { ...pads, ...q.pads }; if (!Object.keys(q.pads).length) q.pads = null;
      if (e.stop) { if (q === S.q) status(e.message, true); return; }
      soon(q, q.wait); q.wait = Math.min(q.wait * 2, 20000); if (q === S.q) status("Not saved, retrying", true);
    }
  }
  const flush = (closing) => { if (S.q) { clearTimeout(S.q.timer); send(S.q, closing); } };
  function hear(m) {
    if (m.t === "ink") { const a = S.live.get(m.st.i), s = a || m.st; if (a) a.p.push(...m.st.p); else if (!S.strokes.has(s.i)) S.live.set(s.i, s); else return; return put(s, true); }
    if (m.cid === CID) return;
    m.del.forEach(drop); m.add.forEach((s) => { S.live.delete(s.i); put(s); }); if (m.pads) { S.pads = m.pads; drawPads(); }
  }

  // ----- drawing on the page -----
  function origin(k) { let e = k[0] === "r" ? S.boxes[+k.slice(1)]?.querySelector(".pad") : F.els[+k]; if (!e || (k[0] === "r" && e.hidden)) return null; if (e.tagName === "FIGURE") e = e.querySelector("img") || e; const r = e.getBoundingClientRect(), b = S.box.getBoundingClientRect(); return { x: r.left - b.left, y: r.top - b.top, w: Math.max(1, r.width) }; }
  function group(k) { let g = S.groups.get(k); if (!g) { g = document.createElementNS(NS, "g"); S.svg.appendChild(g); S.groups.set(k, g); } return g; }
  // A rough space is never shorter than the work in it (a phone's drawing is larger on a computer).
  const low = new WeakMap(), lowest = (s) => { if (!low.has(s)) { let m = 0; for (let i = 1; i < s.p.length; i += s.q ? 3 : 2) if (s.p[i] > m) m = s.p[i]; low.set(s, m / 2 / s.w); } return low.get(s); };
  function fitPads() { const need = {}; S.strokes.forEach((s) => { if (s.k[0] === "r") need[s.k] = Math.max(need[s.k] || 0, lowest(s)); }); (S.boxes || []).forEach((b, i) => { const p = b.querySelector(".pad"); if (p.hidden) return; const h = Math.max(S.pads["r" + i] || 0, Math.ceil((need["r" + i] || 0) * p.offsetWidth) + 14) + "px"; if (p.style.height !== h && !S.cur) p.style.height = h; }); }
  function placeSoon() { if (!S.later) S.later = requestAnimationFrame(() => { S.later = 0; place(); }); }
  function place() { if (!S.svg) return; S.at = null; S.sketches.forEach((e) => aim(e, e._k)); fitPads(); S.groups.forEach((g, k) => { const o = origin(k); g.style.display = o ? "" : "none"; if (o) g.setAttribute("transform", `translate(${o.x.toFixed(1)},${o.y.toFixed(1)}) scale(${(o.w / 1000).toFixed(5)})`); }); }
  // inside a group one unit is a thousandth of the paragraph's (graph's, space's) width, so a new width only changes the groups
  function pathOf(s) {
    const u = 500 / s.w, step = s.q ? 3 : 2, pts = []; for (let i = 0; i + step <= s.p.length; i += step) pts.push([s.p[i] * u, s.p[i + 1] * u, s.q ? s.p[i + 2] / 100 : .5]);
    const size = (s.s / 10) * (s.h ? 6 : 1.5) * (1000 / s.w), o = PerfectFreehand.getStroke(pts, { size, thinning: s.h ? 0 : s.q ? .6 : .35, smoothing: .5, streamline: .4, simulatePressure: !s.h && !s.q, last: true });
    if (!o.length) return ""; let d = `M${o[0][0].toFixed(1)} ${o[0][1].toFixed(1)}Q`; for (let i = 0; i < o.length; i++) { const a = o[i], b = o[(i + 1) % o.length]; d += `${a[0].toFixed(1)} ${a[1].toFixed(1)} ${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)} `; } return d + "Z";
  }
  // A line still being drawn (ours or the other person's): drawn at most once per frame, on its own layer.
  function sketch(s) {
    let e = S.sketches.get(s.i);
    if (!e) { e = document.createElementNS(NS, "path"); if (s.h) e.setAttribute("class", "hl"); e.setAttribute("fill", (s.h ? HL : COLORS)[s.c] || COLORS[0]); S.now.appendChild(e); S.sketches.set(s.i, e); aim(e, s.k); }
    e._s = s; if (!S.frame) S.frame = requestAnimationFrame(() => { S.frame = 0; S.sketches.forEach((x) => { if (x._s) { x.setAttribute("d", pathOf(x._s)); x._s = null; } }); });
  }
  const aim = (e, k) => { const o = origin(k); e._k = k; e.style.display = o ? "" : "none"; if (o) e.setAttribute("transform", `translate(${o.x.toFixed(1)},${o.y.toFixed(1)}) scale(${(o.w / 1000).toFixed(5)})`); };
  const unsketch = (id) => { const e = S.sketches.get(id); if (e) { e.remove(); S.sketches.delete(id); } };
  function put(s, temp) {
    if (temp) return sketch(s); unsketch(s.i);
    const isNew = !S.groups.has(s.k), g = group(s.k); let e = document.getElementById("k" + s.i);
    if (!e) { e = document.createElementNS(NS, "path"); e.id = "k" + s.i; if (s.h) { e.setAttribute("class", "hl"); g.insertBefore(e, g.firstChild); } else g.appendChild(e); }
    e.setAttribute("fill", (s.h ? HL : COLORS)[s.c] || COLORS[0]); e.setAttribute("d", pathOf(s)); if (!temp) S.strokes.set(s.i, s); if (isNew || s.k[0] === "r") placeSoon(); sides();
  }
  function drop(id) { S.strokes.delete(id); S.live.delete(id); unsketch(id); document.getElementById("k" + id)?.remove(); sides(); }

  // ----- the sides of the page -----
  // Writing room has no edge: left, right and below the page there is always ROOM px free past the work already there, and it grows after every line.
  // The page scrolls sideways to reach it (arrows at the screen edges). With the pen off the room is only as big as the work, and when a little work on
  // the sides doesn't fit the screen, the page gets narrower to show it without scrolling. FAR keeps places inside what sheet-live.ts accepts.
  const ROOM = 400, FAR = 9000, ends = new WeakMap();
  const endsOf = (s) => { if (!ends.has(s)) { let a = Infinity, b = -Infinity; for (let i = 0; i < s.p.length; i += s.q ? 3 : 2) { a = Math.min(a, s.p[i]); b = Math.max(b, s.p[i]); } ends.set(s, [a / 2 / s.w, b / 2 / s.w]); } return ends.get(s); };
  function sides() { if (!S.box || S.sideWait) return; S.sideWait = requestAnimationFrame(() => { S.sideWait = 0; fitSides(0); }); }
  function fitSides(again) {
    if (S.cur || S.rub) return; // not under a moving pen: finishing the line asks again
    const box = S.box, app = box.parentElement, vw = document.documentElement.clientWidth, P = box.offsetWidth, pen = !!S.tool, at = new Map(), was = box.getBoundingClientRect().left; let l = 0, r = 0, low = 0;
    S.strokes.forEach((s) => { if (!at.has(s.k)) at.set(s.k, origin(s.k)); const o = at.get(s.k); if (!o) return; const [a, b] = endsOf(s); l = Math.max(l, -(o.x + a * o.w)); r = Math.max(r, o.x + b * o.w - P); low = Math.max(low, o.y + lowest(s) * o.w); });
    if (l < 6) l = 0; if (r < 6) r = 0;
    const base = Math.min(860, vw), narrow = Math.floor((vw - 24) / (1 + (l + r) / P));
    // the page keeps its width while the pen is on, so the text never moves under it
    const W = pen ? (box.style.width ? Math.min(P, base) : base) : (vw - base) / 2 >= Math.max(l, r) / P * base ? base : narrow >= 600 ? Math.min(base, narrow) : base;
    const need = (x) => Math.min(FAR, Math.ceil(x * W / P) + (pen ? ROOM : x ? 12 : 0)), L2 = need(l), R2 = need(r), mid = (vw - W) / 2;
    const left = Math.round(Math.max(L2, Math.min(mid, vw - W - R2))), wide = left + W + R2, plain = W === base && wide <= vw && Math.abs(left - mid) < 1;
    box.style.width = plain ? "" : W + "px"; box.style.marginLeft = plain ? "" : left + "px"; app.style.minWidth = wide > vw ? wide + "px" : "";
    const end = box.offsetHeight - parseFloat(getComputedStyle(box).paddingBottom); box.style.setProperty("--below", (pen || low > end ? Math.min(20000, Math.ceil(Math.max(0, low - end) + ROOM)) : 0) + "px");
    if (Math.abs(W - P) > 2 && again < 4) return fitSides(again + 1); // paragraphs don't shrink exactly like the page: settle
    const now = box.getBoundingClientRect().left; if (Math.abs(now - was) > 1) scrollTo(scrollX + now - was, scrollY); // room added on the left must not push the page away
    place(); const q = box.getBoundingClientRect(); S.gl = Math.max(0, Math.floor(q.left + scrollX)); S.gr = Math.max(0, Math.floor(Math.max(vw, app.offsetWidth) - q.right - scrollX));
    box.style.setProperty("--gl", S.gl + "px"); box.style.setProperty("--gr", S.gr + "px"); app.style.setProperty("--vw", vw + "px"); arrows();
  }
  function arrows() { const vw = document.documentElement.clientWidth, max = document.documentElement.scrollWidth - vw; S.go.forEach((b, i) => { b.hidden = i ? scrollX > max - 4 : scrollX < 4; }); }

  function anchorAt(x, y) { // the rough space under the pen, else the last paragraph that starts above it. On the sides: always a paragraph as wide as its box (a small label has the same width on every screen, so the work would not scale)
    const page = S.box.getBoundingClientRect(); if (x < page.left || x > page.right) { let k = -1; F.els.forEach((e, i) => { const q = e.getBoundingClientRect(); if (e.tagName !== "FIGURE" && q.width >= page.width / 2 && (k < 0 || q.top <= y)) k = i; }); return String(Math.max(0, k)); }
    const r = S.boxes.findIndex((b) => { const p = b.querySelector(".pad"); if (p.hidden) return false; const q = p.getBoundingClientRect(); return y >= q.top && y <= q.bottom; });
    if (r >= 0) return "r" + r; let k = 0; F.els.forEach((e, i) => { if (e.getBoundingClientRect().top <= y) k = i; }); return String(k);
  }
  function addPoint(e) { const c = S.cur, a = S.at && S.at.k === c.k && S.at.sx === scrollX && S.at.sy === scrollY ? S.at : (S.at = { k: c.k, sx: scrollX, sy: scrollY, b: S.box.getBoundingClientRect(), o: origin(c.k) || { x: 0, y: 0 } }), b = a.b, o = a.o, // measured once, not at every point
     x = Math.round((Math.max(3 - S.gl, Math.min(b.width + S.gr - 3, e.clientX - b.left)) - o.x) * 2), y = Math.round((e.clientY - b.top - o.y) * 2), p = c.p, st = c.q ? 3 : 2, n = p.length;
    if (n && Math.abs(p[n - st] - x) + Math.abs(p[n - st + 1] - y) < 3) return; p.push(x, y); if (c.q) p.push(Math.round(Math.max(.05, e.pressure) * 100)); }
  function down(e) {
    if (!S.tool || !S.ok || S.ro || e.button > 0 || e.target.closest(CONTROL)) return;
    if (e.pointerType === "pen") S.penSeen = true;
    if (e.pointerType === "touch") { S.touches.set(e.pointerId, [e.clientX, e.clientY]); if (S.penSeen || S.touches.size > 1) { if (S.cur && S.cur.touch) { drop(S.cur.i); S.cur = null; } return; } } // two fingers, or a finger next to a pen: scroll
    e.preventDefault(); if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    if (S.tool === "er") { S.rub = { id: e.pointerId, gone: [] }; return rub(e); }
    begin(e);
  }
  function begin(e, k) { k = k || anchorAt(e.clientX, e.clientY); S.cur = { i: newId(), k, w: Math.round(origin(k)?.w || 800), c: S.c, s: S.raw || Math.round(SIZES[S.s] * 10), h: S.tool === "hl" ? 1 : 0, q: e.pointerType === "pen" && e.pressure > 0 && e.pressure !== .5 ? 1 : 0, o: me(), p: [], id: e.pointerId, touch: e.pointerType === "touch", sent: 0, at: 0 }; addPoint(e); put(S.cur, true); }
  function move(e) {
    if (S.touches.has(e.pointerId) && (S.penSeen || S.touches.size > 1)) { const [x, y] = S.touches.get(e.pointerId); S.touches.set(e.pointerId, [e.clientX, e.clientY]); scrollBy((x - e.clientX) / S.touches.size, (y - e.clientY) / S.touches.size); return; }
    if (S.rub && S.rub.id === e.pointerId) return rub(e);
    const c = S.cur; if (!c || c.id !== e.pointerId) return; e.preventDefault();
    const all = e.getCoalescedEvents ? e.getCoalescedEvents() : []; (all.length ? all : [e]).forEach(addPoint); put(c, true); tellLive(c);
    if (c.p.length > 3900) { const k = c.k; finish(); begin(e, k); } // a very long line goes on as a new stroke
  }
  function up(e) { S.touches.delete(e.pointerId); if (S.rub && S.rub.id === e.pointerId) { const g = S.rub.gone; S.rub = null; if (g.length) { S.undo.push({ add: [], del: g }); S.redo = []; paint(); } sides(); return; } if (S.cur && S.cur.id === e.pointerId) finish(); }
  function tellLive(c) { const now = Date.now(), st = c.q ? 3 : 2; if (now - c.at < 60 || c.p.length - c.sent < st) return; c.at = now; const p = c.p.slice(c.sent, c.sent + 900); c.sent += p.length; say({ t: "ink", i: c.i, k: c.k, w: c.w, c: c.c, h: c.h, q: c.q, s: L.d.owner ? L.desk : undefined, z: c.s, p }); }
  function finish() { const { i, k, w, c, s, h, q, o, p } = S.cur; S.cur = null; const st = { i, k, w, c, s, h, q, o, p }; put(st); S.undo.push({ add: [st], del: [] }); if (S.undo.length > 200) S.undo.shift(); S.redo = []; queue([st], []); paint(); }
  function rub(e) {
    const b = S.box.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, near = e.pointerType === "touch" ? 16 : 11, hit = [];
    S.strokes.forEach((s) => { if (!L.d.owner && s.o === "t") return; const o = origin(s.k); if (!o) return; const r = o.w / s.w / 2, st = s.q ? 3 : 2, reach = near + s.s / 20 * (s.h ? 5 : 1);
      for (let i = 0; i + st <= s.p.length; i += st) { const ax = s.p[i] * r + o.x, ay = s.p[i + 1] * r + o.y, j = i + st < s.p.length ? i + st : i, dx = s.p[j] * r + o.x - ax, dy = s.p[j + 1] * r + o.y - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / l)) : 0; if (Math.hypot(ax + t * dx - x, ay + t * dy - y) < reach) { hit.push(s); break; } } });
    if (hit.length) { hit.forEach((s) => drop(s.i)); S.rub.gone.push(...hit); queue([], hit); }
  }

  // ----- toolbar -----
  function tool(t) { S.tool = t; S.cur = null; S.rub = null; if (t && S.hidden) act("hide"); S.box.classList.toggle("drawing", !!t); sides(); S.box.classList.toggle("erase", t === "er"); paint(); }
  function paint() {
    const b = S.bar; b.classList.toggle("open", !!S.tool || S.hidden);
    b.querySelectorAll("[data-t]").forEach((x) => x.setAttribute("aria-pressed", x.dataset.t === S.tool)); b.querySelectorAll("[data-c]").forEach((x) => { x.setAttribute("aria-pressed", +x.dataset.c === S.c); x.firstChild.style.background = (S.tool === "hl" ? HL : COLORS)[+x.dataset.c]; }); b.querySelectorAll("[data-s]").forEach((x) => x.setAttribute("aria-pressed", +x.dataset.s === S.s));
    $1('[data-a="undo"]').disabled = !S.undo.length; $1('[data-a="redo"]').disabled = !S.redo.length; $1('[data-a="hide"]').setAttribute("aria-pressed", S.hidden);
  }
  function apply(add, del) { del = del.filter((s) => S.strokes.has(s.i)); del.forEach((s) => drop(s.i)); const back = add.map((s) => ({ ...s, i: newId() })); back.forEach((s) => put(s)); queue(back, del); return back; } // brought-back strokes get new ids, so a late delete can't remove them
  function rename(from, to) { const m = new Map(from.map((s, i) => [s.i, to[i]])); [...S.undo, ...S.redo].forEach((op) => { op.add = op.add.map((s) => m.get(s.i) || s); op.del = op.del.map((s) => m.get(s.i) || s); }); return to; }
  function act(a) {
    if (a === "undo" && S.undo.length) { const op = S.undo.pop(), back = rename(op.del, apply(op.del, op.add)); S.redo.push({ add: op.add, del: back }); }
    if (a === "redo" && S.redo.length) { const op = S.redo.pop(), back = rename(op.add, apply(op.add, op.del)); S.undo.push({ add: back, del: op.del }); }
    if (a === "hide") { S.hidden = !S.hidden; S.svg.classList.toggle("off", S.hidden); S.now.style.display = S.hidden ? "none" : ""; if (S.hidden && S.tool) tool(""); }
    if (a === "clear" || a === "clearall") { const mine = [...S.strokes.values()].filter((s) => a === "clearall" || s.o === me()); if (mine.length && confirm(a === "clearall" ? "Delete all the ink on this worksheet? You can press undo straight after." : "Clear all of your drawing on this worksheet? You can press undo straight after.")) { apply([], mine); S.undo.push({ add: [], del: mine }); S.redo = []; } }
    paint();
  }

  // ----- rough-work spaces -----
  function drawPads() { (S.boxes || []).forEach((b, i) => { const h = S.pads["r" + i] || 0, p = b.querySelector(".pad"); p.hidden = !h; b.querySelector("[data-more]").textContent = h ? "＋ More space" : "✏️ Rough space"; b.querySelector("[data-less]").hidden = !h; }); place(); }
  function setPad(k, h) { if (!S.ok) return; h = Math.min(h, 3000); S.pads[k] = h; drawPads(); S.q.pads = { ...S.q.pads, [k]: h }; soon(S.q); } // closing only folds it away: the drawing comes back when it is opened again
  // In a live class the class's own pens are used: which tool, its colour and its thickness.
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), near = (list, c) => { const a = rgb(c); let k = 0, d0 = 1e9; list.forEach((x, i) => { const b = rgb(x), d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); if (d < d0) { d0 = d; k = i; } }); return k; };
  function classTool(t, c, w) {
    if (!S.ok || S.ro) return; if (t === "pen" || t === "hl") { S.c = near(t === "hl" ? HL : COLORS, c); S.raw = Math.max(10, Math.min(40, Math.round(w * (t === "hl" ? 1.7 : 10)))); }
    if (t !== S.tool && !S.cur && !S.rub) tool(t);
  }
  const busy = () => !!S.cur || !!S.rub || !!(S.q && (S.q.busy || S.q.add.size || S.q.del.size || S.q.pads));
  return { setup, load, leave, hear, place, placeSoon, can: () => S.ok && !S.ro, classTool, undo: () => act("undo"), clear: (all) => act(all ? "clearall" : "clear"), busy, _s: S };
})();
