// Admin → Students → Manage: one panel per student (parents, classes + teacher + course, courses, packages + credits, delete).
// Uses the page helpers api, esc, toast, guarded, randomPassword, render.
async function openManage(id) {
  const dlg = document.createElement("dialog");
  dlg.className = "card mg-dlg";
  dlg.style.cssText = "max-width:980px;width:calc(100vw - 2rem);max-height:calc(100vh - 2rem);overflow:auto;padding:1.25rem";
  document.body.appendChild(dlg); dlg.showModal();
  const close = () => { dlg.close(); dlg.remove(); render(); };
  dlg.addEventListener("cancel", (e) => { e.preventDefault(); close(); });
  const money = (n, c) => (c === "USD" ? "$" : "₹") + Number(n || 0).toLocaleString(c === "USD" ? "en-US" : "en-IN");
  const when = (iso) => iso ? new Date(iso).toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "—";
  const sec = (title, body, extra = "") => `<section style="border-top:1px solid var(--line,rgba(127,140,170,.25));padding-top:.9rem;margin-top:.9rem"><h3 style="margin:0 0 .6rem;display:flex;gap:.5rem;align-items:center">${title}${extra}</h3>${body}</section>`;

  async function paint() {
    let d;
    try { d = await api(`/api/admin/students/${id}/manage`); } catch (e) { dlg.innerHTML = `<p>${esc(e.message)}</p><button class="btn" data-x>Close</button>`; dlg.querySelector("[data-x]").onclick = close; return; }
    const s = d.student, B = d.billing, cur = B.currency;
    const linked = d.calendars.filter((c) => c.linked), free = d.calendars.filter((c) => !c.linked);
    const tOpts = (sel) => d.teachers.map((t) => `<option value="${t.id}" ${Number(sel) === Number(t.id) ? "selected" : ""}>${esc(t.name)}${t.active ? "" : " (off)"}</option>`).join("");
    const cOpts = (sel) => `<option value="">— no course —</option>` + d.courses.map((c) => `<option value="${c.id}" ${Number(sel) === Number(c.id) ? "selected" : ""}>${esc(c.title)}</option>`).join("");
    const tierPk = d.packages.filter((p) => !B.tier || p.subject === B.tier);
    const warn = [!d.parents.length && "No parent login", !linked.length && "No class calendar", B.mode === "package" && d.balance && d.balance.remaining <= 2 && "Low class balance"].filter(Boolean);

    dlg.innerHTML = `<div style="display:flex;gap:1rem;align-items:flex-start;flex-wrap:wrap">
      <div style="flex:1;min-width:240px"><h2 style="margin:0">${esc(s.name)} ${s.active ? "" : '<span class="chip bad">Switched off</span>'}</h2>
        <p class="muted" style="margin:.2rem 0">@${esc(s.username)} · added ${esc(String(s.createdAt || "").slice(0, 10))} · last login ${esc(s.lastLoginAt ? String(s.lastLoginAt).slice(0, 10) : "never")}
        ${d.siblings.length ? ` · sibling: ${d.siblings.map((x) => esc(x.name)).join(", ")}` : ""}</p>
        ${warn.length ? `<p style="margin:.3rem 0">${warn.map((w) => `<span class="chip bad">${w}</span>`).join(" ")}</p>` : ""}</div>
      <div class="actions" style="margin:0"><a class="btn small" href="/teach?as=admin#/students/${s.id}">Student page</a>
        <button class="btn secondary small" data-act="${s.active ? 0 : 1}">${s.active ? "Archive (switch off)" : "Switch on"}</button>
        <button class="btn danger small" data-del>Delete</button><button class="btn secondary small" data-x aria-label="Close">✕</button></div></div>

    ${sec("👪 Parents", `${d.parents.length ? `<ul style="margin:0 0 .6rem;padding-left:1.1rem">${d.parents.map((p) => `<li>${esc(p.name)} <span class="muted">@${esc(p.username)}</span>
        <button class="btn secondary small" data-unpar="${p.id}">Unlink</button> <button class="btn secondary small" data-delpar="${p.id}" data-u="${esc(p.username)}">Delete login</button></li>`).join("")}</ul>` : '<p class="muted" style="margin:0 0 .5rem">No parent yet — they can’t see classes, packages or invoices until you add one.</p>'}
      <form id="mg-par" class="row"><div><label>Parent's name</label><input name="name" placeholder="e.g. Mrs. Lakshmi R" required></div>
        <div><label>Username</label><input name="username" placeholder="sa_lakshmi" autocapitalize="none" required></div>
        <div><label>Password</label><input name="password" value="${randomPassword()}" required></div>
        <div style="align-self:end"><button class="btn small" type="submit">Add / link parent</button></div></form>
      <p class="hint">Use an existing parent's username to link a sibling. Adding resets that parent's password to the one shown.</p>`)}

    ${sec("📅 Classes, teacher & course", `${linked.length ? `<div class="tablewrap"><table><thead><tr><th>Class calendar</th><th>Teacher</th><th>Course</th><th>Next class</th><th></th></tr></thead><tbody>
      ${linked.map((c, i) => `<tr><td>${esc(c.name)}${c.others ? `<br><small class="muted">group with ${esc(c.others)}</small>` : ""}</td>
        <td><select data-teach="${i}">${tOpts(c.teacherId)}</select></td><td><select data-course="${i}">${cOpts(c.courseId)}</select></td>
        <td>${esc(when(c.nextAt))}</td><td><button class="btn secondary small" data-unlink="${i}">Unlink</button></td></tr>`).join("")}</tbody></table></div>` : ""}
      <div class="row" style="margin-top:.5rem"><div style="flex:2"><label>Link a class calendar</label><select id="mg-cal"><option value="">Choose…</option>
        ${free.map((c, i) => `<option value="${i}">${esc(c.name)}${c.others ? " — " + esc(c.others) : ""}${c.ignored ? " (hidden)" : ""}</option>`).join("")}</select></div>
        <div style="align-self:end"><button class="btn small" id="mg-link">Link</button></div></div>
      <p class="hint">Create the class in Google Calendar first (with the teacher and student invited); it appears here after the next sync.</p>`)}

    ${sec("📚 Courses (supplementary)", `<div style="display:flex;flex-wrap:wrap;gap:.4rem .9rem">${d.courses.map((c) => `<label style="display:flex;gap:.3rem;align-items:center;font-weight:400">
      <input type="checkbox" data-enr="${c.id}" ${d.enrolled.includes(c.id) ? "checked" : ""}>${esc(c.title)}</label>`).join("") || '<span class="muted">No courses yet.</span>'}</div>`)}

    ${sec("💳 Packages & class balance", `<div class="row">
        <div><label>Billing</label><select id="mg-mode"><option value="package" ${B.mode === "package" ? "selected" : ""}>Prepaid packages</option><option value="hourly" ${B.mode === "hourly" ? "selected" : ""}>Monthly invoice (per class)</option><option value="fixed" ${B.mode === "fixed" ? "selected" : ""}>Monthly invoice (fixed fee)</option></select></div>
        <div><label>Currency</label><select id="mg-cur"><option ${cur === "INR" ? "selected" : ""}>INR</option><option ${cur === "USD" ? "selected" : ""}>USD</option></select></div>
        <div style="flex:2"><label>Level (packages the parent sees)</label><select id="mg-tier"><option value="">All levels</option>${d.tiers.map((t) => `<option ${t === B.tier ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></div>
        <div style="align-self:end"><button class="btn small" id="mg-bill">Save</button></div></div>
      ${d.balance ? `<p style="margin:.6rem 0"><strong>${d.balance.remaining}</strong> classes left · ${d.balance.purchased} bought · ${d.balance.used} used${d.balance.unpaid ? ` · <span class="chip bad">${d.balance.unpaid} owed</span>` : ""}${d.balance.nextExpiry ? ` · next expiry ${esc(d.balance.nextExpiry.slice(0, 10))}` : ""}</p>` : ""}
      <div class="tablewrap"><table><thead><tr><th>Package</th><th>Level</th><th>Price</th><th>Per class</th><th>Valid</th></tr></thead><tbody>
        ${tierPk.map((p) => { const pr = cur === "USD" ? p.usd : p.inr; return `<tr><td>${esc(p.name)}</td><td>${esc(p.subject)}</td><td>${money(pr, cur)}</td><td>${money(Math.round(pr / p.classes * 100) / 100, cur)}</td><td>${p.days ? p.days + " days" : "—"}</td></tr>`; }).join("")}</tbody></table></div>
      <div class="actions"><button class="btn" id="mg-share" ${d.parents.length ? "" : "disabled title=\"Add a parent first\""}>Share packages with parent</button></div>
      <form id="mg-cred" class="row"><div><label>Add or remove classes</label><input name="classes" type="number" step="0.5" placeholder="e.g. 24 or -1" required></div>
        <div style="flex:2"><label>Note</label><input name="label" placeholder="e.g. Paid by bank transfer, 24 classes"></div>
        <div style="align-self:end"><button class="btn secondary small" type="submit">Update balance</button></div></form>
      ${d.quotes.length ? `<p class="muted" style="margin:.6rem 0 .2rem">Recent quotes</p><ul style="margin:0;padding-left:1.1rem">${d.quotes.map((q) => `<li>SA-Q-${String(q.id).padStart(4, "0")} · ${money(q.total, q.currency)} · ${esc(q.status)} · ${esc(String(q.createdAt).slice(0, 10))}</li>`).join("")}</ul>` : ""}`)}`;

    const $q = (sel) => dlg.querySelector(sel), $$ = (sel) => dlg.querySelectorAll(sel);
    const act = (b, fn) => guarded(b, async () => { await fn(); toast("Saved."); await paint(); });
    $q("[data-x]").onclick = close;
    $q("[data-act]").onclick = (e) => act(e.currentTarget, () => api(`/api/admin/students/${id}/active`, { json: { active: e.currentTarget.dataset.act === "1" } }));
    $q("[data-del]").onclick = (e) => {
      const typed = prompt(`Delete ${s.name} permanently?\n\nThis removes their login, classes links, homework, quizzes, chats and notes. It can't be undone.\nStudents with payment records can only be archived.\n\nType the username "${s.username}" to confirm:`);
      if (typed === null) return;
      guarded(e.currentTarget, async () => { await api(`/api/admin/students/${id}/delete`, { json: { confirm: typed } }); toast("Student deleted."); close(); });
    };
    $q("#mg-par").onsubmit = (e) => { e.preventDefault(); const f = new FormData(e.target);
      act(e.submitter, async () => { await api(`/api/admin/billing/students/${id}/parent`, { json: { name: f.get("name"), username: String(f.get("username")).trim(), password: f.get("password") } });
        alert(`Parent login ready.\n\nUsername: ${String(f.get("username")).trim().toLowerCase()}\nPassword: ${f.get("password")}\n\nShare it with the parent now — it isn't shown again.`); }); };
    $$("[data-unpar]").forEach((b) => b.onclick = () => confirm("Unlink this parent from " + s.name + "? Their login stays.") && act(b, () => api(`/api/admin/billing/students/${id}/parent/${b.dataset.unpar}/remove`, { json: {} })));
    $$("[data-delpar]").forEach((b) => b.onclick = () => { const t = prompt(`Delete the parent login "${b.dataset.u}" for every child? Type the username to confirm:`); if (t !== null) act(b, () => api(`/api/admin/parents/${b.dataset.delpar}/delete`, { json: { confirm: t } })); });
    $$("[data-teach]").forEach((sel) => sel.onchange = () => act(sel, () => api("/api/admin/teachers/calendar", { json: { calendarId: linked[sel.dataset.teach].id, teacherId: sel.value } })));
    $$("[data-course]").forEach((sel) => sel.onchange = () => act(sel, () => api("/api/admin/teachers/calendar", { json: { calendarId: linked[sel.dataset.course].id, courseId: sel.value || null } })));
    $$("[data-unlink]").forEach((b) => b.onclick = () => confirm(`Unlink "${linked[b.dataset.unlink].name}" from ${s.name}?`) && act(b, () => api(`/api/admin/students/${id}/calendar`, { json: { calendarId: linked[b.dataset.unlink].id, linked: false } })));
    $q("#mg-link").onclick = (e) => { const v = $q("#mg-cal").value; if (v === "") return toast("Choose a calendar.", true);
      act(e.currentTarget, () => api(`/api/admin/students/${id}/calendar`, { json: { calendarId: free[v].id, linked: true } })); };
    $$("[data-enr]").forEach((cb) => cb.onchange = () => act(cb, () => api(`/api/admin/courses/${cb.dataset.enr}/${cb.checked ? "enroll" : "unenroll"}`, { json: { userId: id } })));
    $q("#mg-bill").onclick = (e) => act(e.currentTarget, async () => {
      await api(`/api/admin/billing/students/${id}`, { json: { billingType: $q("#mg-mode").value, currency: $q("#mg-cur").value, monthlyFee: B.monthlyFee, parentName: B.parentName, parentEmail: B.parentEmail } });
      await api(`/api/admin/payments/students/${id}/tier`, { json: { tier: $q("#mg-tier").value, trialOk: B.trialOk } });
    });
    $q("#mg-cred").onsubmit = (e) => { e.preventDefault(); const f = new FormData(e.target);
      act(e.submitter, () => api("/api/admin/payments/credits", { json: { userId: id, classes: Number(f.get("classes")), label: f.get("label") } })); };
    $q("#mg-share").onclick = () => {
      if (B.mode !== "package") return toast("Set Billing to “Prepaid packages” and Save first, so the parent can buy on their page.", true);
      const first = s.name.split(" ")[0], lines = [`Hello! Here are the class packages for ${first} at Satya Academy${B.tier ? " (" + B.tier + ")" : ""}:`, ""];
      for (const p of tierPk) { const pr = cur === "USD" ? p.usd : p.inr; lines.push(`• ${p.name}: ${money(pr, cur)} (${money(Math.round(pr / p.classes * 100) / 100, cur)} per class, valid ${p.days} days)`); }
      lines.push("", "To buy, log in to your parent page and choose a package under Payments:", "https://satyaacademy.org/parent", "", "Bigger packs save more. Please message us with any questions. — Satya Academy");
      const msg = lines.join("\n"), box = document.createElement("dialog");
      box.className = "card"; box.style.cssText = "max-width:560px;width:calc(100vw - 2rem)";
      box.innerHTML = `<h3 style="margin-top:0">Packages message</h3><textarea rows="14" style="width:100%">${esc(msg)}</textarea>
        <div class="actions"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(msg)}">Send on WhatsApp</a><button class="btn secondary" data-c>Copy</button><button class="btn secondary" data-x>Close</button></div>`;
      document.body.appendChild(box); box.showModal();
      box.querySelector("[data-c]").onclick = () => navigator.clipboard.writeText(box.querySelector("textarea").value).then(() => toast("Copied."));
      box.querySelector("[data-x]").onclick = () => { box.close(); box.remove(); };
    };
  }
  dlg.innerHTML = '<p class="muted">Loading…</p>';
  await paint();
}

// Banner on the Students list: people who look like the same person.
async function paintDuplicates(el) {
  try {
    const { groups } = await api("/api/admin/people/duplicates");
    if (!groups.length) return;
    el.innerHTML = `<div class="card" style="border-left:4px solid #f5a524"><strong>Possible duplicates:</strong> ${groups.map((g) => g.map((x) => `${esc(x.name)} (@${esc(x.username)}${x.active ? "" : ", off"})`).join(" = ") + ` <span class="muted">${g[0].kind}s</span>`).join(" · ")}
      <br><small class="muted">Open each with Manage, then archive or delete the extra one.</small></div>`;
  } catch (e) { /* banner only */ }
}
