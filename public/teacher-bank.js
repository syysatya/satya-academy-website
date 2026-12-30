// Teacher dashboard: "Question bank" tab. Browse, add, edit, retire and import bank questions; see coverage per skill.
// Uses api, esc, $, toast, mathify (app.js), guarded (teacher.html) and parseCsv (teacher-practice.js).
// API: /api/admin/bank/* (cloudflare/bank.ts). Lesson quizzes and Practice still read their own tables for now.
const B = {
  sub: "coverage", data: null, filters: { course: "", skill: "", difficulty: "", status: "", calculator: "", type: "", q: "", untagged: "", flagged: "" }, offset: 0, flagStatus: "open",
  editing: null, back: "browse", importRows: null, importName: "", check: null,
  reset() { this.sub = "coverage"; this.editing = null; this.importRows = null; this.check = null; },
};
const BLETTERS = "ABCDE";
const BTAGS = ["graph", "table", "word-problem", "proof", "real-world", "multi-step", "mock"]; // mock: kept for SAT practice tests, never used in quizzes or homework
const BSTATUS_CHIP = { live: "ok", reviewed: "", draft: "warn", retired: "bad" };
const BFLAG_REASONS = { "wrong-answer": "Marked answer is wrong", mistake: "Mistake in question or choices", unclear: "Question is unclear",
  explanation: "Explanation doesn't help", display: "Maths or picture doesn't show", other: "Something else" };
const BFLAG_WHERE = { lesson: "lesson quiz", practice: "Practice page", quiz: "quiz" };
const BLEVEL = { empty: ["bad", "No live questions"], thin: ["warn", "Thin (under 5)"], ok: ["", "OK (5–19)"], full: ["ok", "Full (20+)"] };

async function viewBank() {
  B.data = await api("/api/admin/bank/overview");
  const subs = [["coverage", "Coverage"], ["browse", "Browse questions"], ["new", "Add question"], ["import", "Import spreadsheet"], ["flags", `Flags${B.data.openFlags ? ` <span class="badge">${B.data.openFlags}</span>` : ""}`]];
  const current = B.sub === "edit" ? (B.editing === "new" ? "new" : "") : B.sub;
  $("#view").innerHTML = `<h1>Question bank</h1>
  <p class="muted">Every question, tagged by course, unit, subtopic and skill. Students' quizzes will draw from the questions marked <strong>live</strong>.
  For now, lesson quizzes and the Practice page still use their own copies, so changes here do not reach students yet.</p>
  <div class="tabs" role="tablist">${subs.map(([k, l]) => `<button role="tab" aria-selected="${current === k}" data-bsub="${k}">${l}</button>`).join("")}</div><div id="bsub"></div>`;
  document.querySelectorAll("[data-bsub]").forEach((b) => b.addEventListener("click", () => {
    if (b.dataset.bsub === "new") { if (B.sub !== "edit") B.back = B.sub; B.editing = "new"; B.sub = "edit"; } else { B.sub = b.dataset.bsub; B.editing = null; }
    render();
  }));
  if (B.sub === "browse") return bankBrowse();
  if (B.sub === "edit") return bankEditor();
  if (B.sub === "import") return bankImport();
  if (B.sub === "flags") return bankFlags();
  return bankCoverage();
}

const bCourse = (id) => B.data.courses.find((c) => c.id === id);
const bUnit = (id) => B.data.units.find((u) => u.id === id);
const bSkill = (id) => B.data.skills.find((s) => s.id === id);
function bStatusChip(s) { return `<span class="chip ${BSTATUS_CHIP[s] || ""}">${esc(s)}</span>`; }

