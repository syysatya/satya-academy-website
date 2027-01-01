// Admin → Teachers tab: teacher accounts, pay per class, and which calendars (students) each teacher teaches.
// The calendar table here is the only place where calendars are linked to students (Classes only shows the sync).
const TC = { editing: null };
async function viewTeachers() {
  const [d, ov] = await Promise.all([api("/api/admin/teachers"), api("/api/admin/classes/overview").catch(() => null)]), view = $("#view");
  const shown = new Set(d.calendars.map((c) => c.id)), others = ov ? ov.calendars.filter((c) => !shown.has(c.id)) : [];
  const unlinked = others.filter((c) => !c.ignored), ignored = others.filter((c) => c.ignored), cal = (id) => ov && ov.calendars.find((c) => c.id === id);
  const synced = (id) => { const c = cal(id); return c && c.lastSyncedAt ? " · synced " + esc(agoText(c.lastSyncedAt.replace(" ", "T") + "Z")) : ov ? " · waiting for the next sync" : ""; };
  const editRow = (c, cols) => calendarForm(c, ov, d.calendars.find((x) => x.id === c.id), d.teachers, cols);
  const otherTable = (list) => `<div class="tablewrap"><table><thead><tr><th>Calendar</th><th>Student</th><th>Blocks your free times</th><th></th></tr></thead><tbody>${list.map((c) => {
    if (TC.editing === c.id) return editRow(c, 4);
    const sug = c.ignored ? [] : suggestStudents(c, ov.students.filter((s) => s.active));
    return `<tr><td>${esc(c.name)}${c.studentsOff && c.ignored ? '<div class="hint">Ignored because the student is switched off. Its times are free.</div>' : ""}</td>
      <td>${sug.map((s) => `<button class="btn small secondary" type="button" data-quick="${esc(c.id)}" data-sid="${s.id}">Link ${esc(s.displayName)}</button>`).join(" ") || '<span class="muted">Not linked</span>'}</td>
      <td><button class="btn small ${c.availability === 0 ? "secondary" : ""}" type="button" data-busy="${esc(c.id)}" data-on="${c.availability === 0 ? 1 : 0}" title="Click to change">${c.availability === 0 ? "Not counted" : "✓ Busy"}</button></td>
      <td><button class="btn small secondary" type="button" data-caledit="${esc(c.id)}">Change</button></td></tr>`; }).join("")}</tbody></table></div>`;
  const opts = (sel) => d.teachers.filter((t) => t.active).map((t) => `<option value="${t.isAdmin ? "" : t.id}" ${(t.isAdmin ? sel == null : sel === t.id) ? "selected" : ""}>${esc(t.name)}${t.isAdmin ? " (you)" : ""}</option>`).join("");
  const usual = (c) => d.teachers.find((t) => (c.teacherId == null ? t.isAdmin : t.id === c.teacherId)) || { pay: 0, currency: "INR" };
  view.innerHTML = `<div class="card" id="pwbox" hidden style="border:2px solid var(--ok)"></div><div class="card"><h2 style="margin-top:0">Teachers</h2>
    <p class="muted">Each teacher logs in on the normal login page and sees only the classes of the calendars you give them. Pay is per completed class; a student's class can have its own pay in the table below.
    Your own teaching page: <a href="/teach">Teaching view →</a></p>
    <div class="tablewrap"><table><thead><tr><th>Teacher</th><th>Username</th><th>Contact</th><th>Pay per class</th><th>Status</th><th></th></tr></thead><tbody>
    ${d.teachers.map((t) => `<tr><td><strong>${esc(t.name)}</strong>${t.isAdmin ? ' <span class="chip">You</span>' : ""}</td><td>${t.username ? esc(t.username) : "—"}</td><td><span class="muted">${esc(t.email || "No email")}<br>${esc(t.phone || "No WhatsApp number")}</span></td>
      <td><span style="display:flex;gap:.4rem;align-items:center;flex-wrap:nowrap"><input type="number" min="0" step="1" value="${t.pay}" data-pay="${t.id}" style="width:100px" aria-label="Pay per class for ${esc(t.name)}">
        <select data-cur="${t.id}" aria-label="Currency" style="width:auto"><option ${t.currency === "INR" ? "selected" : ""}>INR</option><option ${t.currency === "USD" ? "selected" : ""}>USD</option></select>
        <button class="btn secondary small" type="button" data-savepay="${t.id}">Save</button></span></td>
      <td>${t.isAdmin ? "" : t.active ? '<span class="chip ok">Active</span>' : '<span class="chip">Switched off</span>'}</td>
      <td><button class="btn secondary small" type="button" data-edit="${t.id}" data-name="${esc(t.name)}" data-user="${esc(t.username || "")}" data-email="${esc(t.email || "")}" data-phone="${esc(t.phone || "")}" data-own="${t.isAdmin ? 1 : 0}">Edit</button>${t.isAdmin ? "" : `<button class="btn secondary small" type="button" data-reset="${t.id}">Reset password</button>
        <button class="btn secondary small" type="button" data-active="${t.id}" data-on="${t.active ? 0 : 1}">${t.active ? "Switch off" : "Switch on"}</button>`}</td></tr>`).join("")}
    </tbody></table></div>
    <h3>Add a teacher</h3>
    <form id="addt" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:.6rem 1rem;align-items:end">
      <label>Name<input id="t-name" required maxlength="80"></label><label>Username<input id="t-user" required maxlength="30" pattern="[a-z0-9._-]{3,30}" autocomplete="off"></label>
      <label>First password<input id="t-pass" required minlength="8" autocomplete="off" value="${randomPassword()}"></label>
      <label>Email for automatic payslips<input id="t-email" type="email" maxlength="254" autocomplete="email"></label><label>WhatsApp number (international format)<input id="t-phone" type="tel" maxlength="30" placeholder="e.g. +1 555 123 4567"></label>
      <label>Pay per class<span style="display:flex;gap:.4rem"><input id="t-pay" type="number" min="0" step="1" value="0"><select id="t-cur"><option>INR</option><option>USD</option></select></span></label>
      <div class="actions"><button class="btn" type="submit">Add teacher</button></div></form>
    <p class="hint">Share the username and first password with the teacher. They choose their own password when they first log in.</p></div>
    <div class="card"><h2 style="margin-top:0">Class calendars: who teaches each student</h2>
    <p class="muted">One row per Google calendar. A linked calendar is always <b>busy</b> for its teacher, so students can't be offered those times. <b>Pay per class</b> is for each completed class: leave it empty for the teacher's usual pay. A change also updates classes already taught, in every month.</p>
    ${d.calendars.length ? `<div class="tablewrap"><table><thead><tr><th>Calendar</th><th>Students</th><th>Teacher</th><th>Pay per class${newDot("class-pay")}</th><th>Course</th><th>Glimpse needed</th></tr></thead><tbody>
    ${d.calendars.map((c) => TC.editing === c.id ? editRow(cal(c.id), 6) : `<tr><td>${esc(c.name)}<div class="hint">Busy for ${esc(usual(c).name || "the teacher")}${synced(c.id)}</div></td>
      <td>${esc(c.students || "")}${ov ? `<div><button class="btn small secondary" type="button" data-caledit="${esc(c.id)}" aria-label="Change students for ${esc(c.name)}">Change</button></div>` : ""}</td><td><select data-cal="${esc(c.id)}" aria-label="Teacher for ${esc(c.name)}">${opts(c.teacherId)}</select></td>
      <td><span style="display:flex;gap:.4rem;align-items:center"><input type="number" min="0" step="1" data-calpay="${esc(c.id)}" value="${c.payRate ?? ""}" placeholder="${usual(c).pay}" style="width:100px" aria-label="Pay per class for ${esc(c.name)}, empty for the usual ${usual(c).pay}"><span class="hint">${esc(usual(c).currency)}</span></span></td>
      <td><select data-calcourse="${esc(c.id)}" aria-label="Course for ${esc(c.name)}" title="The teacher sees only this course's plan, homework and quizzes for the student"><option value="">— Choose —</option>${(d.courses || []).map((k) => `<option value="${k.id}" ${k.id === c.courseId ? "selected" : ""}>${esc(k.title)}</option>`).join("")}</select></td>
      <td><input type="checkbox" data-needlog="${esc(c.id)}" ${c.needsLog ? "checked" : ""} style="width:auto" aria-label="Glimpse needed for ${esc(c.name)}"></td></tr>`).join("")}
    </tbody></table></div>` : '<p class="muted">No calendar is linked to a student yet.</p>'}
    ${unlinked.length ? `<h3 style="margin-top:1.4rem">Not linked to a student (${unlinked.length})</h3><p class="hint">Link one when it is a student's class. <b>Busy</b> means its events block your own free times (keep it on for personal and Preply).</p>${otherTable(unlinked)}` : ""}
    ${ignored.length ? `<details style="margin-top:.8rem" ${ignored.some((c) => c.id === TC.editing) ? "open" : ""}><summary>Ignored calendars (${ignored.length})</summary>${otherTable(ignored)}</details>` : ""}
    ${ov ? "" : '<p class="hint">The other calendars could not be loaded. Reload to try again.</p>'}</div>`;
  bindCalendars(view, ov, d);
  view.querySelectorAll("[data-savepay]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    const id = b.dataset.savepay; await api(`/api/admin/teachers/${id}`, { json: { pay: Number($(`[data-pay="${id}"]`).value), currency: $(`[data-cur="${id}"]`).value } }); toast("Pay saved."); await viewTeachers();
  })));
  view.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    const name = prompt("Teacher's name:", b.dataset.name); if (name === null) return;
    const body = { name: name.trim() };
    const email = prompt("Teacher email for automatic payslip delivery:", b.dataset.email || ""); if (email === null) return; body.email = email.trim();
    const phone = prompt("WhatsApp number in international format (optional):", b.dataset.phone || ""); if (phone === null) return; body.phone = phone.trim();
    if (b.dataset.own !== "1") { const u = prompt("Username (the teacher logs in with this; tell them if you change it):", b.dataset.user); if (u === null) return; body.username = u.trim().toLowerCase(); }
    await api("/api/admin/teachers/" + b.dataset.edit, { json: body }); toast("Saved."); viewTeachers();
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
  view.querySelectorAll("[data-calcourse]").forEach((s) => s.addEventListener("change", () => guarded(s, async () => {
    await api("/api/admin/teachers/calendar", { json: { calendarId: s.dataset.calcourse, courseId: s.value === "" ? null : Number(s.value) } }); toast("Course set."); })));
  view.querySelectorAll("[data-cal]").forEach((s) => s.addEventListener("change", () => guarded(s, async () => {
    await api("/api/admin/teachers/calendar", { json: { calendarId: s.dataset.cal, teacherId: s.value === "" ? null : Number(s.value) } }); toast("Teacher assigned."); await viewTeachers();
  })));
  view.querySelectorAll("[data-calpay]").forEach((x) => x.addEventListener("change", () => guarded(x, async () => {
    if (x.validity.badInput) { toast("Enter the pay as a number, or leave it empty.", true); return; }
    await api("/api/admin/teachers/calendar", { json: { calendarId: x.dataset.calpay, payRate: x.value === "" ? null : Number(x.value) } }); markSeen("class-pay"); toast(x.value === "" ? "Back to the teacher's usual pay." : "Pay saved for this class.");
  })));
  view.querySelectorAll("[data-needlog]").forEach((x) => x.addEventListener("change", () => guarded(x, async () => {
    await api("/api/admin/teachers/calendar", { json: { calendarId: x.dataset.needlog, needsLog: x.checked } }); toast(x.checked ? "Glimpses will be asked for this calendar." : "No glimpses for this calendar.");
  })));
  $("#addt").addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
    const name = $("#t-name").value, username = $("#t-user").value.trim().toLowerCase(), pw = $("#t-pass").value;
    await api("/api/admin/teachers", { json: { name, username, password: pw, pay: Number($("#t-pay").value), currency: $("#t-cur").value, email: $("#t-email").value, phone: $("#t-phone").value } });
    await viewTeachers(); showPassword(name, username, pw);
  }); });
  drawOffers(view);
  drawTeachingProfiles(view);
}

// Edit one calendar: its students, and whether it is ignored. row = its line in the linked table (none when not linked).
function calendarForm(c, ov, row, teachers, cols) {
  const byId = new Map(ov.students.map((s) => [s.id, s])), off = c.studentIds.map((id) => byId.get(id)).filter((s) => s && !s.active).map((s) => esc(s.displayName)).join(", ");
  const other = row && row.teacherId != null ? teachers.find((t) => t.id === row.teacherId && !t.isAdmin) : null;
  return `<tr><td colspan="${cols}"><form id="cal-form"><p style="margin-top:0"><b>${esc(c.name)}</b></p>
    <p class="hint">Tick every student who attends classes on this calendar (more than one for a group class).</p>
    <div class="checkgrid">${ov.students.filter((s) => s.active).map((s) => `<label class="check"><input type="checkbox" value="${s.id}" ${c.studentIds.includes(s.id) ? "checked" : ""}> ${esc(s.displayName)}</label>`).join("") || '<span class="muted">Add students first (Students tab).</span>'}</div>
    ${off ? `<p class="hint">Switched off: ${off}. Their link is kept, and comes back when you switch them on.</p>` : ""}
    <label class="check" style="margin-top:.6rem"><input type="checkbox" id="cal-ign" ${c.ignored ? "checked" : ""}> Ignore this calendar (not a Satya Academy class)</label>
    ${row && !other ? "" : `<label class="check"><input type="checkbox" id="cal-avail" ${c.availability !== 0 ? "checked" : ""}> ${other ? `Also block my own free times during these classes (${esc(other.name)} is always busy then)` : "Block my free times during this calendar's events"}</label>`}
    <div class="actions"><button class="btn small" type="submit">Save</button><button class="btn small secondary" type="button" id="cal-cancel">Cancel</button></div></form></td></tr>`;
}
function bindCalendars(view, ov, d) {
  const on = (sel, fn) => view.querySelectorAll(sel).forEach((b) => b.addEventListener("click", () => fn(b)));
  on("[data-caledit]", (b) => { TC.editing = b.dataset.caledit; viewTeachers(); });
  on("[data-quick]", (b) => guarded(b, async () => {
    await api("/api/admin/classes/calendar", { json: { calendarId: b.dataset.quick, studentIds: [Number(b.dataset.sid)], ignored: false } });
    toast("Linked. Classes arrive within 15 minutes."); await viewTeachers(); }));
  on("[data-busy]", (b) => guarded(b, async () => {
    await api("/api/admin/classes/calendar-busy", { json: { calendarId: b.dataset.busy, busy: b.dataset.on === "1" } });
    toast((b.dataset.on === "1" ? "Counted as busy" : "No longer counted as busy") + ". Free times update within 15 minutes."); await viewTeachers(); }));
  const f = view.querySelector("#cal-form"); if (!f) return;
  f.scrollIntoView({ block: "center" });
  f.querySelector("#cal-cancel").onclick = () => { TC.editing = null; viewTeachers(); };
  f.addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
    const av = f.querySelector("#cal-avail");
    await api("/api/admin/classes/calendar", { json: { calendarId: TC.editing, studentIds: [...f.querySelectorAll(".checkgrid input:checked")].map((i) => Number(i.value)), ignored: f.querySelector("#cal-ign").checked, ...(av ? { availability: av.checked } : {}) } });
    TC.editing = null; toast("Saved."); await viewTeachers();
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

// Admin → Announcements: "what's new" and other notices for students and parents (they appear under the bell).
async function viewAnnouncements() {
  const d = await api("/api/admin/announcements"), view = $("#view"), who = { students: "Students", parents: "Parents", everyone: "Students and parents" };
  view.innerHTML = `<div class="card"><h2 style="margin-top:0">New announcement</h2>
    <form id="ann" style="display:grid;gap:.6rem">
      <label>Title<input id="a-title" maxlength="160" required placeholder="New: build your own quiz"></label>
      <label>Message<textarea id="a-body" rows="3" maxlength="500" placeholder="Pick topics, difficulty and length, and practise with instant feedback."></textarea></label>
      <div style="display:flex;gap:1rem;flex-wrap:wrap"><label>Who sees it<select id="a-who"><option value="everyone">Students and parents</option><option value="students">Students</option><option value="parents">Parents</option></select></label>
      <label>Kind<select id="a-kind"><option value="feature">New feature</option><option value="info">Notice</option></select></label>
      <label style="flex:1">Link (optional)<input id="a-link" maxlength="200" placeholder="/quiz"></label></div>
      <div class="actions"><button class="btn" type="submit">Send</button></div></form>
    <p class="hint">Students and parents see a red number on the 🔔 bell until they open it. Homework and class summaries are sent automatically.</p></div>
    <div class="card"><h2 style="margin-top:0">Sent</h2>${d.announcements.length ? d.announcements.map((a) => `<div style="display:flex;gap:1rem;align-items:flex-start;padding:.6rem 0;border-top:1px solid var(--line)">
      <div style="flex:1"><strong>${esc(a.title)}</strong> <span class="chip">${who[a.audience] || a.audience}</span><div class="muted">${esc(a.body)}</div><small class="muted">${esc(String(a.createdAt).slice(0, 16))} UTC${a.link ? " · " + esc(a.link) : ""}</small></div>
      <button class="btn secondary small" type="button" data-delann="${a.id}">Delete</button></div>`).join("") : '<p class="muted">Nothing sent yet.</p>'}</div>`;
  $("#ann").addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
    await api("/api/admin/announcements", { json: { title: $("#a-title").value, body: $("#a-body").value, audience: $("#a-who").value, kind: $("#a-kind").value, link: $("#a-link").value.trim() } });
    toast("Announcement sent."); await viewAnnouncements();
  }); });
  view.querySelectorAll("[data-delann]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    if (!confirm("Delete this announcement for everyone?")) return;
    await api(`/api/admin/announcements/${b.dataset.delann}/delete`, { json: {} }); await viewAnnouncements();
  })));
}

// ---------- Offer letters: written here, accepted by the teacher on the site ----------
async function drawOffers(view) {
  const box = document.createElement("div"); box.className = "card"; view.appendChild(box);
  let d; try { d = await api("/api/admin/offers"); } catch (e) { box.innerHTML = `<p class="muted">${esc(e.message)}</p>`; return; }
  const money = (o) => (o.currency === "USD" ? "US$" : "₹") + Number(o.rate).toLocaleString("en-IN");
  const chip = { draft: "", sent: "warn", accepted: "ok", withdrawn: "bad" }, label = { draft: "Draft", sent: "Waiting for teacher", accepted: "Accepted", withdrawn: "Withdrawn" };
  const list = () => `<div class="cardhead"><h2>Offer letters</h2><div class="actions" style="margin:0"><button class="btn secondary small" type="button" id="of-tpl">Edit standard terms</button><button class="btn small" type="button" id="of-new"${d.teachers.length ? "" : " disabled"}>＋ New offer letter</button></div></div>
    <p class="muted">Rate per completed class, subjects, start date and terms. The teacher accepts on the site by typing their name; accepting also sets their pay per class.${d.teachers.length ? "" : " Add a teacher above first."}</p>
    ${d.offers.length ? `<div class="tablewrap"><table><thead><tr><th>Teacher</th><th>Subjects</th><th>Rate</th><th>Status</th><th></th></tr></thead><tbody>${d.offers.map((o) => `<tr><td>${esc(o.teacher)}</td><td>${esc(o.subjects)}</td><td>${esc(money(o))}</td>
      <td><span class="chip ${chip[o.status]}">${label[o.status]}</span>${o.acceptedAt ? `<div class="muted" style="font-size:.8rem">${esc(o.acceptedAt.slice(0, 10))}</div>` : ""}</td>
      <td style="white-space:nowrap"><a class="btn secondary small" href="/offer?id=${o.id}" target="_blank" rel="noopener">Open</a>
        ${o.status === "draft" ? `<button class="btn secondary small" type="button" data-ofedit="${o.id}">Edit</button><button class="btn small" type="button" data-ofsend="${o.id}">Send</button>` : ""}
        ${o.status === "sent" ? `<button class="btn secondary small" type="button" data-ofcopy="${o.id}">Copy message</button><button class="btn secondary small" type="button" data-ofwd="${o.id}">Withdraw</button>` : ""}</td></tr>`).join("")}</tbody></table></div>` : ""}`;
  const form = (o) => `<h2 style="margin-top:0">${o.id ? "Edit offer letter" : "New offer letter"}</h2><form id="of" novalidate>
    <div style="display:flex;gap:1rem;flex-wrap:wrap"><label>Teacher<select name="teacherId">${d.teachers.map((t) => `<option value="${t.id}" ${t.id === o.teacherId ? "selected" : ""}>${esc(t.name)}</option>`).join("")}</select></label>
      <label style="flex:1 1 220px">Subjects<input name="subjects" maxlength="200" value="${esc(o.subjects || "")}" placeholder="e.g. SAT English (Reading and Writing)"></label></div>
    <div style="display:flex;gap:1rem;flex-wrap:wrap"><label>Rate per class<input name="rate" type="number" min="1" step="1" value="${o.rate || ""}" style="width:120px"></label>
      <label>Currency<select name="currency"><option ${o.currency !== "USD" ? "selected" : ""}>INR</option><option ${o.currency === "USD" ? "selected" : ""}>USD</option></select></label>
      <label>Paid<select name="payCycle">${["monthly", "every two weeks", "weekly"].map((c) => `<option ${c === (o.payCycle || "monthly") ? "selected" : ""}>${c}</option>`).join("")}</select></label>
      <label>Start date<input name="startDate" type="date" value="${esc(o.startDate || "")}"></label></div>
    <label>Terms and conditions <span class="muted">({{subjects}}, {{rate}}, {{payCycle}} and {{startDate}} are filled in when you send)</span><textarea name="terms" rows="14">${esc(o.terms || d.template)}</textarea></label>
    <div class="actions"><button class="btn" type="submit">Save draft</button><button class="btn secondary" type="button" id="of-cancel">Cancel</button></div></form>`;
  const msg = (o) => `Hello ${o.teacher.split(" ")[0]}! Your Satya Academy offer letter is ready. Please log in, read it and accept it here:\nhttps://satyaacademy.org/offer?id=${o.id}\n\n— Satya Academy`;
  const draw = () => {
    box.innerHTML = list();
    box.querySelector("#of-new").onclick = () => edit({});
    box.querySelector("#of-tpl").onclick = () => {
      box.innerHTML = `<h2 style="margin-top:0">Standard terms</h2><p class="muted">Used for new offer letters. I'm not a lawyer: have a lawyer or CA check this once.</p><textarea id="tpl" rows="18">${esc(d.template)}</textarea>
        <div class="actions"><button class="btn" type="button" id="tpl-save">Save</button><button class="btn secondary" type="button" id="tpl-reset">Use the suggested terms</button><button class="btn secondary" type="button" id="tpl-x">Cancel</button></div>`;
      box.querySelector("#tpl-reset").onclick = () => { box.querySelector("#tpl").value = d.defaultTemplate; };
      box.querySelector("#tpl-x").onclick = draw;
      box.querySelector("#tpl-save").onclick = async () => { try { await api("/api/admin/offers/template", { json: { terms: box.querySelector("#tpl").value } }); d.template = box.querySelector("#tpl").value; toast("Standard terms saved."); draw(); } catch (e) { toast(e.message, true); } };
    };
    box.querySelectorAll("[data-ofedit]").forEach((b) => b.onclick = () => edit(d.offers.find((o) => o.id === Number(b.dataset.ofedit))));
    box.querySelectorAll("[data-ofsend]").forEach((b) => b.onclick = async () => {
      const o = d.offers.find((x) => x.id === Number(b.dataset.ofsend));
      if (!confirm(`Send this offer to ${o.teacher}? After sending, the letter can't be changed (withdraw it and make a new one instead).`)) return;
      try { await api(`/api/admin/offers/${o.id}/send`, { json: {} }); toast("Sent. Copy the message to WhatsApp the teacher."); drawAgain(); } catch (e) { toast(e.message, true); } });
    box.querySelectorAll("[data-ofwd]").forEach((b) => b.onclick = async () => { if (!confirm("Withdraw this offer?")) return; try { await api(`/api/admin/offers/${b.dataset.ofwd}/withdraw`, { json: {} }); drawAgain(); } catch (e) { toast(e.message, true); } });
    box.querySelectorAll("[data-ofcopy]").forEach((b) => b.onclick = () => { const o = d.offers.find((x) => x.id === Number(b.dataset.ofcopy)), t = msg(o);
      navigator.clipboard.writeText(t).then(() => toast("Copied. Paste it in WhatsApp."), () => prompt("Copy this message:", t)); });
  };
  const edit = (o) => {
    box.innerHTML = form(o);
    box.querySelector("#of-cancel").onclick = draw;
    box.querySelector("#of").onsubmit = async (e) => { e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
      try { await api("/api/admin/offers", { json: { ...f, id: o.id || 0, teacherId: Number(f.teacherId), rate: Number(f.rate) } }); toast("Draft saved. Open it to check, then Send."); drawAgain(); } catch (err) { toast(err.message, true); } };
  };
  const drawAgain = async () => { try { d = await api("/api/admin/offers"); } catch (e) { /* keep */ } draw(); };
  draw();
}

