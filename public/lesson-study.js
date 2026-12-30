// Study tools around a lesson: course contents on the left; objectives, files, notes, bookmark and progress on the right.
// On the course page: continue learning, search, bookmarks and quiz history. API: cloudflare/study.ts.
// Only for data courses (Excel, SQL, Power BI…) and Digital SAT Math Mastery. Every other course keeps its page as it was;
// to switch the tools on everywhere, make usesStudyTools return true.
(function () {
  const usesStudyTools = (title) => window.courseGroup(title) === "Data" || /^digital sat math/i.test(title);
  const when = (s) => { const d = new Date(String(s).replace(" ", "T") + "Z"); return isNaN(d) ? "" : d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }); };
  const wide = () => window.matchMedia("(min-width:1100px)").matches;
  const hasText = (l) => !!(l.hasContent || l.questionCount || l.fileKey || l.videoUrl);
  let outline = null; // the course contents, kept while the student moves between its lessons

  if (!document.getElementById("ls-css")) document.head.insertAdjacentHTML("beforeend", `<style id="ls-css">
    .ls-side .bar{display:block}.ls .sr-only{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.wrap.ls-on{max-width:1500px}.ls{display:block}.ls-mid{min-width:0}.ls-side{margin:0 0 1rem}.ls-side>summary{cursor:pointer;font-weight:700;padding:.7rem 1rem;border:1px solid var(--line);border-radius:14px;background:var(--surface)}
    .ls-side .in{padding:.6rem .2rem 0}.ls-list{list-style:none;margin:0;padding:0}.ls-list a,.ls-list span.off{display:flex;gap:.5rem;padding:.38rem .55rem;border-radius:10px;color:var(--ink);text-decoration:none;font-size:.92rem;line-height:1.35}
    .ls-list a:hover{background:var(--surface2)}.ls-list a[aria-current]{background:var(--chip);color:var(--chip-ink);font-weight:700}.ls-list .off{color:var(--muted)}
    .ls-tick{flex:none;width:18px;height:18px;margin-top:1px;border-radius:50%;border:2px solid var(--line);display:grid;place-items:center;font-size:.68rem;font-weight:800;color:#fff}.ls-tick.done{background:var(--ok);border-color:var(--ok);color:var(--surface)}
    .ls-unit>summary{cursor:pointer;font-weight:700;padding:.45rem .3rem;font-size:.95rem}.ls-unit>summary small{font-weight:500;color:var(--muted)}
    .ls-box{border-top:1px solid var(--line);padding:.8rem 0}.ls-box:first-child{border-top:0;padding-top:0}.ls-box h2{font-size:1rem;margin:0 0 .45rem}.ls-box ul{margin:0;padding-left:1.1rem;font-size:.93rem}.ls-box li{margin:.2rem 0}
    .ls-box textarea{min-height:8rem;font-size:.95rem}.ls-files a{overflow-wrap:anywhere}.ls-find{display:flex;gap:.5rem;margin:0}.ls-find input{flex:1;min-width:0}.ls-hit{display:block;padding:.55rem 0;border-top:1px solid var(--line);text-decoration:none;color:var(--ink)}.ls-hit b{color:var(--link)}
    .ls code{white-space:pre-wrap}.ls [data-formulas]{display:none}.ls-tools>.card{margin:0}.ls-tools{display:grid;gap:1rem;grid-template-columns:repeat(2,minmax(0,1fr));margin:0 0 1rem}.ls-resume{display:flex;gap:.6rem 1rem;align-items:center;justify-content:space-between;flex-wrap:wrap;grid-column:1/-1}
    @media(min-width:1100px){.ls{display:grid;grid-template-columns:270px minmax(0,1fr) 280px;gap:1.1rem;align-items:start}.ls-side{position:sticky;top:84px;max-height:calc(100vh - 100px);overflow:auto;margin:0;background:var(--surface);border:1px solid var(--line);border-radius:20px;padding:.9rem}
      .ls-side>summary{display:none}.ls-side .in{padding:0}.ls-left .in{padding-bottom:3.5rem}.ls-mid>.objectives{display:none}}
    @media(max-width:1099px){.ls-goals{display:none}}@media(max-width:700px){.ls-tools{grid-template-columns:minmax(0,1fr)}}</style>`);

  function contents(c, here) {
    const map = new Map(); c.lessons.forEach((l) => { const k = l.unitTitle || "Topics"; if (!map.has(k)) map.set(k, []); map.get(k).push(l); });
    return `<p style="margin:0 0 .4rem"><a href="#/c/${c.course.id}">← ${esc(c.course.title)}</a></p>${[...map].map(([name, ls]) => `<details class="ls-unit"${ls.some((l) => l.id === here) ? " open" : ""}><summary>${esc(name)} <small>${ls.filter((l) => l.completed).length}/${ls.length}</small></summary><ul class="ls-list">${ls.map((l) => {
      const tick = `<i class="ls-tick ${l.completed ? "done" : ""}" aria-hidden="true">${l.completed ? "✓" : ""}</i>`, body = `${tick}<span>${esc(l.title)}${l.completed ? '<span class="sr-only"> (finished)</span>' : ""}</span>`;
      return `<li>${hasText(l) || l.id === here ? `<a href="#/l/${l.id}"${l.id === here ? ' aria-current="page"' : ""}>${body}</a>` : `<span class="off" title="Coming soon">${body}</span>`}</li>`; }).join("")}</ul></details>`).join("")}`;
  }
  const history = (list, named) => list.length ? `<div class="tablewrap"><table><thead><tr>${named ? "<th>Lesson</th>" : ""}<th>Date</th><th>Right</th><th>Wrong</th><th>Score</th></tr></thead><tbody>${list.map((a) => `<tr>${named ? `<td><a href="/learn#/l/${a.lessonId}">${esc(a.title)}</a></td>` : ""}<td>${when(a.at)}</td><td>${a.correct}</td><td>${a.total - a.correct}</td><td>${a.score}%</td></tr>`).join("")}</tbody></table></div>` : '<p class="muted" style="margin:0">Your quiz scores will appear here.</p>';

  function progressBox(c) {
    const ls = c.lessons.filter(hasText), done = ls.filter((l) => l.completed).length, p = ls.length ? Math.round((100 * done) / ls.length) : 0;
    return `<h2>Course progress</h2><p style="margin:0 0 .35rem"><b>${p}%</b> <span class="muted">· ${done} of ${ls.length} open lessons finished</span></p><span class="bar" role="img" aria-label="${p}% finished"><span style="width:${p}%"></span></span>`;
  }

  async function lesson(main, d) {
    const l = d.lesson, on = usesStudyTools(l.courseTitle);
    main.classList.toggle("ls-on", on); if (!on) return;
    const box = document.createElement("div"), mid = document.createElement("div"), open = wide() ? " open" : "";
    box.className = "ls"; mid.className = "ls-mid"; mid.append(...main.childNodes);
    box.innerHTML = `<details class="ls-side ls-left"${open}><summary>Course contents</summary><nav class="in" aria-label="Course contents"><p class="muted">Loading…</p></nav></details><details class="ls-side ls-right"${open}><summary>Notes, files and progress</summary><div class="in"></div></details>`;
    box.insertBefore(mid, box.lastChild); main.append(box);
    const files = [...mid.querySelectorAll('#body a[href^="/course-files/"]')].filter((a, i, all) => all.findIndex((b) => b.href === a.href) === i);
    const goals = String(l.objectives || "").split("\n").filter((s) => s.trim()), right = box.querySelector(".ls-right .in");
    right.innerHTML = `${goals.length ? `<section class="ls-box ls-goals"><h2>Learning objectives</h2><ul>${goals.map((g) => `<li>${esc(g)}</li>`).join("")}</ul></section>` : ""}
      <section class="ls-box ls-files"><h2>Resources</h2>${files.length ? `<ul>${files.map((a) => `<li><a href="${esc(a.getAttribute("href"))}" download>${esc(a.textContent)}</a></li>`).join("")}</ul>` : '<p class="muted" style="margin:0">No files for this lesson.</p>'}</section>
      <section class="ls-box" data-notes><h2>My notes</h2><p class="muted" style="margin:0">Loading…</p></section><section class="ls-box" data-progress></section><section class="ls-box" data-history></section>`;
    const live = () => box.isConnected;
    try {
      if (!outline || outline.course.id !== l.courseId) outline = await api("/api/learn/courses/" + l.courseId);
      if (!live()) return;
      box.querySelector(".ls-left .in").innerHTML = contents(outline, l.id);
      const cur = box.querySelector(".ls-left [aria-current]"), side = box.querySelector(".ls-left"); if (cur && wide()) side.scrollTop = Math.max(0, cur.offsetTop - 160);
      right.querySelector("[data-progress]").innerHTML = progressBox(outline);
    } catch (e) { if (live()) box.querySelector(".ls-left .in").innerHTML = `<a href="#/c/${l.courseId}">Back to the course</a>`; }
    const notes = right.querySelector("[data-notes]");
    try {
      const s = await api("/api/study/lessons/" + l.id); if (!live()) return;
      right.querySelector("[data-history]").innerHTML = "<h2>My quiz tries</h2>" + history(s.attempts);
      if (!s.canSave) { notes.innerHTML = `<h2>My notes</h2><p class="muted" style="margin:0">${d.role === "admin" ? "Students write their own notes here. You can read them on the course's Curriculum page." : `<a href="/login?next=${encodeURIComponent("/learn" + location.hash)}">Log in</a> to keep notes and bookmarks.`}</p>`; return; }
      notes.innerHTML = `<h2><label for="ls-note">My notes</label></h2><textarea id="ls-note" maxlength="4000" placeholder="Write what you want to remember."></textarea><p class="hint" role="status" data-state>Saved with this lesson. Your teacher can read your notes.</p>${s.teacherNote ? `<p><b>From your teacher:</b> ${esc(s.teacherNote)}</p>` : ""}<button class="btn secondary small" type="button" data-mark></button>`;
      const ta = notes.querySelector("textarea"), state = notes.querySelector("[data-state]"), mark = notes.querySelector("[data-mark]"); let on = s.bookmarked, saved = s.note, timer = 0;
      ta.value = s.note;
      const save = async () => { clearTimeout(timer); const v = ta.value; if (v.trim() === saved.trim()) return; try { await api("/api/study/lessons/" + l.id, { json: { note: v } }); saved = v; state.textContent = "✓ Notes saved"; } catch (e) { state.textContent = "Not saved: " + e.message; } };
      ta.addEventListener("input", () => { state.textContent = "Saving…"; clearTimeout(timer); timer = setTimeout(save, 900); }); ta.addEventListener("blur", save);
      const paint = () => { mark.textContent = on ? "★ Bookmarked" : "☆ Bookmark this lesson"; mark.setAttribute("aria-pressed", on); }; paint();
      mark.addEventListener("click", async () => { mark.disabled = true; try { await api("/api/study/lessons/" + l.id, { json: { bookmarked: !on } }); on = !on; paint(); } catch (e) { toast(e.message, true); } mark.disabled = false; });
    } catch (e) { if (live()) notes.innerHTML = `<h2>My notes</h2><p class="muted" style="margin:0">Notes can't be opened right now.</p>`; }
  }

  // A finished quiz: tick the lesson in the contents and add the try, without loading the page again.
  function quizDone(l, r) {
    const row = outline && outline.lessons.find((x) => x.id === l.id), left = document.querySelector(".ls-left .in"), hist = document.querySelector(".ls-right [data-history]");
    if (row && r.score >= 80) row.completed = 1;
    if (row && left) { left.innerHTML = contents(outline, l.id); document.querySelector(".ls-right [data-progress]").innerHTML = progressBox(outline); }
    if (hist) api("/api/study/lessons/" + l.id).then((s) => { hist.innerHTML = "<h2>My quiz tries</h2>" + history(s.attempts); }).catch(() => {});
  }

  // A window made wider: the side panels have no open/close line there, so open them.
  if (window.matchMedia) window.matchMedia("(min-width:1100px)").addEventListener("change", (e) => { if (e.matches) document.querySelectorAll(".ls-side").forEach((x) => { x.open = true; }); });

  async function course(el, c) {
    el.classList.remove("ls-on"); outline = null;
    if (!usesStudyTools(c.title)) return;
    const box = document.createElement("section"); box.className = "ls-tools"; box.setAttribute("aria-label", "Study tools");
    box.innerHTML = `<div class="card"><h2 style="margin-top:0;font-size:1.1rem"><label for="ls-q">Search this course</label></h2><form class="ls-find" role="search"><input id="ls-q" type="search" maxlength="80" placeholder="${/sat/i.test(c.title) ? "Try: slope" : /power ?bi/i.test(c.title) ? "Try: star schema" : "Try: absolute reference"}"><button class="btn" type="submit">Search</button></form><div data-hits aria-live="polite"></div></div>`;
    const at = el.querySelector(".cp-stats"); if (at) at.after(box); else el.append(box);
    const hits = box.querySelector("[data-hits]");
    box.querySelector("form").addEventListener("submit", async (e) => {
      e.preventDefault(); const q = box.querySelector("input").value.trim(); if (q.length < 2) { hits.innerHTML = '<p class="muted">Type at least 2 letters.</p>'; return; }
      try { const { results } = await api(`/api/study/courses/${c.id}/search?q=${encodeURIComponent(q)}`);
        hits.innerHTML = results.length ? results.map((r) => `<a class="ls-hit" href="/learn#/l/${r.id}"><b>${esc(r.title)}</b><br><span class="muted">${esc(r.snippet)}</span></a>`).join("") : `<p class="muted">Nothing found for "${esc(q)}". Try one word.</p>`;
      } catch (err) { hits.innerHTML = `<p class="error">${esc(err.message)}</p>`; }
    });
    const s = await api("/api/study/courses/" + c.id).catch(() => null); if (!s || s.guest || !box.isConnected) return;
    if (s.courseWork) box.insertAdjacentHTML("afterbegin", `<div class="card ls-resume"><div><b>Course work</b><br><span class="muted">Your grade, assignments, projects, practice labs and certificate</span></div><div class="actions" style="margin:0"><a class="btn secondary" href="/course-work?c=${c.id}#labs">Practice labs</a><a class="btn" href="/course-work?c=${c.id}">My grade →</a></div></div>`);
    if (s.resume) box.insertAdjacentHTML("afterbegin", `<div class="card ls-resume"><div><p class="eyebrow" style="margin:0">${s.resume.started ? "CONTINUE LEARNING" : "START HERE"}</p><b>${esc(s.resume.title)}</b></div><a class="btn" href="/learn#/l/${s.resume.id}">${s.resume.started ? "Continue" : "Start"} →</a></div>`);
    box.insertAdjacentHTML("beforeend", `<div class="card"><h2 style="margin-top:0;font-size:1.1rem">Bookmarks</h2>${s.bookmarks.length ? `<ul class="ls-list">${s.bookmarks.map((b) => `<li><a href="/learn#/l/${b.id}">★ ${esc(b.title)}</a></li>`).join("")}</ul>` : '<p class="muted" style="margin:0">Bookmark a lesson to find it here.</p>'}</div>
      <details class="card" style="grid-column:1/-1"><summary style="cursor:pointer;font-weight:700">Quiz history (${s.attempts.length})</summary>${history(s.attempts, true)}</details>`);
  }
  window.LessonStudy = { lesson, course, quizDone, usesStudyTools };
})();