// ---------- coverage ----------
function bankCoverage() {
  const { courses, skills } = B.data;
  const byCourse = courses.map((c) => ({ c, skills: skills.filter((s) => s.courseId === c.id) })).filter((g) => g.skills.length);
  const sum = (list, k) => list.reduce((n, s) => n + Number(s[k] || 0), 0);
  const n = (count, word) => `${count} ${word}${count === 1 ? "" : "s"}`;
  $("#bsub").innerHTML = `<div class="card"><p style="margin:0">${n(sum(skills, "live"), "live question")} in ${n(skills.length, "skill")}.
    ${sum(skills, "waiting") ? `<strong>${sum(skills, "waiting")}</strong> waiting for review (draft or reviewed).` : ""}
    ${sum(skills, "untagged") ? `<strong>${sum(skills, "untagged")}</strong> still need their tags checked.` : ""}</p>
    <p class="hint">Coverage counts live questions only. A skill needs about 20 for quizzes to feel fresh.</p></div>
  ${byCourse.map(({ c, skills: list }) => {
    const units = [...new Set(list.map((s) => s.unitId))];
    return `<details class="card" ${byCourse.length === 1 ? "open" : ""}><summary><strong>${esc(c.title)}</strong> <span class="muted">· ${sum(list, "live")} live · ${n(list.length, "skill")} · ${list.filter((s) => s.level === "empty" || s.level === "thin").length} thin or empty</span></summary>
      ${units.map((uid) => { const u = bUnit(uid); const us = list.filter((s) => s.unitId === uid);
        return `<h3>${esc(u ? u.title : "Not in a unit")}</h3><div class="tablewrap"><table class="bankcov"><thead><tr><th>Skill</th><th>Subtopic</th><th>Live</th><th>Easy / Med / Hard</th><th>Calc</th><th>Coverage</th><th></th></tr></thead><tbody>
          ${us.map((s) => `<tr><td>${s.apTopic ? `<span class="muted">${esc(s.apTopic)}</span> ` : ""}${esc(s.title.replace(/^\d+\.\d+\s+/, ""))}${s.flags ? ` <span class="chip bad" title="Open flags from students">⚑ ${s.flags}</span>` : ""}</td><td>${esc(s.subtopic) || '<span class="muted">—</span>'}</td>
            <td>${s.live}${s.waiting ? ` <span class="muted">(+${s.waiting})</span>` : ""}</td><td>${s.easy} / ${s.medium} / ${s.hard}</td><td>${s.calculator}</td>
            <td><span class="chip ${BLEVEL[s.level][0]}">${BLEVEL[s.level][1]}</span></td>
            <td style="white-space:nowrap"><button class="btn secondary small" data-bview="${s.id}">Questions</button> <button class="btn secondary small" data-bskill="${s.id}">Edit skill</button></td></tr>
            <tr id="bskill-${s.id}" hidden><td colspan="7"></td></tr>`).join("")}</tbody></table></div>`; }).join("")}
      <form class="row bnewskill" data-course="${c.id}" style="align-items:end;margin-top:1rem">
        <div><label>Add a skill to unit</label><select name="unitId">${B.data.units.filter((u) => u.courseId === c.id).map((u) => `<option value="${u.id}">${esc(u.title)}</option>`).join("")}</select></div>
        <div><label>Skill name</label><input name="title" placeholder="e.g. 2.3 Estimating Derivatives" required></div>
        <div><label>Subtopic</label><input name="subtopic"></div>
        <div><button class="btn secondary" type="submit">Add skill</button></div></form></details>`; }).join("") || '<p class="muted">No skills yet.</p>'}`;
  document.querySelectorAll("[data-bview]").forEach((b) => b.addEventListener("click", () => {
    const s = bSkill(Number(b.dataset.bview));
    B.filters = { ...B.filters, course: String(s.courseId), skill: String(s.id), status: "" }; B.offset = 0; B.sub = "browse"; render();
  }));
  document.querySelectorAll("[data-bskill]").forEach((b) => b.addEventListener("click", () => bSkillForm(Number(b.dataset.bskill))));
  document.querySelectorAll(".bnewskill").forEach((f) => f.addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
    await api("/api/admin/bank/skills", { json: { courseId: Number(f.dataset.course), unitId: Number(f.elements.unitId.value), title: f.elements.title.value, subtopic: f.elements.subtopic.value } });
    toast("Skill added."); render();
  }); }));
}
function bSkillForm(id) {
  const s = bSkill(id), row = $("#bskill-" + id);
  if (!row.hidden) { row.hidden = true; return; }
  row.hidden = false;
  row.firstElementChild.innerHTML = `<form class="row" style="align-items:end"><div><label>Skill name</label><input name="title" value="${esc(s.title)}" required></div>
    <div><label>Subtopic</label><input name="subtopic" value="${esc(s.subtopic)}" list="bsubtopics"></div>
    <div><label>AP topic</label><input name="apTopic" value="${esc(s.apTopic)}" placeholder="e.g. 1.6"></div>
    <div><label>Learning objective</label><input name="learningObjective" value="${esc(s.learningObjective)}" placeholder="e.g. LIM-1.E"></div>
    <div><button class="btn small" type="submit">Save skill</button></div></form>
    <datalist id="bsubtopics">${[...new Set(B.data.skills.filter((x) => x.courseId === s.courseId && x.subtopic).map((x) => x.subtopic))].map((t) => `<option value="${esc(t)}">`).join("")}</datalist>`;
  const f = row.querySelector("form");
  f.addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
    await api("/api/admin/bank/skills/" + id, { json: { title: f.elements.title.value, subtopic: f.elements.subtopic.value, apTopic: f.elements.apTopic.value, learningObjective: f.elements.learningObjective.value } });
    toast("Skill saved."); render();
  }); });
}

