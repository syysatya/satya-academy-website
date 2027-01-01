// Course cards and the course page, shared by the student portal (/portal) and the lessons site (/learn).
//   courseCard(course)                      -> card for a list of courses (course.lessons gives the numbers)
//   CoursePage.show(el, data, options)      -> draws the course page: numbers, progress and one card per unit
// Needs app.js (esc) and course-logo.js (courseArt).
(function () {
  // Share of the exam for each unit, in percent. Source: apcentral.collegeboard.org course pages, 2026-27 (multiple-choice section);
  // SAT: about 35, 35, 15, 15. 0 = in the course but not on the exam. A course that is not listed shows no exam share.
  const WEIGHTS = [
    [/^ap precalculus$/i, { 1: [30, 40], 2: [25, 40], 3: [30, 35], 4: 0 }],
    [/^ap calculus ab$/i, { 1: [10, 15], 2: [10, 15], 3: [5, 10], 4: [10, 15], 5: [15, 20], 6: [15, 20], 7: [5, 10], 8: [10, 15] }],
    [/^ap calculus bc$/i, { 1: [5, 10], 2: [5, 10], 3: [5, 10], 4: [5, 10], 5: [10, 15], 6: [15, 20], 7: [5, 10], 8: [5, 10], 9: [10, 15], 10: [15, 20] }],
    [/^sat math$/i, { 1: [35, 35], 2: [35, 35], 3: [15, 15], 4: [15, 15] }],
  ];
  const GOOD = { proficient: "Proficient", mastered: "Mastered" };
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const avg = (a) => (a.length ? Math.round(a.reduce((s, x) => s + x, 0) / a.length) : null);
  const best = (l) => (l.quizBest === null || l.quizBest === undefined ? null : Number(l.quizBest));
  const ready = (l) => !!(l.questionCount || l.hasContent || l.fileKey || l.videoUrl);

  function unitsOf(title, lessons) {
    const w = (WEIGHTS.find(([re]) => re.test(String(title || "").trim())) || [])[1], map = new Map();
    lessons.forEach((l) => { const k = l.unitTitle || "Topics"; if (!map.has(k)) map.set(k, []); map.get(k).push(l); });
    return [...map.entries()].map(([name, ls], i) => {
      const m = name.match(/^(unit|chapter)\s+(\d+)\s*[:.–-]?\s*/i), no = m ? Number(m[2]) : i + 1;
      const done = ls.filter((l) => l.completed).length, scores = ls.map(best).filter((x) => x !== null);
      return { i, name, no, kind: m ? m[1][0].toUpperCase() + m[1].slice(1).toLowerCase() : "", short: m ? name.slice(m[0].length) || name : name, lessons: ls, done, scores, avg: avg(scores),
        questions: ls.reduce((s, l) => s + (l.questionCount || 0), 0), ready: ls.some(ready), share: w && m ? w[no] : undefined,
        state: done === ls.length ? "done" : done || scores.length ? "doing" : "new" };
    });
  }
  const mid = (u) => (Array.isArray(u.share) ? (u.share[0] + u.share[1]) / 2 : 0);
  // How much is finished: by exam share when the course has one, otherwise by number of topics.
  function progress(units) {
    const weighted = units.some((u) => mid(u)), size = (u) => (weighted ? mid(u) : u.lessons.length), total = units.reduce((s, u) => s + size(u), 0) || 1;
    return { weighted, size, percent: Math.round((100 * units.reduce((s, u) => s + (size(u) * u.done) / u.lessons.length, 0)) / total) };
  }
  const word = (units) => (units.every((u) => u.kind === "Chapter") ? "chapter" : "unit");

  // Tabs above the course list. Order here is the order on the page; a tab shows only when the student has such a course.
  const GROUPS = [["AP", /^ap\b/i], ["Data", /\bexcel\b|power ?bi|\bsql\b|data (anal|scien)/i], ["SAT", /\b(sat|psat|act)\b/i], ["Coding", /python|coding|scratch|computer|web dev/i], ["School", /^/]];
  window.courseGroup = (title) => GROUPS.find(([, re]) => re.test(String(title || "").trim()))[0];
  window.courseGroups = (list) => ["AP", "SAT", "School", "Coding", "Data"].filter((g) => list.some((c) => window.courseGroup(c.title) === g));

  window.courseCard = function (c) {
    const units = unitsOf(c.title, c.lessons || []), covered = units.filter((u) => u.state === "done").length;
    // Right answers, counted from the best try at each quiz taken.
    const taken = (c.lessons || []).filter((l) => l.questionCount && best(l) !== null), asked = taken.reduce((s, l) => s + l.questionCount, 0), right = taken.reduce((s, l) => s + Math.round((best(l) * l.questionCount) / 100), 0);
    const p = c.lessonsTotal ? Math.round((100 * c.lessonsDone) / c.lessonsTotal) : 0;
    return `<button class="card ccard cp-card" data-open="${c.id}" type="button"><span class="cp-banner">${courseArt(c.title)}</span>
      <span class="body"><strong class="cp-name">${esc(c.title)}</strong><span class="muted">${units.length ? `${plural(units.length, word(units))} · ${plural(c.lessonsTotal, "topic")}` : "Lessons coming soon"}</span>
      <span class="cp-nums" title="From your best try at each quiz"><span><small>Accuracy</small><b>${asked ? Math.round((100 * right) / asked) + "%" : "–"}</b></span><span><small>Correct</small><b>${asked ? `${right}/${asked}` : "–"}</b></span></span>
      <span class="cp-foot"><small>${units.length && word(units) === "chapter" ? "Chapters" : "Units"} covered</small><b>${covered}/${units.length}</b></span>
      <span class="bar" role="img" aria-label="${p}% of topics finished"><span style="width:${p}%"></span></span></span></button>`;
  };

  const STATE = { new: ["Not started", ""], doing: ["In progress", "warn"], done: ["Finished", "ok"] };
  const SORTS = { order: ["In order", (u) => u.i], share: ["Exam share", (u) => -mid(u)], progress: ["Progress", (u) => -u.done / u.lessons.length], name: ["Name", null] };
  const view = { id: 0, sort: "order", flip: false, open: new Set() }; // kept while the page is redrawn

  // Interactive worksheets of a topic, opened straight from the course page (cloudflare/sheet-state.ts, courseSheets).
  const SHEET = { notes: "Class notes", practice: "Practice", homework: "Homework" };
  const sheetsRow = (l) => (!l.sheets || !l.sheets.length || l.locked ? "" : `<span class="cp-sheets" role="group" aria-label="Worksheets">${l.sheets.map((s) => { const name = esc(SHEET[s.kind] || "Worksheet");
    return s.token ? `<a class="chip${s.done ? " ok" : ""}" href="/learn-sheet?t=${s.token}" title="${esc(s.title)}">${s.done ? "✓" : "✏️"} ${name}</a>` : `<span class="chip" title="Opens when you finish the worksheet before it, or when your teacher unlocks it">🔒 ${name}</span>`; }).join("")}</span>`);
  function topic(l, o) {
    const b = best(l), link = `/learn#/l/${l.id}`, bits = [l.questionCount ? `${l.questionCount}-question quiz` : ready(l) ? "Lesson" : "Coming soon"];
    if (b !== null) bits.push(`best ${b}%`);
    if (l.published === 0) bits.push("hidden from students");
    const chip = l.locked ? '<span class="chip">🔒 Locked</span>' : l.completed ? `<span class="chip ok">✓ ${GOOD[l.mastery] || "Done"}</span>` : b !== null ? '<span class="chip warn">80% needed</span>' : "";
    return `<li class="cp-topic${l.locked ? " locked" : ""}" id="lesson-${l.id}"><span class="cp-dot ${l.completed ? "done" : b !== null ? "doing" : ""}" aria-hidden="true"></span>
      <div class="main">${l.locked ? `<strong title="Opens when you finish the lesson before it">${esc(l.title)}</strong>` : `<a href="${link}">${esc(l.title)}</a>`}
        <span class="muted">${bits.join(" · ")}${!l.locked && l.fileKey ? ` · <a href="${fileUrl(l.fileKey)}" target="_blank" rel="noopener">Notes</a>` : ""}${!l.locked && l.videoUrl ? ` · <a href="${esc(l.videoUrl)}" target="_blank" rel="noopener noreferrer">Video</a>` : ""}</span>${sheetsRow(l)}</div>
      ${chip}${o.onDone && !l.questionCount && !l.locked ? `<button class="btn secondary small" type="button" data-done="${l.id}" data-state="${l.completed ? 1 : 0}">${l.completed ? "Undo" : "Mark as done"}</button>` : ""}</li>`;
  }
  function unitCard(u, o, isNext, tag) {
    const open = view.open.has(u.name), next = u.lessons.find((l) => !l.locked && !l.completed && ready(l)) || u.lessons.find((l) => !l.locked && ready(l));
    const [label, tone] = STATE[u.state], s = u.share, range = Array.isArray(s) ? (s[0] === s[1] ? `About ${s[0]}%` : `${s[0]}–${s[1]}%`) : "";
    return `<li class="cp-unit ${u.state}${isNext ? " next" : ""}"><span class="cp-no" aria-hidden="true">${u.state === "done" ? "✓" : String(u.no).padStart(2, "0")}</span>
      <section class="card cp-box"><div class="cp-row"><div class="cp-what"><div class="cp-chips">${tag ? `<span class="chip">${tag}</span>` : ""}<span class="chip ${tone}">${u.ready ? label : "Coming soon"}</span>${s === 0 ? '<span class="chip">Not on the exam</span>' : ""}</div>
        <h3>${u.kind ? `${u.kind} ${u.no} · ` : ""}${esc(u.short)}</h3>
        <button class="cp-toggle" type="button" data-unit="${u.i}" aria-expanded="${open}" aria-controls="cp-u${u.i}">${plural(u.lessons.length, "topic")}${u.questions ? ` · ${plural(u.questions, "question")}` : ""} <span aria-hidden="true">▾</span></button></div>
        ${range ? `<div class="cp-share"><small>Of exam</small><b>${range}</b><span class="cp-range" aria-hidden="true"><i style="left:${s[0] * 2}%;width:${Math.max(4, (s[1] - s[0]) * 2)}%"></i></span></div>` : ""}
        <div class="cp-best"><b>${u.avg === null ? "–" : u.avg + "%"}</b><small>Average</small></div>
        ${next ? `<a class="btn${isNext ? "" : " secondary"}" href="/learn#/l/${next.id}" aria-label="${u.state === "done" ? "Review" : u.state === "doing" ? "Continue" : "Start"} ${esc(u.name)}">${u.state === "done" ? "Review" : u.state === "doing" ? "Continue" : "Start"} <span aria-hidden="true">→</span></a>` : `<span class="cp-nobtn"></span>`}</div>
        <div class="cp-topics" id="cp-u${u.i}"${open ? "" : " hidden"}>${u.description ? `<p class="muted">${esc(u.description)}</p>` : ""}<ul>${u.lessons.map((l) => topic(l, o)).join("")}</ul></div></section></li>`;
  }

  window.CoursePage = {
    unitsOf, progress, // also used by the tests
    // data: { course, lessons, units? }; options: { back:[href,text], note, after, onDone(lessonId, completed), focus: lessonId }
    show(el, data, o) {
      o = o || {};
      const c = data.course, lessons = data.lessons.map((l) => Object.assign({}, l, { quizBest: l.quizBest !== undefined ? l.quizBest : l.mastery ? l.bestScore : null }));
      const units = unitsOf(c.title, lessons), p = progress(units), scores = units.flatMap((u) => u.scores), done = lessons.filter((l) => l.completed).length;
      (data.units || []).forEach((d) => { const u = units.find((x) => x.name === d.title); if (u) u.description = d.description; });
      if (view.id !== c.id) Object.assign(view, { id: c.id, sort: "order", flip: false, open: new Set() });
      const focus = units.find((u) => u.lessons.some((l) => l.id === o.focus)); if (focus) view.open.add(focus.name);
      const next = units.find((u) => u.state === "doing" && u.ready) || units.find((u) => u.state === "new" && u.ready), tag = (String(c.title).match(/^(AP|SAT)\b/) || [])[1] || "";
      const w = word(units), sorts = Object.keys(SORTS).filter((k) => k !== "share" || p.weighted);
      el.innerHTML = `${o.back ? `<a class="back cp-back" href="${o.back[0]}">← ${esc(o.back[1])}</a>` : ""}${o.note || ""}
        <header class="cp-hero"><div class="cp-art" aria-hidden="true">${courseArt(c.title, true)}</div>
          <p class="eyebrow">${esc([tag || c.grade || "Course", units.length ? plural(units.length, w) : ""].filter(Boolean).join(" · "))}</p><h1>${esc(c.title)}</h1>${c.description ? `<p class="cp-desc muted">${esc(c.description)}</p>` : ""}</header>
        <section class="card cp-stats" aria-label="Your progress"><div><small>Quizzes taken</small><b class="n1">${scores.length}</b></div><div><small>Average score</small><b class="n2">${scores.length ? avg(scores) + "%" : "–"}</b></div><div><small>Best score</small><b class="n3">${scores.length ? Math.max(...scores) + "%" : "–"}</b></div>
          <div class="cp-prog"><p><small>${p.weighted ? "Share of the exam you have finished" : "Topics finished"}</small><b>${p.weighted ? p.percent + "%" : `${done}/${lessons.length}`}</b></p>
            <div class="cp-segs">${units.filter((u) => p.size(u)).map((u) => `<span class="${u.state}" style="flex-grow:${p.size(u)}" title="${esc(u.name)}: ${STATE[u.state][0].toLowerCase()}"></span>`).join("")}</div>
            <p class="cp-key"><span class="done">Finished</span><span class="doing">In progress</span><span class="new">Not started</span></p></div></section>
        ${units.length ? `<div class="cp-bar"><h2>${w === "chapter" ? "Chapters" : "Units"} <span class="chip">${units.length}</span></h2>${units.length > 1 ? `<div class="cp-sort" role="group" aria-label="Sort"><span>${sorts.map((k) => `<button type="button" data-sort="${k}">${SORTS[k][0]}</button>`).join("")}</span><button type="button" data-flip aria-label="Reverse the order" title="Reverse the order">⇅</button></div>` : ""}</div>
        <ol class="cp-units"></ol>` : '<div class="card empty"><h3>Lessons are coming soon</h3><p>Your teacher is preparing this course.</p></div>'}${o.after || ""}`;
      if (window.LessonStudy) LessonStudy.course(el, c);
      if (window.LessonTabs) LessonTabs.course(el, c);
      if (window.SatInsights) SatInsights.course(el, c);
      const list = el.querySelector(".cp-units"); if (!list) return;
      const draw = () => {
        const by = SORTS[view.sort][1], us = units.slice().sort((a, b) => (by ? by(a) - by(b) : a.short.localeCompare(b.short)) || a.i - b.i);
        if (view.flip) us.reverse();
        list.innerHTML = us.map((u) => unitCard(u, o, u === next, tag)).join("");
        el.querySelectorAll("[data-sort]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.sort === view.sort));
      };
      draw();
      el.querySelectorAll("[data-sort]").forEach((b) => b.addEventListener("click", () => { view.sort = b.dataset.sort; view.flip = false; draw(); }));
      const flip = el.querySelector("[data-flip]"); if (flip) flip.addEventListener("click", () => { view.flip = !view.flip; draw(); });
      list.addEventListener("click", (e) => {
        const t = e.target.closest("[data-unit]"), d = e.target.closest("[data-done]");
        if (t) { const u = units[Number(t.dataset.unit)], on = !view.open.has(u.name); if (on) view.open.add(u.name); else view.open.delete(u.name); t.setAttribute("aria-expanded", on); document.getElementById("cp-u" + u.i).hidden = !on; }
        if (d) { d.disabled = true; Promise.resolve(o.onDone(Number(d.dataset.done), d.dataset.state !== "1")).catch(() => { d.disabled = false; }); }
      });
      const row = o.focus && document.getElementById("lesson-" + o.focus); if (row) { row.scrollIntoView({ block: "center" }); row.classList.add("flash"); }
    },
  };
})();
