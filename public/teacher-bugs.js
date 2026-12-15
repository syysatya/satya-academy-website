// Admin → Bug tracker: problems reported from the site ("🐞 Report"), or added here, with status and severity;
// and the latest after-class feedback (the thank-you note's rating and suggestions from students and teachers).
const BUG = { filter: "active" };
async function viewBugs() {
  const v = $("#view"); v.innerHTML = '<p class="muted">Loading…</p>';
  let d; try { d = await api("/api/admin/bugs"); } catch (e) { v.innerHTML = `<h1>Bug tracker</h1><div class="card empty"><p>${esc(e.message)}</p><p class="muted">If this says "no such table", run cloudflare/migrations/0052_attendance_feedback_bugs.sql in the D1 console.</p></div>`; return; }
  const SEV = { critical: "bad", high: "bad", medium: "warn", low: "" }, ST = { open: "Open", in_progress: "In progress", fixed: "Fixed", wont_fix: "Won't fix" };
  const when = (x) => (x ? new Date(String(x).replace(" ", "T") + (String(x).includes("Z") ? "" : "Z")).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "");
  const n = (st) => d.bugs.filter((b) => b.status === st).length;
  const list = d.bugs.filter((b) => BUG.filter === "all" || (BUG.filter === "active" ? b.status === "open" || b.status === "in_progress" : b.status === BUG.filter));
  const opt = (obj, cur) => Object.entries(obj).map(([k, l]) => `<option value="${k}" ${k === cur ? "selected" : ""}>${l}</option>`).join("");
  const stars = (r) => (r ? "★".repeat(r) + "☆".repeat(5 - r) : "");
  v.innerHTML = `<div class="sectionhead"><h1 style="margin:0">Bug tracker</h1><button class="btn" type="button" id="bug-add">＋ Add a bug</button></div>
    <p class="muted">Problems reported with the 🐞 Report button (teachers and students), and ones you add. Fix the critical and high ones first.</p>
    <div class="row" style="gap:.4rem;flex-wrap:wrap;margin:.6rem 0">${[["active", `Open + in progress (${n("open") + n("in_progress")})`], ["fixed", `Fixed (${n("fixed")})`], ["wont_fix", `Won't fix (${n("wont_fix")})`], ["all", `All (${d.bugs.length})`]]
      .map(([k, l]) => `<button class="btn small ${BUG.filter === k ? "" : "secondary"}" type="button" data-bf="${k}">${l}</button>`).join("")}</div>
    ${list.length ? list.map((b) => `<div class="card" style="padding:.8rem 1rem">
      <div style="display:flex;justify-content:space-between;gap:.8rem;flex-wrap:wrap;align-items:start">
        <div style="flex:1 1 300px"><b>#${b.id} ${esc(b.title)}</b> <span class="chip ${SEV[b.severity]}">${esc(b.severity)}</span>
          <div class="muted" style="font-size:.85rem">${esc(b.reporter || "")}${b.role ? " (" + esc(b.role) + ")" : ""} · ${esc(when(b.createdAt))}${b.page ? ` · <code>${esc(b.page)}</code>` : ""}</div>
          ${b.details ? `<div class="pre" style="margin-top:.4rem;white-space:pre-wrap">${esc(b.details)}</div>` : ""}</div>
        <div style="display:flex;gap:.4rem;flex-wrap:wrap;align-items:center">
          <select data-bs="${b.id}" aria-label="Status">${opt(ST, b.status)}</select>
          <select data-bv="${b.id}" aria-label="Severity">${opt({ low: "Low", medium: "Medium", high: "High", critical: "Critical" }, b.severity)}</select></div></div>
      <label style="margin:.5rem 0 0">Note <span class="muted">(what was done)</span><input data-bn="${b.id}" maxlength="2000" value="${esc(b.note || "")}"></label></div>`).join("")
      : '<div class="card empty"><p class="muted">Nothing here. 🎉</p></div>'}
    <h2 style="margin-top:1.6rem">After-class feedback</h2>
    <p class="muted">The thank-you note after each class asks students and teachers for a rating and suggestions.</p>
    <div class="card tc-list">${d.feedback.length ? d.feedback.map((f) => `<div class="row" style="align-items:start"><div style="flex:1 1 280px">
        <b>${esc(f.name)}</b> <span class="chip">${esc(f.role)}</span> <span style="color:#f5b301">${stars(f.rating)}</span>
        <div class="muted" style="font-size:.85rem">${esc(f.title || "Class")} · ${esc(when(f.startAt || f.createdAt))}</div>
        ${f.text ? `<div style="margin-top:.3rem;white-space:pre-wrap">${esc(f.text)}</div>` : ""}</div></div>`).join("") : '<p class="muted" style="margin:0">No feedback yet.</p>'}</div>`;
  v.querySelectorAll("[data-bf]").forEach((b) => b.addEventListener("click", () => { BUG.filter = b.dataset.bf; viewBugs(); }));
  const save = async (id, body) => { try { await api("/api/admin/bugs/" + id, { json: body }); toast("Saved."); } catch (e) { toast(e.message, true); } };
  v.querySelectorAll("[data-bs]").forEach((s) => s.addEventListener("change", async () => { await save(s.dataset.bs, { status: s.value }); viewBugs(); }));
  v.querySelectorAll("[data-bv]").forEach((s) => s.addEventListener("change", () => save(s.dataset.bv, { severity: s.value })));
  v.querySelectorAll("[data-bn]").forEach((s) => s.addEventListener("change", () => save(s.dataset.bn, { note: s.value })));
  $("#bug-add").addEventListener("click", () => { reportBug(); const d2 = document.getElementById("bugdlg"); d2.addEventListener("close", () => viewBugs(), { once: true }); });
}
