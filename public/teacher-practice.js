// Teacher dashboard: "Practice" tab. Manages the practice question bank, spreadsheet upload, student access and results.
// Uses api, esc, $, toast, mathify (app.js) and guarded (teacher.html).
const P = { course: null, sub: "questions", editor: null, importRows: null, importInfo: "", importErrors: [], resultsFor: null };
const PLETTERS = "ABCDE";

async function viewPractice() {
  if (P.course) return viewPracticeCourse(P.course);
  const { courses, aiEnabled } = await api("/api/admin/practice/courses");
  $("#view").innerHTML = `<h1>Practice question bank</h1>
  <p class="muted">Exam-style practice for students, at <a href="/practice" target="_blank" rel="noopener">satyaacademy.org/practice</a>. Units marked <strong>free</strong> are open to every visitor; the rest are only for students you give access to.</p>
  <div class="card">${aiEnabled ? '<span class="chip ok">AI marking is on</span> <span class="muted">Written answers are marked point by point against your rubric.</span>'
    : '<span class="chip warn">AI marking is off</span> <span class="muted">Students still see your marking points and model solution after answering. To switch marking on, add the <code>ANTHROPIC_API_KEY</code> secret in Cloudflare (see UPGRADE-STEPS.md).</span>'}</div>
  <div class="card"><h2 style="margin-top:0">New practice course</h2><form id="pnew"><div class="row"><div><label for="pn-title">Course title</label><input id="pn-title" placeholder="e.g. AP Calculus AB" required></div>
  <div><label for="pn-grade">Level</label><input id="pn-grade" placeholder="e.g. Grades 11-12"></div></div>
  <label for="pn-desc">Short description</label><textarea id="pn-desc"></textarea><div class="actions"><button class="btn" type="submit">Create course</button></div></form></div>
  ${courses.length ? `<div class="grid">${courses.map((c) => `<button class="card coursecard" data-popen="${c.id}"><h3>${esc(c.title)}</h3><p class="muted" style="margin:.2rem 0">${esc(c.grade)}</p>
    <p style="margin:.4rem 0">${c.unitCount} units · ${c.questionCount} questions · ${c.studentCount} students with access</p>${c.published ? '<span class="chip ok">Visible on the website</span>' : '<span class="chip warn">Draft (hidden)</span>'}</button>`).join("")}</div>`
    : '<p class="muted">No practice courses yet. Create one above, then upload your questions from a spreadsheet.</p>'}`;
  $("#pnew").addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
    const r = await api("/api/admin/practice/courses", { json: { title: $("#pn-title").value, grade: $("#pn-grade").value, description: $("#pn-desc").value } });
    P.course = r.id; P.sub = "upload"; P.editor = null; render();
  }); });
  document.querySelectorAll("[data-popen]").forEach((b) => b.addEventListener("click", () => { P.course = Number(b.dataset.popen); P.sub = "questions"; P.editor = null; render(); }));
}

async function viewPracticeCourse(id) {
  const d = await api("/api/admin/practice/courses/" + id);
  const c = d.course;
  const subs = [["questions", "Units & questions"], ["upload", "Upload spreadsheet"], ["students", "Students & results"]];
  $("#view").innerHTML = `<p><button class="btn secondary small" id="pback" type="button">← All practice courses</button></p>
  <h1>${esc(c.title)} ${c.published ? '<span class="chip ok">Visible</span>' : '<span class="chip warn">Draft</span>'}</h1>
  <p><a href="/practice#/c/${esc(c.slug)}" target="_blank" rel="noopener">Open this course as students see it ↗</a></p>
  <div class="tabs" role="tablist">${subs.map(([k, l]) => `<button role="tab" aria-selected="${P.sub === k}" data-psub="${k}">${l}</button>`).join("")}</div><div id="psub"></div>`;
  $("#pback").addEventListener("click", () => { P.course = null; P.editor = null; render(); });
  document.querySelectorAll("[data-psub]").forEach((b) => b.addEventListener("click", () => { P.sub = b.dataset.psub; P.editor = null; render(); }));
  if (P.sub === "upload") return viewImport(d);
  if (P.sub === "students") return viewAccess(d);
  return viewTree(d);
}