// ---------- browse ----------
function bSkillOptions(courseId, selected) {
  const list = B.data.skills.filter((s) => !courseId || s.courseId === Number(courseId));
  const units = [...new Set(list.map((s) => s.courseId + ":" + s.unitId))];
  return units.map((k) => { const [cid, uid] = k.split(":"); const u = bUnit(Number(uid));
    return `<optgroup label="${esc((courseId ? "" : bCourse(Number(cid))?.title + " · ") + (u ? u.title : "Not in a unit"))}">${list.filter((s) => s.courseId + ":" + s.unitId === k)
      .map((s) => `<option value="${s.id}" ${String(selected) === String(s.id) ? "selected" : ""}>${esc(s.title)}</option>`).join("")}</optgroup>`; }).join("");
}
async function bankBrowse() {
  const f = B.filters, qs = new URLSearchParams({ offset: B.offset });
  for (const [k, v] of Object.entries(f)) if (v) qs.set(k, v);
  const sel = (name, opts) => `<select name="${name}">${opts.map(([v, l]) => `<option value="${v}" ${f[name] === v ? "selected" : ""}>${l}</option>`).join("")}</select>`;
  $("#bsub").innerHTML = `<form id="bfilter" class="card"><div class="row">
    <div><label>Course</label><select name="course"><option value="">All courses</option>${B.data.courses.filter((c) => B.data.skills.some((s) => s.courseId === c.id)).map((c) => `<option value="${c.id}" ${f.course === String(c.id) ? "selected" : ""}>${esc(c.title)}</option>`).join("")}</select></div>
    <div><label>Skill</label><select name="skill"><option value="">All skills</option>${bSkillOptions(f.course, f.skill)}</select></div>
    <div><label>Difficulty</label>${sel("difficulty", [["", "Any"], ["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]])}</div>
    <div><label>Status</label>${sel("status", [["", "Not retired"], ["live", "Live"], ["reviewed", "Reviewed"], ["draft", "Draft"], ["retired", "Retired"], ["all", "All, with retired"]])}</div>
    <div><label>Calculator</label>${sel("calculator", [["", "Either"], ["yes", "Calculator"], ["no", "No calculator"]])}</div>
    <div><label>Type</label>${sel("type", [["", "Either"], ["mcq", "Multiple choice"], ["numeric", "Type-in number"], ["frq", "Free response"]])}</div>
    <div><label>Search</label><input name="q" value="${esc(f.q)}" placeholder="Words in the question, or Q-000123" maxlength="30"></div></div>
    <label><input type="checkbox" name="untagged" value="1" ${f.untagged ? "checked" : ""}>Only questions whose tags still need checking</label>
    <label><input type="checkbox" name="flagged" value="1" ${f.flagged ? "checked" : ""}>Only questions students have flagged</label>
    <div class="actions"><button class="btn" type="submit">Show</button><button class="btn secondary" type="button" id="bclear">Clear filters</button></div></form>
    <div id="blist"><p class="muted">Loading…</p></div>`;
  const form = $("#bfilter");
  const read = () => { const o = {}; for (const k of Object.keys(B.filters)) o[k] = k === "untagged" || k === "flagged" ? (form[k].checked ? "1" : "") : form[k].value.trim(); return o; };
  form.addEventListener("submit", (e) => { e.preventDefault(); B.filters = read(); B.offset = 0; render(); });
  form.course.addEventListener("change", () => { B.filters = { ...read(), skill: "" }; B.offset = 0; render(); });
  $("#bclear").addEventListener("click", () => { for (const k of Object.keys(B.filters)) B.filters[k] = ""; B.offset = 0; render(); });

  const d = await api("/api/admin/bank/questions?" + qs);
  const end = Math.min(d.offset + d.questions.length, d.total);
  $("#blist").innerHTML = `<p><strong>${d.total}</strong> question${d.total === 1 ? "" : "s"}${d.total ? ` · showing ${d.offset + 1}–${end}` : ""}</p>
    <div class="card">${d.questions.map((q) => `<div class="qline"><div style="min-width:6.5rem"><code>${q.code}</code><br>${bStatusChip(q.status)}${q.openFlags ? `<br><span class="chip bad">⚑ ${q.openFlags}</span>` : ""}</div>
      <div class="main"><div class="clamp rich">${esc(q.stem)}</div>
      <p class="hint">${esc(q.skill)}${q.subtopic ? " · " + esc(q.subtopic) : ""} · ${q.type === "mcq" ? "MCQ" : q.type === "numeric" ? "Type-in" : "FRQ · " + q.maxPoints + " pts"} · ${q.difficulty}${q.calculator ? " · calculator" : ""}${q.tags ? " · " + esc(q.tags) : ""}
        ${q.answered ? ` · answered ${q.answered}×, ${Math.round((100 * q.correctAnswers) / q.answered)}% right` : ""}${q.metadataReviewed ? "" : ' · <span class="chip warn">tags not checked</span>'}${q.version > 1 ? " · version " + q.version : ""}</p></div>
      <button class="btn secondary small" data-bedit="${q.id}">${q.status === "retired" ? "View" : "Edit"}</button></div>`).join("") || '<p class="muted">No questions match these filters.</p>'}</div>
    <div class="actions">${d.offset > 0 ? '<button class="btn secondary" id="bprev">← Previous</button>' : ""}${end < d.total ? '<button class="btn secondary" id="bnext">Next →</button>' : ""}</div>`;
  mathify($("#blist"));
  document.querySelectorAll("[data-bedit]").forEach((b) => b.addEventListener("click", () => { B.editing = Number(b.dataset.bedit); B.back = "browse"; B.sub = "edit"; render(); }));
  $("#bprev")?.addEventListener("click", () => { B.offset = Math.max(0, B.offset - d.pageSize); render(); });
  $("#bnext")?.addEventListener("click", () => { B.offset += d.pageSize; render(); });
}

