// Teacher dashboard → Payments tab: packages, quotes with a pay link, payments + receipts, prepaid class balances.
const PY = { d: null, lines: [], form: null };
const pyMoney = (n, cur) => new Intl.NumberFormat(cur === "INR" ? "en-IN" : "en-US", { style: "currency", currency: cur || "INR", maximumFractionDigits: Number(n) % 1 ? 2 : 0 }).format(Number(n) || 0);
const pyDay = (iso) => iso ? new Date(String(iso).replace(" ", "T") + (/[zZ]$|[+-]\d\d:\d\d$/.test(String(iso)) ? "" : "Z")).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "";
const PY_CHIP = { draft: '<span class="chip">Draft</span>', sent: '<span class="chip warn">Sent · awaiting payment</span>', paid: '<span class="chip ok">Paid</span>', cancelled: '<span class="chip">Cancelled</span>', expired: '<span class="chip bad">Expired</span>' };
const PY_METHODS = { razorpay: "Razorpay", upi: "UPI", bank: "Bank transfer", paypal: "PayPal", cash: "Cash", other: "Other" };
const pyWa = (text) => "https://wa.me/?text=" + encodeURIComponent(text);

async function viewPayments() {
  try { PY.d = await api("/api/admin/payments"); }
  catch (e) { $("#view").innerHTML = `<h1>Payments</h1><div class="card"><p class="muted">Not set up yet: run <code>cloudflare/migrations/0034_payments.sql</code> once in the D1 console. (${esc(e.message)})</p></div>`; return; }
  const d = PY.d;
  if (window.PAY_PREFILL) { PY.form = { leadName: "", leadEmail: "", leadPhone: "", ...window.PAY_PREFILL, currency: "INR" }; PY.lines = []; window.PAY_PREFILL = null; }
  const pre = d.students.filter((s) => s.prepaid), low = pre.filter((s) => s.purchased > 0 && s.remaining <= 2);
  $("#view").innerHTML = `<h1>Payments</h1>
    <div class="card"><strong>Razorpay:</strong> ${d.gatewayReady ? '<span class="chip ok">Connected</span>' : '<span class="chip warn">Not connected</span>'} ${d.webhookReady ? '<span class="chip ok">Webhook ready</span>' : '<span class="chip warn">Webhook secret missing</span>'}
      <p class="hint" style="margin:.4rem 0 0">${d.gatewayReady ? "Parents can pay quotes and invoices online. Payments are recorded automatically." : "Until Razorpay is connected, quotes show your UPI / bank / PayPal details (Billing → payment details) and you record payments here by hand."}
      Unused classes can be refunded less transaction charges: refund in the Razorpay dashboard (or by bank), then record it here.</p></div>
    ${low.length ? `<div class="card" style="border-color:var(--warn)"><strong>Low class balance</strong><p style="margin:.3rem 0 0">${low.map((s) => `${esc(s.name)}: <b>${s.remaining}</b> left <button class="btn small secondary" type="button" data-renew="${s.id}">Renewal quote</button>`).join(" &nbsp; ")}</p></div>` : ""}
    <div class="sectionhead"><h2>Enrollment forms</h2></div><div class="card" id="py-enroll"><p class="muted" style="margin:0">Loading…</p></div>
    <div class="sectionhead"><h2>${PY.form && PY.form.id ? "Edit quote" : "New quote"}</h2></div><div class="card" id="py-quote"></div>
    <div class="sectionhead"><h2>Quotes</h2></div><div class="card tablewrap">${quoteTable(d.quotes)}</div>
    <div class="sectionhead"><h2>Class balances (prepaid students)</h2></div><p class="hint">USD transaction charge: <input id="fee-pct" type="number" min="0" max="10" step="0.5" value="${d.usdFeePct ?? 2}" style="width:5rem">% · not added to packages, quotes or invoices — only kept off refunds (refund = unused classes × price per class, less this charge).</p><div class="card tablewrap">${balanceTable(d.students)}</div>
    <div class="sectionhead"><h2>Payments and receipts</h2></div><div class="card tablewrap">${paymentTable(d.payments)}</div>
    <div class="sectionhead"><h2>Packages</h2></div><div class="card">${packageTable(d.packages)}</div>`;
  drawQuoteForm();
  bindPayments();
  drawEnroll();
}

