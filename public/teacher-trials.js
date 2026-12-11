// Teacher dashboard → Trial requests tab: requests from the homepage "free trial" form, with a follow-up status.
let trialFilter = "open";
async function viewTrials() {
  const d = await api("/api/admin/trials");
  const label = { new: "New", contacted: "Contacted", booked: "Trial booked", enrolled: "Enrolled", closed: "Closed" };
  const chipCls = { new: "warn", booked: "ok", enrolled: "ok" };
  const shown = d.trials.filter((t) => trialFilter === "all" || (trialFilter === "open" ? !["enrolled", "closed"].includes(t.status) : t.status === trialFilter));
  const wa = (phone, parent, student) => "https://wa.me/" + String(phone).replace(/[^\d]/g, "") + "?text=" + encodeURIComponent(`Hello ${parent}, this is Satya from Satya Academy about the free maths trial for ${student}.`);
  const card = (t) => `<div class="card"><div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap">
      <div><h3 style="margin:0">${esc(t.studentName)} · ${esc(t.subject)} <span class="chip ${chipCls[t.status] || ""}">${esc(label[t.status] || t.status)}</span></h3>
        <div class="muted">${esc(t.grade)}${t.curriculum ? " · " + esc(t.curriculum) : ""} · received ${esc(String(t.createdAt).slice(0, 16))} UTC</div></div>
      <div class="actions" style="margin:0"><select data-tstatus="${t.id}" aria-label="Status">${Object.keys(label).map((k) => `<option value="${k}" ${k === t.status ? "selected" : ""}>${label[k]}</option>`).join("")}</select>
        <button class="btn small" type="button" data-tquote="${t.id}">Send quote</button><button class="btn small danger" type="button" data-tdel="${t.id}">Delete</button></div></div>
    <p style="margin:.6rem 0 0"><b>${esc(t.parentName)}</b> · <a href="mailto:${esc(t.email)}">${esc(t.email)}</a> · <a href="${wa(t.phone, t.parentName, t.studentName)}" target="_blank" rel="noopener">WhatsApp ${esc(t.phone)}</a></p>
    ${t.preferredTime ? `<p class="muted" style="margin:.3rem 0 0">Preferred time: ${esc(t.preferredTime)}</p>` : ""}
    ${t.notes ? `<p class="pre" style="margin:.4rem 0 0">${esc(t.notes)}</p>` : ""}</div>`;
  const filters = [["open", "Open"], ["new", "New"], ["contacted", "Contacted"], ["booked", "Trial booked"], ["enrolled", "Enrolled"], ["closed", "Closed"], ["all", "All"]];
  $("#view").innerHTML = `<h1>Trial requests</h1>
    <p class="hint">Requests from the free-trial form on the homepage. You also get an email for each new one. Set a status as you follow up.</p>
    <div class="actions">${filters.map(([k, n]) => `<button class="btn small ${k === trialFilter ? "" : "secondary"}" type="button" data-tf="${k}">${n}</button>`).join("")}</div>
    ${shown.length ? shown.map(card).join("") : '<div class="card"><p class="muted" style="margin:0">No requests here.</p></div>'}`;
  document.querySelectorAll("[data-tf]").forEach((b) => b.addEventListener("click", () => { trialFilter = b.dataset.tf; viewTrials(); }));
  // A quote for a trial, last-minute or topic class: opens Payments with this person filled in.
  document.querySelectorAll("[data-tquote]").forEach((b) => b.addEventListener("click", () => { const t = d.trials.find((x) => x.id === Number(b.dataset.tquote));
    window.PAY_PREFILL = { leadName: t.parentName || t.studentName || "", leadEmail: t.email || "", leadPhone: t.phone || "", trialId: t.id, note: [t.studentName, t.grade, t.subject].filter(Boolean).join(" · ") }; setTab("payments"); }));
  document.querySelectorAll("[data-tstatus]").forEach((s) => s.addEventListener("change", () => guarded(s, async () => {
    await api("/api/admin/trials/" + s.dataset.tstatus, { json: { status: s.value } }); toast("Status saved."); await render(); })));
  document.querySelectorAll("[data-tdel]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    if (!confirm("Delete this trial request? This can't be undone.")) return;
    await api("/api/admin/trials/" + b.dataset.tdel, { json: { delete: true } }); await render(); })));
}
