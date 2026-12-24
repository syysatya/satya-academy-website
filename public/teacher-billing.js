// Teacher dashboard → Billing tab: invoices per month, each student's billing, parent logins, payment details.
const BL = { month: "", editing: null };
const blMoney = (n, cur) => new Intl.NumberFormat(cur === "INR" ? "en-IN" : "en-US", { style: "currency", currency: cur, maximumFractionDigits: Number(n) % 1 ? 2 : 0 }).format(Number(n) || 0);
const blMonthName = (k) => { const [y, m] = k.split("-").map(Number); return new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" }); };
function blDefaultMonth() { // last month during the first week, otherwise this month
  const d = new Date(); if (d.getDate() <= 7) d.setMonth(d.getMonth() - 1);
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
}
const BL_CHIP = { draft: '<span class="chip">Draft</span>', sent: '<span class="chip warn">Sent · due</span>', paid: '<span class="chip ok">Paid</span>' };

async function viewBilling() {
  BL.month = BL.month || blDefaultMonth();
  // This month: what parents owe up to today, worked out live (same numbers as Revenue → Receivable). If it fails, Billing still opens.
  const thisMonth = new Date(Date.now() + 330 * 60000).toISOString().slice(0, 7);
  let inv, st, set, rec;
  try {
    [inv, st, set, rec] = await Promise.all([api("/api/admin/invoices?month=" + BL.month), api("/api/admin/billing/students"), api("/api/admin/billing/settings"),
      BL.month === thisMonth ? api("/api/admin/receivables").catch(() => null) : null]);
  } catch (e) {
    $("#view").innerHTML = `<h1>Billing</h1><div class="card"><p class="muted">Not set up yet: run <code>cloudflare/migrations/0014_billing.sql</code> in the D1 console.</p></div>`; return;
  }
  const s = set.settings;
  // Earlier unpaid months: each month is a button that opens that month (to mark it paid there).
  const monthBtn = (d) => `<button type="button" class="linkbtn" data-gomonth="${esc(d.month)}" title="Open ${esc(blMonthName(d.month))}" style="background:none;border:0;padding:0;font:inherit;color:inherit;text-decoration:underline;cursor:pointer">${esc(blMonthName(d.month))}</button>`;
  const prevDue = (i) => !i.previousDue ? "" : `<div class="hint" style="color:var(--bad)">+ ${esc(blMoney(i.previousDue, i.currency))} previous due (${i.previousDues.map(monthBtn).join(", ")})</div><div class="hint"><b>To collect: ${esc(blMoney(i.totalDue, i.currency))}</b></div>`;
  const otherRow = (d) => `<tr><td>${esc(d.studentName)}<div class="hint">${esc(d.number)}</div></td><td><b>${esc(blMoney(d.total, d.currency))}</b></td><td>${monthBtn(d)}</td><td><a class="btn small secondary" href="/invoice?id=${d.id}" target="_blank" rel="noopener">View</a></td></tr>`;
  // A draft that must not be sent yet: no monthly fee set, or another student's classes in the group calendar.
  const noFee = (i) => i.status === "draft" && i.billingType === "fixed" && !(i.total > 0);
  const oddDay = (o) => new Date(o.startAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
  const checks = (i) => (noFee(i) ? '<div class="hint" style="color:var(--warn)">No monthly fee set yet.</div>' : "")
    + ((i.oddClasses || []).length ? `<div class="hint" style="color:var(--warn)">${i.oddClasses.length} class${i.oddClasses.length === 1 ? "" : "es"} in the group calendar look${i.oddClasses.length === 1 ? "s" : ""} like someone else's: ${i.oddClasses.map((o) => esc(oddDay(o) + " " + o.title)).join(", ")}</div><button class="btn small secondary" type="button" data-odd="${i.id}" style="margin-top:.3rem">Remove these classes</button>` : "");
  const recBox = !rec ? "" : ["INR", "USD"].map((cur) => {
    const rows = rec.rows.filter((x) => x.currency === cur && x.status !== "paid"), sum = (f) => rows.filter(f).reduce((t, x) => t + x.amount, 0);
    if (!rows.length) return "";
    const now = sum((x) => x.month === rec.month), old = sum((x) => x.month < rec.month), sent = sum((x) => x.month === rec.month && x.status === "sent"), mon = esc(blMonthName(rec.month));
    const tile = (n, t) => `<div style="border:1px solid var(--line);border-radius:14px;padding:.8rem 1rem;background:var(--surface)"><b style="display:block;font-size:1.4rem">${esc(blMoney(n, cur))}</b><span class="hint">${t}</span></div>`;
    return `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:.8rem;margin:.8rem 0">${tile(now, `Receivable for ${mon} so far<br>${esc(blMoney(sent, cur))} sent · ${esc(blMoney(now - sent, cur))} not sent yet`)}${tile(old, "Unpaid from earlier months")}${tile(now + old, "Total to collect today")}</div>`;
  }).join("");
  const invRow = (i) => `<tr><td>${esc(i.studentName)}<div class="hint">${esc(i.number)}</div></td><td><b>${esc(blMoney(i.total, i.currency))}</b><div class="hint">${i.billingType === "fixed" ? "Monthly fee · " + i.lines.filter((l) => l.included).length + " classes" : i.lines.length + " class" + (i.lines.length === 1 ? "" : "es")}</div>${prevDue(i)}${checks(i)}</td>
    <td>${BL_CHIP[i.status]}</td><td><div class="actions" style="margin:0">
      <a class="btn small secondary" href="/invoice?id=${i.id}" target="_blank" rel="noopener">View</a>
      ${i.status === "draft" ? `<button class="btn small secondary" type="button" data-adj="${i.id}">+ Adjustment</button>${noFee(i) ? `<button class="btn small" type="button" data-bedit="${i.userId}">Set fee</button>` : `<button class="btn small" type="button" data-st="sent" data-iid="${i.id}">Mark sent</button>`}<button class="btn small danger" type="button" data-del="${i.id}">Delete</button>` : ""}
      ${i.status === "sent" ? `<button class="btn small" type="button" data-st="paid" data-iid="${i.id}">Mark paid</button><button class="btn small secondary" type="button" data-st="draft" data-iid="${i.id}">Back to draft</button>` : ""}
      ${i.status === "paid" ? `<button class="btn small secondary" type="button" data-st="sent" data-iid="${i.id}">Not paid</button>` : ""}</div></td></tr>`;

  const stuRow = (x) => {
    if (BL.editing === x.id) return `<tr><td colspan="4"><form id="bl-edit"><p style="margin-top:0"><b>${esc(x.name)}</b></p>
      <div class="row"><div><label for="bl-type">Billing</label><select id="bl-type"><option value="hourly" ${x.billingType === "hourly" ? "selected" : ""}>Hourly (per class)</option><option value="fixed" ${x.billingType === "fixed" ? "selected" : ""}>Fixed monthly fee</option><option value="package" ${x.billingType === "package" ? "selected" : ""}>Prepaid package</option></select></div>
        <div><label for="bl-cur">Currency</label><select id="bl-cur"><option ${x.currency === "INR" ? "selected" : ""}>INR</option><option ${x.currency === "USD" ? "selected" : ""}>USD</option></select></div>
        <div><label for="bl-fee">Monthly fee (fixed only)</label><input id="bl-fee" type="number" min="0" step="0.01" value="${x.monthlyFee}"></div></div>
      <p class="hint" id="bl-pkhint" ${x.billingType === "package" ? "" : "hidden"}>Pays up front for class packages (Payments tab → quotes and class balance). No monthly invoice is made; each completed or missed class uses one class from the balance.</p>
      <p class="hint" style="margin-bottom:.2rem">Hourly rate per subject (each calendar is a subject). Missed (no-show), make-up and extra classes are charged at this rate; cancelled classes are free.</p>
      <div class="row">${x.calendars.map((c) => `<div><label for="bl-r-${esc(c.id)}">${esc(c.name)}</label><input type="number" min="0" step="0.01" data-rate="${esc(c.id)}" id="bl-r-${esc(c.id)}" value="${c.rate}"></div>`).join("") || '<p class="muted">No calendar linked to this student yet (Teachers → Class calendars).</p>'}</div>
      <div class="row"><div><label for="bl-pn">Parent name (shown on invoices)</label><input id="bl-pn" value="${esc(x.parentName)}"></div><div><label for="bl-pe">Parent email</label><input id="bl-pe" type="email" value="${esc(x.parentEmail)}"></div></div>
      <div class="actions"><button class="btn small" type="submit">Save</button><button class="btn small secondary" type="button" id="bl-cancel">Cancel</button></div></form>
      <form id="bl-parent" style="margin-top:1rem;border-top:1px solid var(--line);padding-top:.8rem"><p style="margin:0"><b>Parent login</b> ${x.parents.map((pa) => `<span class="chip">${esc(pa.username)} <select data-pg="${pa.id}" aria-label="Greet as" title="How the parent dashboard greets them" style="width:auto;padding:0 .3rem;font-size:.8rem;margin:0 .2rem"><option value="" ${!pa.gender ? "selected" : ""}>—</option><option value="m" ${pa.gender === "m" ? "selected" : ""}>♂ Sir</option><option value="f" ${pa.gender === "f" ? "selected" : ""}>♀ Mam</option></select><button type="button" class="linkbtn" data-unlink="${pa.id}" title="Unlink" style="background:none;border:0;cursor:pointer">✕</button></span>`).join(" ") || '<span class="muted">none yet</span>'}</p>
        <p class="hint">Create a login for the parent, or type an existing parent username to link a sibling (this also resets that password). Share the username and password with the parent; they log in at the normal login page.</p>
        <div class="row"><div><label for="bl-pu">Username</label><input id="bl-pu" autocomplete="off"></div><div><label for="bl-pp">Password (8+ characters)</label><input id="bl-pp" autocomplete="new-password"></div></div>
        <div class="actions"><button class="btn small secondary" type="submit">Save parent login</button></div></form></td></tr>`;
    const what = !x.configured ? '<span class="muted">Not set up</span>' : x.billingType === "package" ? "Prepaid package · balance in Payments" : x.billingType === "fixed" ? `Fixed · ${esc(blMoney(x.monthlyFee, x.currency))}/month`
      : `Hourly · ${x.calendars.map((c) => esc(blMoney(c.rate, x.currency))).join(", ") || "no rate"}`;
    return `<tr><td>${esc(x.name)}${x.active ? "" : ' <span class="chip">off</span>'}</td><td>${what}</td><td>${x.parents.map((pa) => esc(pa.username)).join(", ") || '<span class="muted">—</span>'}</td>
      <td><button class="btn small secondary" type="button" data-bedit="${x.id}">Change</button></td></tr>`;
  };

  $("#view").innerHTML = `<h1>Billing</h1>
  <div class="card tablewrap"><h2 style="margin-top:0">Invoices</h2>
    <div class="row"><div><label for="bl-month">Month</label><input type="month" id="bl-month" value="${BL.month}"></div></div>
    <div class="actions"><button class="btn" type="button" id="bl-gen">${inv.invoices.length ? "Update drafts" : "Generate invoices"} for ${esc(blMonthName(BL.month))}</button></div>
    <p class="hint">Makes a draft for every switched-on student with billing set up (hourly: completed and missed classes × rate; fixed: the monthly fee). Running it again updates drafts only; sent and paid invoices never change. Parents see an invoice once you mark it <b>Sent</b>. Earlier months that are sent but not paid show as <b>previous due</b> here and on the invoice; mark the old month paid to clear them.</p>
    ${recBox}${recBox ? '<p class="hint">Counts classes up to now, so it can be ahead of older drafts below: press <b>Update drafts</b> to bring them up to date. Student by student: Revenue → Receivable.</p>' : ""}
    ${inv.invoices.length ? `<table><thead><tr><th>Student</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody>${inv.invoices.map(invRow).join("")}</tbody></table>` : '<p class="muted">No invoices for this month yet.</p>'}
    ${(inv.archivedDrafts || []).length ? `<p class="hint">Hidden, student archived: ${inv.archivedDrafts.map(esc).join(", ")}. Switch the student on to bill them.</p>` : ""}
    ${(inv.otherDues || []).length ? `<h3>Previous dues, no matching invoice this month</h3><table><thead><tr><th>Student</th><th>Due</th><th>Month</th><th></th></tr></thead><tbody>${inv.otherDues.map(otherRow).join("")}</tbody></table>` : ""}</div>
  <div class="card tablewrap"><h2 style="margin-top:0">Students</h2>
    <table><thead><tr><th>Student</th><th>Billing</th><th>Parent login</th><th></th></tr></thead><tbody>${st.students.map(stuRow).join("")}</tbody></table></div>
  <div class="card"><h2 style="margin-top:0">Payment details on invoices</h2><form id="bl-set">
    <div class="row"><div><label for="bs-ac">Academy name</label><input id="bs-ac" value="${esc(s.academy || "Satya Academy")}"></div><div><label for="bs-ad">Address</label><textarea id="bs-ad" rows="2">${esc(s.address || "Visakhapatnam, Andhra Pradesh, India")}</textarea></div></div>
    <div class="row"><div><label for="bs-upi">UPI ID</label><input id="bs-upi" value="${esc(s.upi || "")}" placeholder="name@bank"></div><div><label for="bs-pp">PayPal (email or paypal.me link)</label><input id="bs-pp" value="${esc(s.paypal || "")}"></div></div>
    <div class="row"><div><label for="bs-bank">Bank transfer details</label><textarea id="bs-bank" rows="3" placeholder="Account name, bank, IFSC…">${esc(s.bank || "")}</textarea></div><div><label for="bs-rz">Razorpay payment link (https://…)</label><input id="bs-rz" value="${esc(s.razorpay || "")}"><label for="bs-ft">Short closing line (optional)</label><input id="bs-ft" value="${esc(s.footer || "")}"></div></div>
    <p class="hint">Only filled-in methods are shown. Paid invoices hide the payment details.</p>
    <div class="actions"><button class="btn small" type="submit">Save payment details</button></div></form></div>`;

  $("#bl-month").addEventListener("change", (e) => { if (e.target.value) { BL.month = e.target.value; viewBilling(); } });
  document.querySelectorAll("[data-gomonth]").forEach((b) => b.addEventListener("click", () => { BL.month = b.dataset.gomonth; viewBilling(); }));
  $("#bl-gen").addEventListener("click", () => guarded($("#bl-gen"), async () => {
    const r = await api("/api/admin/invoices/generate", { json: { month: BL.month } });
    toast(`${r.made} draft${r.made === 1 ? "" : "s"} ready${r.skipped ? `, ${r.skipped} already sent left as they are` : ""}`); await viewBilling();
  }));
  const save = (id, body, msg) => api("/api/admin/invoices/" + id, { json: body }).then(() => { if (msg) toast(msg); return viewBilling(); });
  document.querySelectorAll("[data-st]").forEach((b) => b.addEventListener("click", () => guarded(b, () => save(b.dataset.iid, { status: b.dataset.st }, { sent: "Marked sent — the parent can see it now", paid: "Marked paid", draft: "Back to draft" }[b.dataset.st]))));
  document.querySelectorAll("[data-del]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => { if (confirm("Delete this draft?")) await save(b.dataset.del, { delete: true }, "Draft deleted"); })));
  document.querySelectorAll("[data-odd]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    const odd = inv.invoices.find((x) => String(x.id) === b.dataset.odd).oddClasses;
    if (!confirm(`Remove these classes from the whole group?\n\n${odd.map((o) => oddDay(o) + "  " + o.title).join("\n")}\n\nThey are hidden from every student in this group, and all drafts for ${blMonthName(BL.month)} are updated. You can show them again in Classes.`)) return;
    for (const o of odd) await api(`/api/admin/classes/${o.id}/hide`, { json: { hidden: true } });
    await api("/api/admin/invoices/generate", { json: { month: BL.month } });
    toast("Classes removed and drafts updated"); await viewBilling();
  })));
  document.querySelectorAll("[data-adj]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    const i = inv.invoices.find((x) => String(x.id) === b.dataset.adj);
    const label = prompt("Adjustment label (e.g. Sibling discount, Books):", ""); if (!label) return;
    const amount = Number(prompt("Amount (use a minus sign for a discount, e.g. -500):", "")); if (!amount) return;
    await save(i.id, { adjustments: i.adjustments.concat([{ label, amount }]) }, "Adjustment added");
  })));
  document.querySelectorAll("[data-bedit]").forEach((b) => b.addEventListener("click", () => { BL.editing = Number(b.dataset.bedit); viewBilling(); }));
  const ed = $("#bl-edit");
  if (ed) {
    ed.scrollIntoView({ block: "center" });
    const x = st.students.find((y) => y.id === BL.editing);
    const pk = () => { const v = $("#bl-type").value; $("#bl-pkhint").hidden = v !== "package"; $("#bl-fee").disabled = v !== "fixed"; };
    $("#bl-type").addEventListener("change", pk); pk();
    $("#bl-cancel").addEventListener("click", () => { BL.editing = null; viewBilling(); });
    ed.addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
      const rates = {}; ed.querySelectorAll("[data-rate]").forEach((r) => { rates[r.dataset.rate] = Number(r.value) || 0; });
      await api("/api/admin/billing/students/" + x.id, { json: { billingType: $("#bl-type").value, currency: $("#bl-cur").value, monthlyFee: Number($("#bl-fee").value) || 0, parentName: $("#bl-pn").value, parentEmail: $("#bl-pe").value, rates } });
      BL.editing = null; toast("Saved"); await viewBilling();
    }); });
    $("#bl-parent").addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
      await api(`/api/admin/billing/students/${x.id}/parent`, { json: { username: $("#bl-pu").value, password: $("#bl-pp").value, name: $("#bl-pn").value } });
      toast("Parent login saved"); await viewBilling();
    }); });
    document.querySelectorAll("[data-pg]").forEach((sel) => sel.addEventListener("change", async () => {
      try { await api(`/api/admin/parents/${sel.dataset.pg}/gender`, { json: { gender: sel.value } }); toast(sel.value ? `Saved: greeted as ${sel.value === "m" ? "Sir" : "Mam"}.` : "Saved: name only."); } catch (e) { toast(e.message, true); }
    }));
    document.querySelectorAll("[data-unlink]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
      if (!confirm("Unlink this parent login from the student?")) return;
      await api(`/api/admin/billing/students/${x.id}/parent/${b.dataset.unlink}/remove`, { json: {} }); await viewBilling();
    })));
  }
  $("#bl-set").addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
    await api("/api/admin/billing/settings", { json: { academy: $("#bs-ac").value, address: $("#bs-ad").value, upi: $("#bs-upi").value, paypal: $("#bs-pp").value, bank: $("#bs-bank").value, razorpay: $("#bs-rz").value, footer: $("#bs-ft").value } });
    toast("Payment details saved");
  }); });
}
