// Class video for revision (teacher's side of the class board). Records only the board area of this tab plus the voices:
// cameras, chat and the rest of the screen are never in the picture. Needs Chrome or Edge on a computer, and one click per class
// (the browser insists). Every frame is drawn onto a fixed 1280x720 picture, so resizing the window can't spoil the video.
// The finished pieces (about 12 seconds) go to /api/classvideo/... during class (cloudflare/class-video.ts).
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

  const W = 1280, H = 720, FPS = 10, PIECE_MS = 11000, MAX_WAIT_MB = 250;
  const TYPES = ["video/mp4;codecs=avc1.42E01F,mp4a.40.2", "video/mp4;codecs=avc1.64001F,mp4a.40.2", "video/mp4;codecs=avc1.42E01F,opus", "video/mp4;codecs=avc1.64001F,opus"];
  const mime = () => (window.MediaRecorder ? TYPES.find((t) => MediaRecorder.isTypeSupported(t)) : "") || "";
  const supported = () => !!(navigator.mediaDevices && navigator.mediaDevices.getDisplayMedia && window.CropTarget && window.MediaStreamTrackProcessor && window.MediaStreamTrackGenerator && mime());
  const V = { on: false, busy: false, id: 0, q: [], waiting: 0, sending: null, src: new Map(), later: false, asked: false, badgeT: 0 };
  const info = () => (B.info && B.info.teacher && B.info.video) || null;

  // ---- What people see ----
  const css = document.createElement("style");
  css.textContent = `.vr-badge{position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:94;background:#c62828;color:#fff;border-radius:99px;padding:.25rem .8rem;font-size:.82rem;font-weight:700;display:flex;gap:.6rem;align-items:center}
    .vr-badge[hidden],.vr-ask[hidden]{display:none}.vr-badge button{background:#fff;color:#a01c1c;border:0;border-radius:99px;padding:.15rem .65rem;font:inherit;cursor:pointer}
    .vr-ask{position:fixed;left:50%;top:62px;transform:translateX(-50%);z-index:93;background:var(--surface,#fff);color:var(--ink,inherit);border:2px solid #c62828;border-radius:14px;padding:.8rem 1rem;max-width:min(440px,92vw);box-shadow:0 10px 30px rgba(0,0,0,.25);font-size:.92rem}
    .vr-ask p{margin:.2rem 0 .6rem}.vr-ask [data-n]{background:#fff;color:#12315c;border-color:#fff}.vr-ask .row{display:flex;gap:.5rem;flex-wrap:wrap}`;
  document.head.appendChild(css);
  const badge = Object.assign(document.createElement("div"), { className: "vr-badge", hidden: true }); badge.setAttribute("role", "status");
  const ask = Object.assign(document.createElement("div"), { className: "vr-ask", hidden: true }); ask.setAttribute("role", "dialog"); ask.setAttribute("aria-label", "Record this class");
  document.body.append(badge, ask);
  const btn = Object.assign(document.createElement("button"), { type: "button", className: "btn secondary small", id: "vrecbtn", hidden: true }); { const menu = $("#p-teach"); if (menu) { btn.className = "btn"; menu.querySelector("h4").after(btn); } else $("#avbar").append(btn); } // Teacher controls menu (•••)
  // Why this class can't be recorded, written under the button (a greyed-out button alone explains nothing).
  const why = Object.assign(document.createElement("p"), { hidden: true, id: "vrecwhy" }); why.style.cssText = "margin:0 0 .4rem;padding:0 .8rem;max-width:230px;font-size:.8rem;line-height:1.35;color:#ffd48a;white-space:normal"; btn.after(why); btn.setAttribute("aria-describedby", "vrecwhy");
  const blocked = (i) => (!i.ok ? i.why : supported() ? "" : "Class video needs Chrome or Edge on a computer.");
  btn.onclick = () => (V.on ? stop() : start());
  const clock = () => { const s = Math.floor((Date.now() - V.at) / 1000); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  function draw() {
    const i = info();
    btn.hidden = !i; if (i) { btn.textContent = V.on ? "⏹ Stop recording" : "⏺ Record class"; btn.disabled = V.busy; const no = V.on ? "" : blocked(i); btn.title = no || "Video of the board and voices, for revision. No cameras."; btn.style.opacity = no ? ".7" : ""; why.hidden = !no; if (why.textContent !== no) why.textContent = no; } else why.hidden = true;
    if (V.on) { badge.hidden = false; badge.innerHTML = `<span>● Recording class ${clock()}${V.waiting > 20e6 ? " · slow upload" : ""}</span><button type="button">Stop</button>`; badge.querySelector("button").onclick = () => stop(); }
    const show = !!i && i.ok && AV.on && !V.on && !V.busy && supported() && (V.asked || !V.later);
    if (show && ask.hidden) {
      ask.innerHTML = `<b>${V.asked ? "Satya Academy asked to record this class" : "Record this class for revision?"}</b><p>Press Record, then <b>Allow</b> (or Share) for this tab. Only the board and the voices are recorded, not the cameras.</p><div class="row"><button class="btn small" type="button" data-y>⏺ Record class</button><button class="btn secondary small" type="button" data-n>Not now</button></div>`;
      ask.querySelector("[data-y]").onclick = () => start(); ask.querySelector("[data-n]").onclick = () => { V.later = true; V.asked = false; draw(); };
    }
    ask.hidden = !show;
  }
  function message(m) {
    if (m.t === "vask") { V.asked = true; const i = info(); if (i) { i.ok = true; i.why = ""; } if (!V.on) { ask.hidden = true; try { beep(740); } catch (e) {} if (!AV.on && i) toast("Satya Academy asked to record this class. Join with your microphone first."); } return draw(); }
    if (V.on) return; // my own badge has the clock
    clearTimeout(V.badgeT); badge.hidden = !m.on;
    if (m.on) { badge.textContent = "● This class is being recorded (board and voices)"; V.badgeT = setTimeout(() => { badge.hidden = true; }, 45000); } // each piece renews it
  }

  // ---- Sound: my microphone and everyone I hear. People and microphones change during class, so it is checked every second ----
  function mix() {
    const want = new Map(), add = (t) => { if (t && t.kind === "audio" && t.readyState === "live") want.set(t.id, t); };
    if (AV.local) AV.local.getAudioTracks().forEach(add);
    for (const p of AV.peers.values()) { if (p.stream) p.stream.getAudioTracks().forEach(add); if (p.sa && p.sa.srcObject) p.sa.srcObject.getAudioTracks().forEach(add); }
    for (const [id, s] of V.src) if (!want.has(id)) { s.disconnect(); V.src.delete(id); }
    for (const [id, t] of want) if (!V.src.has(id)) try { const s = V.ac.createMediaStreamSource(new MediaStream([t])); s.connect(V.out); V.src.set(id, s); } catch (e) { console.warn("record sound", e); }
  }
  // ---- Picture: each frame is fitted onto 1280x720 in a worker (it keeps going when the teacher looks at another tab) ----
  const WORKER = `onmessage = async (e) => { const { r, w, W, H, gap } = e.data, cv = new OffscreenCanvas(W, H), cx = cv.getContext("2d", { alpha: false }), rd = r.getReader(), wr = w.getWriter();
    let last = 0, drawn = false, over = false; cx.imageSmoothingQuality = "high";
    const put = async (ts) => { if (ts <= last && last) ts = last + 1000; last = ts; const f = new VideoFrame(cv, { timestamp: ts }); try { await wr.write(f); } catch (x) { f.close(); over = true; } };
    let base = 0, t0 = 0; const now = () => base + (performance.now() - t0) * 1000;
    setInterval(() => { if (drawn && !over && now() - last > 900000) put(now()); }, 500);
    while (!over) { const { done, value: f } = await rd.read(); if (done) break;
      if (!drawn) { base = f.timestamp; t0 = performance.now(); }
      if (drawn && now() - last < gap) { f.close(); continue; }
      const k = Math.min(W / f.displayWidth, H / f.displayHeight), a = Math.round(f.displayWidth * k), b = Math.round(f.displayHeight * k);
      cx.fillStyle = "#fff"; cx.fillRect(0, 0, W, H); cx.drawImage(f, (W - a) >> 1, (H - b) >> 1, a, b); f.close(); drawn = true; await put(now()); }
    over = true; wr.close().catch(() => {}); };`;

  async function start() {
    const i = info(); if (!i || V.on || V.busy) return;
    if (blocked(i)) return toast(blocked(i), true);
    if (!AV.on) return toast("Join with your microphone first, then record.", true);
    V.busy = true; draw();
    try {
      const shot = V.shot = await navigator.mediaDevices.getDisplayMedia({ video: { displaySurface: "browser", frameRate: FPS }, audio: false, preferCurrentTab: true, selfBrowserSurface: "include", surfaceSwitching: "exclude" });
      const t = shot.getVideoTracks()[0];
      // Only this tab can be cut to the board. Anything else (another tab, a window, the whole screen) is refused, so cameras and private things are never recorded.
      try { if (t.getSettings().displaySurface !== "browser") throw 0; await t.cropTo(await CropTarget.fromElement($(".cb-left"))); }
      catch (e) { throw new Error("Please choose this class tab to share (not a window or the whole screen)."); }
      V.ac = new AudioContext({ sampleRate: 48000 }); await V.ac.resume(); V.out = V.ac.createMediaStreamDestination();
      const quiet = V.ac.createConstantSource(); quiet.offset.value = 0; quiet.connect(V.out); quiet.start(); // the sound track never stops, even when nobody is there
      mix();
      const gen = new MediaStreamTrackGenerator({ kind: "video" }), rd = new MediaStreamTrackProcessor({ track: t }).readable;
      V.wurl = URL.createObjectURL(new Blob([WORKER], { type: "text/javascript" })); V.wk = new Worker(V.wurl);
      V.wk.postMessage({ r: rd, w: gen.writable, W, H, gap: 1e6 / FPS * 0.8 }, [rd, gen.writable]);
      const mr = new MediaRecorder(new MediaStream([gen, V.out.stream.getAudioTracks()[0]]), { mimeType: mime(), videoBitsPerSecond: 850000, audioBitsPerSecond: 64000, videoKeyFrameIntervalDuration: 5000 });
      V.id = (await api(`/api/classvideo/class/${SID}/start`, { json: {} })).id;
      const cut = new Cutter(PIECE_MS); let chain = Promise.resolve();
      mr.ondataavailable = (e) => { if (e.data && e.data.size) chain = chain.then(async () => cut.push(new Uint8Array(await e.data.arrayBuffer())).forEach(queue)).catch((x) => { console.error("record", x); if (V.on) { toast("Recording stopped: " + x.message, true); stop(); } }); };
      V.done = new Promise((ok) => { mr.onstop = () => { chain = chain.then(() => cut.flush().forEach(queue)); chain.then(ok, ok); }; });
      mr.onerror = (e) => { console.error("recorder", e.error); toast("Recording stopped by the browser. Press Record class to start again.", true); stop(); };
      t.onended = () => stop(); // "Stop sharing" in the browser bar
      mr.start(3000); V.mr = mr; V.on = true; V.at = Date.now(); V.asked = false; V.off = 0;
      V.tick = setInterval(() => { mix(); V.off = AV.on || AV.rejoining ? 0 : V.off + 1; if (V.off > 4) return stop(); draw(); }, 1000);
      toast("Recording the board and voices. Students see that the class is being recorded.");
    } catch (e) {
      release(); if (V.id && !V.on) { api(`/api/classvideo/${V.id}/stop`, { json: {} }).catch(() => {}); V.id = 0; }
      if (e && e.name === "NotAllowedError") { V.later = true; V.asked = false; toast("Not recording. Press Record class when you are ready.", true); } else toast(e.message || "Could not start recording.", true);
    } finally { V.busy = false; draw(); }
  }
  function release() {
    clearInterval(V.tick); if (V.shot) V.shot.getTracks().forEach((t) => { t.onended = null; t.stop(); }); V.shot = null;
    V.src.forEach((s) => s.disconnect()); V.src.clear(); if (V.ac) V.ac.close().catch(() => {}); V.ac = null;
    if (V.wk) V.wk.terminate(); V.wk = null; if (V.wurl) URL.revokeObjectURL(V.wurl); V.wurl = "";
  }
  async function stop() {
    if (!V.on) return; V.on = false; V.busy = true; V.later = true; clearInterval(V.tick); badge.hidden = true; draw();
    const id = V.id; if (V.mr.state !== "inactive") V.mr.stop();
    await V.done; release();
    badge.hidden = false; badge.textContent = "Saving the class video… keep this page open";
    while (V.sending) await V.sending;
    try { await api(`/api/classvideo/${id}/stop`, { json: {} }); toast("Class video saved."); } catch (e) { toast("The recording stopped. Its last seconds may be missing.", true); }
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
  setInterval(() => { const i = info(); if (i && i.asked && !V.seen) { V.seen = true; V.asked = true; } if (!V.on) draw(); }, 1500);
  window.VREC = { message, start, stop, state: V };
})(typeof window === "undefined" ? globalThis : window);