// ---------- units, topics, questions ----------
function viewTree(d) {
  const c = d.course;
  const qsOf = (tid) => d.questions.filter((q) => q.topicId === tid);
  $("#psub").innerHTML = `<div id="editor"></div>
  <div class="card"><h2 style="margin-top:0">Course details</h2><form id="pcform"><div class="row"><div><label for="pc-title">Title</label><input id="pc-title" value="${esc(c.title)}" required></div>
  <div><label for="pc-slug">Short link name</label><input id="pc-slug" value="${esc(c.slug)}" pattern="[a-z0-9][a-z0-9-]+" required><p class="hint">Used in the link: /practice#/c/${esc(c.slug)}</p></div>
  <div><label for="pc-grade">Level</label><input id="pc-grade" value="${esc(c.grade)}"></div></div>
  <label for="pc-desc">Description</label><textarea id="pc-desc">${esc(c.description)}</textarea>
  <label><input type="checkbox" id="pc-pub" ${c.published ? "checked" : ""}>Show this course on the website</label><p class="hint">Keep this off until your questions are ready.</p>
  <div class="actions"><button class="btn" type="submit">Save details</button><button class="btn danger" type="button" id="pcdel">Delete course</button></div></form></div>
  <h2>Units, topics and questions</h2>
  <div class="card tree">${d.units.length ? d.units.map((u, ui) => `<div class="unitbox"><div class="unithead"><h3>Unit ${ui + 1}: ${esc(u.title)} ${u.isFree ? '<span class="chip ok">Free for everyone</span>' : '<span class="chip">Students with access</span>'}</h3>
      <div class="actions" style="margin:0"><button class="btn secondary small" data-eunit="${u.id}">Edit unit</button><button class="btn secondary small" data-addtopic="${u.id}">Add topic</button><button class="btn danger small" data-delunit="${u.id}">Delete</button></div></div>
      ${d.topics.filter((t) => t.unitId === u.id).map((t) => `<div class="topicbox"><div class="unithead"><strong>${esc(t.title)}</strong> <span class="muted">${qsOf(t.id).length} question${qsOf(t.id).length === 1 ? "" : "s"}${t.videoUrl ? " · video" : ""}${t.notesFileKey ? " · notes" : ""}</span>
        <div class="actions" style="margin:0"><button class="btn small" data-addq="${t.id}">Add question</button><button class="btn secondary small" data-etopic="${t.id}">Edit topic</button><button class="btn danger small" data-deltopic="${t.id}">Delete</button></div></div>
        ${qsOf(t.id).map((q, qi) => `<div class="qline"><span class="chip">${qi + 1}. ${q.type === "mcq" ? "MCQ" : "Written · " + q.maxPoints + " pts"}</span><div class="main clamp rich">${esc(q.stem)}</div>
          ${q.published ? "" : '<span class="chip warn">Hidden</span>'}<button class="btn secondary small" data-eq="${q.id}">Edit</button><button class="btn danger small" data-delq="${q.id}">Delete</button></div>`).join("")}</div>`).join("") || '<p class="muted">No topics yet.</p>'}
    </div>`).join("") : '<p class="muted">No units yet. Add one below, or use <strong>Upload spreadsheet</strong> to add units, topics and questions in one go.</p>'}
  <form id="paddunit" class="row" style="align-items:end;margin-top:1rem"><div><label for="pu-title">New unit title</label><input id="pu-title" placeholder="e.g. Limits and Continuity" required></div>
  <div><label><input type="checkbox" id="pu-free">Free for everyone</label></div><div><button class="btn" type="submit">Add unit</button></div></form></div>`;
  mathify($("#psub"));
  $("#pcform").addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
    await api(`/api/admin/practice/courses/${c.id}/update`, { json: { title: $("#pc-title").value, slug: $("#pc-slug").value.trim().toLowerCase(), grade: $("#pc-grade").value, description: $("#pc-desc").value, published: $("#pc-pub").checked } });
    toast("Saved"); render();
  }); });
  $("#pcdel").addEventListener("click", () => guarded($("#pcdel"), async () => {
    if (!confirm(`Delete "${c.title}" with all its units, questions and every student's answers? This cannot be undone.`)) return;
    await api(`/api/admin/practice/courses/${c.id}/delete`, { json: {} }); P.course = null; render();
  }));
  $("#paddunit").addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
    await api(`/api/admin/practice/courses/${c.id}/units`, { json: { title: $("#pu-title").value, isFree: $("#pu-free").checked } }); toast("Unit added"); render();
  }); });
  const on = (attr, fn) => document.querySelectorAll(`[${attr}]`).forEach((b) => b.addEventListener("click", () => fn(Number(b.getAttribute(attr)), b)));
  const del = (what, url) => (id, b) => guarded(b, async () => { if (!confirm(`Delete this ${what}? This cannot be undone.`)) return; await api(url(id), { json: {} }); P.editor = null; render(); });
  on("data-delunit", del("unit with all its topics and questions", (id) => `/api/admin/practice/units/${id}/delete`));
  on("data-deltopic", del("topic with all its questions", (id) => `/api/admin/practice/topics/${id}/delete`));
  on("data-delq", del("question", (id) => `/api/admin/practice/questions/${id}/delete`));
  on("data-eunit", (id) => openEditor(d, { kind: "unit", data: d.units.find((u) => u.id === id) }));
  on("data-addtopic", (id) => openEditor(d, { kind: "topic", unitId: id, data: { title: "", videoUrl: "", notesFileKey: "", notesFileName: "" } }));
  on("data-etopic", (id) => openEditor(d, { kind: "topic", data: Object.assign({}, d.topics.find((t) => t.id === id)) }));
  on("data-addq", (id) => openEditor(d, { kind: "question", topicId: id, data: { type: "mcq", stem: "", choices: ["", "", "", ""], correctIndex: 0, explanation: "", rubric: [{ points: 1, criterion: "" }], difficulty: "", imageKey: "", published: 1 } }));
  on("data-eq", (id) => { const q = d.questions.find((x) => x.id === id); openEditor(d, { kind: "question", data: JSON.parse(JSON.stringify(Object.assign({}, q, { rubric: q.rubric.length ? q.rubric : [{ points: 1, criterion: "" }], choices: q.choices.length ? q.choices : ["", "", "", ""] }))) }); });
  if (P.editor) openEditor(d, P.editor);
}

