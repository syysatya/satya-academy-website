// Class board → Connection panel: live voice health (ping, jitter, packet loss, voice delay), automatic "voice first"
// protection on weak internet, a voice-delay control, and one-press fixes. Works on the class call (AV in class-board.html).
// The rules at the top are plain functions so tests can run them without a browser (tests/class-net.test.mjs).
const NetRules = {
  // One sample -> how good it is and why. Numbers: rtt/jitter/delay in ms, loss/gaps in %.
  grade(s) {
    if (!s || !s.on) return { g: "off", why: "" };
    if (s.state && s.state !== "connected") return { g: "bad", why: "conn" };
    if (s.silent) return { g: "bad", why: "voice" }; // someone's mic is on but nothing at all arrives (no loss is counted then)
    const bad = [], fair = [], put = (v, f, b, why) => { if (v == null) return; if (v >= b) bad.push(why); else if (v >= f) fair.push(why); };
    put(s.upLoss, 2, 5, "up"); put(s.downLoss, 2, 5, "down"); put(s.gaps, 3, 8, "down");
    put(s.rtt, 200, 350, "ping"); put(s.jitter, 30, 60, "jitter"); put(s.lag, 80, 200, "cpu"); put(s.delay, 250, 450, "delay");
    return bad.length ? { g: "bad", why: bad[0] } : fair.length ? { g: "fair", why: fair[0] } : { g: "good", why: "" };
  },
  // Voice first: 0 normal · 1 smaller camera, lighter screen share · 2 camera paused, lightest screen share.
  // Goes up after 3 bad samples in a row (about 6 s), down after a calm stretch that doubles each time it had to go back up.
  step(st, s) {
    const n = { lvl: st.lvl || 0, bad: st.bad || 0, good: st.good || 0, need: st.need || 15, base: st.base || 0, eased: st.eased || 0 };
    if (s.rtt > 0) n.base = n.base ? Math.min(n.base, s.rtt) : s.rtt;
    const slow = s.rtt > 0 && s.rtt >= Math.max(300, n.base + 150); // ping jumps when the upload is full
    if (s.upLoss >= 5 || slow || s.peerLoss >= 5) { n.bad++; n.good = 0; }
    else if (!(s.upLoss >= 2) && !(s.peerLoss >= 2) && (!(s.rtt > 0) || s.rtt < Math.max(250, n.base + 80))) { n.good++; n.bad = 0; }
    else { n.bad = 0; n.good = 0; }
    n.eased = Math.max(0, n.eased - 1);
    if (n.bad >= 3 && n.lvl < 2) { n.lvl++; n.bad = 0; if (n.eased) n.need = Math.min(120, n.need * 2); }
    else if (n.good >= n.need && n.lvl > 0) { n.lvl--; n.good = 0; n.eased = 15; }
    return n;
  },
  // Voice watchdog, once per check (2 s) for each person. A live mic always sends packets, even in silence, so none at all
  // means the voice is lost. n = checks in a row without any; returns the new count and what to do.
  voice(n, v) {
    if (!v.mic || v.got > 0) return { n: 0, act: v.mic && v.paused ? "play" : "" };
    n = (n || 0) + 1;
    return { n, act: n === 3 || n === 8 ? "fetch" : n === 14 ? "restart" : n > 14 && n % 10 === 0 ? "fetch" : "" }; // 6 s, 16 s, 28 s, then every 20 s
  },
  cam(lvl, rate, by) { return lvl >= 2 ? [60000, 4, false] : lvl === 1 ? [Math.min(rate, 150000), Math.max(by, 2), true] : [rate, by, true]; },
  screen(lvl) { return lvl >= 2 ? [500000, 3] : lvl === 1 ? [1200000, 5] : [4000000, 15]; }, // weak internet: fewer pictures a second, so each one keeps readable text
  // Automatic voice cushion: extra waiting time so late packets still arrive. null = the browser decides.
  cushion(cur, s, calm) {
    if (s.gaps >= 4 || s.jitter >= 50) return Math.max(cur || 0, Math.min(400, Math.max(120, Math.round(((s.jitter || 0) * 3 + 60) / 20) * 20)));
    return calm >= 15 ? null : cur;
  },
  WHY: {
    conn: "The call is reconnecting.", voice: "Someone's microphone is on, but their voice is not arriving.", up: "Your upload is losing packets, so others hear your voice break up.", down: "Some of the voice sent to you is getting lost on the way.",
    ping: "Your internet is answering slowly, so voices arrive late.", jitter: "Voice packets are arriving unevenly (jitter).", cpu: "This computer is very busy, which can make sound crackle.",
    delay: "Voices are being held back to stay smooth, which adds delay.",
  },
  TIP: {
    conn: "Wait a few seconds. If it stays, press Restart call.", voice: "It is being fetched again by itself. If it stays silent, both of you press Restart call.", up: "Press Fix voice now. Stop the screen share if you can, and put the worksheet on the board as a PDF.",
    down: "Pause others' cameras, and move closer to the Wi-Fi or use a cable.", ping: "Close downloads, uploads, video tabs and VPN. Use a cable or 5 GHz Wi-Fi.",
    jitter: "Set Voice delay to Smoother. A network cable helps most.", cpu: "Turn the strong noise filter off and close other tabs and apps.", delay: "If the sound is clear, set Voice delay to Lowest.",
  },
};
if (typeof module !== "undefined") module.exports = NetRules;

