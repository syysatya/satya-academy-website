// Class video for revision (teacher's side of the class board), saved to the academy's cloud storage while the class runs.
// This page draws the picture itself: the clean board on the left, the cameras on the right; no toolbars, menus or chat.
// So there is no "share your screen" question and recording can start by itself when the teacher joins.
// Board, PDF, worksheets, the graph plot and screen shares are drawn directly. The graph's equation list, websites, YouTube, Slides, lessons and the live quiz can only
// be added with the browser's permission (one click, asked when such a tab opens); until then the video shows the tab's name.
// The finished pieces (about 10 seconds) go to /api/classvideo/... during class (cloudflare/class-video.ts). Chrome or Edge on a computer.
(function (root) {
  // ---- Cutting the recorder's MP4 stream into a header and pieces that can each be played on their own ----
  const u32 = (b, p) => ((b[p] << 24) | (b[p + 1] << 16) | (b[p + 2] << 8) | b[p + 3]) >>> 0;
  const kind = (b, p) => String.fromCharCode(b[p + 4], b[p + 5], b[p + 6], b[p + 7]);
  function* boxes(b, from, to) { for (let p = from; p + 8 <= to;) { const n = u32(b, p); if (n < 8 || p + n > to) return; yield { k: kind(b, p), p, at: p + 8, end: p + n }; p += n; } }
  const find = (b, from, to, k) => { for (const x of boxes(b, from, to)) if (x.k === k) return x; return null; };
  function videoTrack(b) { // { id, scale } of the picture track, from the header
    const moov = find(b, 0, b.length, "moov"); if (!moov) return null;
    for (const t of boxes(b, moov.at, moov.end)) { if (t.k !== "trak") continue;
      const tk = find(b, t.at, t.end, "tkhd"), md = find(b, t.at, t.end, "mdia"), mh = find(b, md.at, md.end, "mdhd"), hd = find(b, md.at, md.end, "hdlr");
      if (kind(b, hd.at + 4) !== "vide") continue; // handler type is 8 bytes after the box header
      return { id: u32(b, tk.at + (b[tk.at] ? 20 : 12)), scale: u32(b, mh.at + (b[mh.at] ? 20 : 12)) }; }
    return null;
  }
  function pieceTime(b, moof, trk) { // when the picture part of one fragment starts, and about how long it is
    for (const t of boxes(b, moof.at, moof.end)) { if (t.k !== "traf") continue;
      const h = find(b, t.at, t.end, "tfhd"), hf = u32(b, h.at) & 0xffffff; if (u32(b, h.at + 4) !== trk.id) continue;
      let q = h.at + 8 + (hf & 1 ? 8 : 0) + (hf & 2 ? 4 : 0); const def = hf & 8 ? u32(b, q) : 0; let sum = 0;
      for (const r of boxes(b, t.at, t.end)) { if (r.k !== "trun") continue;
        const f = u32(b, r.at) & 0xffffff, n = u32(b, r.at + 4); let s = r.at + 8 + (f & 1 ? 4 : 0) + (f & 4 ? 4 : 0);
        const step = (f & 0x100 ? 4 : 0) + (f & 0x200 ? 4 : 0) + (f & 0x400 ? 4 : 0) + (f & 0x800 ? 4 : 0);
        for (let i = 0; i < n; i++, s += step) sum += f & 0x100 ? u32(b, s) : def; }
      const d = find(b, t.at, t.end, "tfdt"), at = b[d.at] ? u32(b, d.at + 4) * 4294967296 + u32(b, d.at + 8) : u32(b, d.at + 4);
      return { at: (at / trk.scale) * 1000, ms: (sum / trk.scale) * 1000 }; }
    return null;
  }
  class Cutter { // push(bytes) -> [{ n, ms, data }]; n = 0 is the header
    constructor(minMs) { this.min = minMs; this.buf = new Uint8Array(0); this.trk = null; this.n = 0; this.hold = []; this.from = 0; this.to = 0; this.head = []; }
    push(bytes) {
      const b = new Uint8Array(this.buf.length + bytes.length); b.set(this.buf); b.set(bytes, this.buf.length);
      const out = []; let used = 0;
      for (const x of boxes(b, 0, b.length)) {
        const part = b.slice(x.p, x.end); used = x.end;
        if (!this.trk) { this.head.push(part); if (x.k === "moov") { this.trk = videoTrack(part); if (!this.trk) throw new Error("no picture in the recording"); out.push({ n: this.n++, ms: 0, data: this.head }); } continue; }
        if (x.k === "moof") { // a piece ends where the next one starts (on a still board the last frame's own length is only a guess)
          const t = pieceTime(part, { at: 8, end: part.length }, this.trk);
          if (t) { if (this.hold.length) { this.to = t.at; if (this.to - this.from >= this.min) out.push(...this.flush()); } if (!this.hold.length) this.from = t.at; this.to = t.at + t.ms; }
          this.hold.push(part); }
        else if (x.k === "mdat") this.hold.push(part);
      }
      this.buf = b.slice(used); return out;
    }
    flush() { if (!this.hold.length) return []; const o = { n: this.n++, ms: Math.max(1, Math.round(this.to - this.from)), data: this.hold }; this.hold = []; this.from = this.to; return [o]; }
  }
  if (typeof module !== "undefined") { module.exports = { Cutter }; return; }
  if (typeof B === "undefined" || typeof EMB !== "undefined" && EMB) return; // not inside another class window

  const W = 1280, FPS = 10, PIECE_MS = 9000, MAX_WAIT_MB = 250;
  // H.264 High plays on every phone and computer. A full picture every 10 seconds (not 5) makes files about 30% smaller with the same
  // sharpness; the board hardly changes between them. HEVC or AV1 would be smaller still, but older phones and laptops can't play them.
  const TYPES = ["video/mp4;codecs=avc1.64001F,mp4a.40.2", "video/mp4;codecs=avc1.42E01F,mp4a.40.2", "video/mp4;codecs=avc1.64001F,opus", "video/mp4;codecs=avc1.42E01F,opus"];
  const mime = () => (window.MediaRecorder ? TYPES.find((t) => MediaRecorder.isTypeSupported(t)) : "") || "";
  const supported = () => !!(window.MediaStreamTrackGenerator && window.VideoFrame && mime());
  const V = { on: false, busy: false, id: 0, q: [], waiting: 0, sending: null, src: new Map(), later: false, asked: false, badgeT: 0, wait: 0, tries: 0 };
  const info = () => (B.info && B.info.teacher && B.info.video) || null;

  // ---- What people see ----
  const css = document.createElement("style");
  css.textContent = `.vr-badge{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:94;background:#123057;color:#dfeaf9;border-radius:99px;padding:.3rem .9rem;font-size:.82rem;font-weight:600}
    .vr-badge[hidden],.vr-ask[hidden],.vr-btn[hidden],.vr-chip[hidden]{display:none!important}
    .vr-btn{flex:none;display:inline-flex;align-items:center;gap:6px;border:0;background:none;color:#9db4d6;font:600 12px system-ui;font-variant-numeric:tabular-nums;padding:2px;cursor:pointer;border-radius:99px}
    .vr-btn i{width:30px;height:30px;box-sizing:border-box;border-radius:50%;border:2px solid #9db4d6;display:grid;place-items:center}.vr-btn i::before{content:"";width:16px;height:16px;border-radius:50%;background:#e5484d;transition:.15s}
    .vr-btn[aria-pressed=true] i::before{width:11px;height:11px;border-radius:3px}.vr-btn:hover i{border-color:#fff}.vr-btn:disabled{opacity:.5}.vr-btn.no{opacity:.55}.vr-btn:focus-visible{outline:2px solid #8bb8ff}
    .vr-chip{flex:none;display:inline-flex;align-items:center;gap:5px;color:#9db4d6;font:600 12px system-ui}.vr-chip::before{content:"";width:7px;height:7px;border-radius:50%;background:#c9666a}
    .cb-rail .vr-btn{width:42px;height:auto;flex-direction:column;gap:2px;font-size:10px;border-radius:12px}.cb-rail .vr-chip{flex-direction:column;gap:3px;font-size:10px;padding:4px 0}body.v2 #recbadge{display:none}
    .vr-ask{position:fixed;left:50%;top:62px;transform:translateX(-50%);z-index:93;background:var(--surface,#fff);color:var(--ink,inherit);border:2px solid #c62828;border-radius:14px;padding:.8rem 1rem;max-width:min(440px,92vw);box-shadow:0 10px 30px rgba(0,0,0,.25);font-size:.92rem}
    .vr-ask p{margin:.2rem 0 .6rem}.vr-ask [data-n]{background:#fff;color:#12315c;border-color:#fff}.vr-ask .row{display:flex;gap:.5rem;flex-wrap:wrap}`;
  document.head.appendChild(css);
  const badge = Object.assign(document.createElement("div"), { className: "vr-badge", hidden: true }); badge.setAttribute("role", "status");
  const ask = Object.assign(document.createElement("div"), { className: "vr-ask", hidden: true }); ask.setAttribute("role", "dialog"); ask.setAttribute("aria-label", "Record this class");
  document.body.append(badge, ask);
  // One round record button at the top right (teacher). Everyone else sees a small, still "Rec" mark: quiet, but always there while recording.
  const btn = Object.assign(document.createElement("button"), { type: "button", className: "vr-btn", id: "vrecbtn", hidden: true }); btn.innerHTML = "<i></i><span></span>";
  const chip = Object.assign(document.createElement("span"), { className: "vr-chip", id: "vrecchip", hidden: true, textContent: "Rec" }); chip.setAttribute("role", "status");
  const seat = () => { const r = document.body.classList.contains("cb-full") && $(".cb-rail"), at = r || $(".cb-head"); if (btn.parentNode !== at) r ? r.prepend(btn, chip) : at.append(chip, btn); }; // full screen hides the header
  seat(); new MutationObserver(seat).observe(document.body, { attributes: true, attributeFilter: ["class"] });
  const blocked = (i) => (!i.ok ? i.why : supported() ? "" : "Class video needs Chrome or Edge on a computer.");
  btn.onclick = () => (V.on ? byHand() : start());
  const clock = () => { const s = Math.floor(((V.before || 0) + Date.now() - V.at) / 1000); /* all of this class, also what was recorded before the page was loaded again */ return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  function draw() {
    const i = info();
    const no = i && !V.on ? blocked(i) : "", lab = V.on ? "Stop recording" : "Record class"; btn.hidden = !i; btn.disabled = V.busy; btn.classList.toggle("no", !!no); btn.setAttribute("aria-pressed", String(V.on)); btn.setAttribute("aria-label", lab);
    btn.title = no || (V.on ? "Recording the board, cameras and voices. Press to stop." : "Record class: the board, cameras and voices, for revision"); btn.lastChild.textContent = V.on ? clock() + (V.waiting > 20e6 ? " · slow" : "") : "";
    const voice = !$("#recbadge").hidden; chip.hidden = V.on || !(V.seenOn || voice); chip.title = V.seenOn ? "This class is being recorded (board, video and voices)" : "Voices are recorded for class notes (audio only)"; chip.setAttribute("aria-label", chip.title);
    // A tab the page can't draw by itself: offer to add it, once per class.
    const show = V.on && !V.noShot && !V.shot && !!shotEl() && canShot();
    if (show && ask.hidden) {
      ask.innerHTML = `<b>Add this tab to the class video?</b><p>The board and cameras are being recorded. The graph's equations, websites, YouTube, slides, lessons and quizzes need your permission once: press Add, then <b>Allow</b> (or Share).</p><div class="row"><button class="btn small" type="button" data-y>Add this tab</button><button class="btn secondary small" type="button" data-n>Skip</button></div>`;
      ask.querySelector("[data-y]").onclick = addShot; ask.querySelector("[data-n]").onclick = () => { V.noShot = true; draw(); };
    }
    ask.hidden = !show;
  }
  // Recording starts by itself once the teacher is in the call and the class is on (or a student is there), unless the teacher stopped it.
  const OFF = "sa-vrec-off-" + SID, stopped = (v) => { try { if (v === undefined) return !!sessionStorage.getItem(OFF); v ? sessionStorage.setItem(OFF, "1") : sessionStorage.removeItem(OFF); } catch (e) { /* private window */ } return false; };
  function auto() {
    const i = info(); if (!i || V.on || V.busy || blocked(i) || !AV.on || Date.now() < V.wait) return;
    const now = Date.now(), t = B.info.session, on = AV.peers.size > 0 || now >= Date.parse(t.startAt);
    if (V.asked || (i.auto && !V.later && !stopped() && on && now < Date.parse(t.endAt))) start(true);
  }
  function message(m) {
    if (m.t === "vask") { V.asked = true; const i = info(); if (i) { i.ok = true; i.why = ""; } if (!V.on && i) { V.wait = 0; if (!AV.on) toast("Satya Academy asked to record this class. Recording starts when you join the video."); auto(); } return draw(); }
    clearTimeout(V.badgeT); V.seenOn = !!m.on; if (m.on) V.badgeT = setTimeout(() => { V.seenOn = false; draw(); }, 45000); // each piece renews it
    if (!V.on) draw();
  }

  // ---- Sound: my microphone and everyone I hear. People and microphones change during class, so it is checked every second ----
  function mix() {
    const want = new Map(), add = (t) => { if (t && t.kind === "audio" && t.readyState === "live") want.set(t.id, t); };
    if (AV.local) AV.local.getAudioTracks().forEach(add);
    for (const p of AV.peers.values()) { if (p.stream) p.stream.getAudioTracks().forEach(add); if (p.sa && p.sa.srcObject) p.sa.srcObject.getAudioTracks().forEach(add); }
    for (const [id, s] of V.src) if (!want.has(id)) { s.disconnect(); V.src.delete(id); }
    for (const [id, t] of want) if (!V.src.has(id)) try { const s = V.ac.createMediaStreamSource(new MediaStream([t])); s.connect(V.out); V.src.set(id, s); } catch (e) { console.warn("record sound", e); }
  }
  // ---- Picture: drawn about 10 times a second. The clock is in a worker, so it keeps going when the teacher looks at another window ----
  const cv = document.createElement("canvas"); cv.width = W; cv.height = 720; const cx = cv.getContext("2d", { alpha: false });
  // The board gets all the room it can use; the cameras get what is left beside it (at least MIN wide).
  const M = 8, MIN = 196, WIDE = W - 3 * M - MIN; let H = 720;
  const LOGO = new Image(); LOGO.src = "/favicon-96.png"; let SEEN = null; // where the board was drawn in this frame
  const BOX = { x: M, y: M, w: WIDE, h: H - 2 * M }, COL = { x: W - M - MIN, w: MIN };
  // The video takes the board's own shape when recording starts, so no empty strip is recorded below it. (One recording keeps one shape.)
  const over = () => { const l = $(".cb-left.float"); return l ? $(".dock").offsetHeight : 0; }; // the strip of the board under the see-through tools: not recorded
  function shape() {
    const r = [$("#board"), $("#stage"), $(".cb-left")].map((e) => e && e.getBoundingClientRect()).find((x) => x && x.width > 200 && x.height > 150), a = r ? r.width / (r.height - over()) : 1.5;
    H = Math.round(Math.min(720, Math.max(520, WIDE / a + 2 * M)) / 16) * 16; BOX.h = H - 2 * M; cv.height = H;
  }
  const size = (m) => [m.videoWidth || m.width || 0, m.videoHeight || m.height || 0];
  function fit(b, w, h) { const k = Math.min(b.w / w, b.h / h); return { x: b.x, y: b.y, w: w * k, h: h * k }; }
  function clip(b, r, fn) { cx.save(); cx.beginPath(); cx.roundRect(b.x, b.y, b.w, b.h, r); cx.clip(); try { fn(); } catch (e) { if (!V.drawErr) { V.drawErr = true; console.warn("record picture", e); } } cx.restore(); }
  function place(list, w, h) { // pictures lying on top of each other, all of them w x h units big: [element, x, y, w, h]
    const a = (SEEN = fit(BOX, w, h)), k = a.w / w; COL.x = a.x + a.w + M; COL.w = W - M - COL.x; clip(a, 10, () => { cx.fillStyle = "#fff"; cx.fillRect(a.x, a.y, a.w, a.h); for (const [m, x, y, mw, mh] of list) if (size(m)[0]) cx.drawImage(m, a.x + x * k, a.y + y * k, mw * k, mh * k); });
  }
  // The open tab, when the page can't draw it: a website, YouTube, Slides, a lesson, or the live quiz.
  // An interactive worksheet is drawn from its page (sheet-picture.js), so it never needs "share this tab".
  let SP = null; const sheetTab = () => !quizOpen() && window.SheetPicture && curTab().k === "web" && /^\/learn-sheet\?/.test(String(curTab().url || "").replace(location.origin, ""));
  const shotEl = () => { if (quizOpen()) return $("#qset"); if (sheetTab()) return null; const k = curTab().k; return k === "lesson" ? $("#lsn") : ["graph", "slides", "yt", "doc", "web"].includes(k) ? $("#stage") : null; };
  const canShot = () => !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia && window.RestrictionTarget && window.BrowserCaptureMediaStreamTrack);
  async function addShot() {
    ask.hidden = true; let s = null;
    try {
      s = await navigator.mediaDevices.getDisplayMedia({ video: { displaySurface: "browser", frameRate: FPS }, audio: false, preferCurrentTab: true, selfBrowserSurface: "include", surfaceSwitching: "exclude" });
      const t = s.getVideoTracks()[0]; if (!V.on) throw 0;
      if (t.getSettings().displaySurface !== "browser" || !t.restrictTo) throw new Error("Please choose this class tab (not a window or the whole screen).");
      await aim(t, shotEl() || $("#stage")); // fails for any other browser tab, so nothing else can get into the video
      const v = document.createElement("video"); v.muted = true; v.srcObject = s; v.play().catch(() => {});
      V.shot = s; V.shotV = v; t.onended = () => { V.shot = V.shotV = V.shotOn = null; V.noShot = true; draw(); };
    } catch (e) { if (s) s.getTracks().forEach((t) => t.stop()); V.noShot = true; if (V.on) toast(e && e.message && e.name !== "NotAllowedError" ? "This tab was not added: " + e.message : "Left out. Tabs like this show only their name in the video.", true); }
    draw();
  }
  async function aim(t, el) { // only this part of the page, without anything that floats above it
    V.shotOn = null; V.aim = el; el.style.isolation = "isolate"; await t.restrictTo(await RestrictionTarget.fromElement(el));
    setTimeout(() => { if (V.aim === el) V.shotOn = el; }, 400);
  }
  const card = () => { // only the name of what is open
    COL.x = W - M - MIN; COL.w = MIN; clip(BOX, 10, () => { cx.fillStyle = "#fff"; cx.fillRect(BOX.x, BOX.y, BOX.w, BOX.h); cx.fillStyle = "#12315c"; cx.textAlign = "center"; cx.font = "600 30px Figtree, sans-serif";
        cx.fillText(quizOpen() ? "Live quiz in class" : "In class: " + String(curTab().title || "shared page").slice(0, 45), BOX.x + BOX.w / 2, BOX.y + BOX.h / 2); cx.textAlign = "left"; });
  };
  function content() {
    const el = shotEl();
    if (sheetTab()) { const f = $("#webframe"); SP = SP || SheetPicture(f);
      if (SP.ready()) { const [w, h] = SP.size(), bar = f.contentDocument.querySelector(".top"), top = Math.max(bar ? bar.offsetHeight : 0, over()); // the worksheet's own bar and our tools are not recorded
        if (w > 50 && h > top) { const a = (SEEN = fit(BOX, w, h - top)); COL.x = a.x + a.w + M; COL.w = W - M - COL.x; return clip(a, 10, () => SP.draw(cx, a.x, a.y, a.w, a.h, top)); } } return card(); }
    if (el) {
      if (V.shot && V.aim !== el) aim(V.shot.getVideoTracks()[0], el).catch((e) => console.warn("record tab", e));
      if (V.shot && V.shotOn === el && V.shotV.videoWidth) { const r = el.getBoundingClientRect(), [w, h] = size(V.shotV); if (r.width) return place([[V.shotV, 0, 0, w, h]], w, h); }
      if (quizOpen() || curTab().k !== "graph") return card();
    }
    const k = curTab().k, ann = $("#ann");
    if (k === "screen") { const v = $("#screenvid"), [w, h] = size(v); return w ? place([[v, 0, 0, w, h], [ann, 0, 0, w, h]], w, h) : undefined; }
    if (k === "graph") { const f = $("#graphframe"), r = f.getBoundingClientRect(); if (!r.width) return;
      const list = [], walk = (d, ox, oy) => { if (!d) return; // the graph is in a page inside that page
        for (const c of d.querySelectorAll("canvas, iframe")) { const q = c.getBoundingClientRect(); if (q.width < 120) continue; if (c.tagName === "IFRAME") { let n = null; try { n = c.contentDocument; } catch (e) { /* another site */ } walk(n, ox + q.left, oy + q.top); } else list.push([c, ox + q.left, oy + q.top, q.width, q.height]); } };
      walk(f.contentDocument, 0, 0);
      if (!list.length) return; const x0 = Math.min(...list.map((x) => x[1])), y0 = Math.min(...list.map((x) => x[2])), x1 = Math.max(...list.map((x) => x[1] + x[3])), y1 = Math.max(...list.map((x) => x[2] + x[4]));
      return place([...list.map(([c, x, y, w, h]) => [c, x - x0, y - y0, w, h]), [ann, -x0, -y0, r.width, r.height]], x1 - x0, y1 - y0); } // the plot itself; the list of equations beside it is not a picture
    const b = $("#board canvas.sb-canvas"), [w, h] = b ? size(b) : [0, 0]; if (w) { const t = Math.round(over() * h / (b.clientHeight || h)); place([[b, 0, -t, w, h]], w, h - t); }
  }
  function faces() {
    const all = [{ name: (B.me && B.me.name) || "Teacher", el: document.getElementById("av-me"), cam: AV.cam && !AV.camHeld, me: true }, ...[...AV.peers.entries()].map(([k, p]) => ({ name: p.name || "Student", el: p.el || document.getElementById("av-" + k), cam: !!(p.av && p.av.cam) }))];
    const L = all.slice(0, 4), gap = M, h = Math.min(COL.w * 0.75, (H - 2 * M - (L.length - 1) * gap) / L.length); let y = BOX.y; // from the top, level with the board
    for (const p of L) { const b = { x: COL.x, y, w: COL.w, h }, v = p.el && p.el.querySelector && p.el.querySelector("video"), [w, vh] = v ? size(v) : [0, 0];
      clip(b, 12, () => { cx.fillStyle = "#1d3557"; cx.fillRect(b.x, b.y, b.w, b.h);
        if (i_faces() && p.cam && w) { const k = Math.max(b.w / w, b.h / vh); cx.drawImage(v, b.x + (b.w - w * k) / 2, b.y + (b.h - vh * k) / 2, w * k, vh * k); }
        else { cx.fillStyle = "#3f6fb5"; cx.beginPath(); cx.arc(b.x + b.w / 2, b.y + b.h / 2, Math.min(42, b.h / 3.5), 0, 7); cx.fill(); cx.fillStyle = "#fff"; cx.font = "600 38px Figtree, sans-serif"; cx.textAlign = "center"; cx.textBaseline = "middle"; cx.fillText((p.name.trim()[0] || "?").toUpperCase(), b.x + b.w / 2, b.y + b.h / 2 + 2); cx.textAlign = "left"; cx.textBaseline = "alphabetic"; }
        cx.font = "600 15px Figtree, sans-serif"; let n = p.name; while (n.length > 3 && cx.measureText(n).width > b.w - 24) n = n.replace(/.…?$/, "") + "…"; const tw = cx.measureText(n).width; cx.fillStyle = "rgba(0,0,0,.55)"; cx.fillRect(b.x, b.y + b.h - 27, tw + 20, 27); cx.fillStyle = "#fff"; cx.fillText(n, b.x + 10, b.y + b.h - 9); });
      y += h + gap; }
    if (all.length > 4) { cx.fillStyle = "#fff"; cx.font = "600 15px Figtree, sans-serif"; cx.fillText(`+ ${all.length - 4} more`, COL.x + 4, H - 6); }
  }
  const i_faces = () => { const i = info(); return !i || i.faces !== false; }; // the admin can leave the cameras out (class options)
  function mark() { // a small, faint Satya Academy logo in the corner of the board
    if (!LOGO.complete || !LOGO.naturalWidth) return; const b = SEEN || BOX, s = 26, x = b.x + 12, y = b.y + b.h - s - 10;
    cx.save(); cx.globalAlpha = 0.45; cx.fillStyle = "#3f639c"; cx.font = "700 15px Figtree, sans-serif"; cx.textAlign = "left"; cx.textBaseline = "middle"; cx.fillText("Satya Academy", x + s + 7, y + s / 2 + 1);
    cx.beginPath(); cx.roundRect(x, y, s, s, 6); cx.clip(); cx.drawImage(LOGO, x, y, s, s); cx.restore();
  }
  // Nothing new on the board or the worksheet since the last picture? Then only the cameras are drawn again. (Everything once a second anyway.)
  const same = () => { if (quizOpen()) return ""; const t = curTab(); return t.k === "board" && B.board && B.board.drawn ? "b" + t.id + B.board.drawn() : sheetTab() && SP && SP.ready() ? SP.sig() && "s" + t.id + SP.sig() : ""; };
  function paint() {
    if (B.board && B.board.flush) try { B.board.flush(); } catch (e) { /* the page draws it itself */ }
    const sig = same(), now = performance.now(); if (sig && sig === V.sig && now - V.full < 1000) { cx.fillStyle = "#0b1f3a"; cx.fillRect(COL.x - 1, 0, W - COL.x + 1, H); return faces(); }
    V.sig = sig; V.full = now; whole();
  }
  function whole() { SEEN = null; cx.fillStyle = "#0b1f3a"; cx.fillRect(0, 0, W, H); try { content(); } catch (e) { if (!V.drawErr) { V.drawErr = true; console.warn("record picture", e); } } mark(); faces(); }
  const WORKER = `setInterval(() => postMessage(0), ${1000 / FPS})`;

  async function start(byItself) {
    const i = info(); if (!i || V.on || V.busy) return;
    if (blocked(i)) return toast(blocked(i), true);
    if (!AV.on) return toast("Join with your microphone first, then record.", true);
    V.busy = true; draw();
    try {
      V.ac = new AudioContext({ sampleRate: 48000 }); await V.ac.resume(); V.out = V.ac.createMediaStreamDestination();
      const quiet = V.ac.createConstantSource(); quiet.offset.value = 0; quiet.connect(V.out); quiet.start(); // the sound track never stops, even when nobody is there
      mix();
      shape(); const gen = new MediaStreamTrackGenerator({ kind: "video" }), wr = gen.writable.getWriter(), t0 = performance.now(); let full = false, back = 0, last = -1;
      const stamp = () => { let t = Math.round((performance.now() - t0) * 1000) + back; if (t <= last) { back += last + 1e6 / FPS - t; t = last + 1e6 / FPS; } return (last = t); }; // never backwards (a laptop waking up can shift the clock): the recorder would freeze the picture
      const frame = () => { if (full || !V.wk) return; full = true; paint(); const f = new VideoFrame(cv, { timestamp: stamp(), alpha: "discard" }); wr.write(f).catch(() => f.close()).finally(() => { full = false; }); };
      V.gen = gen; V.wurl = URL.createObjectURL(new Blob([WORKER], { type: "text/javascript" })); V.wk = new Worker(V.wurl); V.wk.onmessage = frame;
      const mr = new MediaRecorder(new MediaStream([gen, V.out.stream.getAudioTracks()[0]]), { mimeType: mime(), videoBitsPerSecond: 600000, audioBitsPerSecond: 48000, videoKeyFrameIntervalDuration: 10000 });
      { const r = await api(`/api/classvideo/class/${SID}/start`, { json: {} }); V.id = r.id; V.before = r.before || 0; }
      const cut = new Cutter(PIECE_MS); let chain = Promise.resolve();
      mr.ondataavailable = (e) => { if (e.data && e.data.size) chain = chain.then(async () => cut.push(new Uint8Array(await e.data.arrayBuffer())).forEach((p) => { V.pieceAt = Date.now(); queue(p); })).catch((x) => { console.error("record", x); if (V.on) { toast("Recording stopped: " + x.message, true); stop(); } }); };
      V.done = new Promise((ok) => { mr.onstop = () => { chain = chain.then(() => cut.flush().forEach(queue)); chain.then(ok, ok); }; });
      mr.onerror = (e) => { console.error("recorder", e.error); toast("Recording stopped by the browser. Press Record class to start again.", true); stop(); };
      mr.start(3000); V.mr = mr; V.on = true; V.at = V.pieceAt = Date.now(); V.asked = V.later = V.noShot = V.drawErr = false; V.off = 0; stopped(false);
      V.tick = setInterval(() => { mix(); V.off = AV.on || AV.rejoining ? 0 : V.off + 1; if (V.off > 4) { stop(); V.later = false; return; } if (Date.now() - V.pieceAt > 30000) { console.warn("record: no video piece for 30 s, starting again"); stop(true).then(() => start(true)); return; } draw(); }, 1000); // left the call: joining again records again
      toast("Recording to the cloud. Everyone sees that the class is being recorded.");
    } catch (e) {
      release(); if (V.id && !V.on) { api(`/api/classvideo/${V.id}/stop`, { json: {} }).catch(() => {}); V.id = 0; }
      V.wait = Date.now() + 30000; if (V.tries++ > 3) V.later = true; V.asked = false; // starting by itself: try again a few times, then leave it to the button
      if (!byItself || V.later) toast(e.message || "Could not start recording.", true);
    } finally { V.busy = false; draw(); }
  }
  function release() {
    clearInterval(V.tick); if (V.shot) V.shot.getTracks().forEach((t) => { t.onended = null; t.stop(); }); V.shot = V.shotV = V.shotOn = V.aim = null; if (V.gen) V.gen.stop(); V.gen = null; ask.hidden = true;
    V.src.forEach((s) => s.disconnect()); V.src.clear(); if (V.ac) V.ac.close().catch(() => {}); V.ac = null;
    if (V.wk) V.wk.terminate(); V.wk = null; if (V.wurl) URL.revokeObjectURL(V.wurl); V.wurl = "";
  }
  function byHand() { stopped(true); stop(); } // the teacher stopped it: it stays off, also after a reload
  async function stop(again) {
    if (!V.on) return; V.on = false; V.busy = true; V.later = true; clearInterval(V.tick); draw();
    const id = V.id; if (V.mr.state !== "inactive") V.mr.stop();
    await V.done; release();
    badge.hidden = false; badge.textContent = "Saving the class video… keep this page open";
    while (V.sending) await V.sending;
    try { await api(`/api/classvideo/${id}/stop`, { json: {} }); if (!again) toast("Class video saved."); } catch (e) { toast("The recording stopped. Its last seconds may be missing.", true); }
    badge.hidden = true; V.id = 0; V.busy = false; draw();
  }
  // ---- Uploading, one piece at a time and in order; a weak connection is retried for about 3 minutes ----
  function queue(p) { const blob = new Blob(p.data, { type: "video/mp4" }); V.q.push({ id: V.id, n: p.n, ms: p.ms, blob }); V.waiting += blob.size;
    if (V.waiting > MAX_WAIT_MB * 1e6 && V.on) { toast("The internet is too slow to save the video, so recording stopped. The class goes on.", true); stop(); }
    if (!V.sending) V.sending = send().finally(() => { V.sending = null; }); }
  async function send() {
    while (V.q.length) { const p = V.q[0]; let ok = false;
      for (let k = 0; k < 12 && !ok; k++) {
        try { const r = await fetch(`/api/classvideo/${p.id}/part?n=${p.n}&ms=${p.ms}`, { method: "POST", credentials: "same-origin", headers: { "Content-Type": "video/mp4" }, body: p.blob });
          if (r.ok) ok = true; else if (r.status < 500 && r.status !== 429) break; } catch (e) { /* offline: try again */ }
        if (!ok) await new Promise((z) => setTimeout(z, Math.min(20000, 2000 * (k + 1)))); }
      V.q.shift(); V.waiting -= p.blob.size;
      if (!ok) { console.warn("class video piece lost", p.n); if (!p.n && V.on) { toast("The class video could not be saved. Press Record class to try again.", true); stop(); } }
    }
  }
  addEventListener("beforeunload", (e) => { if (V.on || V.sending) { e.preventDefault(); e.returnValue = ""; } });
  setInterval(() => { const i = info(); if (i && i.asked && !V.seen) { V.seen = true; V.asked = true; } if (!V.on) { auto(); draw(); } }, 1500);
  window.VREC = { message, start, stop, state: V };
})(typeof window === "undefined" ? globalThis : window);