function openEditor(d, ed) {
  P.editor = ed;
  const box = $("#editor"), x = ed.data;
  const close = '<button class="btn secondary" type="button" id="edclose">Cancel</button>';
  if (ed.kind === "unit") {
    box.innerHTML = `<div class="card"><h2 style="margin-top:0">Edit unit</h2><form id="edform"><div class="row"><div><label for="ed-title">Title</label><input id="ed-title" value="${esc(x.title)}" required></div>
    <div><label for="ed-pos">Order number</label><input id="ed-pos" type="number" min="1" value="${x.position}"></div></div>
    <label><input type="checkbox" id="ed-free" ${x.isFree ? "checked" : ""}>Free for everyone (visitors can practise this unit without an account)</label>
    <div class="actions"><button class="btn" type="submit">Save unit</button>${close}</div></form></div>`;
    $("#edform").addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
      await api(`/api/admin/practice/units/${x.id}/update`, { json: { title: $("#ed-title").value, position: Number($("#ed-pos").value), isFree: $("#ed-free").checked } });
      P.editor = null; toast("Unit saved"); render();
    }); });
  } else if (ed.kind === "topic") {
    box.innerHTML = `<div class="card"><h2 style="margin-top:0">${x.id ? "Edit topic" : "Add a topic"}</h2><form id="edform"><div class="row"><div><label for="ed-title">Topic title</label><input id="ed-title" value="${esc(x.title)}" required></div>
    ${x.id ? `<div><label for="ed-pos">Order number</label><input id="ed-pos" type="number" min="1" value="${x.position}"></div>` : ""}</div>
    <label for="ed-video">Video lesson link (optional, https://…)</label><input id="ed-video" value="${esc(x.videoUrl)}" placeholder="https://www.youtube.com/watch?v=…">
    <label for="ed-notes">Notes PDF (optional)</label><input id="ed-notes" type="file" accept=".pdf"><p class="hint" id="ed-notes-state">${x.notesFileKey ? "Attached: " + esc(x.notesFileName) + ' · <button type="button" class="linkbtn" id="ed-notes-rm">remove</button>' : "Up to 25 MB."}</p>
    <div class="actions"><button class="btn" type="submit">${x.id ? "Save topic" : "Add topic"}</button>${close}</div></form></div>`;
    pUpload("ed-notes", x, "notesFileKey", "notesFileName");
    const rm = $("#ed-notes-rm"); if (rm) rm.addEventListener("click", () => { x.notesFileKey = ""; x.notesFileName = ""; $("#ed-notes-state").textContent = "Removed (save to confirm)."; });
    $("#edform").addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
      const body = { title: $("#ed-title").value, videoUrl: $("#ed-video").value.trim(), notesFileKey: x.notesFileKey, notesFileName: x.notesFileName };
      if (x.id) await api(`/api/admin/practice/topics/${x.id}/update`, { json: Object.assign(body, { position: Number($("#ed-pos").value) }) });
      else await api(`/api/admin/practice/units/${ed.unitId}/topics`, { json: body });
      P.editor = null; toast("Topic saved"); render();
    }); });
  } else {
    const mcq = x.type === "mcq";
    box.innerHTML = `<div class="card"><h2 style="margin-top:0">${x.id ? "Edit question" : "Add a question"}</h2><form id="edform">
    <div class="row"><div><label for="ed-type">Type</label><select id="ed-type"><option value="mcq" ${mcq ? "selected" : ""}>Multiple choice</option><option value="frq" ${mcq ? "" : "selected"}>Written answer (marked by rubric)</option></select></div>
    <div><label for="ed-diff">Difficulty</label><select id="ed-diff">${["", "easy", "medium", "hard"].map((v) => `<option value="${v}" ${x.difficulty === v ? "selected" : ""}>${v || "Not set"}</option>`).join("")}</select></div></div>
    <label for="ed-stem">Question</label><textarea id="ed-stem" rows="5">${esc(x.stem)}</textarea>
    <p class="hint">Write maths between dollar signs, e.g. <code>$\\lim_{x\\to 2} \\frac{x^2-4}{x-2}$</code>. Preview:</p><div class="preview pre rich" id="ed-prev"></div>
    <label for="ed-img">Picture or graph (optional)</label><input id="ed-img" type="file" accept=".png,.jpg,.jpeg,.webp"><p class="hint" id="ed-img-state">${x.imageKey ? 'Picture attached · <button type="button" class="linkbtn" id="ed-img-rm">remove</button>' : "PNG, JPG or WEBP."}</p>
    <div id="ed-typebox"></div>
    <label for="ed-expl" id="ed-expl-l">${mcq ? "Explanation (shown after the student answers)" : "Model solution (shown after marking, and used by the AI marker)"}</label><textarea id="ed-expl" rows="5">${esc(x.explanation)}</textarea>
    ${x.id ? `<label><input type="checkbox" id="ed-pub" ${x.published ? "checked" : ""}>Show this question to students</label>` : ""}
    <p class="error" id="ed-err" role="alert"></p><div class="actions"><button class="btn" type="submit">${x.id ? "Save question" : "Add question"}</button>${close}</div></form></div>`;
    const typeBox = () => {
      $("#ed-expl-l").textContent = $("#ed-type").value === "mcq" ? "Explanation (shown after the student answers)" : "Model solution (shown after marking, and used by the AI marker)";
      if ($("#ed-type").value === "mcq") {
        $("#ed-typebox").innerHTML = `<fieldset class="card note" style="margin-top:1rem"><legend><strong>Options</strong> (tick the correct one; leave E empty if not needed)</legend>
        ${[0, 1, 2, 3, 4].map((i) => `<div style="display:flex;gap:.5rem;align-items:center;margin:.35rem 0"><input type="radio" name="ed-correct" value="${i}" aria-label="Option ${PLETTERS[i]} is correct" ${x.correctIndex === i ? "checked" : ""}><strong>${PLETTERS[i]}</strong><input id="ed-c${i}" value="${esc(x.choices[i] || "")}" aria-label="Option ${PLETTERS[i]}"></div>`).join("")}</fieldset>`;
      } else {
        $("#ed-typebox").innerHTML = `<fieldset class="card note" style="margin-top:1rem"><legend><strong>Marking points (rubric)</strong></legend><p class="hint">One line per point a student can earn, like an AP scoring guide. Total: <b id="ed-total"></b> points.</p>
        <div id="ed-rub">${x.rubric.map((r, i) => `<div class="row" style="grid-template-columns:90px 1fr auto;align-items:center"><input type="number" min="1" max="20" value="${r.points}" data-rp="${i}" aria-label="Points"><input value="${esc(r.criterion)}" data-rc="${i}" placeholder="e.g. Finds the limit is 6 with supporting work" aria-label="What earns this point"><button class="btn danger small" type="button" data-rdel="${i}" ${x.rubric.length < 2 ? "disabled" : ""}>✕</button></div>`).join("")}</div>
        <button class="btn secondary small" type="button" id="ed-radd">Add a marking point</button></fieldset>`;
        const total = () => { $("#ed-total").textContent = x.rubric.reduce((s, r) => s + (Number(r.points) || 0), 0); };
        total();
        document.querySelectorAll("[data-rp]").forEach((el) => el.addEventListener("input", () => { x.rubric[el.dataset.rp].points = Number(el.value); total(); }));
        document.querySelectorAll("[data-rc]").forEach((el) => el.addEventListener("input", () => { x.rubric[el.dataset.rc].criterion = el.value; }));
        document.querySelectorAll("[data-rdel]").forEach((el) => el.addEventListener("click", () => { x.rubric.splice(Number(el.dataset.rdel), 1); typeBox(); }));
        $("#ed-radd").addEventListener("click", () => { x.rubric.push({ points: 1, criterion: "" }); typeBox(); });
      }
    };
    typeBox();
    $("#ed-type").addEventListener("change", () => { x.type = $("#ed-type").value; typeBox(); });
    const prev = () => { $("#ed-prev").textContent = $("#ed-stem").value; mathify($("#ed-prev")); };
    let t; $("#ed-stem").addEventListener("input", () => { clearTimeout(t); t = setTimeout(prev, 300); }); prev();
    pUpload("ed-img", x, "imageKey", null);
    const rm = $("#ed-img-rm"); if (rm) rm.addEventListener("click", () => { x.imageKey = ""; $("#ed-img-state").textContent = "Removed (save to confirm)."; });
    $("#edform").addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
      $("#ed-err").textContent = "";
      const type = $("#ed-type").value;
      const body = { type, stem: $("#ed-stem").value, explanation: $("#ed-expl").value, difficulty: $("#ed-diff").value, imageKey: x.imageKey || "" };
      if (type === "mcq") {
        body.choices = [0, 1, 2, 3, 4].map((i) => $("#ed-c" + i).value);
        const ck = document.querySelector('input[name="ed-correct"]:checked');
        if (!ck) { $("#ed-err").textContent = "Tick the correct option."; return; }
        body.correctIndex = Number(ck.value);
      } else body.rubric = x.rubric;
      try {
        if (x.id) await api(`/api/admin/practice/questions/${x.id}/update`, { json: Object.assign(body, { published: $("#ed-pub").checked }) });
        else await api(`/api/admin/practice/topics/${ed.topicId}/questions`, { json: body });
      } catch (err) { $("#ed-err").textContent = err.message; return; }
      P.editor = ed.kind === "question" && !x.id ? { kind: "question", topicId: ed.topicId, data: { type, stem: "", choices: ["", "", "", ""], correctIndex: 0, explanation: "", rubric: [{ points: 1, criterion: "" }], difficulty: x.difficulty, imageKey: "", published: 1 } } : null;
      toast(x.id ? "Question saved" : "Question added. Add another below, or press Cancel."); render();
    }); });
  }
  $("#edclose").addEventListener("click", () => { P.editor = null; box.innerHTML = ""; });
  box.scrollIntoView({ behavior: "smooth", block: "start" });
}
function pUpload(id, obj, keyField, nameField) {
  $("#" + id).addEventListener("change", async (e) => {
    const file = e.target.files[0]; if (!file) return;
    $("#" + id + "-state").textContent = "Uploading…";
    try {
      const form = new FormData(); form.append("file", file);
      const r = await api("/api/admin/upload", { form });
      obj[keyField] = r.key; if (nameField) obj[nameField] = r.name;
      $("#" + id + "-state").textContent = "Attached: " + r.name + " (save to keep it)";
    } catch (err) { $("#" + id + "-state").textContent = ""; toast(err.message, true); e.target.value = ""; }
  });
}

