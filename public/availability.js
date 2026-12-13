// Shared availability calendar (teacher, admin and student pages). No libraries.
//   SAAV.mount(el, { mode: "view", load: async (fromIso, toIso) => ({hours, changes, classes, busy}) })
//   SAAV.mount(el, { mode: "pick", slots: [iso...], onPick: (iso) => {} })
//   SAAV.tzPicker(inputEl, tz, onChange)   searchable time zone box
// Times are shown in the chosen time zone; up to 2 extra zones are shown down the left like Google Calendar.
(function () {
  const DAYMS = 86400000, HOURPX = 42;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = { get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } } };
  const myTz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"; } catch { return "UTC"; } })();

  // ---------- time zone maths ----------
  const fmts = new Map();
  function fmt(tz) {
    let f = fmts.get(tz);
    if (!f) { f = new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }); fmts.set(tz, f); }
    return f;
  }
  function parts(ms, tz) {
    const o = {}; for (const p of fmt(tz).formatToParts(new Date(ms))) o[p.type] = p.value;
    return { y: +o.year, mo: +o.month - 1, d: +o.day, wd: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(o.weekday), min: (+o.hour % 24) * 60 + +o.minute };
  }
  const offsetMin = (ms, tz) => { const p = parts(ms, tz); return Math.round((Date.UTC(p.y, p.mo, p.d, 0, p.min) - Math.floor(ms / 60000) * 60000) / 60000); };
  function zoned(y, mo, d, min, tz) { // wall-clock time in tz -> UTC ms
    const guess = Date.UTC(y, mo, d, 0, min); let t = guess - offsetMin(guess, tz) * 60000;
    const o2 = offsetMin(t, tz); t = guess - o2 * 60000; return t;
  }
  const valid = (tz) => { try { new Intl.DateTimeFormat("en-US", { timeZone: tz }); return true; } catch { return false; } };
  const gmt = (tz) => { const o = offsetMin(Date.now(), tz), s = o < 0 ? "-" : "+", a = Math.abs(o); return `GMT${s}${String(Math.floor(a / 60)).padStart(2, "0")}:${String(a % 60).padStart(2, "0")}`; };
  const city = (tz) => tz === "UTC" ? "UTC" : /Calcutta|Kolkata/.test(tz) ? "Kolkata" : tz.split("/").pop().replace(/_/g, " ");
  const timeIn = (ms, tz, opt) => new Date(ms).toLocaleString(undefined, Object.assign({ timeZone: tz, hour: "numeric", minute: "2-digit" }, opt || {}));

  // ---------- time zone search ----------
  const ALIASES = [["India", "Asia/Kolkata", "IST"], ["New York (US Eastern)", "America/New_York", "EST EDT ET Eastern"], ["Chicago (US Central)", "America/Chicago", "CST CDT CT Central"],
    ["Denver (US Mountain)", "America/Denver", "MST MDT MT Mountain"], ["Phoenix (Arizona)", "America/Phoenix", "MST Arizona"], ["Los Angeles (US Pacific)", "America/Los_Angeles", "PST PDT PT Pacific"],
    ["Toronto (Canada Eastern)", "America/Toronto", "Canada EST"], ["Vancouver (Canada Pacific)", "America/Vancouver", "Canada PST"], ["London (UK)", "Europe/London", "UK GMT BST Britain England"],
    ["Dubai (UAE)", "Asia/Dubai", "GST UAE Gulf"], ["Singapore", "Asia/Singapore", "SGT"], ["Sydney (Australia)", "Australia/Sydney", "AEST AEDT Australia"], ["UTC", "UTC", "GMT Z Coordinated"]];
  let ALL = null;
  function zones() {
    if (ALL) return ALL;
    let list = []; try { list = Intl.supportedValuesOf("timeZone"); } catch { list = ALIASES.map((a) => a[1]); }
    const seen = new Set(); ALL = [];
    for (const [label, tz, keys] of ALIASES) if (valid(tz)) { ALL.push({ label, tz, keys: (label + " " + tz + " " + keys).toLowerCase() }); seen.add(tz); }
    for (const tz of list) if (!seen.has(tz)) ALL.push({ label: city(tz) + ", " + tz.split("/")[0], tz, keys: (tz.replace(/_/g, " ") + " " + tz).toLowerCase() });
    return ALL;
  }
  function search(q) {
    q = q.trim().toLowerCase(); const z = zones();
    if (!q) return z.slice(0, 8);
    return z.filter((x) => q.split(/\s+/).every((w) => x.keys.includes(w))).slice(0, 8);
  }
  function tzPicker(input, tz, onChange) {
    const wrap = document.createElement("div"); wrap.className = "av-tzwrap";
    input.parentNode.insertBefore(wrap, input); wrap.appendChild(input);
    const list = document.createElement("div"); list.className = "av-tzlist"; list.hidden = true; list.setAttribute("role", "listbox"); wrap.appendChild(list);
    input.setAttribute("autocomplete", "off"); input.setAttribute("aria-label", "Time zone"); input.placeholder = "Search a city or country";
    let cur = tz; const show = () => { input.value = `${city(cur)} (${gmt(cur)})`; }; show();
    const paint = () => {
      const r = search(input.value === `${city(cur)} (${gmt(cur)})` ? "" : input.value);
      list.innerHTML = r.length ? r.map((x, i) => `<button type="button" role="option" data-tz="${esc(x.tz)}" class="${i ? "" : "on"}"><b>${esc(x.label)}</b><span>${esc(x.tz.replace(/_/g, " "))} \u00b7 ${gmt(x.tz)}</span></button>`).join("") : '<div class="av-none">No match</div>';
      list.hidden = false;
    };
    const pick = (t) => { cur = t; show(); list.hidden = true; onChange(t); };
    input.addEventListener("focus", () => { input.select(); paint(); });
    input.addEventListener("input", paint);
    input.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); const b = list.querySelector("[data-tz]"); if (b) pick(b.dataset.tz); } if (e.key === "Escape") { list.hidden = true; show(); input.blur(); } });
    input.addEventListener("blur", () => setTimeout(() => { list.hidden = true; show(); }, 150));
    list.addEventListener("mousedown", (e) => { const b = e.target.closest("[data-tz]"); if (b) { e.preventDefault(); pick(b.dataset.tz); } });
    return { set(t) { cur = t; show(); } };
  }

  // ---------- styles ----------
  function css() {
    if (document.getElementById("av-css")) return;
    const s = document.createElement("style"); s.id = "av-css";
    s.textContent = `.av{border:1px solid var(--line);border-radius:14px;background:var(--surface);overflow:hidden}
.av-bar{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;padding:.65rem .75rem;border-bottom:1px solid var(--line)}
.av-bar .av-title{font-weight:700;min-width:11rem}.av-bar .grow{flex:1}
.av-iconbtn{border:1px solid var(--line);background:var(--surface2,transparent);color:var(--ink);border-radius:999px;padding:.3rem .7rem;font:inherit;cursor:pointer}
.av-iconbtn:hover{border-color:var(--accent)}
.av-tzwrap{position:relative;min-width:13rem}.av-tzwrap input{width:100%;padding:.35rem .6rem;border:1px solid var(--line);border-radius:999px;background:var(--surface);color:var(--ink);font:inherit}
.av-tzlist{position:absolute;z-index:30;top:calc(100% + 4px);left:0;min-width:100%;width:max-content;max-width:22rem;background:var(--surface);border:1px solid var(--line);border-radius:10px;box-shadow:var(--shadow);overflow:hidden}
.av-tzlist button{display:block;width:100%;text-align:left;border:0;background:none;color:var(--ink);padding:.45rem .7rem;font:inherit;cursor:pointer}
.av-tzlist button span{display:block;font-size:.78rem;color:var(--muted)}.av-tzlist button:hover,.av-tzlist button.on{background:var(--chip)}
.av-none{padding:.5rem .7rem;color:var(--muted)}
.av-chips{display:flex;gap:.35rem;flex-wrap:wrap;align-items:center}.av-chip{font-size:.8rem;border:1px solid var(--line);border-radius:999px;padding:.15rem .3rem .15rem .6rem}
.av-chip button{border:0;background:none;color:var(--muted);cursor:pointer;font:inherit}
.av-find{display:flex;flex-wrap:wrap;gap:.5rem;align-items:center;padding:.55rem .75rem;border-bottom:1px solid var(--line);background:var(--surface2,transparent)}
.av-find input[type=datetime-local]{padding:.3rem .5rem;border:1px solid var(--line);border-radius:8px;background:var(--surface);color:var(--ink);font:inherit}
.av-find .av-res{display:flex;gap:.4rem;flex-wrap:wrap}.av-find .av-res span{background:var(--chip);color:var(--chip-ink,var(--ink));border-radius:8px;padding:.2rem .5rem;font-size:.85rem}
.av-scroll{overflow:auto;max-height:560px;position:relative}
.av-grid{display:grid;position:relative;min-width:var(--avmin,640px)}
.av-head{position:sticky;top:0;z-index:5;background:var(--surface);border-bottom:1px solid var(--line);text-align:center;padding:.35rem 0;font-size:.78rem;color:var(--muted)}
.av-head b{display:block;font-size:1.05rem;color:var(--ink)}.av-head.today b{color:var(--accent)}
.av-gut{font-size:.68rem;color:var(--muted);text-align:right;padding-right:.35rem;position:relative}
.av-gut div{height:${HOURPX}px;transform:translateY(-.45em)}
.av-col{position:relative;border-left:1px solid var(--line);background-image:linear-gradient(var(--line) 1px,transparent 1px);background-size:100% ${HOURPX}px}
.av-b{position:absolute;left:2px;right:2px;border-radius:6px;font-size:.7rem;line-height:1.15;padding:2px 4px;overflow:hidden}
.av-avail{background:color-mix(in srgb,var(--ok) 18%,transparent);border:1px solid color-mix(in srgb,var(--ok) 45%,transparent);left:0;right:0;border-radius:0}
.av-extra{background:color-mix(in srgb,var(--link,#3b82f6) 22%,transparent);border:1px dashed var(--link,#3b82f6);left:0;right:0;border-radius:0}
.av-off{background:repeating-linear-gradient(45deg,color-mix(in srgb,var(--bad) 22%,transparent) 0 6px,transparent 6px 12px);border:1px solid color-mix(in srgb,var(--bad) 50%,transparent);color:var(--bad)}
.av-busy{background:color-mix(in srgb,var(--muted) 30%,transparent);color:var(--ink)}
.av-class{background:var(--accent);color:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25)}
.av-slot{background:color-mix(in srgb,var(--ok) 22%,transparent);border:1px solid var(--ok);color:var(--ink);cursor:pointer;font:inherit;font-size:.72rem;text-align:left}
.av-slot:hover,.av-slot:focus-visible{background:var(--ok);color:#fff;outline:none}
.av-hl{position:absolute;left:0;right:0;height:3px;background:#f59e0b;z-index:4;box-shadow:0 0 0 3px color-mix(in srgb,#f59e0b 30%,transparent)}
.av-now{position:absolute;left:0;right:0;height:2px;background:#ef4444;z-index:3}.av-now:before{content:"";position:absolute;left:-4px;top:-4px;width:10px;height:10px;border-radius:50%;background:#ef4444}
.av-demo{background:#7c3aed!important;border-color:#a78bfa!important;color:#fff}
.av-legend{display:flex;flex-wrap:wrap;gap:.8rem;padding:.5rem .75rem;border-top:1px solid var(--line);font-size:.78rem;color:var(--muted)}
.av-legend i{display:inline-block;width:.9rem;height:.7rem;border-radius:3px;vertical-align:-1px;margin-right:.3rem}
.av-hours{overflow:auto;max-height:420px;border:1px solid var(--line);border-radius:10px;user-select:none;touch-action:none}
.av-hours table{border-collapse:collapse;width:100%;min-width:520px}.av-hours th{position:sticky;top:0;background:var(--surface);font-size:.78rem;padding:.3rem;z-index:2}
.av-hours td{height:13px;border:1px solid color-mix(in srgb,var(--line) 60%,transparent);padding:0;cursor:pointer}.av-hours td.lab{font-size:.68rem;color:var(--muted);text-align:right;padding-right:.3rem;cursor:default;border:0;white-space:nowrap}
.av-hours td.on{background:color-mix(in srgb,var(--ok) 55%,transparent)}`;
    document.head.appendChild(s);
  }

  // ---------- week calendar ----------
  function mount(el, opt) {
    css();
    const narrow = () => el.clientWidth && el.clientWidth < 620;
    const st = { tz: store.get("sa-av-tz", myTz), extra: store.get("sa-av-extra", []).filter(valid).slice(0, 2), start: 0, n: 7, data: null, hl: 0, err: "" };
    if (!valid(st.tz)) st.tz = myTz;
    function setStart(ms) {
      const p = parts(ms, st.tz);
      st.n = narrow() ? 3 : 7;
      st.start = st.n === 7 ? zoned(p.y, p.mo, p.d - p.wd, 0, st.tz) : zoned(p.y, p.mo, p.d, 0, st.tz);
    }
    const first = opt.mode === "pick" && opt.slots && opt.slots.length ? Date.parse(opt.slots[0]) : Date.now();
    el.innerHTML = `<div class="av"><div class="av-bar"><button type="button" class="av-iconbtn" data-a="today">Today</button><button type="button" class="av-iconbtn" data-a="prev" aria-label="Previous">\u2039</button><button type="button" class="av-iconbtn" data-a="next" aria-label="Next">\u203a</button>
      <span class="av-title" aria-live="polite"></span><span class="grow"></span><input class="av-tz"><div class="av-chips"></div>
      <button type="button" class="av-iconbtn" data-a="addtz" title="Show another time zone">+ zone</button><button type="button" class="av-iconbtn" data-a="find" title="Find a time in other time zones">\ud83d\udd0e Time finder</button></div>
      <div class="av-find" hidden><span>When is</span><input type="datetime-local" class="av-fwhen" step="900"><span>in</span><input class="av-ftz"><div class="av-res"></div></div>
      <div class="av-scroll"><div class="av-body"></div></div><div class="av-legend"></div></div>`;
    const $ = (s) => el.querySelector(s);
    let addMode = false;
    const picker = tzPicker($(".av-tz"), st.tz, (t) => {
      if (addMode) { addMode = false; if (t !== st.tz && !st.extra.includes(t)) { st.extra = st.extra.concat(t).slice(-2); store.set("sa-av-extra", st.extra); } picker.set(st.tz); }
      else { st.tz = t; store.set("sa-av-tz", t); setStart(st.start + 3 * DAYMS); }
      refresh();
    });
    let findTz = myTz;
    tzPicker($(".av-ftz"), findTz, (t) => { findTz = t; finder(); });
    $(".av-fwhen").addEventListener("input", finder);
    el.querySelector(".av-bar").addEventListener("click", (e) => {
      const a = e.target.closest("[data-a]"); if (!a) return;
      const k = a.dataset.a;
      if (k === "today") setStart(Date.now());
      if (k === "prev") setStart(st.start - st.n * DAYMS + DAYMS / 2);
      if (k === "next") setStart(st.start + st.n * DAYMS + DAYMS / 2);
      if (k === "addtz") { addMode = true; const i = $(".av-tz"); i.value = ""; i.focus(); i.placeholder = "Add a time zone\u2026"; return; }
      if (k === "find") { const f = $(".av-find"); f.hidden = !f.hidden; if (!f.hidden) $(".av-fwhen").focus(); return; }
      if (k === "rmtz") { st.extra = st.extra.filter((x) => x !== a.dataset.tz); store.set("sa-av-extra", st.extra); }
      refresh();
    });
    function finder() {
      const v = $(".av-fwhen").value, res = $(".av-res");
      if (!v) { res.innerHTML = ""; st.hl = 0; draw(); return; }
      const [d, t] = v.split("T"), [y, mo, dd] = d.split("-").map(Number), [h, mi] = t.split(":").map(Number);
      const ms = zoned(y, mo - 1, dd, h * 60 + mi, findTz);
      const zs = [...new Set([st.tz, ...st.extra, myTz, "Asia/Kolkata", "America/New_York", "America/Chicago", "America/Los_Angeles"])].filter((z) => z !== findTz);
      res.innerHTML = zs.map((z) => `<span><b>${esc(city(z))}</b> ${esc(timeIn(ms, z, { weekday: "short", day: "numeric", month: "short" }))}</span>`).join("");
      st.hl = ms; if (ms < st.start || ms >= st.start + st.n * DAYMS) setStart(ms); refresh(true);
    }
    async function refresh(keepScroll) {
      if (opt.mode === "view") {
        const from = new Date(st.start - DAYMS).toISOString(), to = new Date(st.start + (st.n + 1) * DAYMS).toISOString();
        try { st.data = await opt.load(from, to); st.err = ""; } catch (e) { st.err = e.message || "Could not load."; st.data = null; }
      }
      draw(keepScroll);
    }
    function avail(d, a, b) { // available half-hours in [a, b): weekly hours (teacher's zone) or extra hours, as merged blocks
      const out = [], h = d.hours, ext = (d.changes || []).filter((c) => c.kind === "extra").map((c) => [Date.parse(c.startAt), Date.parse(c.endAt)]);
      let cur = null;
      for (let t = a; t < b; t += 1800000) {
        let ok = ext.some((x) => t >= x[0] && t + 1800000 <= x[1]);
        if (!ok && h && h.tz) { const p = parts(t, h.tz); ok = (h.days[p.wd] || []).some((r) => p.min >= r[0] && p.min + 30 <= r[1]); }
        if (ok) { if (cur && cur[1] === t) cur[1] = t + 1800000; else out.push(cur = [t, t + 1800000]); } else cur = null;
      }
      return out;
    }
    function draw(keepScroll) {
      const scroller = $(".av-scroll"), prevTop = scroller.scrollTop;
      const days = Array.from({ length: st.n }, (_, i) => { const p = parts(st.start + 12 * 3600000, st.tz); const s = zoned(p.y, p.mo, p.d + i, 0, st.tz); return [s, zoned(p.y, p.mo, p.d + i + 1, 0, st.tz)]; });
      const endMs = days[days.length - 1][1];
      $(".av-title").textContent = new Date(days[0][0] + 6 * 3600000).toLocaleDateString(undefined, { timeZone: st.tz, month: "long", year: "numeric" });
      $(".av-chips").innerHTML = st.extra.map((z) => `<span class="av-chip">${esc(city(z))}<button type="button" data-a="rmtz" data-tz="${esc(z)}" aria-label="Remove ${esc(city(z))}">\u2715</button></span>`).join("");
      const zs = [st.tz, ...st.extra], gutW = zs.length * 64;
      el.querySelector(".av-grid") && 0;
      let html = `<div class="av-grid" style="grid-template-columns:${zs.map(() => "64px").join(" ")} repeat(${st.n},1fr);--avmin:${st.n === 7 ? 640 + gutW : 300 + gutW}px">`;
      html += zs.map((z) => `<div class="av-head" title="${esc(z)}">${esc(city(z))}<b style="font-size:.62rem;white-space:nowrap">${esc(gmt(z).replace("GMT", ""))}</b></div>`).join("");
      const todayKey = parts(Date.now(), st.tz);
      html += days.map(([s]) => { const p = parts(s + 3600000, st.tz); const today = p.y === todayKey.y && p.mo === todayKey.mo && p.d === todayKey.d;
        return `<div class="av-head${today ? " today" : ""}">${["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"][p.wd]}<b>${p.d}</b></div>`; }).join("");
      // gutters: hour labels in each zone for the first day's hours
      html += zs.map((z) => `<div class="av-gut">${Array.from({ length: 24 }, (_, h) => `<div>${h ? esc(timeIn(days[0][0] + h * 3600000, z)) : ""}</div>`).join("")}</div>`).join("");
      const d = st.data || {}, blocks = [];
      if (opt.mode === "view" && st.data) {
        for (const b of avail(d, days[0][0], endMs)) blocks.push({ s: b[0], e: b[1], cls: "av-avail", t: "" });
        for (const c of d.changes || []) blocks.push({ s: Date.parse(c.startAt), e: Date.parse(c.endAt), cls: c.kind === "off" ? "av-off" : "av-extra", t: (c.kind === "off" ? "Time off" : "Extra hours") + (c.note ? " \u00b7 " + c.note : "") });
        for (const b of d.busy || []) blocks.push({ s: Date.parse(b.startAt), e: Date.parse(b.endAt), cls: "av-busy", t: "Busy" });
        for (const c of d.demos || []) blocks.push({ s: Date.parse(c.startAt), e: Date.parse(c.endAt), cls: "av-class av-demo", t: "\ud83c\udf93 " + c.title });
        for (const c of d.classes || []) blocks.push({ s: Date.parse(c.startAt), e: Date.parse(c.endAt), cls: "av-class", t: "\ud83d\udd12 " + (c.title || "Class") });
      }
      if (opt.mode === "pick") for (const iso of opt.slots || []) { const s = Date.parse(iso); blocks.push({ s, e: s + 3600000, cls: "av-slot", t: timeIn(s, st.tz), iso }); }
      const pxPerMin = HOURPX / 60;
      for (const [ds, de] of days) {
        let col = `<div class="av-col" style="height:${HOURPX * 24}px">`;
        for (const b of blocks) {
          const s = Math.max(b.s, ds), e = Math.min(b.e, de); if (e <= s) continue;
          const top = (s - ds) / 60000 * pxPerMin, h = Math.max(14, (e - s) / 60000 * pxPerMin - 2);
          const lbl = b.t ? `${esc(b.t)}${b.cls === "av-class" ? `<br>${esc(timeIn(b.s, st.tz))}` : ""}` : "";
          col += b.iso ? `<button type="button" class="av-b av-slot" style="top:${top}px;height:${h}px" data-iso="${esc(b.iso)}" title="${esc(timeIn(b.s, st.tz, { weekday: "long", day: "numeric", month: "short" }))}">${lbl}</button>`
            : `<div class="av-b ${b.cls}" style="top:${top}px;height:${h}px" title="${esc(b.t)}">${lbl}</div>`;
        }
        const now = Date.now(); if (now >= ds && now < de) col += `<div class="av-now" style="top:${(now - ds) / 60000 * pxPerMin}px"></div>`;
        if (st.hl >= ds && st.hl < de) col += `<div class="av-hl" style="top:${(st.hl - ds) / 60000 * pxPerMin}px"></div>`;
        html += col + "</div>";
      }
      html += "</div>";
      $(".av-body").innerHTML = st.err ? `<p class="error" style="padding:1rem">${esc(st.err)}</p>` : html;
      $(".av-legend").innerHTML = opt.mode === "pick" ? `<span><i style="background:var(--ok)"></i>Free one-hour times: tap one to choose it</span><span>Times shown in ${esc(city(st.tz))} (${esc(gmt(st.tz))})</span>`
        : `<span><i class="av-avail" style="position:static;border-radius:3px"></i>Available</span><span><i class="av-extra" style="position:static"></i>Extra hours</span><span><i class="av-off" style="position:static"></i>Time off</span><span><i class="av-busy" style="position:static"></i>Busy</span><span><i class="av-class" style="position:static"></i>Booked class (locked)</span><span><i class="av-class av-demo" style="position:static"></i>Demo class</span>`;
      el.querySelectorAll("[data-iso]").forEach((b) => b.addEventListener("click", () => opt.onPick && opt.onPick(b.dataset.iso)));
      if (keepScroll) scroller.scrollTop = prevTop;
      else { // scroll to the highlight, the first block, or 7 am
        const tops = st.hl ? [] : blocks.filter((b) => b.e > days[0][0] && b.s < endMs).map((b) => { const p = parts(b.s, st.tz); return p.min * pxPerMin; });
        scroller.scrollTop = st.hl ? Math.max(0, parts(st.hl, st.tz).min * pxPerMin - 120) : Math.max(0, (tops.length ? Math.min(...tops) : 7 * 60 * pxPerMin) - 20);
      }
    }
    setStart(first);
    refresh();
    let lastN = st.n; window.addEventListener("resize", () => { const n = narrow() ? 3 : 7; if (n !== lastN && el.isConnected) { lastN = n; setStart(st.start + DAYMS); refresh(); } });
    return { refresh, get tz() { return st.tz; } };
  }

  // ---------- weekly hours editor (drag to paint half-hours) ----------
  function hoursEditor(el, hours) {
    css();
    const cells = Array.from({ length: 7 }, (_, d) => Array.from({ length: 48 }, (_, i) => (hours.days[d] || []).some((r) => i * 30 >= r[0] && i * 30 + 30 <= r[1])));
    const lab = (i) => { const h = Math.floor(i / 2), m = i % 2 ? "30" : "00"; return (h % 12 || 12) + ":" + m + (h < 12 ? " am" : " pm"); };
    el.innerHTML = `<div class="av-hours"><table><thead><tr><th></th>${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => `<th>${d}</th>`).join("")}</tr></thead><tbody>
      ${Array.from({ length: 48 }, (_, i) => `<tr><td class="lab">${i % 2 ? "" : lab(i)}</td>${cells.map((c, d) => `<td data-d="${d}" data-i="${i}" class="${c[i] ? "on" : ""}" title="${["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d]} ${lab(i)}"></td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
    let painting = null;
    const set = (td) => { if (!td || !td.dataset.d) return; const d = +td.dataset.d, i = +td.dataset.i; cells[d][i] = painting; td.classList.toggle("on", painting); };
    const box = el.querySelector(".av-hours");
    box.addEventListener("pointerdown", (e) => { const td = e.target.closest("td[data-d]"); if (!td) return; painting = !cells[+td.dataset.d][+td.dataset.i]; set(td); e.preventDefault(); });
    box.addEventListener("pointermove", (e) => { if (painting === null) return; set(document.elementFromPoint(e.clientX, e.clientY)?.closest?.("td[data-d]")); });
    window.addEventListener("pointerup", () => { painting = null; });
    const first = cells.flat().indexOf(true); box.scrollTop = first >= 0 ? Math.max(0, (first % 48) * 14 - 40) : 7 * 28;
    return {
      value(tz) {
        return { tz, days: cells.map((c) => { const out = []; let s = -1; for (let i = 0; i <= 48; i++) { if (i < 48 && c[i]) { if (s < 0) s = i; } else if (s >= 0) { out.push([s * 30, i * 30]); s = -1; } } return out; }) };
      },
    };
  }

  window.SAAV = { mount, tzPicker, hoursEditor, zoned, parts, gmt, city, myTz };
})();
