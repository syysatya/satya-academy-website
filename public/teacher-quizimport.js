// Teacher: bulk quiz import from ChatGPT (or any text in the quiz format), for one topic or a whole unit.
/* global parseQuizText quizPrompt matchTopic pastedMarkdown lessonHtml inlineHtml mathify guarded */

function copyText(text, btn) {
  const done = () => { const o = btn.textContent; btn.textContent = "Copied ✓"; setTimeout(() => { btn.textContent = o; }, 1800); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, () => { fallback(); });
  else fallback();
  function fallback() { const t = document.createElement("textarea"); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand("copy"); done(); } catch (e) { toast("Select the prompt and copy it with Ctrl+C.", true); } t.remove(); }
}
function previewQuestions(qs) {
  return qs.map((q, i) => `<div class="qprev"><div class="qprevhead">Question ${i + 1}</div><div class="rich">${lessonHtml(q.stem)}</div>
    <ol class="qprevchoices" type="A">${q.choices.map((c, j) => `<li class="${j === q.correctIndex ? "right" : ""}">${inlineHtml(c)}${j === q.correctIndex ? ' <span class="chip ok">correct</span>' : ""}</li>`).join("")}</ol>
    ${q.explanation ? `<details><summary>Explanation</summary><div class="rich">${lessonHtml(q.explanation)}</div></details>` : '<p class="warntext">No explanation given.</p>'}</div>`).join("");
}
function wirePasteBox(ta) {
  // Pasting ChatGPT's rendered answer: turn its maths back into $...$ so the parser and preview keep it.
  ta.addEventListener("paste", (e) => { const md = pastedMarkdown(e.clipboardData.getData("text/html"), e.clipboardData.getData("text/plain")); if (md) { e.preventDefault(); ta.setRangeText(md, ta.selectionStart, ta.selectionEnd, "end"); ta.dispatchEvent(new Event("input")); } });
}

// ---------- one topic (inside the quiz editor) ----------
function openTopicImport(box, info, onAdd) {
  let count = 8;
  const prompt = () => quizPrompt({ course: info.courseTitle, topics: [{ title: info.title, objectives: info.objectives }], count });
  box.hidden = false;
  box.innerHTML = `<div class="card importbox"><div class="row2"><h2 style="margin:0">Bulk import from ChatGPT</h2><button class="btn secondary small" type="button" id="qi-close">Close</button></div>
    <ol class="steps">
      <li><strong>Copy this prompt into ChatGPT.</strong> <label class="inline">Questions: <select id="qi-n">${[5, 6, 8, 10, 12, 15, 20].map((n) => `<option ${n === count ? "selected" : ""}>${n}</option>`).join("")}</select></label>
        <textarea id="qi-prompt" rows="8"></textarea><p class="hint">You can edit the prompt before copying it.</p><div class="actions" style="margin-top:.4rem"><button class="btn small" type="button" id="qi-copy">Copy prompt</button><a class="btn secondary small" href="https://chatgpt.com/" target="_blank" rel="noopener">Open ChatGPT ↗</a></div></li>
      <li><strong>Paste ChatGPT's answer here.</strong> Use the copy button on its code block.<textarea id="qi-text" rows="10" placeholder="Q1. …&#10;A) …&#10;B) …&#10;C) …&#10;D) …&#10;Answer: B&#10;Explanation: …"></textarea></li>
      <li><strong>Check, then add.</strong><div id="qi-result" class="hint">Paste the questions to see a preview.</div></li></ol>
    <div class="actions"><button class="btn" type="button" id="qi-add" disabled>Add to quiz</button><button class="btn secondary" type="button" id="qi-replace" disabled>Replace current questions</button></div></div>`;
  const ta = $("#qi-text"); wirePasteBox(ta);
  const showPrompt = () => { $("#qi-prompt").value = prompt(); };
  showPrompt();
  $("#qi-n").addEventListener("change", (e) => { count = Number(e.target.value); showPrompt(); });
  $("#qi-copy").addEventListener("click", (e) => copyText($("#qi-prompt").value, e.currentTarget));
  $("#qi-close").addEventListener("click", () => { box.hidden = true; box.innerHTML = ""; });
  let qs = [];
  const check = () => {
    const groups = parseQuizText(ta.value); qs = groups.flatMap((g) => g.questions); const errs = groups.flatMap((g) => g.errors);
    const r = $("#qi-result");
    r.className = "";
    r.innerHTML = !ta.value.trim() ? '<p class="hint">Paste the questions to see a preview.</p>' :
      `<p><span class="chip ${qs.length ? "ok" : "bad"}">${qs.length} question${qs.length === 1 ? "" : "s"} ready</span>${errs.length ? ` <span class="chip warn">${errs.length} problem${errs.length === 1 ? "" : "s"}</span>` : ""}</p>
      ${errs.length ? `<ul class="importerr">${errs.map((e) => `<li>${esc(e)}</li>`).join("")}</ul>` : ""}<div class="qprevlist">${previewQuestions(qs)}</div>`;
    mathify(r);
    $("#qi-add").disabled = $("#qi-replace").disabled = !qs.length;
  };
  let t = null; ta.addEventListener("input", () => { clearTimeout(t); t = setTimeout(check, 300); });
  $("#qi-add").addEventListener("click", () => onAdd(qs, false));
  $("#qi-replace").addEventListener("click", () => { if (confirm("Replace all current questions in this quiz with the imported ones?")) onAdd(qs, true); });
}