// Teaching profiles: approve or turn down teachers' changes to name, video, subjects, grades, curriculum and qualifications.
async function drawTeachingProfiles(view) {
  let d; try { d = await api("/api/admin/teacher-profiles"); } catch (e) { return; }
  const box = document.createElement("div"); box.className = "card"; view.appendChild(box);
  const j = (a) => esc((a || []).join(", ")) || "—";
  const diff = (k, a, b) => JSON.stringify(a) === JSON.stringify(b) ? "" : `<li><strong>${k}:</strong> ${Array.isArray(a) ? j(a) : esc(a || "—")} → <mark>${Array.isArray(b) ? j(b) : esc(b || "—")}</mark></li>`;
  const pend = d.profiles.filter((p) => p.pending);
  box.innerHTML = `<h2 style="margin-top:0">Teaching profiles${pend.length ? ` <span class="chip warn">${pend.length} to approve</span>` : ""}</h2>
    <p class="muted">A teacher shows on the homepage and the <a href="/our-teachers" target="_blank" rel="noopener">Our teachers</a> page once their profile has subjects or a description. They can fill it in under My profile, or you can here. Photos are under <a href="#tfeedback">Teacher feedback</a>.</p>
    ${pend.map((p) => `<div class="card" style="background:var(--warn-bg)"><strong>${esc(p.name)}</strong> <span class="muted">· asked ${esc(String(p.pendingAt).slice(0, 10))}</span>
      <ul style="margin:.4rem 0">${p.pending.name === undefined ? "" : diff("Name", p.name, p.pending.name)}${p.pending.video === undefined || p.pending.video === p.video ? "" : `<li><strong>Intro video:</strong> ${p.pending.video ? `<a href="https://youtu.be/${esc(p.pending.video)}" target="_blank" rel="noopener">Watch before approving ↗</a>` : "removed"}</li>`}${diff("Subjects", p.subjects, p.pending.subjects)}${diff("Grade levels", p.grades, p.pending.grades)}${diff("Curriculum", p.curricula, p.pending.curricula)}${diff("Qualifications", p.qualifications, p.pending.qualifications)}</ul>
      <div class="actions"><button class="btn small" type="button" data-tpok="${p.id}">Approve</button><button class="btn secondary small" type="button" data-tpno="${p.id}">Don't approve</button></div></div>`).join("")}
    <div class="tablewrap"><table><thead><tr><th>Teacher</th><th>Subjects</th><th>Grades</th><th>Curriculum</th><th>Years</th><th>On the website${newDot("site-teachers")}</th><th></th></tr></thead><tbody>
    ${d.profiles.map((p) => `<tr><td><span style="display:flex;gap:.6rem;align-items:center">${SATeacher.avatar(p, 40)}${esc(p.name)}</span></td><td>${j(p.subjects)}</td><td>${esc(p.grades) || "—"}</td><td>${j(p.curricula)}</td><td>${p.experienceYears || "—"}</td><td>${!p.subjects.length && !p.bio ? '<span class="chip warn">Profile empty</span>' : `<span class="chip ${p.hidden ? "" : "ok"}">${p.hidden ? "Hidden" : "Showing"}</span> <button class="btn small secondary" type="button" data-tpweb="${p.id}" data-show="${p.hidden ? 1 : 0}">${p.hidden ? "Show" : "Hide"}</button>`}</td><td><button class="btn small secondary" type="button" data-tpedit="${p.id}">${!p.subjects.length && !p.bio ? "Fill in" : "Edit"}</button></td></tr>`).join("")}</tbody></table></div>`;
  const again = () => { box.remove(); return drawTeachingProfiles(view); };
  box.querySelectorAll("[data-tpweb]").forEach((b) => b.onclick = () => guarded(b, async () => { await api(`/api/admin/teacher-profiles/${b.dataset.tpweb}/website`, { json: { show: b.dataset.show === "1" } }); toast(b.dataset.show === "1" ? "Showing on the website." : "Hidden from the website."); await again(); }));
  box.querySelectorAll("[data-tpedit]").forEach((b) => b.onclick = () => {
    const p = d.profiles.find((x) => x.id === Number(b.dataset.tpedit)), row = b.closest("tr"), J = (a) => esc((a || []).join(", "));
    if (row.nextElementSibling && row.nextElementSibling.dataset.form) { row.nextElementSibling.remove(); return; }
    const tr = document.createElement("tr"); tr.dataset.form = "1"; row.after(tr);
    tr.innerHTML = `<td colspan="7"><form><p class="hint">This is public. Use only details ${esc(p.name)} gave you and agreed to show.</p>
      <label>Country<select name="country">${SATeacher.countryOptions(p.country)}</select></label><label>Subjects (comma between them)<input name="subjects" maxlength="600" value="${J(p.subjects)}" placeholder="Algebra 1, SAT Math"></label>
      <div style="display:flex;gap:1rem;flex-wrap:wrap"><label style="flex:1 1 140px">Grade levels<input name="grades" maxlength="60" value="${esc(p.grades)}" placeholder="6–12"></label><label style="flex:2 1 220px">Curriculum<input name="curricula" maxlength="300" value="${J(p.curricula)}" placeholder="US, IB, AP"></label>
        <label style="flex:1 1 140px">Experience (years)<input name="experienceYears" type="number" min="0" max="60" value="${p.experienceYears || 0}"></label></div>
      <label>Qualifications<textarea name="qualifications" rows="2" maxlength="1500">${esc(p.qualifications)}</textarea></label><label>Languages<input name="languages" maxlength="300" value="${J(p.languages)}"></label>
      <label>Teaching description<textarea name="bio" rows="3" maxlength="1500">${esc(p.bio)}</textarea></label><label>Intro video (optional YouTube link)<input name="video" maxlength="300" value="${p.video ? "https://youtu.be/" + esc(p.video) : ""}"></label><div class="actions"><button class="btn small" type="submit">Save</button></div></form></td>`;
    tr.querySelector("form").onsubmit = (e) => { e.preventDefault(); guarded(tr.querySelector("button"), async () => { await api(`/api/admin/teacher-profiles/${p.id}/edit`, { json: Object.fromEntries(new FormData(e.target)) }); toast("Profile saved."); await again(); }); };
  });
  box.querySelectorAll("[data-tpok],[data-tpno]").forEach((b) => b.onclick = async () => {
    const ok = !!b.dataset.tpok, id = b.dataset.tpok || b.dataset.tpno, note = ok ? "" : prompt("A short note for the teacher (why not approved):", "");
    if (!ok && note === null) return;
    try { await api("/api/admin/teacher-profiles/" + id, { json: { approve: ok, note } }); toast(ok ? "Approved." : "Sent back to the teacher."); box.remove(); drawTeachingProfiles(view); } catch (e) { toast(e.message, true); } });
}
