// Payment details of a hired teacher (UPI). Server: cloudflare/teacher-payment.ts.
//   viewPaymentDetails()   the teacher's form (/teach#/payment)
//   SAPay.box / SAPay.wire the "Pay by UPI" part of a payslip in Admin → Payroll
async function viewPaymentDetails() {
  const main = $("#main"); main.innerHTML = '<p class="muted">Loading…</p>';
  let r; try { r = await api("/api/teach/payment"); } catch (e) { main.innerHTML = `<div class="card empty"><p>${esc(e.message)}</p></div>`; return; }
  const d = r.details;
  main.innerHTML = `<h1 style="margin:.2rem 0 .8rem">Payment details</h1>
    ${d ? `<div class="card"><p style="margin:0"><strong>${esc(d.upi)}</strong> <span class="chip ${d.verified ? "ok" : "warn"}">${d.verified ? "Verified" : "Waiting to be checked"}</span></p>
      <p class="muted" style="margin:.3rem 0 0">${esc(d.name)}${d.verified ? "" : " · Satya Academy may send you ₹1 first. Tell them when it arrives."}</p></div>` : ""}
    <form class="card" id="payf"><h2 style="margin-top:0">${d ? "Change your UPI ID" : "Where should we send your pay?"}</h2>
      <p class="muted">Your UPI ID is in your UPI app, under your profile (for example name@okaxis).</p>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:.6rem 1rem">
        <label>UPI ID<input name="upi" required maxlength="160" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="name@bank"></label>
        <label>UPI ID again<input name="upi2" required maxlength="160" autocomplete="off" autocapitalize="none" spellcheck="false"></label>
        <label>Name on the account<input name="name" required maxlength="80" autocomplete="name" value="${esc(d ? d.name : "")}"></label></div>
      <p class="error" role="alert" style="margin:.5rem 0 0"></p>
      <div class="actions"><button class="btn" type="submit">Save</button>${d ? '<button class="btn secondary" type="button" data-rm>Remove my details</button>' : ""}</div>
      <p class="hint">Only you and the Satya Academy admin can see this. We never ask for a UPI PIN, an OTP, a card number or a password.</p></form>`;
  const f = $("#payf"), send = async (b, body, done) => { b.disabled = true; f.querySelector(".error").textContent = ""; try { await api("/api/teach/payment", { json: body }); toast(done); await viewPaymentDetails(); } catch (e) { f.querySelector(".error").textContent = e.message; b.disabled = false; } };
  f.onsubmit = (e) => { e.preventDefault(); send(f.querySelector("[type=submit]"), { upi: f.upi.value, upi2: f.upi2.value, name: f.elements.name.value }, "Saved"); };
  const rm = f.querySelector("[data-rm]"); if (rm) rm.onclick = () => { if (confirm("Remove your UPI ID? You can't be paid by UPI until you add one again.")) send(rm, { remove: true }, "Removed"); };
}

const SAPay = {
  // What a UPI app reads from the QR code.
  link: (d, amount, note) => `upi://pay?pa=${encodeURIComponent(d.upi).replace("%40", "@")}&pn=${encodeURIComponent(d.name)}&am=${Number(amount).toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`,
  // p: payslip, d: the teacher's details (null: none yet), money: formatter
  box(p, d, money) {
    if (p.status === "paid" || p.currency !== "INR") return "";
    const wrap = (html, warn) => `<div data-upi="${p.teacherId}" style="background:var(${warn ? "--warn-bg" : "--surface2"});border-radius:12px;padding:.8rem 1rem;margin:.8rem 0">${html}<div data-qr></div></div>`;
    if (!d) return wrap(`<strong>No UPI ID yet.</strong> Ask ${esc(p.name)} to add it: teacher dashboard → their name → Payment details.`);
    const who = `<strong>${esc(d.upi)}</strong> · ${esc(d.name)}`, copy = '<button class="btn small secondary" type="button" data-copyupi>Copy UPI ID</button>';
    if (!d.verified) return wrap(`${d.previous ? `<p style="margin:0 0 .4rem"><strong>⚠️ Payment details changed.</strong> The last checked UPI ID was ${esc(d.previous)}. Call ${esc(p.name)} on a number you already have before paying.</p>` : ""}${who} <span class="chip warn">Not verified</span>
      <p class="muted" style="margin:.3rem 0 0">Send ₹1, check the name in your UPI app, and ask ${esc(p.name)} if it arrived. Then mark it as verified.</p>
      <div class="actions" style="margin:.5rem 0 0"><button class="btn small" type="button" data-showqr="1">Show ₹1 test QR</button>${copy}<button class="btn small secondary" type="button" data-verify>Mark as verified</button></div>`, true);
    const pay = p.status === "approved" && p.total > 0;
    return wrap(`${who} <span class="chip ok">Verified</span><div class="actions" style="margin:.5rem 0 0">${pay ? `<button class="btn small" type="button" data-showqr="${p.total}">Show QR to pay ${money(p.total)}</button>` : ""}${copy}</div>${pay ? "" : '<p class="muted" style="margin:.4rem 0 0">The payment QR shows after you approve this payslip.</p>'}`);
  },
  wire(el, p, d, again) {
    const box = el.querySelector("[data-upi]"); if (!box || !d) return;
    const on = (s, fn) => { const b = box.querySelector(s); if (b) b.onclick = () => fn(b); };
    on("[data-copyupi]", async () => { try { await navigator.clipboard.writeText(d.upi); toast("UPI ID copied"); } catch (e) { prompt("Copy the UPI ID:", d.upi); } });
    on("[data-verify]", (b) => { if (confirm(`Did ${p.name} confirm that ₹1 arrived at ${d.upi}?`)) guarded(b, async () => { try { await api(`/api/admin/teacher-payment/${p.teacherId}/verify`, { json: { upi: d.upi, name: d.name } }); toast("Verified"); } finally { await again(); } }); });
    on("[data-showqr]", (b) => guarded(b, async () => {
      const amount = Number(b.dataset.showqr), test = !d.verified, out = box.querySelector("[data-qr]");
      // Someone may have changed the details since this page was opened: look once more before showing where the money goes.
      const now = (await api("/api/admin/teacher-payment")).details.find((x) => x.teacherId === p.teacherId);
      if (!now || now.upi !== d.upi || now.name !== d.name || now.verified !== d.verified) { toast("The payment details have changed. Check them again.", true); await again(); return; }
      await SAPay.lib();
      const q = qrcode(0, "M"); q.addData(SAPay.link(d, amount, test ? "Satya Academy test" : "Satya Academy " + p.month)); q.make();
      out.innerHTML = `<div style="display:flex;gap:1rem;align-items:center;flex-wrap:wrap;margin-top:.8rem"><div style="background:#fff;padding:12px;border-radius:12px;width:220px" data-svg>${q.createSvgTag({ scalable: true, margin: 0 })}</div>
        <div style="flex:1 1 220px"><p style="font-size:1.4rem;font-weight:700;margin:0">₹${amount.toLocaleString("en-IN")}</p><p class="muted" style="margin:.2rem 0 0">Scan with PhonePe, Google Pay or any UPI app. Check that the name is <strong>${esc(d.name)}</strong> before you enter your PIN.${test ? "" : " Then fill in the reference number below and press Mark as paid."}</p></div></div>`;
    }));
  },
  lib: () => window.qrcode ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement("script"); s.src = "/tools/lib/vendor/qrcode/qrcode.js"; s.onload = ok; s.onerror = () => no(new Error("The QR code could not be loaded. Copy the UPI ID instead.")); document.head.appendChild(s); }),
};