// ---------- add / edit ----------
async function bankEditor() {
  const isNew = !B.editing || B.editing === "new";
  const q = isNew ? { type: "mcq", difficulty: "medium", calculator: 0, status: "draft", source: "original", stem: "", choices: ["", "", "", ""], correctIndex: 0, explanation: "",
    rubric: [], maxPoints: 1, estimatedMinutes: "", graph: "", tags: "", author: "", teacherNotes: "", skillId: Number(B.filters.skill) || "" }
    : (await api("/api/admin/bank/questions/" + B.editing)).question;
  const retired = q.status === "retired";
  const answers = q.type === "numeric" ? q.choices.join(" | ") : "", choices = q.type === "numeric" ? [] : [...q.choices]; while (choices.length < 5) choices.push("");
  const tags = (q.tags || "").split(/,\s*/).filter(Boolean);
  const opt = (v, l, cur) => `<option value="${v}" ${String(cur) === String(v) ? "selected" : ""}>${l}</option>`;
  $("#bsub").innerHTML = `<div class="card">${isNew ? "<h2 style=\"margin-top:0\">New question</h2>" : `<h2 style="margin-top:0"><code>${q.code}</code> ${bStatusChip(q.status)}</h2>
    <p class="hint">Version ${q.version}${q.answered ? ` · answered ${q.answered} time${q.answered === 1 ? "" : "s"}` : " · not answered yet"}
    ${q.legacyLessonQuestionId ? " · copied from a lesson quiz" : ""}${q.legacyPracticeQuestionId ? " · copied from Practice" : ""}
    ${q.versions.length > 1 ? " · versions: " + q.versions.map((v) => v.id === q.id ? `v${v.version}` : `<a href="#" data-bver="${v.id}">v${v.version}</a>`).join(", ") : ""}
    ${q.replacedBy ? ` · <a href="#" data-bver="${q.replacedBy}">open the newer version</a>` : ""}</p>
    ${retired ? '<p class="chip bad">Retired. It is kept for students\' past scores and cannot be edited. Change its status to bring it back.</p>'
      : q.answered ? '<p class="hint">Students have answered this. Changing the question, choices, answer or rubric will save a <strong>new version</strong> and retire this one, so earlier scores stay correct. Fixing the explanation, tags or difficulty edits it in place.</p>' : ""}`}
  <form id="bform"><fieldset ${retired ? "disabled" : ""} style="border:0;padding:0;margin:0">
    <div class="row"><div><label for="bf-skill">Skill</label><select id="bf-skill" required><option value="">Choose a skill…</option>${bSkillOptions("", q.skillId)}</select></div>
    <div><label for="bf-type">Type</label><select id="bf-type">${opt("mcq", "Multiple choice", q.type)}${opt("numeric", "Type-in number", q.type)}${opt("frq", "Free response", q.type)}</select></div>
    <div><label for="bf-diff">Difficulty</label><select id="bf-diff">${opt("easy", "Easy", q.difficulty)}${opt("medium", "Medium", q.difficulty)}${opt("hard", "Hard", q.difficulty)}</select></div>
    <div><label for="bf-calc">Calculator</label><select id="bf-calc">${opt(0, "No calculator", q.calculator)}${opt(1, "Calculator allowed", q.calculator)}</select></div></div>
    <label for="bf-stem">Question</label><textarea id="bf-stem" rows="4" required>${esc(q.stem)}</textarea>
    <p class="hint">Write maths between dollar signs, e.g. <code>$\\dfrac{x^2-9}{x-3}$</code>. The preview below updates as you type.</p>
    <div id="bf-mcq">${choices.map((c, i) => `<div class="row" style="grid-template-columns:auto 1fr;align-items:center"><label style="margin:0;display:inline-flex;gap:.35rem;align-items:center;white-space:nowrap"><input type="radio" name="bf-correct" value="${i}" ${q.correctIndex === i ? "checked" : ""}>${BLETTERS[i]}</label>
      <input id="bf-c${i}" value="${esc(c)}" placeholder="${i < 4 ? "Choice " + BLETTERS[i] : "Choice E (optional)"}"></div>`).join("")}<p class="hint">Tick the correct choice.</p></div>
    <div id="bf-num"><label for="bf-answers">Answer</label><input id="bf-answers" value="${esc(answers)}" placeholder="7/2"><p class="hint">A whole number, decimal or fraction. Equal values such as 3.5 and 7/2 are accepted by themselves. If two different answers are right, write both: <code>2 | -5</code>.</p></div>
    <div id="bf-frq"><label for="bf-rubric">Rubric, one line per point</label><textarea id="bf-rubric" rows="4" placeholder="1 | factors the numerator&#10;1 | finds the limit is 6">${esc((q.rubric || []).map((r) => r.points + " | " + r.criterion).join("\n"))}</textarea>
      <p class="hint" id="bf-total"></p></div>
    <label for="bf-expl">Explanation (worked solution students see after answering)</label><textarea id="bf-expl" rows="3">${esc(q.explanation)}</textarea>
    <div class="row"><div><label for="bf-status">Status</label><select id="bf-status">${["draft", "reviewed", "live"].map((s) => opt(s, s[0].toUpperCase() + s.slice(1), q.status)).join("")}</select></div>
    <div><label for="bf-source">Source</label><select id="bf-source">${opt("original", "Written by me", q.source)}${opt("claude-draft", "Drafted by Claude", q.source)}${opt("adapted", "Adapted", q.source)}</select></div>
    <div><label for="bf-min">Minutes (estimate)</label><input id="bf-min" type="number" min="1" max="60" value="${esc(q.estimatedMinutes)}" placeholder="${q.type === "frq" ? 15 : 2}"></div>
    <div><label for="bf-author">Author</label><input id="bf-author" value="${esc(q.author)}"></div></div>
    <fieldset style="border:0;padding:0;margin:.6rem 0"><legend>Tags</legend>${BTAGS.map((t) => `<label style="display:inline-block;margin-right:1rem"><input type="checkbox" name="bf-tag" value="${t}" ${tags.includes(t) ? "checked" : ""}>${t}</label>`).join("")}</fieldset>
    <label for="bf-graph">Graph (a description, or Satya Graph settings, for a picture to add later)</label><input id="bf-graph" value="${esc(q.graph)}">
    <label for="bf-notes">Notes for teachers only</label><textarea id="bf-notes" rows="2">${esc(q.teacherNotes)}</textarea>
    <div class="actions"><button class="btn" type="submit">${isNew ? "Add question" : "Save changes"}</button>
      ${isNew ? "" : '<button class="btn secondary" type="button" id="bf-copy">Save as a new question</button>'}
      ${!isNew && q.status === "draft" && !q.answered && !q.legacyLessonQuestionId && !q.legacyPracticeQuestionId ? '<button class="btn danger" type="button" id="bf-del">Delete draft</button>' : ""}
      ${!isNew ? '<button class="btn danger" type="button" id="bf-retire">Retire</button>' : ""}</div></fieldset>
    ${retired && !q.replacedBy ? '<div class="actions"><button class="btn secondary" type="button" id="bf-unretire">Make it a draft again</button></div>' : ""}
    <div class="actions"><button class="btn secondary" type="button" id="bf-back">← Back to the list</button></div></form></div>
  <div class="card"><h2 style="margin-top:0">Preview</h2><div id="bf-preview"></div></div>
  ${!isNew && q.openFlags ? '<div class="card" id="bf-flags"><p class="muted">Loading flags…</p></div>' : ""}`;

  if (!isNew && q.openFlags) api(`/api/admin/bank/flags?question=${q.id}`).then((d) => {
    $("#bf-flags").innerHTML = `<h2 style="margin-top:0">Flagged by students (${d.flags.length})</h2>${d.flags.map(bFlagHtml).join("")}
      <p class="hint">After you fix the question, mark its flags fixed.</p>`;
    bWireFlags($("#bf-flags"), () => render());
  }).catch((e) => toast(e.message, true));
  const val = (id) => $("#" + id).value;
  const typeNow = () => val("bf-type");
  const body = () => ({
    skillId: Number(val("bf-skill")), type: typeNow(), difficulty: val("bf-diff"), calculator: Number(val("bf-calc")), stem: val("bf-stem"),
    choices: [0, 1, 2, 3, 4].map((i) => val("bf-c" + i)), correctIndex: Number((document.querySelector('[name="bf-correct"]:checked') || {}).value ?? -1),
    answers: val("bf-answers"), rubric: val("bf-rubric"), explanation: val("bf-expl"), status: val("bf-status"), source: val("bf-source"), estimatedMinutes: val("bf-min"),
    author: val("bf-author"), graph: val("bf-graph"), teacherNotes: val("bf-notes"),
    tags: [...document.querySelectorAll('[name="bf-tag"]:checked')].map((c) => c.value).join(", "),
  });
  let timer = 0;
  const preview = () => {
    const b = body(), isMcq = b.type === "mcq";
    $("#bf-mcq").hidden = !isMcq; $("#bf-frq").hidden = b.type !== "frq"; $("#bf-num").hidden = b.type !== "numeric";
    const pts = b.rubric.split(/\r?\n|;/).map((l) => Number((l.match(/^\s*(\d+)\s*[|:.)-]/) || [])[1] || 0)).reduce((a, n) => a + n, 0);
    $("#bf-total").textContent = pts ? `Total: ${pts} point${pts === 1 ? "" : "s"}` : "";
    $("#bf-preview").innerHTML = `<div class="rich">${esc(b.stem) || '<span class="muted">The question appears here.</span>'}</div>
      ${isMcq ? `<ol type="A">${b.choices.filter((c, i) => c || i < 4).map((c, i) => `<li class="rich"${i === b.correctIndex ? ' style="font-weight:600"' : ""}>${esc(c)}${i === b.correctIndex ? " ✓" : ""}</li>`).join("")}</ol>`
        : b.type === "numeric" ? `<p><strong>Answer:</strong> ${esc(b.answers)}</p>` : `<ul>${b.rubric.split(/\r?\n/).filter((l) => l.trim()).map((l) => `<li class="rich">${esc(l)}</li>`).join("")}</ul>`}
      ${b.explanation ? `<p class="hint">Explanation</p><div class="rich">${esc(b.explanation)}</div>` : ""}`;
    mathify($("#bf-preview"));
  };
  $("#bform").addEventListener("input", () => { clearTimeout(timer); timer = setTimeout(preview, 250); });
  $("#bform").addEventListener("change", preview);
  preview();

  const save = (asNew) => async () => {
    const r = await api(asNew ? "/api/admin/bank/questions" : "/api/admin/bank/questions/" + B.editing, { json: body() });
    toast(r.message || (asNew ? `Saved as ${r.code}.` : "Saved."));
    B.editing = r.id; render();
  };
  $("#bform").addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, save(isNew)); });
  $("#bf-copy")?.addEventListener("click", (e) => guarded(e.target, save(true)));
  const setStatus = (status, msg) => async () => { await api(`/api/admin/bank/questions/${B.editing}/status`, { json: { status } }); toast(msg); render(); };
  $("#bf-retire")?.addEventListener("click", (e) => { if (confirm("Retire this question? Students will no longer get it, and their past answers are kept.")) guarded(e.target, setStatus("retired", "Retired.")); });
  $("#bf-unretire")?.addEventListener("click", (e) => guarded(e.target, setStatus("draft", "It is a draft again.")));
  $("#bf-del")?.addEventListener("click", (e) => { if (confirm("Delete this draft for good?")) guarded(e.target, async () => {
    await api(`/api/admin/bank/questions/${B.editing}/delete`, { json: {} }); toast("Deleted."); B.editing = null; B.sub = B.back; render(); }); });
  $("#bf-back").addEventListener("click", () => { B.editing = null; B.sub = B.back; render(); });
  document.querySelectorAll("[data-bver]").forEach((a) => a.addEventListener("click", (e) => { e.preventDefault(); B.editing = Number(a.dataset.bver); render(); }));
}

