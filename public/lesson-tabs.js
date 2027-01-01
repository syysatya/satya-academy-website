// Calculus II lessons in five tabs: Learn, Watch, Explore, Practice, Assess. Everything opens inside the lesson.
// Runs after /learn has drawn the lesson and moves its parts into the tabs; every other course keeps its page as it was.
// API: cloudflare/lesson-activity.ts. A tool counts as used after five actions in it, a video as watched at 90%; neither changes mastery.
(function () {
  const ON = (title) => /^calculus ii$/i.test(String(title || "").trim());
  const TABS = [["learn", "Learn"], ["watch", "Watch"], ["explore", "Explore"], ["practice", "Practice"], ["assess", "Assess"]];
  const SITE_TOOLS = { "9.2": ["Slope Fields and Euler’s Method", "/tools/differential-equations/slope-fields?embed=1"], "10.5": ["Conic Sections Explorer", "/tools/geometry/conic-sections?embed=1"] };
  const toolFor = (no) => SITE_TOOLS[no] || (no ? ["Interactive tool", "/tools/calculus/calculus-2-lab?embed=1&t=" + no] : null);
  const KIND = { notes: "Class notes", practice: "Practice", homework: "Homework" };
  if (!document.getElementById("lt-css")) document.head.insertAdjacentHTML("beforeend", `<style id="lt-css">
    .lt-bar{position:sticky;top:64px;z-index:5;display:flex;gap:.3rem;overflow-x:auto;scrollbar-width:none;padding:.35rem;margin:0 0 1rem;background:var(--surface2);border:1px solid var(--line);border-radius:16px}
    .lt-bar button{flex:1 0 auto;min-height:44px;padding:.4rem 1rem;border:0;border-radius:12px;background:none;color:var(--muted);font:inherit;font-weight:700;cursor:pointer}.lt-bar button[aria-selected=true]{background:var(--surface);color:var(--ink);box-shadow:var(--shadow)}
    .lt-steps{display:flex;flex-wrap:wrap;gap:.4rem;margin:.8rem 0 0;padding:0;list-style:none}.lt-steps li{font-size:.9rem;padding:.2rem .7rem;border-radius:999px;border:1px solid var(--line);color:var(--muted)}.lt-steps li.half{border-color:var(--link);color:var(--link)}.lt-steps li.done{background:var(--ok);border-color:var(--ok);color:var(--surface);font-weight:700}
    .lt-frame{display:block;width:100%;border:0;background:none}.lt-sheet{height:min(86vh,900px);border:1px solid var(--line);border-radius:14px;background:#fff}.lt-empty{color:var(--muted);margin:0}</style>`);

  const post = (id, body) => api("/api/activity/lessons/" + id, { json: body }).catch(() => null);

  async function lesson(main, d) {
    const l = d.lesson; if (!ON(l.courseTitle)) return;
    const at = [...main.children], head = main.querySelector(".lessonhead"), nav = main.querySelector(":scope > .qnav"), quiz = main.querySelector("#quiz"), frqs = main.querySelector("#frqs");
    const start = at.indexOf(head) + 1, parts = at.slice(start).filter((e) => e !== nav && e !== quiz && e !== frqs);
    const pane = Object.fromEntries(TABS.map(([k, n]) => { const s = document.createElement("section"); s.id = "lt-" + k; s.setAttribute("role", "tabpanel"); s.setAttribute("aria-labelledby", "lt-t-" + k); s.hidden = k !== "learn"; return [k, s]; }));
    parts.forEach((e) => { if (e.querySelector(".videowrap") || /watch the video/i.test(e.textContent) && e.classList.contains("linkrow")) pane.watch.append(e); else if (e.querySelector('a[href^="/learn-sheet"]') || /^SHEETS/.test(e.textContent.trim())) e.remove(); else pane.learn.append(e); });
    pane.assess.append(quiz, frqs);
    const bar = document.createElement("div"); bar.className = "lt-bar"; bar.setAttribute("role", "tablist"); bar.setAttribute("aria-label", "Parts of the lesson");
    bar.innerHTML = TABS.map(([k, n]) => `<button type="button" role="tab" id="lt-t-${k}" aria-controls="lt-${k}" aria-selected="${k === "learn"}" tabindex="${k === "learn" ? 0 : -1}" data-k="${k}">${n}</button>`).join("");
    head.after(bar, ...Object.values(pane));
    const live = () => bar.isConnected, seen = {}, done = {};
    let info = { section: "", activity: {}, homework: 0 };
    const steps = document.createElement("ul"); steps.className = "lt-steps"; steps.setAttribute("aria-label", "My progress in this lesson"); head.firstElementChild.append(steps);
    const sheets = d.sheets || [], work = sheets.filter((s) => s.kind !== "homework"), home = sheets.filter((s) => s.kind === "homework");
    function paint() {
      const a = info.activity || {}, tot = work.reduce((s, x) => s + (x.total || 0), 0), sol = work.reduce((s, x) => s + (x.solved || 0), 0), r = d.result, ht = home.reduce((s, x) => s + (x.total || 0), 0), hs = home.reduce((s, x) => s + (x.solved || 0), 0);
      const row = [["Lesson", l.completed ? 2 : a.lesson || seen.lesson ? 1 : 0, l.completed ? "completed" : "viewed"]];
      if (l.videoUrl) row.push(["Video", (a.video && a.video.done) || done.video ? 2 : a.video || seen.video ? 1 : 0, (a.video && a.video.done) || done.video ? "completed" : "started"]);
      if (info.section) row.push(["Tool", (a.tool && a.tool.done) || done.tool ? 2 : a.tool || seen.tool ? 1 : 0, (a.tool && a.tool.done) || done.tool ? "used" : "opened"]);
      if (work.length) row.push(["Worksheets", tot && sol === tot ? 2 : sol ? 1 : 0, tot && sol === tot ? "submitted" : `in progress, ${sol} of ${tot}`]);
      if (d.questions.length) row.push(["Quiz", r ? r.bestScore >= 80 ? 2 : 1 : 0, r ? `best ${r.bestScore}%, ${r.attempts} ${r.attempts === 1 ? "try" : "tries"}` : ""]);
      if (home.length) row.push(["Homework", ht && hs === ht ? 2 : hs ? 1 : 0, ht && hs === ht ? "submitted" : `${hs} of ${ht}`]);
      steps.innerHTML = row.map(([n, s, t]) => `<li class="${s === 2 ? "done" : s ? "half" : ""}">${s === 2 ? "✓ " : ""}${n}: ${s ? t : "not started"}</li>`).join("");
    }
    const act = (kind, isDone) => { if (isDone ? done[kind] : seen[kind]) return; seen[kind] = true; if (isDone) done[kind] = true; post(l.id, { kind, done: !!isDone }); paint(); };
    paint();

    const list = (arr, none) => arr.length ? `<div class="card">${arr.map((x) => `<div class="topicrow"><div class="main"><h3 style="margin:0">${esc(x.title)}</h3><p class="muted" style="margin:0">${KIND[x.kind] || "Worksheet"} · ${x.state === "locked" ? "Opens when you finish the worksheet before it, or when your teacher unlocks it" : `${x.solved} of ${x.total} answered${x.due ? " · due " + esc(x.due) : ""}`}</p></div>
      ${x.state === "open" && x.token ? `<button class="btn" type="button" data-sheet="${esc(x.token)}">${x.solved ? x.solved === x.total ? "Review" : "Continue" : "Start"}</button> <a class="btn secondary small" href="/learn-sheet?t=${esc(x.token)}">Full page</a>` : '<span class="chip warn">🔒 Locked</span>'}</div>`).join("")}</div><div data-open></div>` : `<div class="card"><p class="lt-empty">${none}</p></div>`;
    pane.practice.innerHTML = list(work, "The worksheets for this lesson are on the way.");
    if (home.length) { const h = document.createElement("div"); h.innerHTML = '<h2 style="margin:1.2rem 0 .6rem">Homework</h2>' + list(home, ""); pane.assess.append(h); }
    if (!d.questions.length && !home.length && !(d.frqs || []).length) pane.assess.insertAdjacentHTML("beforeend", '<div class="card"><p class="lt-empty">The quiz and homework for this lesson are on the way.</p></div>');
    if (!pane.watch.children.length) pane.watch.innerHTML = '<div class="card"><p class="lt-empty">The video for this lesson is not ready yet. Everything you need is under Learn.</p></div>';
    [pane.practice, pane.assess].forEach((p) => p.querySelectorAll("[data-sheet]").forEach((b) => b.addEventListener("click", () => {
      const box = b.closest(".card").nextElementSibling; box.innerHTML = `<iframe class="lt-frame lt-sheet" title="Worksheet" src="/learn-sheet?t=${b.dataset.sheet}"></iframe>`; box.scrollIntoView({ behavior: "smooth", block: "start" }); })));

    // Video: YouTube tells this page when it plays and how far it is; a file plays in the browser's own player.
    const yt = pane.watch.querySelector(".videowrap iframe"), file = !yt && /\.(mp4|webm)(\?|$)/i.test(l.videoUrl || "");
    if (file) { pane.watch.innerHTML = `<div class="card"><video controls preload="metadata" playsinline style="width:100%;border-radius:14px;background:#000" src="${esc(l.videoUrl)}"></video></div>`; const v = pane.watch.querySelector("video"); v.addEventListener("play", () => act("video")); v.addEventListener("timeupdate", () => { if (v.duration && v.currentTime >= .9 * v.duration) act("video", true); }); }
    if (yt) {
      yt.src += (yt.src.includes("?") ? "&" : "?") + "enablejsapi=1&origin=" + encodeURIComponent(location.origin);
      let len = 0; const hello = () => yt.contentWindow && yt.contentWindow.postMessage('{"event":"listening"}', "https://www.youtube-nocookie.com");
      yt.addEventListener("load", hello);
      const hear = (e) => { if (!live()) return removeEventListener("message", hear); if (e.source !== yt.contentWindow || e.origin !== "https://www.youtube-nocookie.com") return; let m; try { m = JSON.parse(e.data); } catch (x) { return; } const i = m.info; if (m.event === "onStateChange" && i === 1 || i && i.playerState === 1) act("video"); if (m.event === "onStateChange" && i === 0 || i && i.playerState === 0) act("video", true); if (i && i.duration) len = i.duration; if (i && len && i.currentTime >= .9 * len) act("video", true); };
      addEventListener("message", hear);
    }
    function openTool() {
      const t = toolFor(info.section); if (!t) { pane.explore.innerHTML = '<div class="card"><p class="lt-empty">This lesson is a review, so it has no tool of its own. Use the tools in the lessons you want to revise.</p></div>'; return; }
      if (pane.explore.querySelector("iframe")) return;
      pane.explore.innerHTML = `<iframe class="lt-frame" title="${esc(t[0])}" src="${t[1]}" style="height:900px"></iframe>`; act("tool");
      const f = pane.explore.firstChild; let n = 0;
      f.addEventListener("load", () => { let doc; try { doc = f.contentDocument; } catch (e) { return; } if (!doc || !doc.body) return;
        const count = () => { if (++n === 5) act("tool", true); }; ["pointerdown", "change", "keydown"].forEach((k) => doc.addEventListener(k, count, true));
        new ResizeObserver(() => { const h = doc.body.scrollHeight; if (h > 300) f.style.height = Math.min(h + 8, 2600) + "px"; }).observe(doc.body); });
    }
    function show(k, focus) {
      if (!pane[k]) k = "learn"; TABS.forEach(([t]) => { pane[t].hidden = t !== k; const b = bar.querySelector(`[data-k=${t}]`); b.setAttribute("aria-selected", t === k); b.tabIndex = t === k ? 0 : -1; if (t === k && focus) b.focus(); });
      if (k === "explore") openTool(); else if (k !== "watch" && yt && yt.contentWindow) yt.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":""}', "https://www.youtube-nocookie.com");
    }
    bar.addEventListener("click", (e) => { const b = e.target.closest("[data-k]"); if (b) show(b.dataset.k); });
    bar.addEventListener("keydown", (e) => { const i = TABS.findIndex(([k]) => bar.querySelector(`[data-k=${k}]`) === document.activeElement), j = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : -9; if (i < 0 || j === -9) return; e.preventDefault(); show(TABS[(j + 5) % 5][0], true); });
    // "Jump to quiz" and the homework link point at something inside a tab now.
    main.querySelectorAll("#jumpquiz,#hwgo").forEach((b) => b.addEventListener("click", () => show("assess"), true));
    const got = await api("/api/activity/lessons/" + l.id).catch(() => null); if (!got || !live()) return;
    info = got; if (info.section) head.querySelector("h1").insertAdjacentHTML("beforebegin", `<p class="eyebrow" style="margin:0">Chapter ${info.section.split(".")[0]} · ${esc(info.chapter)}</p>`);
    act("lesson"); paint(); if (!pane.explore.hidden) openTool();
  }

  // Course page: progress in the five textbook chapters, and what to revise.
  async function course(el, c) {
    if (!ON(c.title)) return; const d = await api("/api/activity/courses/" + c.id).catch(() => null), at = el.querySelector(".cp-stats"); if (!d || !d.chapters.length || !at || !at.isConnected) return;
    at.insertAdjacentHTML("afterend", `<section class="card"><h2 style="margin-top:0;font-size:1.1rem">Progress by textbook chapter</h2>${d.chapters.map((x) => { const p = x.total ? Math.round((100 * x.done) / x.total) : 0; return `<p style="margin:.7rem 0 .3rem;display:flex;justify-content:space-between;gap:1rem"><span>Chapter ${x.no}: ${esc(x.title)}</span><b>${x.done}/${x.total}</b></p><span class="bar" style="display:block" role="img" aria-label="${p}% finished"><span style="width:${p}%"></span></span>`; }).join("")}
      ${d.revise.length ? `<h3 style="margin:1.2rem 0 .3rem;font-size:1rem">Revise these topics</h3><ul style="margin:0;padding-left:1.2rem">${d.revise.map((r) => `<li><a href="/learn#/l/${r.id}">${esc(r.title)}</a> <span class="muted">${[r.quiz !== null && r.quiz < 80 ? `best quiz ${r.quiz}%` : "", r.firstTry !== null && r.firstTry < 60 ? `${r.firstTry}% right at the first try in the worksheets` : ""].filter(Boolean).join(", ")}</span></li>`).join("")}</ul>` : ""}</section>`);
  }
  window.LessonTabs = { lesson, course, toolFor };
})();