// Enrollment forms: the parent fills in student + parent details and accepts the enrollment terms.
// Then you create the logins (Students) and send the payment link (New quote) by hand, and mark it Done.
const EN_CHIP = { waiting: '<span class="chip warn">Waiting for parent</span>', filled: '<span class="chip ok">Filled in</span>', done: '<span class="chip">Done</span>' };
async function drawEnroll() {
  const box = $("#py-enroll"); if (!box) return;
  let F; try { F = (await api("/api/admin/enrollments")).forms; }
  catch (e) { box.innerHTML = `<p class="muted" style="margin:0">Not set up yet: run <code>cloudflare/migrations/0059_enrollment_forms.sql</code> once in the D1 console. (${esc(e.message)})</p>`; return; }
  const info = (a) => { if (!a) return ""; const s = a.student, p = a.parent;
    return [`Student: ${s.name}, ${s.grade}${s.school ? ", " + s.school : ""}${s.curriculum ? ", " + s.curriculum : ""}${s.country ? ", " + s.country : ""}`, s.email ? `Student email: ${s.email}` : "",
      s.currentScore || s.targetScore || s.testDate ? `Score now ${s.currentScore || "-"}, target ${s.targetScore || "-"}${s.testDate ? ", test " + s.testDate : ""}` : "", s.goal ? `Goal: ${s.goal}` : "",
      `Parent: ${p.name} (${p.relation}), ${p.email}, ${p.phone}`, `Times (${a.timeZone}): ${a.preferredTimes}`, a.notes ? `Notes: ${a.notes}` : "", a.heard ? `Heard via: ${a.heard}` : "",
      `Accepted the enrollment terms (version ${a.termsVersion}) and recording consent`].filter(Boolean).join("\n"); };
  box.innerHTML = `<p class="hint" style="margin-top:0">Send the parent a form link. They fill in the student's and their own details and accept the <a href="/enrollment-terms" target="_blank" rel="noopener">enrollment terms</a>. Then create the logins, send the payment link (New quote below) and mark it Done.</p>
    <div class="row" style="align-items:end"><div><label for="en-course">Course</label><input id="en-course" value="SAT Math" maxlength="80"></div>
      <div><label for="en-ln">Parent or student name (optional)</label><input id="en-ln" maxlength="120"></div>
      <div class="actions"><button class="btn" type="button" id="en-make">Create form link</button></div></div>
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
  // Payment quote: fills the New quote form with the parent's name, email and phone.
  box.querySelectorAll("[data-enquote]").forEach((b) => b.addEventListener("click", () => {
    const p = F.find((x) => String(x.id) === b.dataset.enquote).answers.parent;
    PY.form = { currency: PY.form?.currency || "INR", userId: "", leadName: p.name, leadEmail: p.email, leadPhone: p.phone }; PY.lines = [];
    drawQuoteForm(); $("#py-quote").scrollIntoView({ behavior: "smooth" }); toast("Parent details added to New quote. Add the package and send.");
  }));
}

function packageTable(P) {
  return `${P.length ? `<table><thead><tr><th>Package</th><th>Classes</th><th>INR</th><th>USD</th><th>Use within</th><th></th></tr></thead><tbody>${P.map((p) => `<tr${p.active ? "" : ' style="opacity:.55"'}>
    <td>${esc(p.name)}${p.subject ? `<div class="hint">${esc(p.subject)}</div>` : ""}</td><td>${p.classes}</td><td>${pyMoney(p.priceInr, "INR")}<div class="hint">${pyMoney(p.priceInr / p.classes, "INR")}/class</div></td>
    <td>${pyMoney(p.priceUsd, "USD")}<div class="hint">${pyMoney(p.priceUsd / p.classes, "USD")}/class</div></td><td>${p.validityDays ? p.validityDays + " days" : "No expiry"}</td>
    <td><button class="btn small secondary" type="button" data-pkedit="${p.id}">Edit</button></td></tr>`).join("")}</tbody></table>` : '<p class="muted">No packages yet.</p>'}
    <form id="pk-form" class="row" style="margin-top:1rem;align-items:end"><input type="hidden" id="pk-id">
      <div><label for="pk-name">Name</label><input id="pk-name" required placeholder="e.g. 12 classes"></div><div><label for="pk-sub">Subject (optional)</label><input id="pk-sub" placeholder="e.g. AP Calculus"></div>
      <div><label for="pk-cl">Classes</label><input id="pk-cl" type="number" min="1" max="500" step="1" required></div><div><label for="pk-inr">Price ₹</label><input id="pk-inr" type="number" min="0" step="1"></div>
      <div><label for="pk-usd">Price US$</label><input id="pk-usd" type="number" min="0" step="0.01"></div><div><label for="pk-vd">Use within (days, 0 = no expiry)</label><input id="pk-vd" type="number" min="0" max="3650" value="0"></div>
      <div><label><input type="checkbox" id="pk-act" checked> Active</label></div><div class="actions"><button class="btn" type="submit">Save package</button>
      ${P.length ? "" : '<button class="btn secondary" type="button" id="pk-std">Add standard sizes (5 trial, 12, 24, 36, 48)</button>'}</div></form>`;
}
function quoteTable(Q) {
  if (!Q.length) return '<p class="muted" style="margin:0">No quotes yet.</p>';
  return `<table><thead><tr><th>Quote</th><th>For</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody>${Q.map((q) => {
    const who = q.studentName || q.leadName || "—", msg = `Hello! Here is your Satya Academy quote ${q.number} for ${pyMoney(q.total, q.currency)}. You can view and pay it here: ${q.link}`;
    return `<tr><td>${esc(q.number)}<div class="hint">${esc(pyDay(q.createdAt))}</div></td><td>${esc(who)}${!q.userId ? ' <span class="chip">New</span>' : ""}<div class="hint">${esc(q.lines.map((l) => l.label).join(", "))}</div></td>
      <td><b>${pyMoney(q.total, q.currency)}</b></td><td>${PY_CHIP[q.status] || esc(q.status)}${q.status === "paid" && !q.userId ? '<div class="hint">Link to a student to add the classes</div>' : ""}</td>
      <td><div class="actions" style="margin:0">
      ${q.status === "draft" ? `<button class="btn small" type="button" data-qsend="${q.id}">Send</button><button class="btn small secondary" type="button" data-qedit="${q.id}">Edit</button>` : ""}
      ${q.status === "sent" || q.status === "expired" ? `<a class="btn small secondary" href="${esc(pyWa(msg))}" target="_blank" rel="noopener">WhatsApp</a><button class="btn small secondary" type="button" data-copy="${esc(q.link)}">Copy link</button><button class="btn small" type="button" data-qpaid="${q.id}">Record payment</button>${q.status === "expired" ? `<button class="btn small secondary" type="button" data-qsend="${q.id}">Re-send</button>` : `<button class="btn small secondary" type="button" data-qedit="${q.id}">Edit</button>`}` : ""}
      ${q.status !== "paid" && q.status !== "cancelled" ? `<button class="btn small danger" type="button" data-qcancel="${q.id}">Cancel</button>` : ""}
      ${q.status !== "draft" ? `<a class="btn small secondary" href="${esc(q.link)}" target="_blank" rel="noopener">Open</a>` : ""}
      ${q.status === "paid" && !q.userId ? `<select data-qlink="${q.id}" aria-label="Link to student"><option value="">Link to student…</option>${PY.d.students.map((s) => `<option value="${s.id}">${esc(s.name)}</option>`).join("")}</select>` : ""}
      </div><div id="qp-${q.id}"></div></td></tr>`; }).join("")}</tbody></table>`;
}
function paymentTable(P) {
  if (!P.length) return '<p class="muted" style="margin:0">No payments yet.</p>';
  return `<table><thead><tr><th>Receipt</th><th>From</th><th>Amount</th><th>Paid by</th><th></th></tr></thead><tbody>${P.map((p) => `<tr><td>${esc(p.receiptNo)}<div class="hint">${esc(pyDay(p.paidAt))}</div></td>
    <td>${esc(p.payerName || p.studentName || "—")}<div class="hint">${esc(p.description)}</div></td><td><b>${pyMoney(p.amount, p.currency)}</b>${Number(p.refunded) ? `<div class="hint">Refunded ${pyMoney(p.refunded, p.currency)}</div>` : ""}</td>
    <td>${esc(PY_METHODS[p.method] || p.method)}<div class="hint">${esc(p.reference)}</div></td>
    <td><div class="actions" style="margin:0"><a class="btn small secondary" href="${esc(p.receiptLink)}" target="_blank" rel="noopener">Receipt</a><a class="btn small secondary" target="_blank" rel="noopener" href="${esc(pyWa(`Thank you for your payment. Your Satya Academy receipt ${p.receiptNo}: ${p.receiptLink}`))}">WhatsApp</a>
      ${Number(p.refunded) < Number(p.amount) ? `<button class="btn small secondary" type="button" data-refund="${p.id}">Refund</button>` : ""}</div><div id="rf-${p.id}"></div></td></tr>`).join("")}</tbody></table>`;
}
// Price tier = a package "subject"; parents see only that tier's packages. Trial pack is offered once unless "trial again" is ticked.
function tierPick(s) { const tiers = [...new Set((PY.d?.packages || []).map((p) => p.subject).filter(Boolean))];
  return `<select data-tier="${s.id}" aria-label="Price tier for ${esc(s.name)}"><option value="">All packages</option>${tiers.map((t) => `<option${t === s.priceTier ? " selected" : ""}>${esc(t)}</option>`).join("")}</select>
    <label class="hint" style="display:block"><input type="checkbox" data-trialok="${s.id}"${s.trialOk ? " checked" : ""}> Allow trial pack again</label>`; }
function balanceTable(S) {
  const pre = S.filter((s) => s.prepaid), rest = S.filter((s) => !s.prepaid);
  return `${pre.length ? `<table><thead><tr><th>Student</th><th>Price tier</th><th>Bought</th><th>Used</th><th>Left</th><th></th></tr></thead><tbody>${pre.map((s) => `<tr><td>${esc(s.name)}${s.nextExpiry ? `<div class="hint">Next expiry ${esc(pyDay(s.nextExpiry))}</div>` : ""}</td>
    <td>${tierPick(s)}</td><td>${s.purchased}</td><td>${s.used}</td><td><b style="color:${s.remaining <= 2 ? "var(--bad)" : "inherit"}">${s.remaining}</b>${s.unpaid ? `<div class="hint" style="color:var(--bad)">${s.unpaid} taken without credit</div>` : ""}${s.expired ? `<div class="hint">${s.expired} expired</div>` : ""}</td>
    <td><div class="actions" style="margin:0"><button class="btn small" type="button" data-renew="${s.id}">Quote</button><button class="btn small secondary" type="button" data-addcl="${s.id}">Add / remove classes</button><button class="btn small secondary" type="button" data-mode="${s.id}" data-on="0">Switch to monthly invoice</button></div><div id="ac-${s.id}"></div></td></tr>`).join("")}</tbody></table>` : '<p class="muted">No prepaid students yet. A student becomes prepaid when a package quote for them is paid, or when you switch them below.</p>'}
    ${rest.length ? `<details style="margin-top:.8rem"><summary>Students on monthly invoices (${rest.length})</summary><div class="list">${rest.map((s) => `<div class="item"><div class="info">${esc(s.name)}</div><button class="btn small secondary" type="button" data-mode="${s.id}" data-on="1">Switch to prepaid packages</button></div>`).join("")}</div></details>` : ""}`;
}

function drawQuoteForm() {
  const d = PY.d, f = PY.form || (PY.form = { currency: "INR", leadName: "", leadEmail: "", leadPhone: "", userId: "" }), cur = f.currency || "INR";
  const total = Math.max(0, PY.lines.reduce((s, l) => s + l.qty * l.rate, 0) - (Number(f.discount) || 0));
  $("#py-quote").innerHTML = `<div class="row"><div><label for="q-to">For</label><select id="q-to"><option value="">Someone new (not a student yet)</option>${d.students.map((s) => `<option value="${s.id}" ${String(f.userId) === String(s.id) ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select></div>
      ${f.userId ? "" : `<div><label for="q-ln">Name</label><input id="q-ln" value="${esc(f.leadName)}" placeholder="Parent's name"></div><div><label for="q-le">Email</label><input id="q-le" type="email" value="${esc(f.leadEmail)}"></div><div><label for="q-lp">Phone / WhatsApp</label><input id="q-lp" value="${esc(f.leadPhone)}"></div>`}
      <div><label for="q-cur">Currency</label><select id="q-cur"><option ${cur === "INR" ? "selected" : ""}>INR</option><option ${cur === "USD" ? "selected" : ""}>USD</option></select></div></div>
    <div class="row" style="align-items:end;margin-top:.6rem"><div><label for="q-pk">Add a package</label><select id="q-pk"><option value="">Choose…</option>${d.packages.filter((p) => p.active).map((p) => `<option value="${p.id}">${esc(p.name)} · ${pyMoney(cur === "USD" ? p.priceUsd : p.priceInr, cur)}</option>`).join("")}</select></div>
      <div><label for="q-cl">…or a single line</label><input id="q-cl" placeholder="e.g. Topic explanation class"></div><div><label for="q-cq">Qty</label><input id="q-cq" type="number" min="1" value="1" style="width:5rem"></div>
      <div><label for="q-cr">Price each</label><input id="q-cr" type="number" min="0" step="0.01" style="width:8rem"></div><div><label><input type="checkbox" id="q-cc" checked> Counts as a one-hour class</label></div>
      <div class="actions"><button class="btn small secondary" type="button" id="q-add">Add line</button></div></div>
    ${PY.lines.length ? `<table style="margin-top:.8rem"><tbody>${PY.lines.map((l, i) => `<tr><td>${esc(l.label)}${l.classes ? `<div class="hint">${l.classes * l.qty} class${l.classes * l.qty === 1 ? "" : "es"}${l.validityDays ? ` · use within ${l.validityDays} days` : ""}</div>` : ""}</td><td>${l.qty} × ${pyMoney(l.rate, cur)}</td><td><b>${pyMoney(l.qty * l.rate, cur)}</b></td><td><button class="btn small secondary" type="button" data-rmline="${i}">Remove</button></td></tr>`).join("")}</tbody></table>` : '<p class="hint">Add a package or a line.</p>'}
    <div class="row" style="align-items:end"><div><label for="q-disc">Discount</label><input id="q-disc" type="number" min="0" step="0.01" value="${esc(f.discount || "")}"></div><div><label for="q-days">Valid for (days)</label><input id="q-days" type="number" min="1" max="90" value="${esc(f.expiresDays || 7)}"></div>
      <div style="flex:2"><label for="q-note">Note for the parent (optional)</label><input id="q-note" value="${esc(f.note || "")}" placeholder="e.g. Classes on Tue and Thu, 7 PM EST"></div></div>
    <div class="actions"><strong style="font-size:1.2rem;margin-right:auto">Total ${pyMoney(total, cur)}</strong>${f.id ? '<button class="btn secondary" type="button" id="q-new">New quote instead</button>' : ""}<button class="btn secondary" type="button" id="q-save">Save draft</button><button class="btn" type="button" id="q-savesend">Save and send</button></div>`;
  const keep = () => { f.userId = $("#q-to").value; if ($("#q-ln")) { f.leadName = $("#q-ln").value; f.leadEmail = $("#q-le").value; f.leadPhone = $("#q-lp").value; } f.discount = $("#q-disc").value; f.expiresDays = $("#q-days").value; f.note = $("#q-note").value; };
  $("#q-to").onchange = () => { keep(); const s = d.students.find((x) => String(x.id) === f.userId); if (s) f.currency = s.currency; drawQuoteForm(); };
  $("#q-cur").onchange = (e) => { keep(); f.currency = e.target.value; PY.lines = PY.lines.map((l) => { const p = l.packageId && d.packages.find((x) => x.id === l.packageId); return p ? { ...l, rate: f.currency === "USD" ? p.priceUsd : p.priceInr } : l; }); drawQuoteForm(); };
  $("#q-pk").onchange = (e) => { keep(); const p = d.packages.find((x) => String(x.id) === e.target.value); if (p) PY.lines.push({ label: p.name + (p.subject ? " – " + p.subject : ""), qty: 1, rate: cur === "USD" ? p.priceUsd : p.priceInr, classes: p.classes, packageId: p.id, validityDays: p.validityDays || undefined }); drawQuoteForm(); };
  $("#q-add").onclick = () => { keep(); const label = $("#q-cl").value.trim(), rate = Number($("#q-cr").value), qty = Number($("#q-cq").value) || 1;
    if (!label || !(rate >= 0) || $("#q-cr").value === "") return toast("Type a description and a price.", true);
    PY.lines.push({ label, qty, rate, classes: $("#q-cc").checked ? 1 : undefined }); drawQuoteForm(); };
  $("#py-quote").querySelectorAll("[data-rmline]").forEach((b) => b.onclick = () => { keep(); PY.lines.splice(Number(b.dataset.rmline), 1); drawQuoteForm(); });
  if ($("#q-new")) $("#q-new").onclick = () => { PY.form = null; PY.lines = []; viewPayments(); };
  const save = async (send) => {
    keep();
    try {
      const r = await api("/api/admin/payments/quotes", { json: { id: f.id, userId: f.userId ? Number(f.userId) : null, leadName: f.leadName, leadEmail: f.leadEmail, leadPhone: f.leadPhone, trialId: f.trialId, currency: f.currency || "INR", lines: PY.lines, discount: Number(f.discount) || 0, note: f.note, expiresDays: Number(f.expiresDays) || 7 } });
      if (send) { const s = await api(`/api/admin/payments/quotes/${r.id}/send`, { json: {} }); try { await navigator.clipboard.writeText(s.link); toast("Quote sent. Link copied: paste it on WhatsApp."); } catch (e) { toast("Quote sent."); } }
      else toast("Draft saved.");
      PY.form = null; PY.lines = []; viewPayments();
    } catch (e) { toast(e.message, true); }
  };
  $("#q-disc").oninput = () => { const t = Math.max(0, PY.lines.reduce((s, l) => s + l.qty * l.rate, 0) - (Number($("#q-disc").value) || 0)); $("#py-quote .actions strong").textContent = "Total " + pyMoney(t, cur); };
  $("#q-save").onclick = () => save(false); $("#q-savesend").onclick = () => save(true);
}

function bindPayments() {
  const d = PY.d, V = $("#view"), on = (sel, fn) => V.querySelectorAll(sel).forEach((b) => b.addEventListener("click", () => fn(b)));
  const post = async (path, body, okMsg) => { try { await api(path, { json: body || {} }); if (okMsg) toast(okMsg); viewPayments(); } catch (e) { toast(e.message, true); } };
  on("[data-renew]", (b) => { const s = d.students.find((x) => x.id === Number(b.dataset.renew)); PY.form = { userId: String(s.id), currency: s.currency || "INR" }; PY.lines = []; drawQuoteForm(); $("#py-quote").scrollIntoView({ behavior: "smooth" }); });
  on("[data-qsend]", (b) => post(`/api/admin/payments/quotes/${b.dataset.qsend}/send`, {}, "Quote sent. Use WhatsApp or Copy link to share it."));
  on("[data-qcancel]", (b) => { if (confirm("Cancel this quote? Its pay link stops working.")) post(`/api/admin/payments/quotes/${b.dataset.qcancel}/cancel`); });
  on("[data-qedit]", (b) => { const q = d.quotes.find((x) => x.id === Number(b.dataset.qedit)); PY.form = { id: q.id, userId: q.userId ? String(q.userId) : "", leadName: q.leadName, leadEmail: q.leadEmail, leadPhone: q.leadPhone, currency: q.currency, discount: q.discount || "", note: q.note };
    PY.lines = q.lines.map((l) => ({ ...l })); drawQuoteForm(); $("#py-quote").scrollIntoView({ behavior: "smooth" }); });
  on("[data-copy]", async (b) => { try { await navigator.clipboard.writeText(b.dataset.copy); toast("Link copied."); } catch (e) { prompt("Copy this link:", b.dataset.copy); } });
  on("[data-qpaid]", (b) => { const q = d.quotes.find((x) => x.id === Number(b.dataset.qpaid)), box = $("#qp-" + q.id);
    box.innerHTML = `<div class="row" style="margin-top:.5rem;align-items:end"><div><label>Amount</label><input id="rp-a-${q.id}" type="number" step="0.01" value="${q.total}"></div><div><label>Paid by</label><select id="rp-m-${q.id}">${d.methods.map((m) => `<option value="${m}" ${m === "upi" ? "selected" : ""}>${PY_METHODS[m]}</option>`).join("")}</select></div>
      <div><label>Reference</label><input id="rp-r-${q.id}" placeholder="UPI / bank reference"></div><div class="actions"><button class="btn small" type="button" id="rp-go-${q.id}">Save payment</button></div></div>`;
    $("#rp-go-" + q.id).onclick = () => post("/api/admin/payments/record", { quoteId: q.id, amount: Number($("#rp-a-" + q.id).value), currency: q.currency, method: $("#rp-m-" + q.id).value, reference: $("#rp-r-" + q.id).value }, "Payment saved. Receipt ready."); });
  V.querySelectorAll("[data-qlink]").forEach((s) => s.onchange = () => { if (s.value && confirm("Link this paid quote to the student? Its classes are added to their balance.")) post(`/api/admin/payments/quotes/${s.dataset.qlink}/link`, { userId: Number(s.value) }, "Linked. Classes added."); });
  on("[data-refund]", (b) => { const p = d.payments.find((x) => x.id === Number(b.dataset.refund)), box = $("#rf-" + p.id);
    box.innerHTML = `<div class="row" style="margin-top:.5rem;align-items:end"><div><label>Refund amount</label><input id="rf-a-${p.id}" type="number" step="0.01" min="0"></div><div><label>Unused classes refunded</label><input id="rf-c-${p.id}" type="number" min="0" step="1" value="0"></div>
      <div><label>Note</label><input id="rf-n-${p.id}" placeholder="e.g. less transaction charges"></div><div class="actions"><button class="btn small" type="button" id="rf-go-${p.id}">Save refund</button></div></div><p class="hint">Send the money back first (Razorpay dashboard → the payment → Refund, or by bank), then record it here.</p>`;
    $("#rf-go-" + p.id).onclick = () => post(`/api/admin/payments/${p.id}/refund`, { amount: Number($("#rf-a-" + p.id).value), classes: Number($("#rf-c-" + p.id).value), note: $("#rf-n-" + p.id).value }, "Refund recorded."); });
  on("[data-addcl]", (b) => { const id = b.dataset.addcl, box = $("#ac-" + id);
    box.innerHTML = `<div class="row" style="margin-top:.5rem;align-items:end"><div><label>Classes (minus to remove)</label><input id="ac-n-${id}" type="number" step="0.5"></div><div><label>Reason</label><input id="ac-l-${id}" placeholder="e.g. Opening balance, free class"></div><div class="actions"><button class="btn small" type="button" id="ac-go-${id}">Save</button></div></div>`;
    $("#ac-go-" + id).onclick = () => post("/api/admin/payments/credits", { userId: Number(id), classes: Number($("#ac-n-" + id).value), label: $("#ac-l-" + id).value }, "Balance updated."); });
  const saveTier = (id) => post(`/api/admin/payments/students/${id}/tier`, { tier: document.querySelector(`[data-tier="${id}"]`).value, trialOk: document.querySelector(`[data-trialok="${id}"]`).checked }, "Saved.");
  document.querySelectorAll("[data-tier]").forEach((el) => el.onchange = () => saveTier(el.dataset.tier));
  document.querySelectorAll("[data-trialok]").forEach((el) => el.onchange = () => saveTier(el.dataset.trialok));
  const fe = document.getElementById("fee-pct"); if (fe) fe.onchange = () => post("/api/admin/payments/fee", { usdFeePct: Number(fe.value) }, "Saved.");
  on("[data-mode]", (b) => { const onp = b.dataset.on === "1"; if (confirm(onp ? "Switch to prepaid packages? Classes from today use their class balance." : "Switch back to monthly invoices? Their class balance stays saved.")) post(`/api/admin/payments/students/${b.dataset.mode}/mode`, { prepaid: onp }, "Saved."); });
  on("[data-pkedit]", (b) => { const p = d.packages.find((x) => x.id === Number(b.dataset.pkedit));
    $("#pk-id").value = p.id; $("#pk-name").value = p.name; $("#pk-sub").value = p.subject; $("#pk-cl").value = p.classes; $("#pk-inr").value = p.priceInr; $("#pk-usd").value = p.priceUsd; $("#pk-vd").value = p.validityDays; $("#pk-act").checked = p.active; $("#pk-name").focus(); });
  $("#pk-form").onsubmit = (e) => { e.preventDefault(); post("/api/admin/payments/packages", { id: Number($("#pk-id").value) || null, name: $("#pk-name").value, subject: $("#pk-sub").value, classes: Number($("#pk-cl").value), priceInr: Number($("#pk-inr").value), priceUsd: Number($("#pk-usd").value), validityDays: Number($("#pk-vd").value), active: $("#pk-act").checked }, "Package saved."); };
  if ($("#pk-std")) $("#pk-std").onclick = async () => {
    try { for (const [n, c] of [["Trial pack: 5 classes", 5], ["12 classes", 12], ["24 classes", 24], ["36 classes", 36], ["48 classes", 48]]) await api("/api/admin/payments/packages", { json: { name: n, classes: c, priceInr: 0, priceUsd: 0, validityDays: 0 } }); toast("Added. Now set each package's prices with Edit."); viewPayments(); }
    catch (e) { toast(e.message, true); } };
}