// ---------- spreadsheet import ----------
const BANK_COLUMNS = ["course", "unit", "subtopic", "skill", "ap_topic", "learning_objective", "type", "difficulty", "calculator", "stem", "choice_a", "choice_b", "choice_c", "choice_d", "choice_e",
  "correct", "explanation", "rubric", "max_points", "estimated_minutes", "graph", "image_file", "tags", "source", "status", "author", "teacher_notes", "question_id"];
function bankRowsFromCsv(textIn) {
  const grid = parseCsv(textIn).filter((r) => r.some((c) => c.trim()));
  if (grid.length < 2) return { error: "The file needs the header row and at least one question row." };
  const head = grid[0].map((h) => h.trim().toLowerCase().replace(/[\s-]+/g, "_"));
  const missing = ["course", "unit", "skill", "type", "difficulty", "stem"].filter((k) => !head.includes(k));
  if (missing.length) return { error: "These columns are missing from the first row: " + missing.join(", ") + ". Start from the template." };
  const unknown = head.filter((h) => h && !BANK_COLUMNS.includes(h));
  const rows = grid.slice(1).map((r, i) => { const o = { line: i + 2 }; head.forEach((h, ci) => { if (BANK_COLUMNS.includes(h)) o[h] = (r[ci] || "").trim(); }); return o; });
  const notes = [];
  if (unknown.length) notes.push("These columns are not used and will be ignored: " + unknown.join(", ") + ".");
  if (rows.some((r) => r.question_id)) notes.push("question_id is filled in on some rows. Importing always adds new questions; to change an existing one, edit it in Browse.");
  if (rows.some((r) => r.image_file)) notes.push("image_file is filled in on some rows. Pictures cannot be uploaded yet, so those rows are saved without them; describe the picture in graph for now.");
  return { rows, notes };
}
// The ChatGPT prompt for a worksheet PDF, built from the live course, unit and skill names.
const GPT_RULES = `You are helping a maths teacher put the questions from the attached worksheet (with its answers) into his website's question bank.
Make a CSV file in exactly the format below. Accuracy matters more than speed: read every question carefully and check every answer yourself.

OUTPUT
- Create a downloadable file named "<worksheet name>.csv" (UTF-8, comma separated), and also show it in a code block.
- First line: exactly this header (28 columns, this order):
question_id,course,unit,subtopic,skill,ap_topic,learning_objective,type,difficulty,calculator,stem,choice_a,choice_b,choice_c,choice_d,choice_e,correct,explanation,rubric,max_points,estimated_minutes,graph,image_file,tags,source,status,author,teacher_notes
- One row per question, in the worksheet's order. Put any field with a comma, quote or line break in double quotes; write a quote inside a field as two quotes ("").
- More than 60 questions: stop after 60 and say "Type continue for the next part" (each part is a complete file with the header).
- After the file, list how many questions, and any question skipped or flagged (number and why).

COLUMNS
- question_id: empty.  course: exactly the COURSE below.
- unit, subtopic, skill: copy EXACTLY from the list below (same spelling, numbers, punctuation); choose the single best fit. If the subtopic in the list is empty, leave it empty. Only if nothing fits, write a short new skill name and say so in teacher_notes.
- ap_topic: for AP courses only, the number at the start of the skill with an apostrophe before it (e.g. '1.6); otherwise empty.
- learning_objective: empty.
- type: mcq if the question has answer choices A–D (or E); numeric if the student types one number; otherwise frq.
- difficulty: easy, medium or hard.  calculator: yes only if a calculator is needed, otherwise no.
- stem: the question exactly as on the worksheet, all maths in LaTeX between $...$. Keep frq parts (a), (b)… in one stem, each on its own line.
- choice_a…choice_d (choice_e if 5): choices without "A)", maths in $...$; empty for frq.  correct: mcq letter; for numeric the number itself, e.g. 7/2; empty for frq.
- explanation: a short, clear worked solution (required). If you are sure the worksheet's answer is wrong, give the right solution and write "CHECK: worksheet answer was ..." in teacher_notes.
- rubric: frq only, one point per line "points | what earns it" (whole rubric in double quotes).  max_points: frq only, the rubric total.
- estimated_minutes: whole number 1–60.  graph, image_file: empty.
- tags: any of graph, table, word-problem, proof, real-world, multi-step (comma separated) or empty.
- source: adapted   status: draft   author: Satya
- teacher_notes: worksheet name, page and question number (e.g. "Limits worksheet 3, p.2 Q7"); add "NEEDS IMAGE: <what it shows>" if the question depends on a graph, table or picture.

RULES
- Do not invent questions, numbers or answers; do not skip questions silently; do not change a question's meaning.
- Every mcq needs 4 or 5 different choices, a correct letter and an explanation.`;
async function copyGptPrompt() {
  const cid = Number($("#gp-course").value), d = B.gpt;
  if (!cid) return toast("Choose the course.", true);
  const c = d.courses.find((x) => x.id === cid), units = d.units.filter((u) => u.courseId === cid);
  const list = units.map((u) => `UNIT: ${u.title}\n` + d.skills.filter((k) => k.unitId === u.id).sort((a, b) => a.position - b.position).map((k) => `  - ${k.subtopic || ""} | ${k.title}`).join("\n")).join("\n");
  const text = `COURSE: ${c.title}\nWORKSHEET NAME: ${$("#gp-name").value.trim() || "(name of this worksheet)"}\n\n${GPT_RULES}\n\nUNIT, SUBTOPIC AND SKILL NAMES FOR ${c.title} (format: subtopic | skill)\n${list}`;
  try { await navigator.clipboard.writeText(text); toast("Prompt copied. Paste it in ChatGPT with the PDF."); } catch (e) { prompt("Copy this prompt:", text); }
}
function bankImport() {
  const c = B.check;
  $("#bsub").innerHTML = `<div class="card"><h2 style="margin-top:0">Import questions from a spreadsheet</h2>
  <ol><li>Download the <a href="/question-bank-template.csv" download>question bank template</a> and open it in Excel or Google Sheets. Delete its 5 sample rows.</li>
  <li>One question per row. Use the course and unit names exactly as they appear in the Coverage tab. A new skill name creates that skill.</li>
  <li>Save as <strong>CSV UTF-8</strong>, choose the file below and press <strong>Check file</strong>. Nothing is saved until you press <strong>Save</strong>.</li></ol>
  <p class="hint">Rows that match a question already in the same skill are skipped, so importing a file twice is safe. Up to 500 rows at a time.</p>
  <details style="margin:.6rem 0"><summary style="cursor:pointer;font-weight:700">🤖 Turn a worksheet PDF into this CSV with ChatGPT</summary>
    <p class="muted">Choose the course, copy the prompt (it lists that course's exact unit and skill names), then in ChatGPT attach one typed worksheet PDF and paste the prompt. Import the CSV it gives you here.</p>
    <div class="row" style="gap:.5rem;flex-wrap:wrap"><select id="gp-course"><option value="">Course…</option></select><input id="gp-name" placeholder="Worksheet name, e.g. Limits worksheet 3" style="flex:1 1 220px"><button class="btn small" type="button" id="gp-copy">Copy ChatGPT prompt</button></div></details>
  <form id="bimp"><input type="file" id="bimp-file" accept=".csv,text/csv"><div class="actions"><button class="btn" type="submit">Check file</button></div></form></div>
  <div id="bimp-out">${c ? bankCheckHtml(c) : ""}</div>`;
  (async () => { // course list for the ChatGPT prompt
    try { B.gpt = B.gpt || await api("/api/admin/bank/overview"); } catch (e) { return; }
    const sel = $("#gp-course"); if (!sel) return;
    sel.innerHTML += B.gpt.courses.filter((c) => !c.archivedAt && B.gpt.units.some((u) => u.courseId === c.id)).map((c) => `<option value="${c.id}">${esc(c.title)}</option>`).join("");
  })();
  $("#gp-copy").addEventListener("click", copyGptPrompt);
  $("#bimp").addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
    const file = $("#bimp-file").files[0];
    if (!file) throw new Error("Choose a CSV file first.");
    const parsed = bankRowsFromCsv(await file.text());
    if (parsed.error) throw new Error(parsed.error);
    const r = await api("/api/admin/bank/import", { json: { rows: parsed.rows, commit: false } });
    B.importRows = parsed.rows; B.importName = file.name; B.check = { ...r, notes: parsed.notes }; render();
  }); });
  $("#bimp-save")?.addEventListener("click", (e) => guarded(e.target, async () => {
    const r = await api("/api/admin/bank/import", { json: { rows: B.importRows, commit: true } });
    toast(`Saved ${r.saved} question${r.saved === 1 ? "" : "s"}${r.newSkills ? ` and ${r.newSkills} new skill${r.newSkills === 1 ? "" : "s"}` : ""}.`);
    B.importRows = null; B.check = null; B.sub = "coverage"; render();
  }));
  $("#bimp-cancel")?.addEventListener("click", () => { B.importRows = null; B.check = null; render(); });
  mathify($("#bimp-out"));
}
function bankCheckHtml(c) {
  const by = Object.entries(c.byStatus || {}).map(([s, n]) => `${n} ${s}`).join(", ");
  return `<div class="card"><h2 style="margin-top:0">Check: ${esc(B.importName)}</h2>
    <p>${c.rows} row${c.rows === 1 ? "" : "s"} read. <strong>${c.toSave}</strong> ready to save${by ? ` (${by})` : ""}.
    ${c.skipped.length ? `${c.skipped.length} skipped as duplicates.` : ""} ${c.newSkills.length ? `${c.newSkills.length} new skill${c.newSkills.length === 1 ? "" : "s"} will be created.` : ""}</p>
    ${(c.notes || []).map((n) => `<p class="chip warn">${esc(n)}</p>`).join(" ")}
    ${c.errors.length ? `<h3>Fix these rows, then check the file again</h3><ul>${c.errors.map((e) => `<li>Row ${e.line}: ${e.messages.map(esc).join(" ")}</li>`).join("")}</ul>` : ""}
    ${c.newSkills.length ? `<h3>New skills</h3><ul>${c.newSkills.map((s) => `<li>${esc(s)}</li>`).join("")}</ul><p class="hint">If one of these is a misspelling of an existing skill, fix the file instead.</p>` : ""}
    ${c.skipped.length ? `<h3>Skipped duplicates</h3><ul>${c.skipped.map((s) => `<li>Row ${s.line}: same as ${esc(s.duplicateOf)}</li>`).join("")}</ul>` : ""}
    ${c.warnings.length ? `<h3>Notes</h3><ul>${c.warnings.map((w) => `<li>Row ${w.line}: ${esc(w.message)}</li>`).join("")}</ul>` : ""}
    ${c.preview.length ? `<h3>First rows</h3>${c.preview.map((p) => `<div class="qline"><span class="chip">Row ${p.line}</span><div class="main"><div class="clamp rich">${esc(p.stem)}</div><p class="hint">${esc(p.skill)} · ${p.type} · ${p.difficulty}</p></div></div>`).join("")}` : ""}
    <div class="actions">${!c.errors.length && c.toSave ? `<button class="btn" id="bimp-save">Save ${c.toSave} question${c.toSave === 1 ? "" : "s"}</button>` : ""}<button class="btn secondary" id="bimp-cancel">Start again</button></div></div>`;
}