// ---------- whole unit (Course → Content) ----------
function openUnitImport(box, course, units, lessons, loose) {
  // units: [{title, lessonIds}] ; lessons: Map id -> {id,title,questionCount}; loose: ids of topics without a unit
  const groupsOf = units.filter((u) => u.lessonIds.length);
  if (loose && loose.length) groupsOf.push({ title: units.length ? "Topics without a unit" : "All topics", lessonIds: loose });
  let unitIdx = 0, count = 6;
  box.hidden = false;
  box.innerHTML = `<div class="card importbox"><div class="row2"><h2 style="margin:0">Bulk quiz import for a unit</h2><button class="btn secondary small" type="button" id="ui-close">Close</button></div>
    <p class="hint">ChatGPT writes questions for every topic in the unit. Each set starts with a <code>Topic:</code> line, and the questions go into that topic's quiz.</p>
    <ol class="steps">
      <li><strong>Choose the unit and copy the prompt into ChatGPT.</strong>
        <div class="row"><div><label for="ui-unit">Unit</label><select id="ui-unit">${groupsOf.map((u, i) => `<option value="${i}">${esc(u.title)} (${u.lessonIds.length} topics)</option>`).join("")}</select></div>
        <div><label for="ui-n">Questions per topic</label><select id="ui-n">${[3, 4, 5, 6, 8, 10].map((n) => `<option ${n === count ? "selected" : ""}>${n}</option>`).join("")}</select></div></div>
        <textarea id="ui-prompt" rows="9"></textarea><p class="hint" id="ui-tip"></p>
        <div class="actions" style="margin-top:.4rem"><button class="btn small" type="button" id="ui-copy">Copy prompt</button><a class="btn secondary small" href="https://chatgpt.com/" target="_blank" rel="noopener">Open ChatGPT ↗</a></div></li>
      <li><strong>Paste ChatGPT's answer here.</strong> For big units, paste several answers one after another.<textarea id="ui-text" rows="10" placeholder="Topic: 1.1 …&#10;Q1. …&#10;A) …&#10;…"></textarea></li>
      <li><strong>Check where each set goes.</strong><div id="ui-result" class="hint">Paste the questions to see where they will go.</div></li></ol>
    <div class="row" style="align-items:end"><div><label for="ui-mode">Existing questions</label><select id="ui-mode"><option value="add">Keep them and add the new ones</option><option value="replace">Replace them with the new ones</option></select></div>
    <div><button class="btn" type="button" id="ui-save" disabled>Save quizzes</button></div></div></div>`;
  const ta = $("#ui-text"); wirePasteBox(ta);
  if (!groupsOf.length) { $("#ui-prompt").value = ""; $("#ui-result").textContent = "This course has no topics yet. Add topics first."; return; }
  const showPrompt = () => {
    const u = groupsOf[unitIdx], ts = u.lessonIds.map((id) => lessons.get(id));
    $("#ui-prompt").value = quizPrompt({ course: course.title, level: course.grade, topics: ts.map((l) => ({ title: l.title })), count });
    $("#ui-tip").textContent = "You can edit the prompt, for example to say what each topic covers. " + (ts.length * count > 60 ? `That is ${ts.length * count} questions. If ChatGPT stops part-way, reply "continue", then paste all the parts here.` : "");
  };
  showPrompt();
  $("#ui-unit").addEventListener("change", (e) => { unitIdx = Number(e.target.value); showPrompt(); check(); });
  $("#ui-n").addEventListener("change", (e) => { count = Number(e.target.value); showPrompt(); });
  $("#ui-copy").addEventListener("click", (e) => copyText($("#ui-prompt").value, e.currentTarget));
  $("#ui-close").addEventListener("click", () => { box.hidden = true; box.innerHTML = ""; });
  const all = [...lessons.values()];
  let plan = [];
  function check() {
    const groups = parseQuizText(ta.value).filter((g) => g.questions.length || g.errors.length);
    const unitLessons = groupsOf[unitIdx].lessonIds.map((id) => lessons.get(id));
    plan = groups.map((g) => ({ g, target: g.title ? (matchTopic(g.title, unitLessons) || matchTopic(g.title, all)) : null }));
    const r = $("#ui-result"); r.className = "";
    if (!ta.value.trim()) { r.innerHTML = '<p class="hint">Paste the questions to see where they will go.</p>'; $("#ui-save").disabled = true; return; }
    r.innerHTML = `<div class="tablewrap"><table><thead><tr><th>From ChatGPT</th><th>Goes into topic</th><th>Questions</th></tr></thead><tbody>${plan.map((p, i) => `<tr>
      <td>${esc(p.g.title || "(no Topic: line)")}${p.g.errors.length ? `<ul class="importerr">${p.g.errors.map((e) => `<li>${esc(e)}</li>`).join("")}</ul>` : ""}</td>
      <td><select data-target="${i}"><option value="">Skip</option>${all.map((l) => `<option value="${l.id}" ${p.target && p.target.id === l.id ? "selected" : ""}>${esc(l.title)}</option>`).join("")}</select></td>
      <td>${p.g.questions.length} <button class="linkbtn" type="button" data-peek="${i}">preview</button></td></tr>
      <tr hidden id="peek-${i}"><td colspan="3"><div class="qprevlist">${previewQuestions(p.g.questions)}</div></td></tr>`).join("")}</tbody></table></div>`;
    r.querySelectorAll("[data-target]").forEach((s) => s.addEventListener("change", () => { const p = plan[Number(s.dataset.target)]; p.target = s.value ? lessons.get(Number(s.value)) : null; update(); }));
    r.querySelectorAll("[data-peek]").forEach((b) => b.addEventListener("click", () => { const row = $("#peek-" + b.dataset.peek); row.hidden = !row.hidden; if (!row.hidden) mathify(row); }));
    update();
  }
  function update() {
    const ready = plan.filter((p) => p.target && p.g.questions.length), n = ready.reduce((s, p) => s + p.g.questions.length, 0);
    const b = $("#ui-save"); b.disabled = !n; b.textContent = n ? `Save ${n} question${n === 1 ? "" : "s"} into ${new Set(ready.map((p) => p.target.id)).size} topic${ready.length === 1 ? "" : "s"}` : "Save quizzes";
  }
  let t = null; ta.addEventListener("input", () => { clearTimeout(t); t = setTimeout(check, 350); });
  $("#ui-save").addEventListener("click", (e) => guarded(e.currentTarget, async () => {
    const replace = $("#ui-mode").value === "replace", byTopic = new Map();
    plan.filter((p) => p.target && p.g.questions.length).forEach((p) => { if (!byTopic.has(p.target.id)) byTopic.set(p.target.id, []); byTopic.get(p.target.id).push(...p.g.questions); });
    if (replace && !confirm(`Replace the existing questions in ${byTopic.size} topic quiz${byTopic.size === 1 ? "" : "zes"}? This can't be undone.`)) return;
    let saved = 0;
    for (const [id, qs] of byTopic) {
      const existing = replace ? [] : (await api("/api/learn/admin/lessons/" + id + "/questions")).questions.map((q) => ({ stem: q.stem, choices: q.choices, correctIndex: q.correctIndex, explanation: q.explanation }));
      const all = existing.concat(qs);
      if (all.length > 50) throw new Error(`"${lessons.get(id).title}" would have ${all.length} questions (limit 50). Import fewer or choose "Replace".`);
      await api("/api/learn/admin/lessons/" + id + "/questions", { json: { questions: all } }); saved += qs.length;
    }
    toast(`Saved ${saved} questions into ${byTopic.size} topic quiz${byTopic.size === 1 ? "" : "zes"}`);
    box.hidden = true; box.innerHTML = ""; render();
  }));
}
