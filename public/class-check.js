// The check before joining a class (public/class-board.html): camera picture, microphone level, speaker and internet,
// with a choice of camera and microphone. ClassCheck.open({ teacher, agree }) resolves to { mic, cam, micId, camId } or null.
//   mic / cam: join with it switched on; micId / camId: the chosen devices ("" = the browser's own choice), kept on this device.
window.ClassCheck = (() => {
  const get = (k) => { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }, put = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k); } catch (e) { /* private window */ } };
  const saved = () => ({ micId: get("sa-micid"), camId: get("sa-camid") });
  // What went wrong, in words that say what to do.
  function why(e, what) {
    const n = (e && e.name) || "";
    if (n === "NotAllowedError" || n === "SecurityError") return `${what} is blocked. Press the 🔒 or camera icon in the address bar, choose Allow, then press Check again.`;
    if (n === "NotFoundError" || n === "OverconstrainedError") return `No ${what.toLowerCase()} found. Plug it in, then press Check again.`;
    if (n === "NotReadableError" || n === "AbortError") return `${what} is being used by another app (Zoom, Meet, Teams). Close that app, then press Check again.`;
    return `${what} did not start. Press Check again.`;
  }
  const CSS = `.ck{width:min(760px,calc(100vw - 20px));max-height:calc(100dvh - 20px);box-sizing:border-box;padding:18px;border:1px solid #1d3a63;border-radius:16px;background:#0d2748;color:#eaf1fb;overflow:auto;font-size:15px}
.ck::backdrop{background:rgba(3,12,26,.75)}.ck h2{margin:0;font-size:1.25rem}.ck .ck-sub{margin:.2rem 0 .9rem;color:#9db4d6;font-size:.9rem}
.ck-grid{display:grid;grid-template-columns:1.1fr 1fr;gap:16px}.ck-cam{position:relative;aspect-ratio:4/3;border-radius:12px;overflow:hidden;background:#06152b;display:grid;place-items:center;color:#9db4d6}
.ck-cam video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transform:scaleX(-1)}.ck-cam video[hidden]{display:none}
.ck-tog{position:absolute;left:0;right:0;bottom:10px;display:flex;justify-content:center;gap:8px}.ck-tog button{border:0;border-radius:999px;padding:8px 14px;font:600 13px system-ui;background:rgba(13,39,72,.92);color:#fff;cursor:pointer}.ck-tog button[aria-pressed=false]{background:#e5484d}
.ck-row{margin-bottom:12px}.ck-row>b{display:flex;justify-content:space-between;gap:8px;font-size:.92rem}.ck-row select{width:100%;margin:5px 0 0;height:36px;padding:0 8px;background:#123057;color:#fff;border:1px solid #1d3a63;border-radius:8px}
.ck-st{font-weight:600;font-size:.82rem;color:#9db4d6;text-align:right}.ck-st.ok{color:#4cc38a}.ck-st.bad{color:#ff8a8a}.ck-meter{height:8px;border-radius:99px;background:#06152b;margin-top:7px;overflow:hidden}.ck-meter i{display:block;height:100%;width:0;background:#30a46c}
.ck-help{margin:5px 0 0;font-size:.82rem;color:#ffc9c9}.ck-help:empty{display:none}.ck-b{border:1px solid #2f5a94;border-radius:9px;padding:7px 12px;background:#123057;color:#fff;font:600 13px system-ui;cursor:pointer}
.ck-foot{display:flex;flex-wrap:wrap;gap:8px;justify-content:flex-end;margin-top:14px}.ck-foot .ck-go{background:#30a46c;border-color:#30a46c;font-size:15px;padding:10px 20px}
.ck :is(button,select):focus-visible{outline:3px solid #8bb8ff;outline-offset:2px}@media (max-width:600px){.ck{padding:12px}.ck-grid{grid-template-columns:1fr;gap:10px}.ck-cam{aspect-ratio:16/9}}`;
  function open(o = {}) {
    if (!document.getElementById("ck-css")) { const s = document.createElement("style"); s.id = "ck-css"; s.textContent = CSS; document.head.appendChild(s); }
    const d = document.createElement("dialog"); d.className = "ck"; d.setAttribute("aria-labelledby", "ck-h");
    d.innerHTML = `<h2 id="ck-h">Check your camera and microphone</h2><p class="ck-sub">Say a few words: the green bar should move.</p>
      <div class="ck-grid"><div class="ck-cam"><span data-c="off">Starting camera…</span><video autoplay playsinline muted hidden></video>
        <div class="ck-tog"><button type="button" data-t="mic" aria-pressed="true">🎙️ Mic on</button><button type="button" data-t="cam" aria-pressed="true">📷 Camera on</button></div></div>
      <div><div class="ck-row"><b><span>📷 Camera</span><span class="ck-st" data-s="cam" aria-live="polite">Checking…</span></b><select data-d="cam" aria-label="Camera"></select><p class="ck-help" data-h="cam"></p></div>
        <div class="ck-row"><b><span>🎙️ Microphone</span><span class="ck-st" data-s="mic" aria-live="polite">Checking…</span></b><select data-d="mic" aria-label="Microphone"></select><div class="ck-meter"><i></i></div><p class="ck-help" data-h="mic"></p></div>
        <div class="ck-row"><b><span>🔊 Speaker</span><button class="ck-b" type="button" data-a="sound">Play test sound</button></b><p class="ck-help" data-h="spk"></p></div>
        <div class="ck-row"><b><span>🌐 Internet</span><span class="ck-st" data-s="net">Checking…</span></b></div></div></div>
      <div class="ck-foot"><button class="ck-b" type="button" data-a="again">Check again</button><button class="ck-b" type="button" data-a="close">Not now</button><button class="ck-b ck-go" type="button" data-a="join">Join class</button></div>`;
    document.body.appendChild(d); d.showModal();
    const q = (s) => d.querySelector(s), pick = saved(), on = { mic: o.mic !== false, cam: o.cam !== false } /* the admin can have students start with these off */, have = { mic: false, cam: false };
    let streams = [], ctx = null, raf = 0, run = 0, heard = false, done = false;
    const st = (k, text, cls = "") => { const e = q(`[data-s="${k}"]`); if (e.textContent !== text) e.textContent = text; e.className = "ck-st " + cls; }, help = (k, t) => { q(`[data-h="${k}"]`).textContent = t; };
    const stop = () => { cancelAnimationFrame(raf); streams.forEach((s) => s.getTracks().forEach((t) => t.stop())); streams = []; if (ctx) ctx.close().catch(() => {}); ctx = null; };
    const look = () => {
      q("video").hidden = !(have.cam && on.cam); q('[data-c="off"]').textContent = have.cam ? "Camera is off" : "No camera picture";
      for (const [k, i, n] of [["mic", "🎙️", "Mic"], ["cam", "📷", "Camera"]]) { const b = q(`[data-t="${k}"]`); b.setAttribute("aria-pressed", String(on[k] && have[k])); b.textContent = `${i} ${n} ${on[k] && have[k] ? "on" : "off"}`; b.disabled = !have[k]; }
      q('[data-a="join"]').textContent = have.mic ? "Join class" : o.teacher ? "Try to join anyway" : "Join to watch and listen";
    };
    const askFor = async (k, id) => { // the saved device may be unplugged today: then any other one
      const c = (dev) => (k === "mic" ? { audio: dev ? { deviceId: { exact: dev } } : true } : { video: { width: { ideal: 640 }, height: { ideal: 360 }, ...(dev ? { deviceId: { exact: dev } } : {}) } });
      try { return await navigator.mediaDevices.getUserMedia(c(id)); } catch (e) { if (!id || e.name === "NotAllowedError") throw e; pick[k + "Id"] = ""; return navigator.mediaDevices.getUserMedia(c("")); }
    };
    async function lists() {
      let all = []; try { all = await navigator.mediaDevices.enumerateDevices(); } catch (e) { /* old browser */ }
      for (const [k, kind, n] of [["cam", "videoinput", "Camera"], ["mic", "audioinput", "Microphone"]]) {
        const sel = q(`[data-d="${k}"]`), L = all.filter((x) => x.kind === kind && x.deviceId), live = streams.flatMap((s) => s.getTracks()).find((t) => t.kind === (k === "cam" ? "video" : "audio")), now = pick[k + "Id"] || (live && live.getSettings().deviceId) || "";
        sel.replaceChildren(...L.map((x, i) => new Option(x.label || `${n} ${i + 1}`, x.deviceId, false, x.deviceId === now))); sel.hidden = L.length < 2;
      }
    }
    async function check() {
      const me = ++run; stop(); have.mic = have.cam = heard = false; st("cam", "Checking…"); st("mic", "Checking…"); help("cam", ""); help("mic", ""); q('[data-c="off"]').textContent = "Starting camera…"; q("video").hidden = true;
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.RTCPeerConnection) { st("cam", "✕ Not possible", "bad"); st("mic", "✕ Not possible", "bad"); help("mic", "This browser can't use the camera and microphone. Open the class in Chrome, Edge or Safari."); return look(); }
      // Asked together first, so the browser shows one question; then one by one to find out which of the two is the problem.
      let both = null; try { both = await navigator.mediaDevices.getUserMedia({ audio: pick.micId ? { deviceId: { ideal: pick.micId } } : true, video: { width: { ideal: 640 }, height: { ideal: 360 }, ...(pick.camId ? { deviceId: { ideal: pick.camId } } : {}) } }); } catch (e) { /* below */ }
      const got = {};
      for (const k of ["cam", "mic"]) {
        if (both) { got[k] = both; continue; }
        try { got[k] = await askFor(k, pick[k + "Id"]); } catch (e) { if (me === run) { st(k, "✕ Not working", "bad"); help(k, why(e, k === "cam" ? "Camera" : "Microphone")); } }
      }
      const mine = [...new Set(Object.values(got))]; if (me !== run || done) { mine.forEach((s) => s.getTracks().forEach((t) => t.stop())); return; }
      streams = mine;
      if (got.cam) { have.cam = true; st("cam", "✓ Working", "ok"); const v = q("video"); v.srcObject = new MediaStream(got.cam.getVideoTracks()); v.play().catch(() => {}); }
      if (got.mic) { have.mic = true; meter(got.mic); }
      look(); lists();
    }
    function meter(stream) {
      st("mic", "Say something…");
      try {
        ctx = new AudioContext(); const an = ctx.createAnalyser(); an.fftSize = 1024; ctx.createMediaStreamSource(new MediaStream(stream.getAudioTracks())).connect(an); ctx.resume().catch(() => {});
        const buf = new Float32Array(an.fftSize), bar = q(".ck-meter i"), t0 = Date.now(); let loud = 0;
        const tick = () => { an.getFloatTimeDomainData(buf); let s = 0; for (const x of buf) s += x * x; const db = 20 * Math.log10(Math.sqrt(s / buf.length) || 1e-6);
          bar.style.width = Math.max(0, Math.min(100, (db + 60) * 2)) + "%"; if (db > -42) loud++;
          if (!heard && loud > 6) { heard = true; st("mic", "✓ We can hear you", "ok"); help("mic", ""); }
          else if (!heard && Date.now() - t0 > 8000) help("mic", "We can't hear you yet. Speak louder, check the mute key, or choose another microphone.");
          raf = requestAnimationFrame(tick); }; tick();
      } catch (e) { st("mic", "✓ Working", "ok"); }
    }
    async function net() {
      const T = []; try { for (let i = 0; i < 3; i++) { const t = performance.now(); await fetch("/api/features?check=" + i, { cache: "no-store" }); T.push(performance.now() - t); } } catch (e) { return st("net", "✕ No connection", "bad"); }
      const ms = Math.round(Math.min(...T)); st("net", ms < 400 ? `✓ Good · ${ms} ms` : ms < 1000 ? `Slow · ${ms} ms` : `Very slow · ${ms} ms`, ms < 400 ? "ok" : ms < 1000 ? "" : "bad");
    }
    q('[data-a="sound"]').onclick = () => { try { const c = new AudioContext(), t = c.currentTime; [523, 659, 784].forEach((f, i) => { const os = c.createOscillator(), g = c.createGain(); os.frequency.value = f; g.gain.setValueAtTime(0.0001, t + i * 0.25); g.gain.exponentialRampToValueAtTime(0.25, t + i * 0.25 + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.25 + 0.24); os.connect(g); g.connect(c.destination); os.start(t + i * 0.25); os.stop(t + i * 0.25 + 0.25); }); setTimeout(() => c.close().catch(() => {}), 1500); help("spk", "No sound? Turn up the volume, or check your headphones."); } catch (e) { help("spk", "This browser could not play a sound."); } };
    d.querySelectorAll("[data-t]").forEach((b) => (b.onclick = () => { on[b.dataset.t] = !on[b.dataset.t]; look(); }));
    d.querySelectorAll("[data-d]").forEach((s) => (s.onchange = () => { pick[s.dataset.d + "Id"] = s.value; check(); }));
    q('[data-a="again"]').onclick = () => { check(); net(); };
    check(); net();
    return new Promise((ok) => {
      const end = (r) => { if (done) return; done = true; stop(); d.close(); d.remove(); ok(r); };
      q('[data-a="close"]').onclick = () => end(null); d.addEventListener("cancel", (e) => { e.preventDefault(); end(null); });
      q('[data-a="join"]').onclick = () => { put("sa-micid", pick.micId); put("sa-camid", pick.camId); end({ mic: on.mic, cam: on.cam, micId: pick.micId, camId: pick.camId }); };
    });
  }
  return { open, saved };
})();
