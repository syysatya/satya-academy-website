// Admin → Trial requests: requests from the homepage "free trial" form, demo scheduling, teacher feedback and convert.
// Demo rules: always free for the parent; the teacher is paid one full class only once the student converts.
let trialFilter = "open";
const TRIAL_LABEL = { new: "New", contacted: "Contacted", booked: "Demo scheduled", done: "Demo done", enrolled: "Converted", closed: "Not converted" };
async function viewTrials() {
  const d = await api("/api/admin/trials");
  const chipCls = { new: "warn", booked: "ok", done: "ok", enrolled: "ok", closed: "bad" };
  const shown = d.trials.filter((t) => trialFilter === "all" || (trialFilter === "open" ? !["enrolled", "closed"].includes(t.status) : t.status === trialFilter));
  // Trial times are stored in UTC ("2026-12-17 16:35:00"); show them in the viewer's own time.
  const whenAt = (v) => { const d = new Date(String(v || "").replace(" ", "T") + (/[zZ]|[+-]\d\d:?\d\d$/.test(String(v)) ? "" : "Z")); return isNaN(d) ? String(v || "") : d.toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" }); };
  const wa = (phone, parent, student) => "https://wa.me/" + String(phone).replace(/[^\d]/g, "") + "?text=" + encodeURIComponent(`Hello ${parent}, this is Satya from Satya Academy about the free maths trial for ${student}.`);
  const local = (iso) => { if (!iso) return ""; const x = new Date(iso); return new Date(x.getTime() - x.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
  const when = (iso) => new Date(iso).toLocaleString(undefined, { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  const fbBlock = (f) => f ? `<div class="card" style="margin:.6rem 0 0;background:var(--surface2)"><b>Demo feedback</b>
      <p style="margin:.3rem 0 0"><b>Level:</b> ${esc(f.level)}</p>${f.weakAreas ? `<p style="margin:.2rem 0 0"><b>Weak areas:</b> ${esc(f.weakAreas)}</p>` : ""}
      <p class="pre" style="margin:.2rem 0 0"><b>Recommended plan:</b> ${esc(f.plan)}</p>${f.interest ? `<p style="margin:.2rem 0 0"><b>Parent interest:</b> ${esc(f.interest)}</p>` : ""}
      ${f.notes ? `<p class="pre" style="margin:.2rem 0 0">${esc(f.notes)}</p>` : ""}</div>` : "";
  const LBL = { studentName: "Student", grade: "Grade", school: "School", curriculum: "Curriculum", country: "Country", timeZone: "Time zone", subject: "Subject", goal: "Goal",
    currentTopics: "Topics now", difficulties: "Finds hard", recentMarks: "Recent marks", exams: "Upcoming exams", preferredTimes: "Preferred times", device: "Device", penTablet: "Pen tablet", notes: "Notes" };
  const intakeBlock = (t) => `<div class="card" style="margin:.6rem 0 0;padding:.7rem 1rem;background:var(--surface2)">
      <div class="row" style="gap:.4rem;flex-wrap:wrap;align-items:center"><b style="flex:1 1 200px">📝 Student details form ${t.intakeAt ? '<span class="chip ok">Filled</span>' : '<span class="chip warn">Not filled yet</span>'}</b>
        <button class="btn small secondary" type="button" data-tcopy="${t.id}">Copy link</button>
        ${t.phone ? `<a class="btn small secondary" target="_blank" rel="noopener" href="https://wa.me/${String(t.phone).replace(/[^\d]/g, "")}?text=${encodeURIComponent(`Hello ${t.parentName || ""}, before ${t.studentName === "New student" ? "your child" : t.studentName}'s free demo class with Satya Academy, please fill in this short form so the teacher can prepare: ${t.formUrl}`)}">Send on WhatsApp</a>` : ""}
        <a class="btn small secondary" href="${esc(t.formUrl)}" target="_blank" rel="noopener">${t.intakeAt ? "View / edit" : "Fill it myself"} ↗</a></div>
      ${t.intake ? `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:.2rem 1rem;margin-top:.5rem">${Object.keys(LBL).filter((k) => t.intake[k]).map((k) => `<div><b>${LBL[k]}:</b> ${esc(t.intake[k])}</div>`).join("")}</div>` : ""}</div>`;
  const card = (t) => `<div class="card"><div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap">
      <div><h3 style="margin:0">${esc(t.studentName)} · ${esc(t.subject)} <span class="chip ${chipCls[t.status] || ""}">${esc(TRIAL_LABEL[t.status] || t.status)}</span></h3>
        <div class="muted">${esc(t.grade)}${t.curriculum ? " · " + esc(t.curriculum) : ""} · received ${esc(whenAt(t.createdAt))}</div></div>
      <div class="actions" style="margin:0"><select data-tstatus="${t.id}" aria-label="Status">${Object.keys(TRIAL_LABEL).map((k) => `<option value="${k}" ${k === t.status ? "selected" : ""} ${k === "enrolled" && t.status !== "enrolled" ? "disabled" : ""}>${TRIAL_LABEL[k]}</option>`).join("")}</select>
        ${t.convertedAt ? "" : `<button class="btn small" type="button" data-tconv="${t.id}">Convert</button>`}
        <button class="btn small" type="button" data-toffer="${t.id}" title="Parent picks one package and pays online">📦 Send packages${newDot("package-offer")}</button><button class="btn small secondary" type="button" data-tquote="${t.id}">Send quote</button><button class="btn small danger" type="button" data-tdel="${t.id}">Delete</button></div></div>
    <p style="margin:.6rem 0 0">${[t.parentName ? `<b>${esc(t.parentName)}</b>` : "", t.email ? `<a href="mailto:${esc(t.email)}">${esc(t.email)}</a>` : "", t.phone ? `<a href="${wa(t.phone, t.parentName || "", t.studentName)}" target="_blank" rel="noopener">WhatsApp ${esc(t.phone)}</a>` : ""].filter(Boolean).join(" · ") || '<span class="muted">No contact details yet: share the student details form below, or fill it yourself.</span>'}</p>
    ${t.preferredTime ? `<p class="muted" style="margin:.3rem 0 0">Preferred time: ${esc(t.preferredTime)}</p>` : ""}
    ${t.notes ? `<p class="pre" style="margin:.4rem 0 0">${esc(t.notes)}</p>` : ""}
    <form class="actions" data-tdemo="${t.id}" style="margin:.6rem 0 0;align-items:end;flex-wrap:wrap">
      <label>Demo teacher<br><select name="teacherId"><option value="">— not assigned —</option>${d.teachers.map((x) => `<option value="${x.id}" ${x.id === t.teacherId ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select></label>
      <label>Date &amp; time (your time)<br><input type="datetime-local" name="demoAt" value="${local(t.demoAt)}"></label>
      <label>Length<br><span style="white-space:nowrap"><select name="demoMinutes">${[30, 45, 60].map((m) => `<option ${m === t.demoMinutes ? "selected" : ""}>${m}</option>`).join("")}</select> min</span></label>
      <label>Backup Google Meet link (optional)<br><input type="url" name="meetUrl" placeholder="Demo runs in the Satya classroom; Meet only if needed" value="${esc(t.meetUrl || "")}" style="min-width:16rem"></label>
      <button class="btn small" type="submit">Save demo</button></form>
    ${t.demoAt ? `<p class="muted" style="margin:.3rem 0 0">Demo: ${esc(when(t.demoAt))} · ${t.demoMinutes} min${t.teacherName ? " · " + esc(t.teacherName) : ""}. Add it to Google Calendar with a title starting “DEMO –” so it is never billed.</p>` : ""}
    ${intakeBlock(t)}
    ${fbBlock(t.feedback)}
    ${DemoMessages.block(t.id)}
    ${t.convertedAt ? `<p class="muted" style="margin:.4rem 0 0">Converted ${esc(String(t.convertedAt).slice(0, 10))}. The demo is free for the parent and paid to the teacher as one class.</p>` : ""}</div>`;
  const filters = [["open", "Open"], ...Object.entries(TRIAL_LABEL), ["all", "All"]];
  $("#view").innerHTML = `<div class="sectionhead"><h1 style="margin:0">Trial requests &amp; demos</h1><button class="btn" type="button" id="tnew">＋ New demo</button></div>
    <p class="hint">Requests from the free-trial form. Assign a teacher and time, the teacher sends feedback after the demo, then Convert the student. Demos are free for parents; the teacher is paid one full class only if the student converts.</p>
    <div class="card" id="tr-pk"><p class="muted" style="margin:0">Loading prices…</p></div>
    ${DemoMessages.top()}
    <h2>Requests</h2><div class="actions">${filters.map(([k, n]) => `<button class="btn small ${k === trialFilter ? "" : "secondary"}" type="button" data-tf="${k}">${n}</button>`).join("")}</div>
    ${shown.length ? shown.map(card).join("") : '<div class="card"><p class="muted" style="margin:0">No requests here.</p></div>'}
    <h2 style="margin-top:1.6rem">Enrollment forms</h2><div class="card tablewrap" id="tr-enroll"><p class="muted" style="margin:0">Loading…</p></div>`;
  drawTrialPackages($("#tr-pk")); drawEnroll();
  $("#tnew").addEventListener("click", () => guarded($("#tnew"), async () => { const r = await api("/api/admin/trials/new", { json: {} }); trialFilter = "open"; window.open(r.formUrl, "_blank", "noopener"); await viewTrials(); toast("New demo added. Fill in the details form, or copy its link for the parent."); }));
  document.querySelectorAll("[data-tcopy]").forEach((b) => b.addEventListener("click", async () => { const t = find(b.dataset.tcopy); try { await navigator.clipboard.writeText(t.formUrl); toast("Link copied. Send it to the parent."); } catch (e) { prompt("Copy this link:", t.formUrl); } }));
  document.querySelectorAll("[data-tf]").forEach((b) => b.addEventListener("click", () => { trialFilter = b.dataset.tf; viewTrials(); }));
  const find = (id) => d.trials.find((x) => x.id === Number(id));
  DemoMessages.wire($("#view"), find);
  // A quote for a trial, last-minute or topic class: opens Payments with this person filled in.
  const quote = (t) => { window.PAY_PREFILL = { leadName: t.parentName || t.studentName || "", leadEmail: t.email || "", leadPhone: t.phone || "", trialId: t.id, note: [t.studentName, t.grade, t.subject].filter(Boolean).join(" · ") }; setTab("payments"); };
  document.querySelectorAll("[data-tquote]").forEach((b) => b.addEventListener("click", () => quote(find(b.dataset.tquote))));
  document.querySelectorAll("[data-toffer]").forEach((b) => b.addEventListener("click", () => { const t = find(b.dataset.toffer); sendOffer({ trialId: t.id, name: t.studentName, phone: t.phone }); }));
  document.querySelectorAll("[data-tdemo]").forEach((f) => f.addEventListener("submit", (e) => { e.preventDefault(); const btn = f.querySelector("button"); guarded(btn, async () => {
    const v = f.demoAt.value;
    await api("/api/admin/trials/" + f.dataset.tdemo, { json: { teacherId: f.teacherId.value || null, demoAt: v ? new Date(v).toISOString() : null, demoMinutes: Number(f.demoMinutes.value), meetUrl: f.meetUrl.value.trim() } });
    toast("Demo saved."); await render(); }); }));
  document.querySelectorAll("[data-tconv]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    const t = find(b.dataset.tconv);
    const suggest = String(t.studentName || "").toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.|\.$/g, "").slice(0, 26);
    const username = prompt(`Convert ${t.studentName}: choose a username for the new student account.`, suggest);
    if (!username) return;
    const password = Array.from(crypto.getRandomValues(new Uint8Array(6)), (x) => "abcdefghjkmnpqrstuvwxyz23456789"[x % 31]).join("") + "-" + (1000 + (crypto.getRandomValues(new Uint16Array(1))[0] % 9000));
    await api("/api/admin/trials/" + t.id + "/convert", { json: { username, password } });
    alert(`Converted. Student login for ${t.studentName}:\n\nUsername: ${username}\nTemporary password: ${password}\n\nThey change it at first login. Next: link their class calendar, then send the package quote.`);
    quote(t); })));
  document.querySelectorAll("[data-tstatus]").forEach((s) => s.addEventListener("change", () => guarded(s, async () => {
    if (find(s.dataset.tstatus).status === "enrolled" && !confirm("Moving away from Converted removes the teacher's demo pay. Continue?")) { s.value = "enrolled"; return; }
    await api("/api/admin/trials/" + s.dataset.tstatus, { json: { status: s.value } }); toast("Status saved."); await render(); })));
  document.querySelectorAll("[data-tdel]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    if (!confirm("Delete this trial request? This can't be undone.")) return;
    await api("/api/admin/trials/" + b.dataset.tdel, { json: { delete: true } }); await render(); })));
}

// Enrollment forms: the parent fills in student + parent details and accepts the enrollment terms.
// Then you create the logins (Students) and send the payment link (Payments → New quote) by hand, and mark it Done.
const EN_CHIP = { waiting: '<span class="chip warn">Waiting for parent</span>', filled: '<span class="chip ok">Filled in</span>', done: '<span class="chip">Done</span>' };
async function drawEnroll() {
  const box = $("#tr-enroll"); if (!box) return;
  let F; try { F = (await api("/api/admin/enrollments")).forms; }
  catch (e) { box.innerHTML = `<p class="muted" style="margin:0">Not set up yet: run <code>cloudflare/migrations/0059_enrollment_forms.sql</code> once in the D1 console. (${esc(e.message)})</p>`; return; }
  const info = (a) => { if (!a) return ""; const s = a.student, p = a.parent;
    return [`Student: ${s.name}, ${s.grade}${s.school ? ", " + s.school : ""}${s.curriculum ? ", " + s.curriculum : ""}${s.country ? ", " + s.country : ""}`, s.email ? `Student email: ${s.email}` : "",
      s.currentScore || s.targetScore || s.testDate ? `Score now ${s.currentScore || "-"}, target ${s.targetScore || "-"}${s.testDate ? ", test " + s.testDate : ""}` : "", s.goal ? `Goal: ${s.goal}` : "",
      `Parent: ${p.name} (${p.relation}), ${p.email}, ${p.phone}`, `Times (${a.timeZone}): ${a.preferredTimes}`, a.notes ? `Notes: ${a.notes}` : "", a.heard ? `Heard via: ${a.heard}` : "",
      `Accepted the enrollment terms (version ${a.termsVersion}) and recording consent`].filter(Boolean).join("\n"); };
  box.innerHTML = `<p class="hint" style="margin-top:0">Send the parent a form link. They fill in the student's and their own details and accept the <a href="/enrollment-terms" target="_blank" rel="noopener">enrollment terms</a>. Then create the logins, send the payment link (Payment quote) and mark it Done.</p>
    <div class="fieldline"><div><label for="en-course">Course</label><input id="en-course" value="SAT Math" maxlength="80"></div>
      <div><label for="en-ln">Parent or student name (optional)</label><input id="en-ln" maxlength="120"></div>
      <button class="btn fit" type="button" id="en-make">Create form link</button></div>
    ${F.length ? `<table style="margin-top:1rem"><thead><tr><th>Form</th><th>Status</th><th></th></tr></thead><tbody>${F.map((x) => {
      const msg = `Hello! Please fill in the Satya Academy enrollment form for ${x.course}: ${x.link}`, a = x.answers;
      return `<tr><td>${esc(a ? a.student.name : x.leadName || "—")} · ${esc(x.course)}<div class="hint">${esc(pyDay(x.filledAt || x.createdAt))}</div>
        ${a ? `<details class="hint"><summary>Details</summary><div style="white-space:pre-line">${esc(info(a))}</div></details>` : ""}</td><td>${EN_CHIP[x.status] || esc(x.status)}</td>
        <td><div class="actions" style="margin:0"><a class="btn small secondary" href="${esc(pyWa(msg))}" target="_blank" rel="noopener">WhatsApp</a><button class="btn small secondary" type="button" data-encopy="${esc(x.link)}">Copy link</button>
        ${x.status === "filled" ? `<button class="btn small" type="button" data-endone="${x.id}">Mark done</button><button class="btn small secondary" type="button" data-enquote="${x.id}">Payment quote</button>` : ""}
        <button class="btn small danger" type="button" data-endel="${x.id}">Delete</button></div></td></tr>`; }).join("")}</tbody></table>` : ""}`;
  const post = async (path, body, ok) => { try { await api(path, { json: body }); if (ok) toast(ok); drawEnroll(); } catch (e) { toast(e.message, true); } };
  $("#en-make").addEventListener("click", async () => {
    try { const r = await api("/api/admin/enrollments", { json: { course: $("#en-course").value, leadName: $("#en-ln").value } });
      try { await navigator.clipboard.writeText(r.link); toast("Form link copied: paste it on WhatsApp."); } catch (e) { toast("Form link created."); }
      drawEnroll(); } catch (e) { toast(e.message, true); } });
  box.querySelectorAll("[data-encopy]").forEach((b) => b.addEventListener("click", async () => { try { await navigator.clipboard.writeText(b.dataset.encopy); toast("Link copied."); } catch (e) { prompt("Copy this link:", b.dataset.encopy); } }));
  box.querySelectorAll("[data-endone]").forEach((b) => b.addEventListener("click", () => post(`/api/admin/enrollments/${b.dataset.endone}`, { status: "done" }, "Marked done.")));
  box.querySelectorAll("[data-endel]").forEach((b) => b.addEventListener("click", () => { if (confirm("Delete this enrollment form?")) post(`/api/admin/enrollments/${b.dataset.endel}`, { delete: true }, "Deleted."); }));
  // Payment quote: opens Payments and fills the New quote form with the parent's name, email and phone.
  box.querySelectorAll("[data-enquote]").forEach((b) => b.addEventListener("click", () => {
    const p = F.find((x) => String(x.id) === b.dataset.enquote).answers.parent;
    window.PAY_PREFILL = { leadName: p.name, leadEmail: p.email, leadPhone: p.phone }; setTab("payments"); toast("Parent details added to New quote. Add the package and send.");
  }));
}
