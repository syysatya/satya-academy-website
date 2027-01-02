// The dashboard a learner sees after logging in, at /learn (data: learnerHome in cloudflare/learn.ts).
const LearnHome = (() => {
  const GOALS = [5, 10, 20], KEY = "sa-daily-goal";
  const goal = () => { try { const g = Number(localStorage.getItem(KEY)); return GOALS.includes(g) ? g : 10; } catch (e) { return 10; } };
  const since = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.toISOString().slice(0, 19).replace("T", " "); };
  const hello = () => { const h = new Date().getHours(); return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; };
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const ring = (n, g) => { const c = 2 * Math.PI * 34, on = Math.min(1, n / g) * c; return `<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34"/>${on ? `<circle class="on" cx="40" cy="40" r="34" stroke-dasharray="${on} ${c}" transform="rotate(-90 40 40)"/>` : ""}</svg>`; };
  const goalHtml = (n) => { const g = goal(), left = g - n; return `<div class="lh-ring">${ring(n, g)}<div><b>${n}</b><span>of ${g}</span></div></div>
    <div><h2>Today's goal</h2><p>${left > 0 ? `${plural(left, "more question")} to go` : "Goal reached. Well done!"}</p><div class="chips" role="group" aria-label="Questions a day">${GOALS.map((x) => `<button type="button" data-goal="${x}" aria-pressed="${x === g}">${x}</button>`).join("")}</div></div>`; };
  const course = (c) => `<a class="card lh-course" href="#/c/${c.id}"><div class="lh-art">${courseArt(c.title)}</div><div class="lh-body"><h3>${esc(c.title)}</h3><p class="muted">${[c.units ? plural(c.units, "unit") : "", plural(c.topics, "topic")].filter(Boolean).join(" · ")}</p>
    ${c.answered ? `<div class="lh-nums"><div><span>Accuracy</span><b>${Math.round(100 * c.correct / c.answered)}%</b></div><div><span>Correct</span><b>${c.correct}/${c.answered}</b></div></div>` : '<p class="lh-new">Not started yet</p>'}
    <div class="lh-bar" aria-hidden="true"><i style="width:${c.total ? 100 * c.done / c.total : 0}%"></i></div><p class="lh-foot">${c.total ? `<span>Quizzes passed</span><b>${c.done}/${c.total}</b>` : "<span>Lessons only, quizzes coming</span>"}</p></div></a>`;
  const byUse = (a, b) => (b.tried > 0) - (a.tried > 0) || b.tried - a.tried;
  const tabs = (on) => [["#/", "Dashboard"], ["#/courses", "Courses"], ["/quiz", "Quiz builder"], ["/tools/", "Math Tools"]].map(([h, t]) => `<a href="${h}"${t === on ? ' aria-current="page"' : ""}>${t}</a>`).join("");
  async function show(main, all) {
    const d = await api("/api/learn/home?since=" + encodeURIComponent(since())), list = d.courses.slice().sort(byUse), n = d.next, seen = d.weak.length + d.strong;
    document.title = (all ? "Courses" : "Dashboard") + " | Satya Academy"; $("#crumbs").innerHTML = tabs(all ? "Courses" : "Dashboard");
    if (all) { main.innerHTML = `<h1>Courses</h1><p class="muted">All free. Your scores and progress are saved.</p><div class="lh-grid">${list.map(course).join("")}</div>`; return; }
    main.innerHTML = `<h1>${hello()}, ${esc(d.name.split(" ")[0])}</h1><p class="muted lh-sub">${seen ? "A few questions every day add up." : "Welcome! Pick a course and try your first quiz."}</p>
    <div class="lh-top"><section class="card lh-next">${n ? `<div class="lh-logo">${courseLogo(n.course)}</div><div class="lh-main"><h2>${n.again ? "Finish this topic" : "Your next topic"}</h2><p class="lh-title">${esc(n.title)}</p><p class="muted">${esc([n.course, n.unit].filter(Boolean).join(" · "))}</p></div><a class="btn" href="#/l/${n.id}">Continue</a>`
      : `<div class="lh-main"><h2>${seen ? "Course finished" : "Start here"}</h2><p class="lh-title">${seen ? "You passed every topic. Choose your next course." : "Choose your first course"}</p></div><a class="btn" href="#/courses">See courses</a>`}</section>
      <section class="card lh-goal" id="goal">${goalHtml(d.today)}</section></div>
    ${seen ? `<section class="card lh-weak"><div class="lh-weakhead"><div><h2>${d.weak.length ? `${plural(d.weak.length, "topic")} to improve` : "No weak topics"}</h2><p class="muted">${d.weak.length ? "Your last quiz on these was below 80%. Read the lesson again, then retry." : "Every quiz you took is at 80% or more. Keep going!"}</p></div>
      <div class="lh-meter"><div class="lh-bar" aria-hidden="true"><i style="width:${100 * d.strong / seen}%"></i></div><p class="muted">${d.strong} of ${plural(seen, "topic")} tried ${d.strong === 1 ? "is" : "are"} strong</p></div></div>
      ${d.weak.slice(0, 3).map((w) => `<a class="lh-row" href="#/l/${w.id}"><span><b>${esc(w.title)}</b><span class="muted">${esc(w.course)}</span></span><span class="chip ${w.score < 50 ? "bad" : "warn"}">${w.score}%</span></a>`).join("")}</section>` : ""}
    <div class="lh-two"><section class="card"><h2>Build a quiz</h2><p class="muted">Choose the skills and the length.${d.quizzes ? ` You have built ${d.quizzes}.` : ""}</p><a class="btn secondary small" href="/quiz">Build a quiz</a></section>
      ${d.web ? '<section class="card"><h2>Learn with a teacher</h2><p class="muted">The first 30-minute class is free.</p><a class="btn secondary small" href="/#contact">Book a free trial</a></section>' : '<section class="card"><h2>Your classes</h2><p class="muted">Homework, schedule and learning plan.</p><a class="btn secondary small" href="/portal">Open my portal</a></section>'}</div>
    <div class="lh-head"><h2>Your courses</h2>${list.length > 4 ? '<a href="#/courses">All courses</a>' : ""}</div><div class="lh-grid">${list.slice(0, 4).map(course).join("") || '<p class="muted">New courses are on the way.</p>'}</div>`;
    $("#goal").addEventListener("click", (e) => { const b = e.target.closest("[data-goal]"); if (!b) return; try { localStorage.setItem(KEY, b.dataset.goal); } catch (x) { /* kept for this page only */ } $("#goal").innerHTML = goalHtml(d.today); $(`[data-goal="${b.dataset.goal}"]`).focus(); });
  }
  return { show };
})();