// ---------- flags from students ----------
function bFlagHtml(f) {
  const when = new Date(f.createdAt.replace(" ", "T") + "Z").toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  return `<div class="qline"><div style="min-width:6.5rem">${f.code ? `<code>${f.code}</code>` : '<span class="chip warn">not in bank</span>'}<br><span class="chip ${f.status === "open" ? "bad" : f.status === "fixed" ? "ok" : ""}">${esc(f.status)}</span></div>
    <div class="main"><p style="margin:0 0 .25rem"><strong>${esc(BFLAG_REASONS[f.reason] || f.reason)}</strong>${f.note ? ` · “${esc(f.note)}”` : ""}</p>
      <div class="clamp rich">${esc(f.stem)}</div>
      <p class="hint">${esc(f.student || f.username)} · ${when} · from the ${BFLAG_WHERE[f.context] || f.context}${f.skill ? " · " + esc(f.course) + " · " + esc(f.skill) : ""}${f.questionStatus === "retired" ? " · this version is retired" : ""}
        ${!f.questionId ? " · this question isn't in the bank (added after the copy); fix it in the Curriculum or Practice tab" : ""}</p></div>
    <div class="actions" style="margin:0;flex-direction:column;align-items:stretch">${f.questionId && B.sub !== "edit" ? `<button class="btn small" data-bflagopen="${f.questionId}">Open question</button>` : ""}
      ${f.status === "open" ? `<button class="btn secondary small" data-bflagset="${f.id}:fixed">Mark fixed</button><button class="btn secondary small" data-bflagset="${f.id}:dismissed">Dismiss</button>`
        : `<button class="btn secondary small" data-bflagset="${f.id}:open">Reopen</button>`}</div></div>`;
}
function bWireFlags(root, after) {
  root.querySelectorAll("[data-bflagopen]").forEach((b) => b.addEventListener("click", () => { B.editing = Number(b.dataset.bflagopen); B.back = "flags"; B.sub = "edit"; render(); }));
  root.querySelectorAll("[data-bflagset]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    const [id, status] = b.dataset.bflagset.split(":");
    await api("/api/admin/bank/flags/" + id, { json: { status } });
    toast(status === "fixed" ? "Marked fixed." : status === "dismissed" ? "Dismissed." : "Reopened.");
    after();
  })));
  mathify(root);
}
async function bankFlags() {
  const d = await api("/api/admin/bank/flags?status=" + B.flagStatus);
  const c = d.counts || {};
  $("#bsub").innerHTML = `<div class="card"><p style="margin:0">Students can flag any question in a lesson quiz or on the Practice page and leave a short note.
    Open a flagged question, fix it, then mark the flag fixed. Dismiss flags that need no change.</p>
    <div class="actions">${[["open", "Open"], ["fixed", "Fixed"], ["dismissed", "Dismissed"], ["all", "All"]].map(([k, l]) =>
      `<button class="btn ${B.flagStatus === k ? "" : "secondary"} small" data-bfs="${k}">${l}${k !== "all" ? ` (${c[k] || 0})` : ""}</button>`).join("")}</div></div>
  <div class="card" id="bflaglist">${d.flags.map(bFlagHtml).join("") || `<p class="muted">${B.flagStatus === "open" ? "No open flags. 🎉" : "Nothing here."}</p>`}</div>
  ${B.flagStatus === "open" ? '<p class="hint">Note: lesson quizzes and Practice still show their own copies of each question. Until they switch to the bank, a fix made here must also be made in the Curriculum or Practice tab to reach students.</p>' : ""}`;
  document.querySelectorAll("[data-bfs]").forEach((b) => b.addEventListener("click", () => { B.flagStatus = b.dataset.bfs; render(); }));
  bWireFlags($("#bflaglist"), () => render());
}
