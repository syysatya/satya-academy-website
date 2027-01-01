// Admin → Payroll: each hired teacher's pay for one month (India time). Draft → approved (amounts locked) → paid.
// The site only records payments; the money is sent by UPI or bank transfer as usual. API: cloudflare/payroll.ts.
async function viewPayroll(month, openId) {
  const view = $("#view");
  if (!view.querySelector("#prm")) view.innerHTML = '<p class="muted">Loading…</p>';
  const ist = new Date(Date.now() + 330 * 60000), mk = (i) => new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth() - i, 1)).toISOString().slice(0, 7);
  let d, upi; try { [d, upi] = await Promise.all([api("/api/admin/payroll?month=" + (month || mk(1))), api("/api/admin/teacher-payment").then((r) => r.details).catch(() => null)]); } catch (e) { view.innerHTML = `<div class="card"><p>${esc(e.message)}</p></div>`; return; }
  const months = Array.from({ length: 13 }, (_, i) => mk(i)), today = ist.toISOString().slice(0, 10);
  const label = (k) => { const [y, m] = k.split("-").map(Number); return new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" }); };
  const money = (n, c) => new Intl.NumberFormat(c === "INR" ? "en-IN" : "en-US", { style: "currency", currency: c || "INR", maximumFractionDigits: n % 1 ? 2 : 0 }).format(n || 0);
  const day = (iso) => new Date(iso).toLocaleString(undefined, { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
  const CHIP = { draft: ["", "Draft"], approved: ["warn", "Approved, not paid"], paid: ["ok", "Paid"] };
  const adds = (st) => ["INR", "USD"].map((c) => [c, d.payslips.filter((p) => p.currency === c && st.includes(p.status)).reduce((a, p) => a + p.total, 0)]).filter(([c, n]) => n || c === "INR").map(([c, n]) => money(n, c)).join(" + ");
  const KIND = { class: "", demo: "Demo, Converted", no_show: "Student no-show", cancelled: "Cancelled" };
  const lineRow = (p, l) => {
    const notes = [KIND[l.kind], l.from && "From " + label(l.from), l.noLog && "Glimpse not done", l.other && `Class board was opened by ${l.other}`, l.kind === "no_show" && l.reason, l.early && "Before this teacher's account was added", l.kind === "class" && l.decided === false && "Not paid"].filter(Boolean).map((x) => (x === KIND.demo ? `<span style="color:var(--ok);font-weight:600">${esc(x)}</span>` : esc(x))).join(" · "); // a converted demo is good news: green
    const pick = p.status === "draft" && ((l.kind === "no_show" && p.currency === "INR") || (l.kind === "class" && (l.early || l.other))) ? `<div class="actions" style="margin:.3rem 0 0;gap:.4rem">${[[true, "Pay " + (l.kind === "class" ? money(l.rate, p.currency) : "₹100")], [false, "Don't pay"]].map(([v, t]) => {
      const on = l.check ? false : v === l.amount > 0; return `<button class="btn small ${on ? "" : "secondary"}" type="button" data-fee="${p.teacherId}" data-key="${esc(l.key)}" data-v="${v}" aria-pressed="${on}">${t}</button>`; }).join("")}</div>` : "";
    return `<tr><td>${esc(day(l.startAt))}</td><td>${esc(l.students || l.title)}${notes ? `<div class="muted">${notes}</div>` : ""}${pick}</td><td>${l.check ? '<span class="chip warn">Check</span>' : money(l.amount, p.currency)}</td></tr>`;
  };
  const extraRow = (x) => `<div class="pr-x" style="display:flex;gap:.5rem;margin:.4rem 0;flex-wrap:wrap"><input aria-label="Name of the extra" data-xl maxlength="80" placeholder="e.g. Diwali bonus" value="${esc(x.label || "")}" style="flex:2 1 180px"><input aria-label="Amount (use minus for a deduction)" data-xa type="number" step="0.01" placeholder="500 or -200" value="${esc(x.amount ?? "")}" style="flex:1 1 110px"><button class="btn small secondary" type="button" data-xdel>Remove</button></div>`;
  const bulk = (p) => { const n = p.status === "draft" ? p.lines.filter((l) => l.early && l.check).length : 0;
    return n > 1 ? `<div style="background:var(--warn-bg);border-radius:12px;padding:.8rem 1rem;margin-top:.8rem">${n} classes are from before ${esc(p.name)}'s account was added, so someone else may have taught them.<div class="actions" style="margin:.5rem 0 0"><button class="btn small" type="button" data-bulk="false">Don't pay all ${n}</button><button class="btn small secondary" type="button" data-bulk="true">Pay all ${n}</button></div></div>` : ""; };
  const upiOf = (p) => (upi || []).find((x) => x.teacherId === p.teacherId) || null;
  const card = (p) => {
    const c = CHIP[p.status], warn = [p.toCheck && `<span class="chip warn">${p.toCheck} class${p.toCheck > 1 ? "es" : ""} to check</span>`, p.status === "draft" && p.noLogs && `<span class="chip warn">${p.noLogs} Glimpse${p.noLogs > 1 ? "s" : ""} not done</span>`].filter(Boolean).join(" ");
    const why = !d.ended ? "You can approve after the month ends." : p.toCheck ? "Choose Pay or Don't pay for each class marked Check first." : "";
    return `<details class="card" data-slip="${p.teacherId}" ${openId === p.teacherId ? "open" : ""}><summary style="cursor:pointer"><strong style="font-size:1.1rem">${esc(p.name)}</strong> <span class="chip ${c[0]}">${c[1]}</span> ${warn}
        <span style="float:right;font-weight:700;font-size:1.1rem">${money(p.total, p.currency)}</span><div class="muted">${p.classes} class${p.classes === 1 ? "" : "es"}${p.noShows ? ` · ${p.noShows} no-show${p.noShows > 1 ? "s" : ""}` : ""}${p.status === "paid" ? ` · paid ${esc(p.paidOn)} by ${esc(p.method)}${p.ref ? " · " + esc(p.ref) : ""}` : ""}</div></summary>${bulk(p)}
      <div class="tablewrap" style="margin-top:.8rem"><table><thead><tr><th>Date</th><th>Class</th><th>Pay</th></tr></thead><tbody>${p.lines.map((l) => lineRow(p, l)).join("") || '<tr><td colspan="3" class="muted">No classes.</td></tr>'}
        ${p.status === "draft" ? "" : p.adjustments.map((x) => `<tr><td></td><td>${esc(x.label)}</td><td>${money(x.amount, p.currency)}</td></tr>`).join("")}</tbody></table></div>
      ${p.tdsRate ? `<p class="muted">${money(p.gross, p.currency)} before tax · TDS ${esc(p.tdsRate)}% = ${money(p.tds, p.currency)}</p>` : ""}
      ${upi ? SAPay.box(p, upiOf(p), (n) => money(n, p.currency)) : ""}
      ${p.status === "draft" ? `<h3>Extras</h3><div data-xs>${p.adjustments.map(extraRow).join("")}</div><button class="btn small secondary" type="button" data-xadd>＋ Add a bonus or deduction</button>
        <div style="display:flex;gap:1rem;flex-wrap:wrap;margin-top:.8rem"><label style="flex:3 1 220px">Note on the payslip (optional)<input data-note maxlength="500" value="${esc(p.note)}"></label>
          <label style="flex:1 1 120px">TDS % (optional)<input data-tds type="number" min="0" max="40" step="0.01" value="${p.tdsRate || ""}" placeholder="None"></label></div>
        <div class="actions"><button class="btn secondary" type="button" data-save>Save changes</button><button class="btn" type="button" data-approve ${why ? "disabled" : ""}>Approve ${money(p.total, p.currency)}</button>${why ? `<span class="muted">${why}</span>` : ""}</div>`
      : p.status === "approved" ? `<form data-pay style="display:flex;gap:1rem;flex-wrap:wrap;align-items:end;margin-top:.8rem"><label>Paid on<input name="paidOn" type="date" required max="${today}" value="${today}"></label>
          <label>How<select name="method">${["UPI", "Bank transfer", "Cash", "Other"].map((m) => `<option>${m}</option>`).join("")}</select></label><label style="flex:1 1 180px">Reference number (optional)<input name="ref" maxlength="80"></label>
          <button class="btn" type="submit">Mark as paid</button></form><div class="actions"><a class="btn small secondary" href="/payslip?id=${p.id}">Open payslip</a><button class="btn small secondary" type="button" data-act="reopen">Reopen as draft</button></div>`
      : `<div class="actions"><a class="btn small secondary" href="/payslip?id=${p.id}">Open payslip</a><button class="btn small secondary" type="button" data-act="unpaid">Undo payment record</button></div>`}</details>`;
  };
  view.innerHTML = `<div class="card"><div class="cardhead"><h2>Payroll</h2><select id="prm" aria-label="Month">${months.map((k) => `<option value="${k}" ${k === d.month ? "selected" : ""}>${label(k)}</option>`).join("")}</select></div>
      <p class="muted" style="margin:.4rem 0 0">Check each teacher, approve to lock the amounts, pay them yourself, then mark as paid. Teachers see a payslip once it is approved.</p>${upi ? '<div class="actions" style="margin:.6rem 0 .8rem"><button class="btn small secondary" type="button" data-paymsg title="Asks a teacher to add their UPI ID or bank account">📋 Copy message: ask teachers for payment details</button></div>' : ""}
      <div class="sp-tiles"><div><b>${adds(["draft"])}</b><span>Draft</span></div><div><b>${adds(["approved"])}</b><span>Approved, to pay</span></div><div><b>${adds(["paid"])}</b><span>Paid</span></div></div></div>
    ${d.payslips.map(card).join("") || `<div class="card empty"><h3>Nothing to pay for ${esc(label(d.month))}</h3><p>Classes of hired teachers show here. Your own classes are left out.</p></div>`}`;
  $("#prm").onchange = (e) => viewPayroll(e.target.value);
  const pm = view.querySelector("[data-paymsg]"); if (pm) pm.onclick = SAPay.copyMessage;
  view.querySelectorAll("[data-slip]").forEach((el) => {
    const p = d.payslips.find((x) => x.teacherId === Number(el.dataset.slip)), again = () => viewPayroll(d.month, p.teacherId), q = (s) => el.querySelector(s);
    SAPay.wire(el, p, upiOf(p), again);
    const post = (action, json) => api("/api/admin/payroll/" + action, { json });
    const save = (fees = {}) => { // what is on the page now, plus every Pay / Don't pay choice made so far
      const decisions = { ...fees }; p.lines.forEach((l) => { if (typeof l.decided === "boolean" && !(l.key in decisions)) decisions[l.key] = l.decided; });
      return post("save", { teacherId: p.teacherId, month: d.month, decisions, note: q("[data-note]").value, tdsRate: q("[data-tds]").value,
        adjustments: [...el.querySelectorAll(".pr-x")].map((x) => ({ label: x.querySelector("[data-xl]").value, amount: x.querySelector("[data-xa]").value })) });
    };
    el.querySelectorAll("[data-fee]").forEach((b) => b.onclick = () => guarded(b, async () => { await save({ [b.dataset.key]: b.dataset.v === "true" }); await again(); }));
    el.querySelectorAll("[data-bulk]").forEach((b) => b.onclick = () => guarded(b, async () => { await save(Object.fromEntries(p.lines.filter((l) => l.early && l.check).map((l) => [l.key, b.dataset.bulk === "true"]))); await again(); }));
    if (p.status === "draft") {
      let dirty = false; const ap = q("[data-approve]"), touch = () => { dirty = true; ap.disabled = true; ap.textContent = "Save changes first"; };
      el.addEventListener("input", touch);
      el.addEventListener("click", (e) => { if (e.target.matches("[data-xdel]")) { e.target.closest(".pr-x").remove(); touch(); } });
      q("[data-xadd]").onclick = () => { q("[data-xs]").insertAdjacentHTML("beforeend", extraRow({})); q("[data-xs]").lastElementChild.querySelector("input").focus(); };
      q("[data-save]").onclick = (e) => guarded(e.target, async () => { await save(); toast("Saved"); await again(); });
      ap.onclick = () => { if (dirty) return; if (!confirm(`Approve ${money(p.total, p.currency)} for ${p.name}, ${label(d.month)}? ${p.noLogs ? p.noLogs + " Glimpse(s) are not done yet. " : ""}The teacher will see the payslip.`)) return;
        guarded(ap, async () => { try { await post("approve", { teacherId: p.teacherId, month: d.month, total: p.total }); toast("Approved"); } finally { await again(); } }); };
    }
    const f = q("[data-pay]"); if (f) f.onsubmit = (e) => { e.preventDefault(); guarded(f.querySelector("button"), async () => { await post("paid", { id: p.id, ...Object.fromEntries(new FormData(f)) }); toast("Marked as paid"); await again(); }); };
    el.querySelectorAll("[data-act]").forEach((b) => b.onclick = () => { if (confirm(b.dataset.act === "reopen" ? "Reopen this payslip? The teacher won't see it until you approve it again." : "Remove the payment details? The payslip goes back to Approved, not paid.")) guarded(b, async () => { await post(b.dataset.act, { id: p.id }); await again(); }); });
  });
}