// ---------- spreadsheet upload ----------
// Reads CSV text (Excel/Google Sheets "CSV UTF-8"), handling quotes, commas and line breaks inside cells.
function parseCsv(textIn) {
  const s = textIn.replace(/^\uFEFF/, ""), rows = []; let row = [], cell = "", q = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) { if (ch === '"') { if (s[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === ",") { row.push(cell); cell = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && s[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
    else cell += ch;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows;
}
const HEADER_ALIASES = { unit: ["unit", "unit title"], free: ["free", "free unit", "is free"], topic: ["topic", "topic title"], type: ["type", "question type"],
  question: ["question", "question text", "stem"], a: ["a", "option a", "choice a"], b: ["b", "option b", "choice b"], c: ["c", "option c", "choice c"], d: ["d", "option d", "choice d"], e: ["e", "option e", "choice e"],
  answer: ["answer", "correct", "correct answer", "correct option"], rubric: ["rubric", "marking points", "scoring guide"], explanation: ["explanation", "solution", "model solution"], difficulty: ["difficulty", "level"] };
function rowsFromCsv(textIn) {
  const grid = parseCsv(textIn).filter((r) => r.some((c) => c.trim()));
  if (grid.length < 2) return { error: "The file needs a header row and at least one question row." };
  const head = grid[0].map((h) => h.trim().toLowerCase()), col = {};
  for (const [key, names] of Object.entries(HEADER_ALIASES)) { const i = head.findIndex((h) => names.includes(h)); if (i >= 0) col[key] = i; }
  const missing = ["unit", "topic", "type", "question"].filter((k) => col[k] === undefined);
  if (missing.length) return { error: "These columns are missing from the first row: " + missing.join(", ") + ". Start from the template." };
  const rows = grid.slice(1).map((r, i) => { const o = { line: i + 2 }; for (const [k, ci] of Object.entries(col)) o[k] = (r[ci] || "").trim(); return o; });
  return { rows };
}
function viewImport(d) {
  const units = [...new Set((P.importRows || []).map((r) => r.unit))];
  $("#psub").innerHTML = `<div class="card"><h2 style="margin-top:0">Upload questions from a spreadsheet</h2>
  <ol><li>Download the <a href="/practice-template.csv" download>question template</a> and open it in Excel or Google Sheets.</li>
  <li>Add one question per row. Keep the first row (the column names) as it is.</li>
  <li>Save as <strong>CSV UTF-8</strong> (Excel: File → Save As → "CSV UTF-8"; Google Sheets: File → Download → CSV).</li>
  <li>Choose the file below, check the summary, then press <strong>Import</strong>.</li></ol>
  <details><summary><strong>What goes in each column</strong></summary><div class="tablewrap"><table><tbody>
  <tr><th>unit</th><td>Unit title, e.g. <em>Limits and Continuity</em> (the unit number is added automatically). A new unit is created the first time a title appears.</td></tr>
  <tr><th>free</th><td><em>yes</em> if a new unit should be free for every visitor (usually just Unit 1). Leave blank otherwise.</td></tr>
  <tr><th>topic</th><td>Topic title inside the unit.</td></tr>
  <tr><th>type</th><td><em>MCQ</em> (multiple choice) or <em>FRQ</em> (written answer).</td></tr>
  <tr><th>question</th><td>The question. Put maths between dollar signs: <code>$x^2$</code>.</td></tr>
  <tr><th>a, b, c, d, e</th><td>MCQ options (e is optional). Leave blank for FRQ.</td></tr>
  <tr><th>answer</th><td>MCQ only: the letter of the correct option, e.g. <em>C</em>.</td></tr>
  <tr><th>rubric</th><td>FRQ only: marking points separated by <code>|</code>, each starting with its points, e.g. <code>1: factors the numerator | 2: finds the limit is 6</code>.</td></tr>
  <tr><th>explanation</th><td>Explanation (MCQ) or model solution (FRQ).</td></tr>
  <tr><th>difficulty</th><td><em>easy</em>, <em>medium</em>, <em>hard</em> or blank.</td></tr></tbody></table></div></details>
  <label for="imp-file">Spreadsheet file (.csv)</label><input id="imp-file" type="file" accept=".csv,text/csv">
  <div id="imp-out">${P.importRows ? `<div class="card note" style="margin-top:1rem"><strong>${P.importRows.length} questions ready</strong> (${P.importRows.filter((r) => /^(mcq|mc|multiple choice)$/i.test(r.type)).length} multiple choice, ${P.importRows.filter((r) => /^(frq|fr|free response|written)$/i.test(r.type)).length} written) in ${units.length} unit${units.length === 1 ? "" : "s"}: ${units.map(esc).join(", ")}.
    <div class="actions"><button class="btn" type="button" id="imp-go">Import ${P.importRows.length} questions</button><button class="btn secondary" type="button" id="imp-clear">Choose another file</button></div></div>` : ""}
  ${P.importInfo ? `<p class="error">${esc(P.importInfo)}</p>` : ""}${P.importErrors.length ? `<div class="importerr"><ul>${P.importErrors.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></div>` : ""}</div></div>`;
  $("#imp-file").addEventListener("change", async (e) => {
    const f = e.target.files[0]; if (!f) return;
    P.importErrors = []; P.importInfo = ""; P.importRows = null;
    if (/\.xlsx?$/i.test(f.name)) { P.importInfo = "That is an Excel file. In Excel use File → Save As → CSV UTF-8, then choose the .csv file here."; return viewImport(d); }
    const r = rowsFromCsv(await f.text());
    if (r.error) P.importInfo = r.error; else P.importRows = r.rows;
    viewImport(d);
  });
  const go = $("#imp-go");
  if (go) go.addEventListener("click", () => guarded(go, async () => {
    try {
      const r = await api(`/api/admin/practice/courses/${d.course.id}/import`, { json: { rows: P.importRows } });
      P.importRows = null; P.importErrors = []; P.importInfo = "";
      alert(`Imported ${r.questions} questions${r.newUnits ? `, ${r.newUnits} new units` : ""}${r.newTopics ? `, ${r.newTopics} new topics` : ""}.`);
      P.sub = "questions"; render();
    } catch (err) {
      P.importInfo = err.message; P.importErrors = (err.data && err.data.errors) || [];
      viewImport(d);
    }
  }));
  const clr = $("#imp-clear"); if (clr) clr.addEventListener("click", () => { P.importRows = null; P.importErrors = []; P.importInfo = ""; viewImport(d); });
}

// ---------- students: access and results ----------
async function viewAccess(d) {
  const { students } = await api(`/api/admin/practice/courses/${d.course.id}/access`);
  const today = new Date().toISOString().slice(0, 10);
  const plus30 = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);
  $("#psub").innerHTML = `<div class="card"><p style="margin:0">Free units are open to everyone. Give a student access to unlock <strong>all units</strong> of this course. Set an end date for monthly plans, or leave it blank for no end date.</p></div>
  <div class="card tablewrap">${students.length ? `<table><thead><tr><th>Student</th><th>Access</th><th>Questions tried</th><th>Score</th><th>Last practice (UTC)</th><th>Actions</th></tr></thead><tbody>
  ${students.map((s) => `<tr><td>${esc(s.displayName)}<br><small class="muted">${esc(s.username)}</small>${s.active ? "" : ' <span class="chip bad">Switched off</span>'}</td>
    <td>${s.hasAccess ? `<span class="chip ok">Yes${s.expiresOn ? " until " + esc(s.expiresOn) : ""}</span>` : s.hadAccess ? `<span class="chip bad">Ended ${esc(s.expiresOn)}</span>` : '<span class="muted">Free units only</span>'}</td>
    <td>${s.questionsTried}</td><td>${s.scorePct == null ? "–" : s.scorePct + "%"}</td><td>${esc(String(s.lastActive || "").slice(0, 16)) || '<span class="muted">never</span>'}</td>
    <td><div class="actions" style="margin:0;align-items:center"><input type="date" id="exp-${s.id}" value="${esc(s.expiresOn && s.expiresOn >= today ? s.expiresOn : plus30)}" min="${today}" style="width:auto" aria-label="Access until">
      <button class="btn small" data-grant="${s.id}">${s.hasAccess ? "Update" : "Give access"}</button><button class="btn secondary small" data-nodate="${s.id}">${s.hasAccess && !s.expiresOn ? "No end date ✓" : "No end date"}</button>
      ${s.hadAccess ? `<button class="btn danger small" data-revoke="${s.id}">Remove</button>` : ""}<button class="btn secondary small" data-answers="${s.id}" data-name="${esc(s.displayName)}">Answers</button></div></td></tr>`).join("")}</tbody></table>`
    : '<p class="muted">No students yet. Add students in the Students tab first.</p>'}</div><div id="answers"></div>`;
  const grant = (id, expiresOn, b) => guarded(b, async () => { await api(`/api/admin/practice/courses/${d.course.id}/access`, { json: { userId: id, grant: true, expiresOn } }); toast("Access saved"); viewAccess(d); });
  document.querySelectorAll("[data-grant]").forEach((b) => b.addEventListener("click", () => grant(Number(b.dataset.grant), $("#exp-" + b.dataset.grant).value, b)));
  document.querySelectorAll("[data-nodate]").forEach((b) => b.addEventListener("click", () => grant(Number(b.dataset.nodate), "", b)));
  document.querySelectorAll("[data-revoke]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    if (!confirm("Remove this student's access to the locked units? Their answers are kept.")) return;
    await api(`/api/admin/practice/courses/${d.course.id}/access`, { json: { userId: Number(b.dataset.revoke), grant: false } }); viewAccess(d);
  })));
  document.querySelectorAll("[data-answers]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    const { attempts } = await api(`/api/admin/practice/students/${b.dataset.answers}/attempts`);
    $("#answers").innerHTML = `<h2>${esc(b.dataset.name)}: latest 100 answers (all practice courses)</h2>${attempts.length ? attempts.map((a) => `<div class="card"><p class="eyebrow">${esc(a.courseTitle)} · ${esc(a.unitTitle)} · ${esc(a.topicTitle)} · ${esc(String(a.at).slice(0, 16))} UTC</p>
      <div class="pre rich clamp">${esc(a.stem)}</div>
      ${a.type === "mcq" ? `<p>${a.correct ? '<span class="chip ok">Right</span>' : '<span class="chip bad">Wrong</span>'} Chose ${PLETTERS[a.chosenIndex] || "?"}</p>`
        : `<p><span class="chip ${a.points === a.maxPoints ? "ok" : a.points ? "warn" : "bad"}">${a.aiGraded ? a.points + "/" + a.maxPoints : "Not marked"}</span></p><h3>Answer</h3><div class="pre rich">${esc(a.answerText)}</div>
          ${a.aiFeedback ? `<details class="explain"><summary>AI marking</summary>${a.aiFeedback.items.map((it) => `<p><strong>${it.earned}/${it.points}</strong> ${esc(it.criterion)}<br><span class="muted">${esc(it.reason)}</span></p>`).join("")}<p class="rich">${esc(a.aiFeedback.summary)}</p></details>` : ""}`}</div>`).join("")
      : '<div class="card"><p class="muted" style="margin:0">No practice answers yet.</p></div>'}`;
    mathify($("#answers")); $("#answers").scrollIntoView({ behavior: "smooth" });
  })));
}
