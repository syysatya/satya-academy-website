// Course work page (/course-work?c=<course>): grade, graded work, practice labs and certificate for students; class list, marking and lab reviews for staff.
// APIs: cloudflare/course-work.ts and cloudflare/labs.ts. The views are chosen by the part after #.
(function () {
  const q = new URLSearchParams(location.search), CID = Number(q.get("c")) || 0, STAFF = q.get("staff") === "1" ? "staff=1" : "";
  const url = (p, extra) => { const s = [STAFF, extra].filter(Boolean).join("&"); return p + (s ? "?" + s : ""); };
  const main = $("#main"), PART = { quiz: "Lesson quizzes", assignment: "Practical assignments", project: "Unit projects", midterm: "Mid-course assessment", capstone: "Capstone project", final: "Final examination and viva" };
  const LAB = { dax: "DAX Practice Lab", m: "Power Query Practice Lab" }, LEVEL = { easy: "Easy", medium: "Medium", hard: "Hard" };
  const day = (s) => { const d = new Date(String(s).replace(" ", "T") + (/T|Z/.test(s) ? "" : "Z")); return isNaN(d) ? "" : d.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }); };
  const p1 = (x) => (x === null || x === undefined ? "–" : x + "%"), staffRole = () => S.role && S.role !== "student", md = (s) => `<div class="rich">${lessonHtml(s)}</div>`;
  const S = { role: "", data: null, labs: null, lab: "dax", cat: "", level: "", open: null };
  const busy = async (btn, fn) => { if (btn) btn.disabled = true; try { await fn(); } catch (e) { if (e.code === "login_required") return login(); toast(e.message, true); } finally { if (btn && btn.isConnected) btn.disabled = false; } };
  const login = () => { location.href = "/login?next=" + encodeURIComponent(location.pathname + location.search + location.hash); };
  const loading = () => { main.innerHTML = '<p class="muted" role="status">Loading…</p>'; };
  const problem = (e) => { if (e.code === "login_required") return login(); main.innerHTML = `<div class="card empty"><h3>This page could not be opened</h3><p>${esc(e.message)}</p><p><button class="btn" type="button" id="again">Try again</button></p></div>`; $("#again").addEventListener("click", route); };

  function head(tab) {
    const tabs = staffRole() ? [["class", "Students"], ["reviews", "Lab reviews"], ["labs", "Labs"], ["items", "Assessments"]] : [["grade", "My grade"], ["work", "Assignments and projects"], ["labs", "Practice labs"]];
    return `<p class="muted" style="margin:0"><a href="${S.role === "admin" ? "/teacher#courses/" + CID : S.role === "teacher" ? "/teach" : "/learn#/c/" + CID}">← ${esc(S.data.course.title)}</a></p><h1>Course work</h1>
      <nav class="tabs" aria-label="Course work">${tabs.map(([k, l]) => `<button type="button" data-tab="${k}" aria-selected="${k === tab}">${l}</button>`).join("")}</nav>`;
  }
  const wireTabs = () => { const on = main.querySelector("[data-tab][aria-selected=true]"), bar = on && on.parentElement; if (bar) bar.scrollLeft = on.offsetLeft - 60; main.querySelectorAll("[data-tab]").forEach((b) => b.addEventListener("click", () => { location.hash = b.dataset.tab; })); };

  // ---------- grade ----------
  function gradeHtml(d, staff) {
    const g = d.grade, a = d.attendance, cert = d.certificate;
    const seen = a.typed !== null ? "entered by your teacher" : a.held ? `${a.held - a.missed} of ${a.held} classes` : "no classes recorded yet";
    return `${cert ? `<div class="card" style="border-color:var(--ok)"><p class="eyebrow">CERTIFICATE</p><h2 style="margin:.1rem 0 .4rem">${esc(cert.classification)}</h2><p>Issued on ${day(cert.issuedAt)}. Number ${esc(cert.code)}.</p><a class="btn" href="/certificate?no=${esc(cert.code)}">Open the certificate</a></div>` : ""}
      <div class="cw-two"><section class="card"><h2 style="margin-top:0">Score so far</h2><p class="cw-big">${p1(g.soFar)}</p><p class="muted" style="margin:0">${g.soFar === null ? "The score appears after the first quiz or marked work." : `Only quizzes taken and marked work count here. For the certificate, missing work counts as 0: that is ${g.score}% today.`}</p></section>
      <section class="card"><h2 style="margin-top:0">Certificate</h2><ul class="cw-checks">${g.checks.map((c) => `<li><i style="color:var(${c.ok ? "--ok" : "--muted"})" aria-hidden="true">${c.ok ? "✓" : "○"}</i><span>${esc(c.text)}<span class="hint" style="display:block;margin:0">${c.ok ? "Done" : "Not yet"}${c.key === "attendance" ? ` · ${a.participationOk ? "equal participation approved" : a.percent === null ? "no classes recorded yet" : `${a.percent}% (${seen})`}` : ""}</span></span></li>`).join("")}</ul>
        <p class="hint">Pass from ${d.rules.pass}%, Merit from ${d.rules.merit}%, Distinction from ${d.rules.distinction}%. This is a Satya Academy course certificate, not a Microsoft certification.</p></section></div>
      <section class="card" style="margin-top:1rem"><h2 style="margin-top:0">Parts of the grade</h2><div class="cw-parts">${g.parts.map((x) => `<div class="cw-part"><span><strong>${PART[x.part]}</strong><br><span class="muted">${x.weight}% of the grade · ${x.done} of ${x.count} ${x.part === "quiz" ? "taken" : "marked"}</span></span><span class="bar" role="img" aria-label="${x.percent === null ? "No result yet" : x.percent + "%"}"><span style="width:${x.percent || 0}%"></span></span><span class="pc">${p1(x.percent)}</span></div>`).join("")}</div></section>`;
  }
  const chip = (w) => !w.mine ? (w.open ? '<span class="chip">To do</span>' : '<span class="chip">Not open yet</span>') : w.mine.gradedAt ? `<span class="chip ok">${w.mine.score} / ${w.maxScore}</span>` : '<span class="chip warn">Handed in</span>';
  const rubric = (r) => r.length ? `<h3>How it is marked</h3><div class="tablewrap"><table><thead><tr><th>Points</th><th>What counts</th></tr></thead><tbody>${r.map((x) => `<tr><td>${x.points}</td><td>${esc(x.criterion)}</td></tr>`).join("")}</tbody></table></div>` : "";
  const mine = (w, file) => `${w.mine.answer ? `<h3>Answer</h3><p class="pre">${esc(w.mine.answer)}</p>` : ""}${w.mine.fileKey ? `<p><a href="${file}" target="_blank" rel="noopener">Open ${esc(w.mine.fileName || "the file")}</a></p>` : ""}`;

  function workView() {
    const by = new Map(); S.data.work.forEach((w) => { if (!by.has(w.component)) by.set(w.component, []); by.get(w.component).push(w); });
    main.innerHTML = head("work") + (S.data.work.length ? [...by].map(([k, ws]) => `<h2>${PART[k]}</h2>${ws.map((w) => {
      const done = w.mine && w.mine.gradedAt;
      return `<details class="card cw-item" id="w-${w.id}"${S.open === w.id ? " open" : ""}><summary><strong>${esc(w.title)}</strong>${chip(w)}</summary>
        <p class="muted">${esc(w.unitTitle)} · ${w.maxScore} points${w.dueDate ? " · due " + esc(w.dueDate) : ""}${w.required ? "" : " · optional"}</p>
        ${!w.open && !w.mine ? "<p>Your teacher opens this assessment at the agreed time.</p>" : `${w.instructions ? `<p class="pre">${esc(w.instructions)}</p>` : ""}${rubric(w.rubric)}`}
        ${done ? `<div class="verdict ok">Marked: ${w.mine.score} of ${w.maxScore}</div>${w.mine.feedback ? `<h3>Feedback from your teacher</h3><p class="pre">${esc(w.mine.feedback)}</p>` : ""}${mine(w, fileUrl(w.mine.fileKey))}` : w.open ? `<form data-hand="${w.id}"><label for="a-${w.id}">Your answer, or a link to your files</label><textarea id="a-${w.id}" maxlength="10000">${esc(w.mine ? w.mine.answer : "")}</textarea>
          <label for="f-${w.id}">File: .pbix, .xlsx, .csv, .pdf or a picture, up to 25 MB</label><input id="f-${w.id}" type="file" accept=".pbix,.xlsx,.csv,.pdf,.png,.jpg,.jpeg,.webp">${w.mine && w.mine.fileKey ? `<p class="hint">Attached now: <a href="${fileUrl(w.mine.fileKey)}" target="_blank" rel="noopener">${esc(w.mine.fileName)}</a>. A new file replaces it.</p>` : ""}
          <div class="actions"><button class="btn" type="submit">${w.mine ? "Hand in again" : "Hand in"}</button></div></form>` : ""}</details>`; }).join("")}`).join("") : '<div class="card empty"><h3>No graded work yet</h3><p>Your teacher will add it soon.</p></div>');
    wireTabs();
    main.querySelectorAll("[data-hand]").forEach((f) => f.addEventListener("submit", (e) => { e.preventDefault(); const id = Number(f.dataset.hand), file = $("#f-" + id).files[0];
      if (file && file.size > 25 * 1024 * 1024) return toast("The file is larger than 25 MB. Remove data you do not need, or share a link.", true);
      busy(e.submitter, async () => { const form = new FormData(); form.append("answer", $("#a-" + id).value); if (file) form.append("file", file); await api(`/api/student/assignments/${id}/submit`, { form }); toast("Handed in"); S.open = id; await load(); workView(); }); }));
  }

  // ---------- labs ----------
  const labChip = (c) => c.review === "approved" ? '<span class="chip ok">Approved</span>' : c.review === "redo" ? '<span class="chip bad">Please improve</span>' : c.review ? (c.resultOk ? '<span class="chip ok">Result correct</span>' : '<span class="chip warn">Result not correct yet</span>') : "";
  async function labsView() {
    loading(); if (!S.labs) S.labs = (await api(url("/api/labs/" + CID))).challenges;
    const all = S.labs.filter((c) => c.lab === S.lab), cats = [...new Set(all.map((c) => c.category))]; if (!cats.includes(S.cat)) S.cat = "";
    const list = all.filter((c) => (!S.cat || c.category === S.cat) && (!S.level || c.difficulty === S.level)), solved = all.filter((c) => c.review === "approved" || c.resultOk).length;
    main.innerHTML = head("labs") + `<div class="cw-two" style="margin-bottom:1rem">${Object.keys(LAB).map((k) => { const n = S.labs.filter((c) => c.lab === k).length; return `<button type="button" class="card" data-lab="${k}" aria-pressed="${S.lab === k}" style="text-align:left;font:inherit;color:inherit;cursor:pointer${S.lab === k ? ";border-color:var(--btn);box-shadow:0 0 0 1px var(--btn)" : ""}"><strong>${LAB[k]}</strong><br><span class="muted">${n} challenge${n === 1 ? "" : "s"}</span></button>`; }).join("")}</div>
      <div class="card"><h2 style="margin-top:0">How it works</h2><p>This website does not run DAX or M. Write and run your code in Power BI Desktop with the course dataset. Then paste the code here and type the one number the checkpoint asks for. The number is checked at once, the model solution opens, and your teacher reviews your code.</p><p style="margin:0"><a href="/course-files/power-bi/godavari-retail.xlsx" download>Dataset (.xlsx)</a> · <a href="/course-files/power-bi/orders-messy.csv" download>Messy orders (.csv)</a> · <a href="/course-files/power-bi/budget-wide.csv" download>Budget (.csv)</a>. Lesson 1.4 shows how to build the model.</p></div>
      ${all.length ? `<div class="cw-filter"><label>Category <select id="fcat"><option value="">All</option>${cats.map((c) => `<option${c === S.cat ? " selected" : ""}>${esc(c)}</option>`).join("")}</select></label><label>Level <select id="flev"><option value="">All</option>${Object.entries(LEVEL).map(([k, l]) => `<option value="${k}"${k === S.level ? " selected" : ""}>${l}</option>`).join("")}</select></label></div>
      ${staffRole() ? "" : `<p class="muted">${solved} of ${all.length} solved</p>`}
      ${cats.filter((c) => list.some((x) => x.category === c)).map((c) => `<section class="card"><h2 style="margin-top:0">${esc(c)}</h2>${list.filter((x) => x.category === c).map((x) => `<a class="lab-row" href="#lab/${x.id}"><code>${esc(x.code)}</code><strong>${esc(x.title)}</strong><span class="muted">${LEVEL[x.difficulty]}</span>${labChip(x)}</a>`).join("")}</section>`).join("") || '<div class="card empty"><p>No challenge fits these filters.</p></div>'}` : '<div class="card empty"><h3>No challenges yet</h3><p>They will appear here soon.</p></div>'}`;
    wireTabs(); main.querySelectorAll("[data-lab]").forEach((b) => b.addEventListener("click", () => { S.lab = b.dataset.lab; S.cat = ""; labsView(); }));
    if ($("#fcat")) { $("#fcat").addEventListener("change", (e) => { S.cat = e.target.value; labsView(); }); $("#flev").addEventListener("change", (e) => { S.level = e.target.value; labsView(); }); }
  }
  async function labView(id, note) {
    if (!note) loading(); const d = await api(url("/api/labs/challenges/" + id)), c = d.challenge, last = d.tries[0]; S.lab = c.lab;
    main.innerHTML = `<p class="muted" style="margin:0"><a href="#labs">← ${LAB[c.lab]}</a></p><h1>${esc(c.title)}</h1><p><span class="chip">${esc(c.code)}</span> <span class="chip">${esc(c.category)}</span> <span class="chip">${LEVEL[c.difficulty]}</span></p>
      <section class="card">${md(c.problem)}<p><a class="btn secondary small" href="${esc(c.dataset)}" download>Download the dataset</a></p><h2>Expected output</h2>${md(c.expected)}
        ${c.hints.map((h, i) => `<details><summary style="cursor:pointer;font-weight:600">Hint ${i + 1}</summary>${md(h)}</details>`).join("")}
        <h2>What counts as a good solution</h2><ul>${c.criteria.map((x) => `<li>${inlineHtml(x)}</li>`).join("")}</ul></section>
      ${d.role === "student" ? `<section class="card" id="answer"><h2 style="margin-top:0">Your answer</h2>${last ? `<div class="verdict ${last.resultOk ? "ok" : "bad"}" role="status">${last.resultOk ? "Your result is correct." : `${esc(last.result)} is not the expected result. Compare your code with the solution below, then try again.`} ${last.review === "approved" ? "Your teacher approved the code." : last.review === "redo" ? "Your teacher asks you to improve the code." : "Your teacher will review the code."}</div>${last.feedback ? `<h3>From your teacher</h3><p class="pre">${esc(last.feedback)}</p>` : ""}` : ""}
        <form id="labform"><label for="code">Your ${c.lab === "dax" ? "DAX" : "M"} code</label><textarea id="code" class="code" maxlength="6000" spellcheck="false" autocapitalize="off" required>${esc(last ? last.code : "")}</textarea>
        <label for="res">Checkpoint</label>${md(c.checkpoint)}<input id="res" inputmode="decimal" autocomplete="off" maxlength="60" required placeholder="One number, for example 12450.75" style="max-width:20rem">
        <div class="actions"><button class="btn" type="submit">${last ? "Hand in again" : "Check my result"}</button></div></form>
        ${d.tries.length > 1 ? `<p class="hint">${d.tries.length} tries so far.</p>` : ""}</section>` : ""}
      ${d.solution ? `<section class="card"><h2 style="margin-top:0">Model solution</h2><pre class="code" tabindex="0">${esc(d.solution.code)}</pre>${d.role === "staff" ? `<p>Checkpoint: ${inlineHtml(c.checkpoint)}<br><strong>${Number(d.solution.answer).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong></p>` : ""}<h3>Why it works</h3>${md(d.solution.explanation)}<p class="hint">There is often more than one good way.</p></section>` : '<p class="muted">The model solution opens after your first try.</p>'}
      <div class="actions qnav">${d.prevId ? `<a class="btn secondary" href="#lab/${d.prevId}">← Previous</a>` : "<span></span>"}${d.nextId ? `<a class="btn secondary" href="#lab/${d.nextId}">Next →</a>` : "<span></span>"}</div>`;
    if (note) { $("#answer").scrollIntoView({ block: "start" }); }
    const area = $("#code"); if (area) area.addEventListener("input", () => { S.dirty = true; });
    const f = $("#labform"); if (f) f.addEventListener("submit", (e) => { e.preventDefault(); busy(e.submitter, async () => { await api("/api/labs/challenges/" + id, { json: { code: area.value, result: $("#res").value } }); S.dirty = false; S.labs = null; await labView(id, true); }); });
  }

  // ---------- staff ----------
  function classView() {
    const d = S.data;
    main.innerHTML = head("class") + (d.students.length ? `<div class="tablewrap card"><table><thead><tr><th>Student</th><th>So far</th><th>Final today</th><th>Attendance</th><th>To mark</th><th>Certificate</th><th></th></tr></thead><tbody>${d.students.map((s) => `<tr><td>${esc(s.name)}</td><td>${p1(s.soFar)}</td><td>${p1(s.score)}</td><td>${p1(s.attendance)}</td><td>${s.toMark ? `<span class="chip warn">${s.toMark}</span>` : "0"}</td><td>${s.certificate ? `<a href="/certificate?no=${esc(s.certificate.code)}">${esc(s.certificate.classification)}</a>` : s.eligible ? '<span class="chip ok">Ready</span>' : `${s.missing} step${s.missing === 1 ? "" : "s"} missing`}</td><td><a class="btn small secondary" href="#student/${s.id}">Open</a></td></tr>`).join("")}</tbody></table></div>
      <p class="hint">"So far" counts only marked work. "Final today" counts missing work as 0, as the certificate does.</p>` : `<div class="card empty"><h3>No students yet</h3><p>${S.role === "admin" ? "Enrol students on the course page." : "You see students whose class calendar is set to this course."}</p></div>`);
    wireTabs();
  }
  async function studentView(id) {
    loading(); const d = await api(url(`/api/course-work/${CID}/students/${id}`)), a = d.attendance;
    main.innerHTML = `<p class="muted" style="margin:0"><a href="#class">← All students</a></p><h1>${esc(d.student.name)}</h1>${gradeHtml(d, true)}
      ${d.role === "admin" ? `<section class="card"><h2 style="margin-top:0">Certificate</h2>${d.certificate ? `<p>To correct a mistake, withdraw the certificate and issue a new one. The old number then shows as not valid.</p><form id="revoke"><label for="why">Reason</label><input id="why" maxlength="300" required><div class="actions"><button class="btn danger" type="submit">Withdraw certificate</button></div></form>`
        : `<p>${d.grade.eligible ? `All conditions are met: <strong>${esc(d.grade.classification)}</strong> with ${d.grade.score}%. The name is printed as <strong>${esc(d.student.name)}</strong>.` : "Some conditions are not met yet. They are listed above."}</p><button class="btn" type="button" id="issue"${d.grade.eligible ? "" : ' disabled style="cursor:not-allowed"'}>Issue certificate</button>`}</section>` : ""}
      <section class="card"><h2 style="margin-top:0">Attendance and participation</h2><p class="muted">From the class calendar: ${a.held ? `${a.held - a.missed} of ${a.held} classes attended` : "no classes recorded for this course"}. Fill this in only to correct it, or to accept other participation such as recorded lessons.</p>
        <form id="standing"><div class="row"><div><label for="att">Attendance in % (empty: use the calendar)</label><input id="att" type="number" min="0" max="100" value="${a.typed === null ? "" : a.typed}"></div><div><label for="note">Reason</label><input id="note" maxlength="500" value="${esc(a.note || "")}"></div></div>
        <label style="display:flex;gap:.5rem;align-items:center"><input type="checkbox" id="part" style="width:auto"${a.participationOk ? " checked" : ""}> Equal participation approved</label><div class="actions"><button class="btn secondary" type="submit">Save</button></div></form></section>
      <h2>Graded work</h2>${d.work.map((w) => `<details class="card cw-item"${w.mine && !w.mine.gradedAt ? " open" : ""}><summary><strong>${esc(w.title)}</strong>${!w.mine ? '<span class="chip">Not handed in</span>' : w.mine.gradedAt ? `<span class="chip ok">${w.mine.score} / ${w.maxScore}</span>` : '<span class="chip warn">To mark</span>'}</summary>
        ${w.mine ? mine(w, `/api/teach/students/${id}/file/${w.id}?f=answer`) : '<p class="muted">You can still enter a mark, for example for a viva or work shown in class.</p>'}${rubric(w.rubric)}
        <form data-mark="${w.id}"><div class="row"><div><label for="s-${w.id}">Score out of ${w.maxScore}</label><input id="s-${w.id}" type="number" min="0" max="${w.maxScore}" step="1" required value="${w.mine && w.mine.gradedAt ? w.mine.score : ""}"></div></div><label for="b-${w.id}">Feedback</label><textarea id="b-${w.id}" maxlength="3000">${esc(w.mine ? w.mine.feedback : "")}</textarea><div class="actions"><button class="btn" type="submit">Save mark</button></div></form></details>`).join("")}`;
    const post = (action, json) => api(url(`/api/course-work/${CID}/${action}`), { json: Object.assign({ userId: id }, json) }), again = async (msg) => { toast(msg); S.data = null; await studentView(id); };
    main.querySelectorAll("[data-mark]").forEach((f) => f.addEventListener("submit", (e) => { e.preventDefault(); const w = f.dataset.mark; busy(e.submitter, async () => { await post("mark", { assignmentId: Number(w), score: $("#s-" + w).value, feedback: $("#b-" + w).value }); await again("Mark saved"); }); }));
    $("#standing").addEventListener("submit", (e) => { e.preventDefault(); busy(e.submitter, async () => { await post("standing", { attendance: $("#att").value, participationOk: $("#part").checked, note: $("#note").value }); await again("Saved"); }); });
    if ($("#issue")) $("#issue").addEventListener("click", (e) => { if (confirm(`Issue the certificate for ${d.student.name}?`)) busy(e.target, async () => { await post("certificate", {}); await again("Certificate issued"); }); });
    if ($("#revoke")) $("#revoke").addEventListener("submit", (e) => { e.preventDefault(); if (confirm("Withdraw this certificate?")) busy(e.submitter, async () => { await post("revoke", { reason: $("#why").value }); await again("Certificate withdrawn"); }); });
  }
  async function reviewsView(all) {
    loading(); const { answers } = await api(url(`/api/labs/${CID}/reviews`, all ? "all=1" : ""));
    main.innerHTML = head("reviews") + `<p><button class="btn secondary small" type="button" id="toggle">${all ? "Show only waiting answers" : "Show the latest 100 answers"}</button></p>${answers.length ? answers.map((x) => `<article class="card" data-answer="${x.id}"><h2 style="margin-top:0">${esc(x.student)} · ${esc(x.no)} ${esc(x.title)}</h2><p><span class="chip ${x.resultOk ? "ok" : "warn"}">${x.resultOk ? "Result correct" : "Result not correct"}: ${esc(x.result)}</span> ${x.review === "waiting" ? "" : `<span class="chip">${x.review === "approved" ? "Approved" : "Asked to improve"}</span>`} <span class="muted">${day(x.at)}</span></p>
      <div class="cw-two"><div><h3>Student's code</h3><pre class="code" tabindex="0">${esc(x.code)}</pre></div><div><h3>Model solution</h3><pre class="code" tabindex="0">${esc(x.solution)}</pre></div></div><ul>${x.criteria.map((c) => `<li>${inlineHtml(c)}</li>`).join("")}</ul>
      <label for="fb-${x.id}">Feedback</label><textarea id="fb-${x.id}" maxlength="2000">${esc(x.feedback)}</textarea><div class="actions"><button class="btn" type="button" data-review="approved">Approve</button><button class="btn secondary" type="button" data-review="redo">Ask to improve</button></div></article>`).join("") : '<div class="card empty"><h3>Nothing to review</h3><p>New answers from the practice labs appear here.</p></div>'}`;
    wireTabs(); $("#toggle").addEventListener("click", () => reviewsView(!all).catch(problem));
    main.querySelectorAll("[data-review]").forEach((b) => b.addEventListener("click", () => { const card = b.closest("[data-answer]"), id = card.dataset.answer; busy(b, async () => { await api(url("/api/labs/reviews/" + id), { json: { review: b.dataset.review, feedback: $("#fb-" + id).value } }); toast("Review saved"); if (all) await reviewsView(true); else { card.remove(); if (!main.querySelector("[data-answer]")) await reviewsView(false); } }); }));
  }
  function itemsView() {
    main.innerHTML = head("items") + `<div class="tablewrap card"><table><thead><tr><th>Assessment</th><th>Part</th><th>Points</th><th>To mark</th><th>Students can see it</th></tr></thead><tbody>${S.data.work.map((w) => `<tr><td>${esc(w.title)}</td><td>${PART[w.component]}</td><td>${w.maxScore}</td><td>${w.toMark}</td><td>${S.role === "admin" ? `<button class="btn small secondary" type="button" data-open="${w.id}" data-now="${w.open ? 1 : 0}">${w.open ? "Open · close it" : "Closed · open it"}</button>` : w.open ? "Open" : "Closed"}</td></tr>`).join("")}</tbody></table></div><p class="hint">A closed assessment shows only its title. Open examinations when they begin.</p>`;
    wireTabs(); main.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => busy(b, async () => { await api(url(`/api/course-work/${CID}/open`), { json: { assignmentId: Number(b.dataset.open), open: b.dataset.now !== "1" } }); await load(); itemsView(); })));
  }

  async function load() { S.data = await api(url("/api/course-work/" + CID)); S.role = S.data.role; }
  async function route() {
    const h = location.hash.slice(1), m = h.match(/^(lab|student)\/(\d+)$/);
    try {
      if (!CID) throw new Error("Open this page from your course.");
      if (!S.data) { loading(); await load(); $("#home").href = $("#backbtn").href = S.role === "admin" ? "/teacher" : S.role === "teacher" ? "/teach" : "/portal"; if (staffRole()) $("#backbtn").textContent = "Dashboard"; document.title = "Course work: " + S.data.course.title + " | Satya Academy"; }
      if (m && m[1] === "lab") return await labView(Number(m[2]));
      if (h === "labs") return await labsView();
      if (staffRole()) return m ? await studentView(Number(m[2])) : h === "reviews" ? await reviewsView(false) : h === "items" ? itemsView() : classView();
      if (h === "work") return workView();
      main.innerHTML = head("grade") + gradeHtml(S.data, false); wireTabs();
    } catch (e) { problem(e); }
  }
  window.addEventListener("hashchange", () => { if (S.dirty && !confirm("Your code is not handed in yet. Leave this page?")) { S.dirty = false; history.back(); return; } S.dirty = false; route().then(() => window.scrollTo(0, 0)); });
  window.addEventListener("beforeunload", (e) => { if (S.dirty) e.preventDefault(); });
  $("#theme").addEventListener("click", toggleTheme);
  route();
})();
