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
    const disc = (x) => Math.round(Number(x) * (1 - (B.discount || 0) / 100) * 100) / 100;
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
        <div><label>Extra discount %</label><input id="mg-off" type="number" min="0" max="50" step="0.5" value="${B.discount || 0}" style="max-width:7rem" title="On top of the bigger-pack discount — also applied when the parent pays"></div>
        <div style="align-self:end"><label class="check"><input id="mg-trial" type="checkbox" ${B.trialOk ? "checked" : ""}> Allow trial pack again</label></div>
        <div style="align-self:end"><button class="btn small" id="mg-bill">Save</button></div></div>
      ${d.balance ? `<p style="margin:.6rem 0"><strong>${d.balance.remaining}</strong> classes left · ${d.balance.purchased} bought · ${d.balance.used} used${d.balance.unpaid ? ` · <span class="chip bad">${d.balance.unpaid} owed</span>` : ""}${d.balance.nextExpiry ? ` · next expiry ${esc(d.balance.nextExpiry.slice(0, 10))}` : ""}</p>` : ""}
      <div class="actions"><button class="btn" id="mg-offer" title="Parent chooses one package and pays online">📦 Send package offer</button><button class="btn secondary" id="mg-share" ${d.parents.length ? "" : "disabled title=\"Add a parent first\""}>Share packages with parent</button></div>
      <p class="hint">Prices and offers for new families are in <a href="#trials" data-totrials>Trial requests</a>.</p>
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
      await api(`/api/admin/payments/students/${id}/tier`, { json: { tier: $q("#mg-tier").value, trialOk: $q("#mg-trial").checked } });
      await api(`/api/admin/students/${id}/discount`, { json: { pct: Number($q("#mg-off").value || 0) } });
    });
    $q("[data-totrials]").onclick = (e) => { e.preventDefault(); dlg.close(); dlg.remove(); setTab("trials"); };
    $q("#mg-cred").onsubmit = (e) => { e.preventDefault(); const f = new FormData(e.target);
      act(e.submitter, () => api("/api/admin/payments/credits", { json: { userId: id, classes: Number(f.get("classes")), label: f.get("label") } })); };
    $q("#mg-offer").onclick = () => sendOffer({ userId: id, name: s.name, level: B.tier, currency: cur, discount: B.discount });
    $q("#mg-share").onclick = () => {
      if (B.mode !== "package") toast("Tip: set Billing to “Prepaid packages” and Save, so the parent can also buy on their parent page.");
      const first = s.name.split(" ")[0], lvl = (B.tier.includes("K–5") ? "k5" : B.tier.includes("6–8") ? "6-8" : B.tier.includes("9–12") ? "9-12" : B.tier.includes("Test") ? "test" : "");
      const link = `https://satyaacademy.org/packages?for=${encodeURIComponent(first)}&cur=${cur}${lvl ? "&level=" + lvl : ""}${B.discount ? "&off=" + B.discount : ""}`;
      const lines = [`Hello! Here are the class packages for ${first} at Satya Academy${B.tier ? " (" + B.tier + ")" : ""}:`, "", link, ""];
      if (B.discount) lines.push(`Special offer: an extra ${B.discount}% off every package for ${first}.`, "");
      for (const p of tierPk) { const pr = disc(cur === "USD" ? p.usd : p.inr); lines.push(`• ${p.name}: ${money(pr, cur)} (${money(Math.round(pr / p.classes * 100) / 100, cur)} per class)`); }
      lines.push("", "To buy, log in to your parent page and choose a package under Payments: https://satyaacademy.org/parent", "", "Please message us with any questions. — Satya Academy");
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

// ---------- People hub: Students · Parents · Teachers · Leads (MeritHub-style, our theme) ----------
let PEOPLE_TAB = "students", PEOPLE_Q = "", PEOPLE_F = "";
async function viewPeople() {
  markSeen("people");
  const v = $("#view"); v.innerHTML = '<p class="muted">Loading…</p>';
  const d = await api("/api/admin/people");
  const when = (iso) => iso ? new Date(iso).toLocaleString([], { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "—";
  const chip = (t, bad) => `<span class="chip ${bad ? "bad" : ""}">${t}</span>`;
  const act = d.students.filter((s) => s.active);
  const FILTERS = { students: [["", "All active"], ["noparent", "No parent"], ["nocal", "No class calendar"], ["low", "Low balance"], ["off", "Archived"]],
    leads: [["", "Open"], ["new", "New"], ["booked", "Demo booked"], ["done", "Demo done"], ["enrolled", "Enrolled"], ["lost", "Closed"]] };
  const count = { students: act.length, parents: d.parents.length, teachers: d.teachers.length, leads: d.leads.filter((l) => !["enrolled", "lost", "closed"].includes(l.status)).length };
  const q = PEOPLE_Q.toLowerCase(), hit = (...xs) => !q || xs.some((x) => String(x || "").toLowerCase().includes(q));
  let rows = "";
  if (PEOPLE_TAB === "students") {
    const list = d.students.filter((s) => PEOPLE_F === "off" ? !s.active : s.active).filter((s) => !PEOPLE_F || PEOPLE_F === "off" ||
      (PEOPLE_F === "noparent" && !s.parents.length) || (PEOPLE_F === "nocal" && !s.calendars) || (PEOPLE_F === "low" && s.prepaid && s.remaining !== null && s.remaining <= 2))
      .filter((s) => hit(s.name, s.username, ...s.parents, ...s.teachers));
    rows = list.map((s) => `<div class="card pp-card"><div class="pp-av">${esc(String(s.name || "?").slice(0, 2))}</div><div style="flex:1;min-width:0">
      <strong>${esc(s.name)}</strong> <span class="muted">@${esc(s.username)}</span> ${s.active ? "" : chip("Archived", true)}
      <div class="muted pp-meta">👪 ${s.parents.length ? esc(s.parents.join(", ")) : '<span style="color:#e5484d">No parent</span>'} · 🧑‍🏫 ${s.teachers.length ? esc(s.teachers.join(", ")) : "—"} · 📅 next ${esc(when(s.nextAt))}
        ${s.prepaid ? ` · 💳 ${s.remaining ?? 0} classes left` : ""} · ${esc(s.currency)}${s.tier ? " · " + esc(s.tier) : ""}</div>
      <div class="pp-strip"><button data-pm="${s.id}">⚙️ Manage</button><button data-ps="${s.id}" data-n="${esc(s.name)}">📅 Classes</button>
        <a href="/teach?as=admin#/students/${s.id}">📈 Student page</a><a href="/teach?as=admin#/chat">💬 Chat</a></div></div></div>`).join("");
  } else if (PEOPLE_TAB === "parents") {
    rows = d.parents.filter((p) => hit(p.name, p.username, ...p.children.map((c) => c.name))).map((p) => `<div class="card pp-card"><div class="pp-av">${esc(String(p.name || "?").replace(/^(mr|mrs|ms)\.?\s*/i, "").slice(0, 2))}</div><div style="flex:1">
      <strong>${esc(p.name)}</strong> <span class="muted">@${esc(p.username)}</span> ${p.active ? "" : chip("Off", true)}
      <div class="pp-strip">${p.children.length ? p.children.map((c) => `<button data-pm="${c.id}">👩‍🎓 ${esc(c.name)}</button>`).join("") : '<span class="muted">No children linked</span>'}</div></div></div>`).join("");
  } else if (PEOPLE_TAB === "teachers") {
    rows = d.teachers.filter((t) => hit(t.name, t.username)).map((t) => `<div class="card pp-card"><div class="pp-av">${esc(String(t.name).slice(0, 2))}</div><div style="flex:1">
      <strong>${esc(t.name)}</strong> ${t.own ? chip("You (admin)") : `<span class="muted">@${esc(t.username || "")}</span>`} ${t.active ? "" : chip("Off", true)}
      <div class="muted pp-meta">${t.students} student${t.students === 1 ? "" : "s"}</div>
      <div class="pp-strip"><button data-goto="teachers">🧑‍🏫 Teacher settings</button><button data-goto="availability">🕒 Availability</button></div></div></div>`).join("");
  } else {
    const open = (l) => !["enrolled", "lost", "closed"].includes(l.status);
    const list = d.leads.filter((l) => !PEOPLE_F ? open(l) : PEOPLE_F === "lost" ? ["lost", "closed"].includes(l.status) : l.status === PEOPLE_F).filter((l) => hit(l.studentName, l.parentName, l.email, l.phone));
    const stage = (k) => d.leads.filter((l) => l.status === k).length;
    rows = `<div class="card" style="display:flex;gap:.5rem;flex-wrap:wrap;align-items:center"><strong>Pipeline:</strong>
      ${[["new", "New"], ["contacted", "Contacted"], ["booked", "Demo booked"], ["done", "Demo done"], ["enrolled", "Enrolled"]].map(([k, n], i) => `${i ? "→" : ""} ${chip(n + " " + stage(k))}`).join(" ")}</div>` +
      list.map((l) => `<div class="card pp-card"><div class="pp-av">${esc(String(l.studentName || "?").slice(0, 2))}</div><div style="flex:1">
      <strong>${esc(l.studentName)}</strong> <span class="muted">${esc(l.grade || "")} · ${esc(l.subject || "")}</span> ${chip(esc(l.status))}
      ${l.match ? ` <span class="chip bad" title="A student with this name already exists — convert by linking to them, not as a new student">Same name as student “${esc(l.match)}”</span>` : ""}
      <div class="muted pp-meta">👪 ${esc(l.parentName || "")} · ${esc(l.email || "")} · ${esc(l.phone || "")} · asked ${esc(String(l.createdAt || "").slice(0, 10))}${l.demoAt ? " · demo " + esc(when(l.demoAt)) : ""}</div>
      <div class="pp-strip"><button data-offer="${l.id}" data-n="${esc(l.studentName)}" data-ph="${esc(l.phone || "")}">📦 Send packages${newDot("package-offer")}</button><button data-goto="trials">📥 Open in Trial requests</button>${l.userId ? `<button data-pm="${l.userId}">⚙️ Manage student</button>` : ""}</div></div></div>`).join("");
  }
  v.innerHTML = `<style>.pp-card{display:flex;gap:.9rem;align-items:flex-start;padding:.9rem 1rem;margin:.6rem 0}.pp-av{width:42px;height:42px;border-radius:50%;flex:none;display:grid;place-items:center;font-weight:700;text-transform:capitalize;background:rgba(31,79,209,.12);color:var(--accent,#1f4fd1)}
    .pp-meta{font-size:.85rem;margin:.25rem 0}.pp-strip{display:flex;flex-wrap:wrap;gap:.25rem .9rem;border-top:1px solid rgba(127,140,170,.2);padding-top:.45rem;margin-top:.45rem}
    .pp-strip button,.pp-strip a{background:none;border:0;padding:0;color:var(--accent,#1f4fd1);font:inherit;font-size:.88rem;cursor:pointer;text-decoration:none}.pp-tabs button[aria-selected=true]{font-weight:700;border-bottom:2px solid currentColor}</style>
    <div style="display:flex;align-items:center;gap:.6rem;flex-wrap:wrap"><h1 style="flex:1;margin:0">People</h1>
      <button class="btn small" id="pp-share" title="Public price list for any parent or lead (no login)">🔗 Share packages page${newDot("packages-page")}</button></div>
    <div class="pp-tabs actions" role="tablist">${[["students", "Students"], ["parents", "Parents"], ["teachers", "Teachers"], ["leads", "Leads"]].map(([k, n]) =>
      `<button class="btn secondary small" role="tab" aria-selected="${PEOPLE_TAB === k}" data-pt="${k}">${n} (${count[k]})</button>`).join("")}
      <input id="pp-q" placeholder="Search name, username, parent…" value="${esc(PEOPLE_Q)}" style="margin-left:auto;max-width:260px"></div>
    ${FILTERS[PEOPLE_TAB] ? `<div class="actions" style="margin:.2rem 0">${FILTERS[PEOPLE_TAB].map(([k, n]) => `<button class="btn ${PEOPLE_F === k ? "" : "secondary"} small" data-pf="${k}">${n}</button>`).join("")}</div>` : ""}
    <div id="dupes"></div>${rows || '<p class="muted">Nobody here.</p>'}`;
  paintDuplicates($("#dupes"));
  $("#pp-share").onclick = sharePackagesLead;
  v.querySelectorAll("[data-pt]").forEach((b) => b.onclick = () => { PEOPLE_TAB = b.dataset.pt; PEOPLE_F = ""; viewPeople(); });
  v.querySelectorAll("[data-pf]").forEach((b) => b.onclick = () => { PEOPLE_F = b.dataset.pf; viewPeople(); });
  v.querySelectorAll("[data-pm]").forEach((b) => b.onclick = () => openManage(Number(b.dataset.pm)));
  v.querySelectorAll("[data-ps]").forEach((b) => b.onclick = () => openSessions(Number(b.dataset.ps), b.dataset.n));
  v.querySelectorAll("[data-offer]").forEach((b) => b.onclick = () => sendOffer({ trialId: Number(b.dataset.offer), name: b.dataset.n, phone: b.dataset.ph }));
  v.querySelectorAll("[data-goto]").forEach((b) => b.onclick = () => setTab(b.dataset.goto));
  const qi = $("#pp-q"); let t = 0;
  qi.oninput = () => { clearTimeout(t); t = setTimeout(() => { PEOPLE_Q = qi.value; viewPeople().then(() => { const n = $("#pp-q"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }); }, 300); };
}

// One student's classes: Upcoming · Past · Summary, with attendance export (CSV).
async function openSessions(id, name) {
  const dlg = document.createElement("dialog");
  dlg.className = "card"; dlg.style.cssText = "max-width:860px;width:calc(100vw - 2rem);max-height:calc(100vh - 2rem);overflow:auto";
  document.body.appendChild(dlg); dlg.showModal(); dlg.innerHTML = '<p class="muted">Loading…</p>';
  const end = () => { dlg.close(); dlg.remove(); };
  dlg.addEventListener("close", () => dlg.remove());
  let d; try { d = await api(`/api/admin/classes?student=${id}&back=180&ahead=60`); } catch (e) { dlg.innerHTML = `<p>${esc(e.message)}</p>`; return; }
  const cls = d.classes.filter((c) => !c.hidden).sort((a, b) => a.startAt.localeCompare(b.startAt));
  const up = cls.filter((c) => c.status === "upcoming" || c.status === "live"), past = cls.filter((c) => !up.includes(c)).reverse();
  const lab = { completed: "Completed", cancelled: "Cancelled", expired: "Missed (no-show)", upcoming: "Upcoming", live: "Live now" };
  const fmt = (iso) => new Date(iso).toLocaleString([], { weekday: "short", year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
  const tbl = (xs) => xs.length ? `<div class="tablewrap"><table><thead><tr><th>When (your time)</th><th>Class</th><th>Status</th></tr></thead><tbody>${xs.map((c) =>
    `<tr><td>${esc(fmt(c.startAt))}</td><td>${esc(c.title)}</td><td>${esc(lab[c.status] || c.status)}${c.rescheduledFrom ? ' <span class="chip">moved</span>' : ""}</td></tr>`).join("")}</tbody></table></div>` : '<p class="muted">None.</p>';
  const months = {}; past.forEach((c) => { const k = c.startAt.slice(0, 7); (months[k] ||= { completed: 0, cancelled: 0, expired: 0 }); if (months[k][c.status] !== undefined) months[k][c.status]++; });
  const summary = `<div class="tablewrap"><table><thead><tr><th>Month</th><th>Completed</th><th>Cancelled</th><th>Missed</th><th>Attendance</th></tr></thead><tbody>${Object.entries(months).map(([m, x]) => {
    const all = x.completed + x.expired; return `<tr><td>${m}</td><td>${x.completed}</td><td>${x.cancelled}</td><td>${x.expired}</td><td>${all ? Math.round(x.completed / all * 100) + "%" : "—"}</td></tr>`; }).join("")}</tbody></table></div>`;
  let tab = "up";
  const paint = () => {
    dlg.innerHTML = `<div style="display:flex;align-items:center;gap:.5rem"><h2 style="margin:0;flex:1">Classes — ${esc(name)}</h2><button class="btn secondary small" data-csv>⬇ Attendance CSV</button><button class="btn secondary small" data-x>✕</button></div>
      <div class="actions">${[["up", `Upcoming (${up.length})`], ["past", `Past (${past.length})`], ["sum", "Summary"]].map(([k, n]) => `<button class="btn ${tab === k ? "" : "secondary"} small" data-t="${k}">${n}</button>`).join("")}</div>
      ${tab === "up" ? tbl(up) : tab === "past" ? tbl(past) : summary}<p class="hint">Last 6 months and next 2 months.</p>`;
    dlg.querySelector("[data-x]").onclick = end;
    dlg.querySelectorAll("[data-t]").forEach((b) => b.onclick = () => { tab = b.dataset.t; paint(); });
    dlg.querySelector("[data-csv]").onclick = () => {
      const q = (x) => `"${String(x).replace(/"/g, '""')}"`;
      const csv = ["Date (UTC),Class,Status", ...past.slice().reverse().map((c) => [c.startAt.slice(0, 16).replace("T", " "), c.title, lab[c.status] || c.status].map(q).join(","))].join("\n");
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `attendance-${name.replace(/\W+/g, "-")}.csv`; a.click();
    };
  };
  paint();
}

// Edit one package (name, prices, classes, validity, on/off). Used by the Packages tab, the only place prices are edited.
function editPackage(p, after) {
  if (!p) return;
  const dlg = document.createElement("dialog"); dlg.className = "card"; dlg.style.cssText = "max-width:520px;width:calc(100vw - 2rem)";
  dlg.innerHTML = `<h3 style="margin-top:0">${p.id ? "Edit package" : "Add package"}</h3><form class="row" style="flex-wrap:wrap">
    <div style="flex:1 1 100%"><label>Name</label><input name="name" value="${esc(p.name)}" required></div>
    <div style="flex:1 1 100%"><label>Level</label><input name="subject" value="${esc(p.subject)}"></div>
    <div><label>Classes</label><input name="classes" type="number" min="1" step="0.5" value="${p.classes}" required></div>
    <div><label>Price ₹</label><input name="inr" type="number" min="0" value="${p.inr}"></div>
    <div><label>Price $</label><input name="usd" type="number" min="0" step="0.01" value="${p.usd}"></div>
    <div><label>Valid (days)</label><input name="days" type="number" min="0" value="${p.days}"></div>
    <label style="flex:1 1 100%;font-weight:400"><input type="checkbox" name="active" checked> Active (parents can see and buy it)</label>
    <div class="actions" style="flex:1 1 100%"><button class="btn" type="submit">Save package</button><button class="btn secondary" type="button" data-x>Cancel</button></div></form>
    <p class="hint">Changes apply to everyone on this level and to the public packages page. Packages already bought keep their old price.</p>`;
  document.body.appendChild(dlg); dlg.showModal();
  dlg.querySelector("[data-x]").onclick = () => { dlg.close(); dlg.remove(); };
  dlg.querySelector("form").onsubmit = (e) => { e.preventDefault(); const f = new FormData(e.target);
    guarded(e.submitter, async () => { await api("/api/admin/payments/packages", { json: { id: p.id || undefined, name: f.get("name"), subject: f.get("subject"), classes: Number(f.get("classes")),
      priceInr: Number(f.get("inr")), priceUsd: Number(f.get("usd")), validityDays: Number(f.get("days")), active: f.get("active") === "on" } }); toast("Package saved."); dlg.close(); dlg.remove(); after && after(); }); };
}

// Share the public packages page with a lead (no student account yet): level, currency, name and an optional extra discount.
function sharePackagesLead(level) {
  markSeen("packages-page");
  const dlg = document.createElement("dialog"); dlg.className = "card"; dlg.style.cssText = "max-width:560px;width:calc(100vw - 2rem)";
  dlg.innerHTML = `<h3 style="margin-top:0">Share packages with a parent</h3><div class="row" style="flex-wrap:wrap">
    <div><label>Child's name (optional)</label><input id="sl-n" placeholder="e.g. Aarav"></div>
    <div><label>Level</label><select id="sl-l"><option value="">All levels</option><option value="k5">K–5</option><option value="6-8">Grades 6–8</option><option value="9-12">Grades 9–12</option><option value="test">Test Prep (AP, SAT, ACT)</option><option value="college">College: standard subjects</option><option value="college-adv">College: advanced subjects</option></select></div>
    <div><label>Currency</label><select id="sl-c"><option>USD</option><option>INR</option></select></div>
    <div><label>Extra discount %</label><input id="sl-o" type="number" min="0" max="50" step="0.5" value="0" style="max-width:7rem"></div></div>
    <textarea id="sl-m" rows="12" style="width:100%;margin-top:.6rem"></textarea>
    <div class="actions"><a class="btn" id="sl-wa" target="_blank" rel="noopener">Send on WhatsApp</a><button class="btn secondary" data-c>Copy</button><button class="btn secondary" data-x>Close</button></div>
    <p class="hint">The discount is shown to the parent. When they enroll, set the same % in Manage → Extra discount so it applies at payment.</p>`;
  document.body.appendChild(dlg); dlg.showModal();
  const g = (x) => dlg.querySelector(x);
  let pk = [];
  const LV = { k5: "K–5", "6-8": "6–8", "9-12": "9–12", test: "Test Prep", college: "College: standard", "college-adv": "College: advanced" };
  const build = () => {
    const n = g("#sl-n").value.trim(), l = g("#sl-l").value, c = g("#sl-c").value, o = Math.min(50, Math.max(0, Number(g("#sl-o").value) || 0));
    const link = "https://satyaacademy.org/packages?" + new URLSearchParams(Object.entries({ for: n, level: l, cur: c, off: o || "" }).filter(([, v]) => v)).toString();
    const m = (x) => (c === "USD" ? "$" : "₹") + Number(Math.round(x * 100) / 100).toLocaleString(c === "USD" ? "en-US" : "en-IN");
    const lines = [`Hello! Here are Satya Academy's class packages${n ? " for " + n : ""} (one-to-one live online classes, 1 hour each):`, "", link, ""];
    if (o) lines.push(`Special offer: an extra ${o}% off every package.`, "");
    const levels = [...new Set(pk.map((p) => p.level))].filter((x) => !l || x.includes(LV[l]));
    for (const lv of levels) { lines.push(lv + ":"); pk.filter((p) => p.level === lv).forEach((p) => { const pr = (c === "USD" ? p.usd : p.inr) * (1 - o / 100); lines.push(`• ${p.name}: ${m(pr)} (${m(pr / p.classes)} per class)`); }); lines.push(""); }
    lines.push("Every package includes a learning plan, homework, progress reports and a parent login. We'd be happy to start with a free demo class! — Satya Academy");
    g("#sl-m").value = lines.join("\n"); g("#sl-wa").href = "https://wa.me/?text=" + encodeURIComponent(g("#sl-m").value);
  };
  ["#sl-n", "#sl-l", "#sl-c", "#sl-o"].forEach((x) => g(x).oninput = build);
  g("#sl-m").oninput = () => { g("#sl-wa").href = "https://wa.me/?text=" + encodeURIComponent(g("#sl-m").value); };
  g("[data-c]").onclick = () => navigator.clipboard.writeText(g("#sl-m").value).then(() => toast("Copied."));
  g("[data-x]").onclick = () => { dlg.close(); dlg.remove(); };
  if (level) g("#sl-l").value = level;
  fetch("/api/packages").then((r) => r.json()).then((d) => { pk = d.packages || []; build(); });
}

// ---------- Admin → Packages: price list by level, edit/add, and share with parents ----------
async function viewPackagesTab() {
  markSeen("packages-tab");
  const v = $("#view"); v.innerHTML = '<p class="muted">Loading…</p>';
  const d = await api("/api/admin/payments");
  const pk = (d.packages || []).map((p) => ({ id: p.id, name: p.name, subject: p.subject, classes: p.classes, inr: p.priceInr, usd: p.priceUsd, days: p.validityDays, active: p.active }));
  const levels = [...new Set(pk.filter((p) => p.active).map((p) => p.subject))];
  const slug = (l) => l.includes("K–5") ? "k5" : l.includes("6–8") ? "6-8" : l.includes("9–12") ? "9-12" : l.includes("Test") ? "test" : l.includes("College: standard") ? "college" : l.includes("College: advanced") ? "college-adv" : "";
  const inr = (x) => "₹" + Number(x).toLocaleString("en-IN"), usd = (x) => "$" + Number(x).toLocaleString("en-US");
  const per = (x, n) => Math.round(x / n * 100) / 100;
  const off = pk.filter((p) => !p.active);
  v.innerHTML = `<div style="display:flex;gap:.6rem;align-items:center;flex-wrap:wrap"><h1 style="flex:1;margin:0">Packages</h1>
      <button class="btn" id="pt-share">📤 Share with a parent</button><button class="btn secondary" id="pt-add">＋ Add package</button>
      <a class="btn secondary" href="/packages" target="_blank" rel="noopener">👁 View public page</a></div>
    <p class="muted">Parents see these on <strong>satyaacademy.org/packages</strong> (no login) and buy them on their parent page. Prices already paid never change.</p>
    ${levels.map((l) => { const list = pk.filter((p) => p.active && p.subject === l), link = "https://satyaacademy.org/packages?level=" + slug(l);
      return `<div class="card"><div style="display:flex;gap:.5rem;align-items:center;flex-wrap:wrap"><h2 style="margin:0;flex:1">${esc(l)}</h2>
        <button class="btn secondary small" data-cp="${esc(link)}&cur=USD">🔗 Copy $ link</button><button class="btn secondary small" data-cp="${esc(link)}&cur=INR">🔗 Copy ₹ link</button>
        <button class="btn small" data-sl="${slug(l)}">📤 Share</button></div>
        <div class="tablewrap"><table><thead><tr><th>Package</th><th>Classes</th><th>₹ price</th><th>₹ / class</th><th>$ price</th><th>$ / class</th><th>Valid</th><th></th></tr></thead><tbody>
        ${list.map((p) => `<tr><td>${esc(p.name)}</td><td>${p.classes}</td><td>${inr(p.inr)}</td><td>${inr(per(p.inr, p.classes))}</td><td>${usd(p.usd)}</td><td>${usd(per(p.usd, p.classes))}</td><td>${p.days ? p.days + " days" : "—"}</td>
          <td><button class="btn secondary small" data-ed="${p.id}">Edit</button></td></tr>`).join("")}</tbody></table></div></div>`; }).join("") || '<div class="card"><p class="muted">No active packages yet.</p></div>'}
    ${off.length ? `<details class="card"><summary>Switched-off packages (${off.length}) — kept for history</summary><div class="tablewrap"><table><tbody>${off.map((p) =>
      `<tr style="opacity:.65"><td>${esc(p.name)}</td><td>${esc(p.subject)}</td><td>${p.classes}</td><td>${inr(p.inr)}</td><td>${usd(p.usd)}</td><td><button class="btn secondary small" data-ed="${p.id}">Edit / switch on</button></td></tr>`).join("")}</tbody></table></div></details>` : ""}`;
  v.querySelectorAll("[data-ed]").forEach((b) => b.onclick = () => editPackage(pk.find((p) => p.id === Number(b.dataset.ed)), viewPackagesTab));
  v.querySelectorAll("[data-cp]").forEach((b) => b.onclick = () => navigator.clipboard.writeText(b.dataset.cp).then(() => toast("Copied: " + b.dataset.cp), () => prompt("Copy this link:", b.dataset.cp)));
  v.querySelectorAll("[data-sl]").forEach((b) => b.onclick = () => sharePackagesLead(b.dataset.sl));
  $("#pt-share").onclick = () => sharePackagesLead();
  $("#pt-add").onclick = () => editPackage({ id: 0, name: "", subject: levels[0] || "", classes: 24, inr: 0, usd: 0, days: 120, active: true }, viewPackagesTab);
}

// Trial requests → package prices: what to quote after a demo. Read only; prices are edited in the Packages tab.
let TR_PK = { open: true, level: "" };
async function drawTrialPackages(box) {
  let pk; try { pk = (await fetch("/api/packages").then((r) => r.json())).packages || []; } catch (e) { box.innerHTML = '<p class="muted" style="margin:0">Prices could not be loaded. Reload to try again.</p>'; return; }
  const levels = [...new Set(pk.map((p) => p.level))], m = (n, c) => (c === "USD" ? "$" : "₹") + Number(Math.round(n * 100) / 100).toLocaleString(c === "USD" ? "en-US" : "en-IN");
  if (!levels.includes(TR_PK.level)) TR_PK.level = levels[0] || "";
  const list = pk.filter((p) => p.level === TR_PK.level), slug = Object.entries({ "K–5": "k5", "6–8": "6-8", "9–12": "9-12", Test: "test" }).find(([k]) => TR_PK.level.includes(k));
  box.innerHTML = `<details ${TR_PK.open ? "open" : ""}><summary><b>Package prices</b></summary>
    <div class="actions" role="group" aria-label="Level">${levels.map((l) => `<button class="btn small ${l === TR_PK.level ? "" : "secondary"}" type="button" data-pklv="${esc(l)}" aria-pressed="${l === TR_PK.level}">${esc(l)}</button>`).join("")}</div>
    ${list.length ? `<div class="tablewrap"><table><thead><tr><th>Package</th><th>₹ price</th><th>₹ per class</th><th>$ price</th><th>$ per class</th><th>Valid</th></tr></thead><tbody>${list.map((p) => `<tr><td>${esc(p.name)}</td><td>${m(p.inr, "INR")}</td><td>${m(p.inr / p.classes, "INR")}</td><td>${m(p.usd, "USD")}</td><td>${m(p.usd / p.classes, "USD")}</td><td>${p.days ? p.days + " days" : "—"}</td></tr>`).join("")}</tbody></table></div>` : '<p class="muted">No active packages yet.</p>'}
    <div class="actions"><button class="btn small" type="button" data-pkshare>Share this list</button><button class="btn small secondary" type="button" data-pkgo>Edit prices</button></div>
    <p class="hint">To send one family their own offer with a pay link, press <b>Send packages</b> on their request below.</p></details>`;
  box.querySelector("details").ontoggle = (e) => { TR_PK.open = e.target.open; };
  box.querySelectorAll("[data-pklv]").forEach((b) => b.onclick = () => { TR_PK.level = b.dataset.pklv; drawTrialPackages(box); });
  box.querySelector("[data-pkshare]").onclick = () => sharePackagesLead(slug ? slug[1] : "");
  box.querySelector("[data-pkgo]").onclick = () => setTab("packages");
}

// Send a parent their own package offer (after the demo): choose level, currency, extra discount, how long it's valid.
// The parent opens the link, picks ONE package and pays for just that one.
async function sendOffer(o) {
  markSeen("package-offer");
  const pk = (await fetch("/api/packages").then((r) => r.json())).packages || [];
  const levels = [...new Set(pk.map((p) => p.level))];
  const dlg = document.createElement("dialog"); dlg.className = "card"; dlg.style.cssText = "max-width:580px;width:calc(100vw - 2rem)";
  dlg.innerHTML = `<h3 style="margin-top:0">Send packages${o.name ? " — " + esc(o.name) : ""}</h3>
    <p class="muted" style="margin-top:0">The parent sees the packages for this level, chooses one, and pays for just that package.</p>
    <div class="row" style="flex-wrap:wrap"><div style="flex:2"><label>Level</label><select id="of-l"><option value="">All levels</option>${levels.map((l) => `<option ${o.level === l ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></div>
      <div><label>Currency</label><select id="of-c"><option ${o.currency !== "INR" ? "selected" : ""}>USD</option><option ${o.currency === "INR" ? "selected" : ""}>INR</option></select></div>
      <div><label>Extra discount %</label><input id="of-o" type="number" min="0" max="50" step="0.5" value="${o.discount || 0}" style="max-width:7rem"></div>
      <div><label>Valid for (days)</label><input id="of-d" type="number" min="1" max="60" value="14" style="max-width:6rem"></div></div>
    <div class="actions"><button class="btn" id="of-go">Create offer link</button><button class="btn secondary" data-x>Close</button></div><div id="of-out"></div>`;
  document.body.appendChild(dlg); dlg.showModal();
  const g = (x) => dlg.querySelector(x);
  g("[data-x]").onclick = () => { dlg.close(); dlg.remove(); };
  g("#of-go").onclick = (e) => guarded(e.currentTarget, async () => {
    const r = await api("/api/admin/package-offers", { json: { trialId: o.trialId, userId: o.userId, name: o.name, level: g("#of-l").value, currency: g("#of-c").value, discount: Number(g("#of-o").value || 0), days: Number(g("#of-d").value || 14) } });
    const first = String(r.name || o.name || "").split(" ")[0], off = Number(g("#of-o").value || 0);
    const msg = [`Hello${r.parentName ? " " + r.parentName : ""}! Thank you for attending the demo class${first ? " with " + first : ""} at Satya Academy.`, "",
      `Here are the class packages${g("#of-l").value ? " for " + g("#of-l").value : ""}${off ? `, with a special extra ${off}% off for you` : ""}. Please choose one and pay securely online:`, "", r.link, "",
      `This offer is valid for ${g("#of-d").value} days. Please message us with any questions. — Satya Academy`].join("\n");
    const phone = String(r.phone || o.phone || "").replace(/[^\d]/g, "");
    g("#of-out").innerHTML = `<textarea rows="9" style="width:100%;margin-top:.6rem">${esc(msg)}</textarea>
      <div class="actions"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${phone}?text=${encodeURIComponent(msg)}">Send on WhatsApp${phone ? "" : " (choose chat)"}</a>
      <button class="btn secondary" data-c>Copy message</button><a class="btn secondary" href="${esc(r.link)}" target="_blank" rel="noopener">Preview ↗</a></div>`;
    g("[data-c]").onclick = () => navigator.clipboard.writeText(g("#of-out textarea").value).then(() => toast("Copied."));
  });
}
