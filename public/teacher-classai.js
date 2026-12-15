// Admin → Class AI: each recorded class's AI analysis (summary, strengths, weak areas, talk time, teacher feedback),
// its transcript, and possible teacher-rule violations to review and, if needed, send to the teacher as a bell note.
async function viewClassAi(openId) {
  const v = $("#view"); v.innerHTML = '<p class="muted">Loading…</p>';
  let d; try { d = await api("/api/admin/classai"); } catch (e) { v.innerHTML = `<h1>Class AI</h1><div class="card empty"><p>${esc(e.message)}</p></div>`; return; }
  const when = (x) => (x ? new Date(x).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "");
  const talk = (st) => { const t = Object.entries((st && st.talkMs) || {}), sum = t.reduce((n, [, ms]) => n + ms, 0) || 1;
    return t.map(([k, ms]) => `${esc(k.replace(/ \(.*/, ""))} ${Math.round((ms / sum) * 100)}%`).join(" · "); };
  const chips = (c) => [c.status === "approved" ? '<span class="chip ok">Teacher approved</span>' : '<span class="chip warn">Waiting for teacher</span>',
    c.violations ? `<span class="chip bad">⚠ ${c.violations} possible violation${c.violations > 1 ? "s" : ""}</span>` : "",
    c.sentAt ? '<span class="chip">Sent to teacher</span>' : c.reviewedAt ? '<span class="chip">Reviewed</span>' : ""].join(" ");
  const w = d.waiting || {};
  v.innerHTML = `<h1>Class AI</h1>
    <p class="muted">Classes recorded on the class board are transcribed and analysed automatically, within Workers AI's free daily allowance.
      Teachers see the analysis in their Glimpse form (without violations); parents and students see only the summary the teacher saves.
      ${w.n ? `<br>Waiting to be transcribed: ${w.n} piece(s), about ${Math.round((w.ms || 0) / 60000)} min of speech.` : ""}</p>
    ${d.classes.length ? d.classes.map((c) => `<div class="card" style="padding:.8rem 1rem">
      <div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;align-items:center">
        <div><b>${esc(c.students || c.title)}</b> <span class="muted">· ${esc(c.title)} · ${esc(when(c.startAt || c.createdAt))}${c.teacher ? " · " + esc(c.teacher) : ""}</span>
          <div style="margin-top:.3rem">${chips(c)} ${c.stats && c.stats.talkMs ? `<span class="muted" style="font-size:.85rem">Talk: ${talk(c.stats)}</span>` : ""}</div></div>
        <button class="btn small secondary" type="button" data-open="${c.id}">Open</button></div>
      <div id="ca-${c.id}"></div></div>`).join("") : '<div class="card empty"><p class="muted">No analysed classes yet. They appear about an hour after a recorded class.</p></div>'}`;
  v.querySelectorAll("[data-open]").forEach((b) => b.addEventListener("click", () => openClassAi(Number(b.dataset.open), b)));
  if (openId) { const b = v.querySelector(`[data-open="${openId}"]`); if (b) openClassAi(openId, b); }
}
async function openClassAi(id, btn) {
  const box = $("#ca-" + id);
  if (box.innerHTML) { box.innerHTML = ""; btn.textContent = "Open"; return; }
  box.innerHTML = '<p class="muted">Loading…</p>';
  let c; try { c = await api("/api/admin/classai/" + id); } catch (e) { box.innerHTML = `<p>${esc(e.message)}</p>`; return; }
  btn.textContent = "Close";
  const a = c.analysis || {}, li = (x) => (Array.isArray(x) && x.length ? `<ul style="margin:.2rem 0 .6rem 1.1rem;padding:0">${x.map((t) => `<li>${esc(typeof t === "string" ? t : JSON.stringify(t))}</li>`).join("")}</ul>` : '<p class="muted" style="margin:.2rem 0 .6rem">—</p>');
  const vio = Array.isArray(a.possibleViolations) ? a.possibleViolations : [];
  const draft = vio.length ? `Hello ${String(c.teacher || "").split(" ")[0]}, a quick note about your class on ${String(c.startAt || "").slice(0, 10)}:\n` + vio.map((x) => `- ${x.rule}${x.evidence ? ` (${x.evidence})` : ""}`).join("\n") + "\nPlease keep the Satya Academy teacher terms in mind. Thank you!" : "";
  box.innerHTML = `<hr style="margin:.8rem 0">
    ${a.summary ? `<p><b>Summary:</b> ${esc(a.summary)}</p>` : '<p class="muted">No speech was found in this recording.</p>'}
    ${a.topics ? `<p><b>Topics:</b> ${esc(a.topics)}</p>` : ""}${a.engagement ? `<p><b>Engagement:</b> ${esc(a.engagement)}</p>` : ""}
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:.5rem 1rem">
      <div><b>Strengths</b>${li(a.strengths)}</div><div><b>To work on</b>${li(a.weaknesses)}</div><div><b>Recommendations</b>${li(a.recommendations)}</div></div>
    ${a.homework ? `<p><b>Homework given:</b> ${esc(a.homework)}</p>` : ""}
    ${a.teacherFeedback ? `<p><b>Feedback shown to the teacher:</b> ${esc(a.teacherFeedback)}</p>` : ""}
    <div class="card" style="padding:.7rem .9rem;background:var(--surface2)"><b>Possible violations</b> <span class="muted">(AI suggestions: check the transcript before acting)</span>
      ${vio.length ? `<ul style="margin:.3rem 0 .5rem 1.1rem;padding:0">${vio.map((x) => `<li><b>${esc(x.rule || "")}</b>${x.evidence ? ` — <span class="muted">${esc(x.evidence)}</span>` : ""}</li>`).join("")}</ul>` : '<p class="muted" style="margin:.3rem 0">None found.</p>'}
      ${c.teacherId ? `<label>Note to the teacher <span class="muted">(goes to their 🔔 bell; edit it first)</span><textarea id="ca-note-${id}" rows="4" maxlength="2000">${esc(draft)}</textarea></label>
        <div class="actions"><button class="btn small" type="button" id="ca-send-${id}">Send to teacher</button>${c.reviewedAt ? "" : `<button class="btn small secondary" type="button" id="ca-rev-${id}">Mark reviewed (no action)</button>`}</div>`
      : `<div class="actions">${c.reviewedAt ? "" : `<button class="btn small secondary" type="button" id="ca-rev-${id}">Mark reviewed</button>`}</div>`}</div>
    <details style="margin-top:.6rem"><summary style="cursor:pointer;font-weight:700">Transcript</summary><pre class="pre" style="white-space:pre-wrap;max-height:420px;overflow:auto;font-size:.85rem">${esc(c.transcript || "—")}</pre></details>`;
  const send = $("#ca-send-" + id), rev = $("#ca-rev-" + id);
  if (send) send.addEventListener("click", () => guarded(send, async () => {
    if (!confirm("Send this note to the teacher's bell?")) return;
    await api("/api/admin/classai/" + id, { json: { action: "send", note: $("#ca-note-" + id).value } }); toast("Sent to the teacher."); await viewClassAi(id); }));
  if (rev) rev.addEventListener("click", () => guarded(rev, async () => { await api("/api/admin/classai/" + id, { json: { action: "reviewed" } }); toast("Marked reviewed."); await viewClassAi(id); }));
}