if (typeof document !== "undefined") (function () {
  const R = NetRules, $ = (s) => document.querySelector(s), ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  if (new URLSearchParams(location.search).get("embed") === "1") return;
  const N = { mode: ls("sa-net-mode") || "auto", delay: ls("sa-net-delay") || "auto", st: {}, cush: null, calm: 0, prev: new Map(), hist: [], cur: { on: false }, peers: new Map(), sink: "", board: null, lag: 0, sentAt: 0, pc: null };
  if (!["auto", "on", "off"].includes(N.mode)) N.mode = "auto"; if (!/^(auto|0|150|300|500)$/.test(N.delay)) N.delay = "auto";
  const lvl = () => N.mode === "off" ? 0 : N.mode === "on" ? Math.max(1, N.st.lvl || 0) : N.st.lvl || 0;
  // Used by avTune() in class-board.html, so group-class sizes and voice-first work together.
  window.CN = { cam: (rate, by) => R.cam(lvl(), rate, by), onNet: (m) => { N.peers.set((m.teacher ? "t" : "s") + m.id, { ...m, at: Date.now() }); draw(); } };

  // ---------- measuring ----------
  // A busy computer: how late a simple timer fires (hidden tabs are slowed by the browser, so skip them).
  let tk = performance.now(); setInterval(() => { const t = performance.now(), late = t - tk - 250; tk = t; N.lag = document.hidden ? 0 : Math.max(N.lag * 0.85, Math.max(0, late)); }, 250);
  const diff = (r, keys) => { const p = N.prev.get(r.id) || null, o = {}; for (const k of keys) o[k] = p && r[k] != null && p[k] != null ? Math.max(0, r[k] - p[k]) : 0;
    o.dt = p ? (r.timestamp - p.timestamp) / 1000 : 0; N.prev.set(r.id, r); return o; };
  async function sample() {
    if (!AV.on || !AV.pc) { N.prev.clear(); N.pc = null; N.st = {}; N.cush = null; N.calm = 0; return { on: false }; }
    const pc = AV.pc; if (N.pc !== pc) { N.prev.clear(); N.pc = pc; N.st.base = 0; }
    const st = await pc.getStats(), by = {}; st.forEach((r) => (by[r.id] = r));
    const s = { on: true, state: pc.connectionState, lag: Math.round(N.lag), who: [] };
    let pair = null; st.forEach((r) => { if (r.type === "transport" && r.selectedCandidatePairId) pair = by[r.selectedCandidatePairId]; });
    if (!pair) st.forEach((r) => { if (r.type === "candidate-pair" && r.nominated && r.state === "succeeded") pair = r; });
    if (pair) { const d = diff(pair, ["bytesSent", "bytesReceived"]), l = by[pair.localCandidateId] || {};
      if (pair.currentRoundTripTime != null) s.rtt = Math.round(pair.currentRoundTripTime * 1000);
      if (d.dt) { s.up = d.bytesSent * 8 / d.dt / 1000; s.down = d.bytesReceived * 8 / d.dt / 1000; }
      if (pair.availableOutgoingBitrate) s.room = pair.availableOutgoingBitrate / 1000;
      s.path = l.candidateType === "relay" ? `Relay (${(l.relayProtocol || "udp").toUpperCase()})` : (l.protocol || "udp").toUpperCase(); }
    const heard = s.heard = new Map(); // person -> voice packets since the last check
    let gotJ = 0, lost = 0, recv = 0, hid = 0, tot = 0, dSum = 0, dN = 0;
    st.forEach((r) => {
      if (r.type === "remote-inbound-rtp" && r.kind === "audio") { const loc = by[r.localId]; if (AV.audioSender && loc && AV.audioSender.track && by[loc.mediaSourceId] && by[loc.mediaSourceId].trackIdentifier !== AV.audioSender.track.id) return;
        if (r.fractionLost != null) s.upLoss = r.fractionLost * 100; if (r.jitter != null) s.upJitter = r.jitter * 1000; }
      if (r.type === "outbound-rtp" && r.kind === "video" && r.qualityLimitationReason && r.qualityLimitationReason !== "none") s.limit = r.qualityLimitationReason;
      if (r.kind === "video" && r.frameWidth && (r.type === "outbound-rtp" ? AV.screen && AV.screen.tr && r.mid === AV.screen.tr.mid : r.type === "inbound-rtp" && /-screen$/.test((AV.byMid.get(r.mid) || {}).name || ""))) {
        const d = diff(r, ["bytesSent", "bytesReceived"]); s.scr = `${r.frameWidth}×${r.frameHeight}`; s.scrRate = d.dt ? (d.bytesSent + d.bytesReceived) * 8 / d.dt / 1000 : null; if (r.type === "outbound-rtp") s.scrLimit = { bandwidth: "internet speed", cpu: "a busy computer" }[r.qualityLimitationReason] || ""; }
      if (r.type !== "inbound-rtp" || r.kind !== "audio") return;
      const info = AV.byMid.get(r.mid) || {}, d = diff(r, ["packetsLost", "packetsReceived", "concealedSamples", "silentConcealedSamples", "totalSamplesReceived", "jitterBufferDelay", "jitterBufferEmittedCount"]);
      if (!/-audio$/.test(info.name || "")) return;
      const p = AV.peers.get(info.key); if (p) heard.set(info.key, Math.max(heard.get(info.key) || 0, d.dt ? d.packetsReceived : r.packetsReceived || 0)); gotJ = Math.max(gotJ, (r.jitter || 0) * 1000); lost += d.packetsLost; recv += d.packetsReceived; hid += Math.max(0, d.concealedSamples - d.silentConcealedSamples); tot += d.totalSamplesReceived;
      const delay = d.jitterBufferEmittedCount ? d.jitterBufferDelay / d.jitterBufferEmittedCount * 1000 : null; if (delay != null) { dSum += delay; dN++; }
      if (p) s.who.push({ key: (p.teacher ? "t" : "s") + p.id, name: p.name, delay, loss: d.packetsLost + d.packetsReceived ? d.packetsLost / (d.packetsLost + d.packetsReceived) * 100 : null });
    });
    if (s.who.length) { s.jitter = gotJ; if (lost + recv) s.downLoss = lost / (lost + recv) * 100; if (tot) s.gaps = hid / tot * 100; if (dN) s.delay = dSum / dN; }
    s.mic = AV.ctx ? Math.round(((AV.ctx.baseLatency || 0) + (AV.strong ? 0.01 : 0)) * 1000) : 0;
    return s;
  }
  // Get one person's voice again: drop that one track and fetch it afresh. Nothing else in the call is touched.
  function refetch(p) {
    AV.miss = 0; const n = p.names && [...p.names.keys()].find((x) => /-audio$/.test(x)), mid = n && p.names.get(n);
    avQueue(async () => {
      if (!AV.on || AV.peers.get(p.key) !== p) return;
      if (mid && p.names && p.names.get(n) === mid) { AV.byMid.delete(mid); p.names.delete(n); p.rx = null; try { await avRenego(await avApi("close", { sessionId: AV.sid, token: AV.token, mids: [mid] })); } catch (e) { /* fetched again below */ } }
      await avSyncNow();
    });
  }
  let toldAt = 0, playAsk = null;
  function askPlay(v) { // the browser refused to start sound without a tap
    if (playAsk) return; const b = playAsk = document.createElement("button"); b.type = "button"; b.className = "btn"; b.textContent = "🔊 Tap to hear the class";
    b.style.cssText = "position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:95"; b.onclick = () => { b.remove(); playAsk = null; document.querySelectorAll(".av-tile:not(.me) video").forEach((x) => x.play().catch(() => {})); }; document.body.appendChild(b);
  }
  function voices(s) {
    s.silent = "";
    for (const p of AV.peers.values()) {
      const v = p.el.querySelector("video"), r = R.voice(p.lostN, { mic: !!(p.av && p.av.mic && p.av.tracks.some((t) => t.kind === "audio" && /-audio$/.test(t.name))), got: s.heard.get(p.key) || 0, paused: v.paused });
      p.lostN = r.n; if (r.n >= 3) s.silent = p.name;
      if (r.act === "play") v.play().catch((e) => { if (e && e.name === "NotAllowedError") askPlay(v); });
      else if (r.act === "fetch") { console.warn("voice lost, fetching again", p.name, r.n); refetch(p); if (r.n === 3) toast(`${p.name}'s voice stopped arriving. Getting it back…`); }
      else if (r.act === "restart") {
        if (!AV.screen && AV.peers.size === 1 && Date.now() - toldAt > 120000) { toldAt = Date.now(); AV.retries = 0; avRejoin(); return; } // one-to-one and not sharing: join again by itself
        toast(`Still no sound from ${p.name}. Ask them to open Connection and press Restart call${AV.screen ? "" : ", or do it yourself"}.`, true);
      }
    }
  }
  // My own microphone: a stopped audio engine or an unplugged mic sends nothing while the button still says "on".
  let micN = 0, micAt = 0;
  async function ownMic() {
    if (!AV.mic || !AV.raw || !AV.audioSender) { micN = 0; return; }
    const ended = AV.raw.readyState === "ended", stopped = AV.ctx && AV.ctx.state !== "running", held = AV.raw.muted;
    if (!ended && !stopped && !held) { micN = 0; return; }
    micN++; if (stopped && !ended) AV.ctx.resume().catch(() => {});
    if (micN < 2 || Date.now() - micAt < 20000) return; micAt = Date.now();
    if (held && !ended && !stopped) return toast("Your microphone is being held by another app or your device, so nobody can hear you. Close other calls, or pick another microphone under Connection.", true);
    if (ended) await newMic(""); else { await micSwap(); toast("Your microphone had stopped. It is on again."); }
  }
  async function tick() {
    let s; try { s = await sample(); } catch (e) { return; }
    if (s.on && s.state === "connected") {
      const only = AV.peers.size === 1 ? [...AV.peers.values()][0] : null, pn = only && N.peers.get((only.teacher ? "t" : "s") + only.id); // one-to-one: their weak download is helped by sending less
      voices(s); ownMic().catch((e) => console.warn("own mic", e));
      if (!AV.on) return; // joining again
      s.peerLoss = pn && Date.now() - pn.at < 15000 ? pn.downLoss || 0 : 0;
      const was = lvl(); N.st = R.step(N.st, s); if (lvl() !== was) levelChanged(was); else if (!!AV.camHeld !== lvl() >= 2) hold(); // after a rejoin
      N.calm = s.gaps >= 1 || s.jitter >= 30 ? 0 : N.calm + 1; N.cush = R.cushion(N.cush, s, N.calm);
      applyDelay(); applyScreen(); applySink();
      if (Date.now() - N.sentAt > 9500) { N.sentAt = Date.now(); const r = (v) => v == null ? undefined : Math.round(v * 10) / 10;
        sendMsg({ t: "net", rtt: r(s.rtt), jitter: r(s.jitter), upLoss: r(s.upLoss), downLoss: r(Math.max(s.downLoss || 0, s.gaps || 0)), delay: r(s.delay), lag: s.lag, lvl: lvl() }); }
    }
    N.cur = s; if (s.on) { N.hist.push(s); if (N.hist.length > 60) N.hist.shift(); }
    draw();
  }
  setInterval(tick, 2000);

  // ---------- acting ----------
  function hold() { const held = lvl() >= 2; if (!!AV.camHeld !== held) { AV.camHeld = held; avAnnounce(); avToggles(); } }
  function levelChanged(was) {
    const l = lvl(); hold(); avTune(); applyScreen();
    if (l > was) toast(l >= 2 ? "Weak internet: your camera is paused so your voice stays clear. It comes back on its own." : "Weak internet: camera and screen share are lighter so your voice stays clear.");
    else if (!l) toast("Internet is steady again: full picture quality is back.");
  }
  // Everything about how my screen is sent is set here, one change at a time: two changes at once can cancel each other,
  // which could leave the picture at the small starting size. Half size for the first 2.5 s (it appears at once), then full.
  let scrBusy = false;
  async function applyScreen() {
    const sc = AV.screen, sd = sc && sc.tr && sc.tr.sender; if (!sd || scrBusy) return; scrBusy = true;
    try {
      if (N.cur && N.cur.scrLimit === "a busy computer") sc.busy = true; // fewer pictures a second for the rest of this share: text stays sharp, the computer gets room
      const [rate, fps0] = R.screen(lvl()), fps = sc.busy ? Math.min(fps0, 6) : fps0, by = Date.now() - (sc.at || 0) < 2400 ? 2 : 1, q = sd.getParameters(), e = q.encodings && q.encodings[0];
      if (e && (e.maxBitrate !== rate || e.maxFramerate !== fps || (e.scaleResolutionDownBy || 1) !== by)) { Object.assign(e, { maxBitrate: rate, maxFramerate: fps, scaleResolutionDownBy: by }); await sd.setParameters(q); }
    } catch (e) { /* tried again at the next check, 2 s later */ } finally { scrBusy = false; }
  }
  window.CN.screen = applyScreen;
  const target = () => N.delay === "auto" ? N.cush : Number(N.delay);
  const canDelay = typeof RTCRtpReceiver !== "undefined" && "jitterBufferTarget" in RTCRtpReceiver.prototype;
  function applyDelay() { if (!canDelay) return; const t = target(); for (const p of AV.peers.values()) if (p.rx) try { if (p.rx.jitterBufferTarget !== t) p.rx.jitterBufferTarget = t; } catch (e) {} }
  function applySink() { if (!N.sink) return; document.querySelectorAll(".av-tile:not(.me) video, body > audio").forEach((v) => { if (v.setSinkId && v.sinkId !== N.sink) v.setSinkId(N.sink).catch(() => { N.sink = ""; }); }); }
  async function newMic(id) { // restart the microphone, or change to another one, without leaving the call
    if (!AV.on || !AV.audioSender) return toast("Join video with a microphone first.", true);
    const want = { ...AUDIO_IN }; if (id) want.deviceId = { exact: id };
    let raw; try { raw = (await navigator.mediaDevices.getUserMedia({ audio: want })).getAudioTracks()[0]; } catch (e) { return toast("That microphone could not be opened. Check that no other app is using it.", true); }
    const old = AV.raw; AV.raw = raw; if (id) AUDIO_IN.deviceId = { ideal: id };
    await micSwap(); if (old) old.stop(); toast(id ? "Microphone changed." : "Microphone restarted.");
  }
  function boardPing() { // the board has its own connection, separate from the voice
    const ws = B.ws; if (!ws || ws.readyState !== 1) { N.board = null; return; }
    if (N.ws !== ws) { N.ws = ws; ws.addEventListener("message", (e) => { if (N.pingAt && e.data === '{"t":"pong"}') { N.board = Math.round(performance.now() - N.pingAt); N.pingAt = 0; draw(); } }); }
    N.pingAt = performance.now(); ws.send("ping");
  }

  // ---------- panel ----------
  const css = document.createElement("style"); css.textContent = `.cn-chip{display:inline-flex;align-items:center;gap:6px;border:1px solid #1d3a63;background:transparent;color:#eaf1fb;border-radius:999px;padding:4px 10px;font:600 12px system-ui;cursor:pointer;white-space:nowrap}
.cn-chip i,.cn i.d{width:9px;height:9px;border-radius:50%;display:inline-block;flex:none;background:#7f8caa}.cn-good i,i.cn-good{background:#30c46c!important}.cn-fair i,i.cn-fair{background:#f5a524!important}.cn-bad i,i.cn-bad{background:#ff5a5f!important}
.cn{position:fixed;top:58px;right:72px;z-index:75;width:min(400px,calc(100vw - 16px));max-height:calc(100vh - 74px);overflow:auto;background:#0d2748;color:#eaf1fb;border:1px solid #1d3a63;border-radius:16px;box-shadow:0 14px 40px rgba(0,0,0,.45);padding:14px;font:14px/1.45 system-ui}
.cn[hidden]{display:none}.cn h3{margin:0;font-size:16px;color:#fff;flex:1}.cn h4{margin:14px 0 6px;font-size:13px;color:#9db4d6}.cn p{margin:4px 0}.cn .m{color:#9db4d6;font-size:12.5px}
.cn-g{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.cn-g>div{background:#123057;border-radius:10px;padding:7px 9px}.cn-g b{display:block;font-size:17px;color:#fff}.cn-g span{font-size:11.5px;color:#9db4d6}
.cn button.a{background:#123057;color:#eaf1fb;border:1px solid #1d3a63;border-radius:10px;padding:8px 10px;font:600 13px system-ui;cursor:pointer;text-align:left}.cn button.a:hover{background:#1a3f70}.cn button.a[aria-pressed=true]{background:#2f6fd6}.cn button.p{background:#2f6fd6;width:100%;text-align:center;font-size:14px;margin-top:8px}
.cn-b{display:grid;grid-template-columns:1fr 1fr;gap:6px}.cn-seg{display:flex;gap:4px}.cn-seg button{flex:1;text-align:center!important;padding:7px 4px!important}
.cn label{display:block;color:#9db4d6;font-size:12.5px;font-weight:600;margin:8px 0 3px}.cn select{width:100%;background:#123057;color:#fff;border:1px solid #1d3a63;border-radius:10px;padding:7px}.cn-lv{height:8px;border-radius:9px;background:#123057;overflow:hidden}.cn-lv i{display:block;height:100%;width:0;background:#30c46c;transition:width .15s}
@media(max-width:760px){.cn{top:auto;bottom:8px;right:8px;max-height:70vh}.cn-g{grid-template-columns:1fr 1fr}}`;
  document.head.appendChild(css);
  const chip = document.createElement("button"); chip.type = "button"; chip.className = "cn-chip"; chip.id = "netchip"; chip.title = "Connection: ping, delay and fixes"; chip.innerHTML = "<i></i><span>Connection</span>";
  const st0 = $("#state"); if (st0) st0.after(chip);
  const box = document.createElement("section"); box.className = "cn"; box.id = "netbox"; box.hidden = true; box.setAttribute("aria-label", "Connection");
  box.innerHTML = `<div style="display:flex;align-items:center;gap:8px"><i class="d" data-dot></i><h3 data-title>Connection</h3><button type="button" class="a" data-x aria-label="Close" style="padding:3px 9px">✕</button></div>
    <p data-why></p><p class="m" data-tip></p><button type="button" class="a p" data-do="fix">Fix voice now</button>
    <h4>Your connection</h4><div class="cn-g" data-grid></div><div data-peers></div>
    <h4>Voice delay</h4><div class="cn-seg" data-seg="delay"><button type="button" class="a" data-v="auto">Auto</button><button type="button" class="a" data-v="0">Lowest</button><button type="button" class="a" data-v="150">Balanced</button><button type="button" class="a" data-v="300">Smoother</button><button type="button" class="a" data-v="500">Max</button></div>
    <p class="m">How long voices you hear are held back to stay smooth. Lowest answers fastest; Smoother stops breaks on weak internet. ${canDelay ? "" : "This browser can't change it: use Chrome or Edge."}</p>
    <h4>Voice first</h4><div class="cn-seg" data-seg="mode"><button type="button" class="a" data-v="auto">Auto</button><button type="button" class="a" data-v="on">Always</button><button type="button" class="a" data-v="off">Off</button></div>
    <p class="m" data-lvl></p>
    <h4>Fixes</h4><div class="cn-b"><button type="button" class="a" data-do="novid">Pause others' cameras</button><button type="button" class="a" data-do="noise">Noise filter</button><button type="button" class="a" data-do="mic">Restart microphone</button><button type="button" class="a" data-do="call">Restart call</button></div>
    <h4>Microphone and speaker</h4><div class="cn-lv" title="Your microphone level"><i data-lv></i></div><p class="m">Speak: the bar should move.</p>
    <label for="cn-mic">Microphone</label><select id="cn-mic"></select><div data-spk><label for="cn-spk">Speaker</label><select id="cn-spk"></select></div>
    <div class="cn-b" style="margin-top:8px"><button type="button" class="a" data-do="chime">Test speaker</button><button type="button" class="a" data-do="copy">Copy report</button></div>`;
  document.body.appendChild(box);
  const el = (k) => box.querySelector(`[data-${k}]`), ms = (v) => v == null ? "–" : Math.round(v) + " ms", pc1 = (v) => v == null ? "–" : (v < 10 ? Math.round(v * 10) / 10 : Math.round(v)) + "%", rate = (v) => v == null ? "–" : v >= 1000 ? (v / 1000).toFixed(1) + " Mbps" : Math.round(v) + " kbps";
  const WORD = { good: "Good", fair: "Fair", bad: "Poor", off: "Not in the call" };
  const last = (k) => { const a = N.hist.slice(-3).map((x) => x[k]).filter((v) => v != null); return a.length ? a.reduce((x, y) => x + y, 0) / a.length : null; }; // steadier than one sample
  const smooth = () => N.cur.on ? { ...N.cur, ...Object.fromEntries(["rtt", "jitter", "upLoss", "downLoss", "gaps", "delay"].map((k) => [k, last(k)])) } : N.cur;
  function draw() {
    const s = smooth(), g = R.grade(s); chip.className = "cn-chip cn-" + g.g; chip.lastChild.textContent = s.on ? (s.rtt == null ? "Connecting" : Math.round(s.rtt) + " ms") : "Connection";
    if (box.hidden) return;
    el("dot").className = "d cn-" + g.g; el("title").textContent = "Connection: " + WORD[g.g];
    const away = [...N.peers.values()].filter((p) => Date.now() - p.at < 25000), weak = away.find((p) => R.grade({ on: true, ...p }).g === "bad");
    el("why").textContent = !s.on ? "Join video to measure your voice connection." : g.why ? R.WHY[g.why] : weak ? `Your side is fine. ${weak.name}'s connection is weak.` : "Your voice connection is healthy.";
    el("tip").textContent = g.why ? R.TIP[g.why] : weak ? `Ask ${weak.name} to turn the camera off, close other tabs and sit closer to the Wi-Fi.` : "";
    const cells = [["Ping", ms(s.rtt)], ["Jitter", ms(s.jitter)], ["Voice delay", ms(s.delay)], ["Upload loss", pc1(s.upLoss)], ["Download loss", pc1(s.downLoss)], ["Voice gaps", pc1(s.gaps)], ["Sending", rate(s.up)], ["Receiving", rate(s.down)], ["Board ping", ms(N.board)], ["Mic processing", s.on ? ms(s.mic) : "–"], ["Computer lag", ms(s.lag)], ["Path", s.path || "–"]].concat(s.scr ? [["Screen share", s.scr], ["Screen data", rate(s.scrRate)]] : []);
    el("grid").innerHTML = cells.map(([k, v]) => `<div><b>${esc(v)}</b><span>${k}</span></div>`).join("");
    const teacher = B.me && B.me.teacher, rows = (s.who || []).map((w) => { const p = N.peers.get(w.key), live = p && Date.now() - p.at < 25000, all = live && p.rtt != null && s.rtt != null && w.delay != null ? s.rtt / 2 + p.rtt / 2 + w.delay + 40 : null; // 40 ms: packing and playing sound
      return `<p><i class="d cn-${live ? R.grade({ on: true, ...p }).g : "off"}"></i> <b>${esc(w.name || "")}</b> ${live ? `· ping ${ms(p.rtt)} · jitter ${ms(p.jitter)} · loss up ${pc1(p.upLoss)}, down ${pc1(p.downLoss)}` : teacher ? '<span class="m">· no numbers yet (they may need to reload once)</span>' : ""}${all != null ? `<br><span class="m">Their voice reaches you in about ${ms(all)}</span>` : ""}</p>`; });
    el("peers").innerHTML = rows.length ? `<h4>${teacher ? "Students" : "Others in the call"}</h4>` + rows.join("") : "";
    box.querySelectorAll("[data-seg] button").forEach((b) => { b.setAttribute("aria-pressed", String(N[b.parentNode.dataset.seg] === b.dataset.v)); if (b.parentNode.dataset.seg === "delay") b.disabled = !canDelay; });
    el("lvl").textContent = N.mode === "off" ? "Off: picture quality is never lowered, even if your voice breaks up." : ["Your voice always goes first. On weak internet the camera and screen share get lighter.", "Now: camera and screen share are lighter.", "Now: camera paused and screen share at its lightest."][lvl()];
    box.querySelector('[data-do="novid"]').setAttribute("aria-pressed", String(!!AV.noVid)); box.querySelector('[data-do="novid"]').textContent = AV.noVid ? "Show others' cameras" : "Pause others' cameras";
    const nb = box.querySelector('[data-do="noise"]'); nb.setAttribute("aria-pressed", String(AV.strong)); nb.textContent = "Noise filter: " + (AV.strong ? "strong" : "normal");
  }
  async function devices() {
    let L = []; try { L = await navigator.mediaDevices.enumerateDevices(); } catch (e) {}
    const now = AV.raw && AV.raw.getSettings ? AV.raw.getSettings().deviceId : "", fill = (sel, kind, cur) => { const a = L.filter((d) => d.kind === kind && d.deviceId); sel.innerHTML = a.length ? a.map((d, i) => `<option value="${esc(d.deviceId)}" ${d.deviceId === cur ? "selected" : ""}>${esc(d.label || "Device " + (i + 1))}</option>`).join("") : "<option value=''>Join video to see the list</option>"; };
    fill($("#cn-mic"), "audioinput", now); fill($("#cn-spk"), "audiooutput", N.sink || "default"); el("spk").hidden = !("setSinkId" in HTMLMediaElement.prototype);
  }
  let lvT = 0, bpT = 0;
  function open(on) {
    box.hidden = !on; clearInterval(lvT); clearInterval(bpT); if (!on) return;
    devices(); draw(); boardPing(); bpT = setInterval(boardPing, 5000);
    lvT = setInterval(async () => { let v = 0; try { if (AV.on && AV.mic && AV.audioSender) (await AV.audioSender.getStats()).forEach((r) => { if (r.type === "media-source" && r.audioLevel != null) v = r.audioLevel; }); } catch (e) {} el("lv").style.width = Math.min(100, Math.round(Math.sqrt(v) * 130)) + "%"; }, 250);
  }
  chip.onclick = () => open(box.hidden); el("x").onclick = () => open(false);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !box.hidden) open(false); });
  $("#cn-mic").onchange = (e) => { if (e.target.value) newMic(e.target.value).then(devices); };
  $("#cn-spk").onchange = (e) => { N.sink = e.target.value; applySink(); toast("Speaker changed."); };
  function noVid(on) { AV.noVid = on; avSync(); }
  const DO = {
    fix() { if (!AV.on) return toast("Join video first.", true);
      if (N.mode === "off") { N.mode = "auto"; ls("sa-net-mode", "auto"); } const was = lvl(); N.st = { ...N.st, lvl: 2, good: 0, bad: 0 }; if (lvl() !== was) levelChanged(was);
      if (N.delay === "0") { N.delay = "auto"; ls("sa-net-delay", "auto"); } N.cush = Math.max(N.cush || 0, 200); N.calm = 0; applyDelay(); noVid(true);
      toast("Done: cameras paused, screen share lighter, voice smoother. Your camera comes back when the internet is steady."); },
    novid() { noVid(!AV.noVid); }, noise() { $("#avns").click(); }, mic() { newMic(""); },
    call() { if (!AV.on) return $("#avstart").click(); if (AV.screen && !confirm("Restarting the call stops your screen share. Restart now?")) return; AV.retries = 0; avRejoin(); },
    async chime() { try { const c = new AudioContext(), d = c.createMediaStreamDestination(), a = new Audio(), g = c.createGain(); a.srcObject = d.stream; if (N.sink && a.setSinkId) await a.setSinkId(N.sink); g.connect(d); g.gain.value = 0.25;
      [523, 659, 784].forEach((f, i) => { const o = c.createOscillator(); o.frequency.value = f; o.connect(g); o.start(c.currentTime + 0.1 + i * 0.25); o.stop(c.currentTime + 0.3 + i * 0.25); }); await a.play(); setTimeout(() => c.close(), 1600); toast("You should hear three notes."); } catch (e) { toast("Could not play the test sound.", true); } },
    copy() { const s = smooth(), h = N.hist, max = (k) => h.reduce((a, x) => Math.max(a, x[k] || 0), 0);
      const t = [`Satya Classroom connection report`, `Class ${SID} · ${new Date().toLocaleString()} · ${B.me && B.me.teacher ? "teacher" : "student"}`, `Quality: ${WORD[R.grade(s).g]}`,
        `Ping ${ms(s.rtt)} (worst ${ms(max("rtt"))}) · jitter ${ms(s.jitter)} (worst ${ms(max("jitter"))}) · voice delay ${ms(s.delay)}`, `Loss: up ${pc1(s.upLoss)} (worst ${pc1(max("upLoss"))}), down ${pc1(s.downLoss)} (worst ${pc1(max("downLoss"))}) · gaps ${pc1(s.gaps)}`,
        `Sending ${rate(s.up)}, receiving ${rate(s.down)}, room to send ${rate(s.room)} · ${s.path || "-"} · limited by ${s.limit || "nothing"}`, s.scr ? `Screen share ${s.scr} at ${rate(s.scrRate)}${s.scrLimit ? " · held back by " + s.scrLimit : ""}` : "No screen share", `Board ping ${ms(N.board)} · computer lag ${ms(s.lag)} · mic processing ${ms(s.mic)}`,
        `Voice first ${N.mode} (level ${lvl()}) · voice delay setting ${N.delay} · noise filter ${AV.strong ? "strong" : "normal"} · screen share ${AV.screen ? "on" : "off"} · people ${AV.peers.size + 1}`,
        ...[...N.peers.values()].map((p) => `${p.teacher ? "Teacher" : "Student"}: ping ${ms(p.rtt)}, jitter ${ms(p.jitter)}, loss up ${pc1(p.upLoss)} down ${pc1(p.downLoss)}`), navigator.userAgent].join("\n");
      navigator.clipboard.writeText(t).then(() => toast("Report copied."), () => prompt("Copy this report:", t)); },
  };
  box.addEventListener("click", (e) => {
    const d = e.target.closest("[data-do]"); if (d) { DO[d.dataset.do](); setTimeout(draw, 300); return; }
    const b = e.target.closest("[data-seg] button"); if (!b) return; const k = b.parentNode.dataset.seg, was = lvl(); N[k] = b.dataset.v; ls("sa-net-" + k, b.dataset.v);
    if (k === "delay") applyDelay(); else if (lvl() !== was) levelChanged(was); draw();
  });
  draw();
})();
