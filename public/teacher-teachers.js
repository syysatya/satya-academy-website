// Admin → Teachers tab: teacher accounts, pay per class, and which calendars (students) each teacher teaches.
async function viewTeachers() {
  const d = await api("/api/admin/teachers"), view = $("#view");
  const opts = (sel) => d.teachers.filter((t) => t.active).map((t) => `<option value="${t.isAdmin ? "" : t.id}" ${(t.isAdmin ? sel == null : sel === t.id) ? "selected" : ""}>${esc(t.name)}${t.isAdmin ? " (you)" : ""}</option>`).join("");
  view.innerHTML = `<div class="card" id="pwbox" hidden style="border:2px solid var(--ok)"></div><div class="card"><h2 style="margin-top:0">Teachers</h2>
    <p class="muted">Each teacher logs in on the normal login page and sees only the classes of the calendars you give them. Pay is per completed class.
    Your own teaching page: <a href="/teach">Teaching view →</a></p>
    <div class="tablewrap"><table><thead><tr><th>Teacher</th><th>Username</th><th>Pay per class</th><th>Status</th><th></th></tr></thead><tbody>
    ${d.teachers.map((t) => `<tr><td><strong>${esc(t.name)}</strong>${t.isAdmin ? ' <span class="chip">You</span>' : ""}</td><td>${t.username ? esc(t.username) : "—"}</td>
      <td><span style="display:flex;gap:.4rem;align-items:center;flex-wrap:nowrap"><input type="number" min="0" step="1" value="${t.pay}" data-pay="${t.id}" style="width:100px" aria-label="Pay per class for ${esc(t.name)}">
        <select data-cur="${t.id}" aria-label="Currency" style="width:auto"><option ${t.currency === "INR" ? "selected" : ""}>INR</option><option ${t.currency === "USD" ? "selected" : ""}>USD</option></select>
        <button class="btn secondary small" type="button" data-savepay="${t.id}">Save</button></span></td>
      <td>${t.isAdmin ? "" : t.active ? '<span class="chip ok">Active</span>' : '<span class="chip">Switched off</span>'}</td>
      <td>${t.isAdmin ? "" : `<button class="btn secondary small" type="button" data-reset="${t.id}">Reset password</button>
        <button class="btn secondary small" type="button" data-active="${t.id}" data-on="${t.active ? 0 : 1}">${t.active ? "Switch off" : "Switch on"}</button>`}</td></tr>`).join("")}
    </tbody></table></div>
    <h3>Add a teacher</h3>
    <form id="addt" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:.6rem 1rem;align-items:end">
      <label>Name<input id="t-name" required maxlength="80"></label><label>Username<input id="t-user" required maxlength="30" pattern="[a-z0-9._-]{3,30}" autocomplete="off"></label>
      <label>First password<input id="t-pass" required minlength="8" autocomplete="off" value="${randomPassword()}"></label>
      <label>Pay per class<span style="display:flex;gap:.4rem"><input id="t-pay" type="number" min="0" step="1" value="0"><select id="t-cur"><option>INR</option><option>USD</option></select></span></label>
      <div class="actions"><button class="btn" type="submit">Add teacher</button></div></form>
    <p class="hint">Share the username and first password with the teacher. They choose their own password when they first log in.</p></div>
    <div class="card"><h2 style="margin-top:0">Who teaches each student</h2>
    <p class="muted">Calendars you create stay in your Google account; here you choose the teacher for each one.</p>
    <div class="tablewrap"><table><thead><tr><th>Calendar</th><th>Student</th><th>Teacher</th><th>Glimpse needed</th></tr></thead><tbody>
    ${d.calendars.map((c) => `<tr><td>${esc(c.name)}</td><td>${esc(c.students || "")}</td><td><select data-cal="${esc(c.id)}" aria-label="Teacher for ${esc(c.name)}">${opts(c.teacherId)}</select></td>
      <td><input type="checkbox" data-needlog="${esc(c.id)}" ${c.needsLog ? "checked" : ""} style="width:auto" aria-label="Glimpse needed for ${esc(c.name)}"></td></tr>`).join("")}
    </tbody></table></div></div>`;
  view.querySelectorAll("[data-savepay]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    const id = b.dataset.savepay; await api(`/api/admin/teachers/${id}`, { json: { pay: Number($(`[data-pay="${id}"]`).value), currency: $(`[data-cur="${id}"]`).value } }); toast("Pay saved.");
  })));
  view.querySelectorAll("[data-reset]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    const t = d.teachers.find((x) => String(x.id) === b.dataset.reset);
    if (!confirm(`Give ${t.name} a new first password? Their old password stops working.`)) return;
    const pw = randomPassword();
    await api(`/api/admin/teachers/${b.dataset.reset}`, { json: { password: pw } }); showPassword(t.name, t.username, pw);
  })));
  view.querySelectorAll("[data-active]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    await api(`/api/admin/teachers/${b.dataset.active}`, { json: { active: b.dataset.on === "1" } }); await viewTeachers();
  })));
  view.querySelectorAll("[data-cal]").forEach((s) => s.addEventListener("change", () => guarded(s, async () => {
    await api("/api/admin/teachers/calendar", { json: { calendarId: s.dataset.cal, teacherId: s.value === "" ? null : Number(s.value) } }); toast("Teacher assigned.");
  })));
  view.querySelectorAll("[data-needlog]").forEach((x) => x.addEventListener("change", () => guarded(x, async () => {
    await api("/api/admin/teachers/calendar", { json: { calendarId: x.dataset.needlog, needsLog: x.checked } }); toast(x.checked ? "Glimpses will be asked for this calendar." : "No glimpses for this calendar.");
  })));
  $("#addt").addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
    const name = $("#t-name").value, username = $("#t-user").value.trim().toLowerCase(), pw = $("#t-pass").value;
    await api("/api/admin/teachers", { json: { name, username, password: pw, pay: Number($("#t-pay").value), currency: $("#t-cur").value } });
    await viewTeachers(); showPassword(name, username, pw);
  }); });
}

// Shows a teacher's login details until the admin closes the box, with a Copy button.
function showPassword(name, username, pw) {
  const box = $("#pwbox"), msg = `Satya Academy teacher login\nWebsite: ${location.origin}/login\nUsername: ${username}\nFirst password: ${pw}\nYou will choose your own password after logging in.`;
  box.hidden = false;
  box.innerHTML = `<h3 style="margin-top:0">Login details for ${esc(name)}</h3><p class="muted">Copy these now and send them to the teacher. If you lose them, use Reset password.</p>
    <pre class="pre" style="user-select:all;background:var(--surface2);padding:.7rem;border-radius:10px">${esc(msg)}</pre>
    <div class="actions"><button class="btn" type="button" id="pwcopy">Copy</button><button class="btn secondary" type="button" id="pwclose">Done</button></div>`;
  $("#pwcopy").addEventListener("click", async () => { try { await navigator.clipboard.writeText(msg); toast("Copied."); } catch (e) { toast("Select the text and copy it.", true); } });
  $("#pwclose").addEventListener("click", () => { box.hidden = true; box.innerHTML = ""; });
  box.scrollIntoView({ behavior: "smooth", block: "center" });
}
