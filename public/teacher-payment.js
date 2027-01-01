// Payment details of a hired teacher (UPI or bank account). Server: cloudflare/teacher-payment.ts.
//   viewPaymentDetails()   the teacher's form (/teach#/payment)
//   SAPay.box / SAPay.wire the "where to pay" part of a payslip in Admin → Payroll
async function viewPaymentDetails() {
  const main = $("#main"); main.innerHTML = '<p class="muted">Loading…</p>';
  let r; try { r = await api("/api/teach/payment"); } catch (e) { main.innerHTML = `<div class="card empty"><p>${esc(e.message)}</p></div>`; return; }
  const d = r.details;
  const own = d && (d.method === "bank" ? `${esc(d.bank)} · account ending ${esc(d.last4)}` : esc(d.upi));
  const plain = 'autocomplete="off" autocapitalize="none" spellcheck="false"', grid = "display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:.6rem 1rem";
  main.innerHTML = `<h1 style="margin:.2rem 0 .8rem">Payment details</h1>
    ${d ? `<div class="card"><p style="margin:0"><strong>${own}</strong> <span class="chip ${d.verified ? "ok" : "warn"}">${d.verified ? "Verified" : "Waiting to be checked"}</span></p>
      <p class="muted" style="margin:.3rem 0 0">${esc(d.name)}${d.method === "bank" ? " · IFSC " + esc(d.ifsc) : ""}${d.verified ? "" : " · Satya Academy may send you ₹1 first. Tell them when it arrives."}</p></div>` : ""}
    <form class="card" id="payf"><h2 style="margin-top:0">${d ? "Change your payment details" : "Where should we send your pay?"}</h2>
      <div role="radiogroup" aria-label="How you want to be paid" style="display:flex;gap:.4rem 1.4rem;flex-wrap:wrap;margin:0 0 .8rem">${[["upi", "UPI (quickest)"], ["bank", "Bank account"]].map(([k, l]) => `<label style="display:flex;gap:.5rem;align-items:center;margin:0"><input type="radio" name="method" value="${k}" style="width:auto;margin:0" ${(d ? d.method : "upi") === k ? "checked" : ""}>${l}</label>`).join("")}</div>
      <fieldset data-m="upi" style="border:0;padding:0;margin:0"><p class="muted">Your UPI ID is in your UPI app, under your profile (for example name@okaxis).</p><div style="${grid}">
        <label>UPI ID<input name="upi" required maxlength="160" ${plain} placeholder="name@bank"></label>
        <label>UPI ID again<input name="upi2" required maxlength="160" ${plain}></label></div></fieldset>
      <fieldset data-m="bank" style="border:0;padding:0;margin:0"><p class="muted">These are in your passbook, on a cheque, or in your bank app.</p><div style="${grid}">
        <label>Account number<input name="account" required maxlength="30" inputmode="numeric" ${plain}></label>
        <label>Account number again<input name="account2" required maxlength="30" inputmode="numeric" ${plain}></label>
        <label>IFSC code<input name="ifsc" required maxlength="15" ${plain} placeholder="SBIN0001234" style="text-transform:uppercase"></label>
        <label>Bank name<input name="bank" required maxlength="80" value="${esc(d ? d.bank : "")}"></label></div></fieldset>
      <div style="${grid};margin-top:.6rem"><label>Name on the account<input name="name" required maxlength="80" autocomplete="name" value="${esc(d ? d.name : "")}"></label></div>
      <p class="error" role="alert" style="margin:.5rem 0 0"></p>
      <div class="actions"><button class="btn" type="submit">Save</button>${d ? '<button class="btn secondary" type="button" data-rm>Remove my details</button>' : ""}</div>
      <p class="hint">Only you and the Satya Academy admin can see this. We never ask for a UPI PIN, an OTP, a card number or a password.</p></form>`;
  const f = $("#payf"), send = async (b, body, done) => { b.disabled = true; f.querySelector(".error").textContent = ""; try { await api("/api/teach/payment", { json: body }); toast(done); await viewPaymentDetails(); } catch (e) { f.querySelector(".error").textContent = e.message; b.disabled = false; } };
  const pick = () => f.querySelectorAll("[data-m]").forEach((x) => { x.hidden = x.disabled = x.dataset.m !== f.elements.method.value; }); // the hidden half is not checked or sent
  f.querySelectorAll("[name=method]").forEach((x) => { x.onchange = pick; }); pick();
  f.onsubmit = (e) => { e.preventDefault(); send(f.querySelector("[type=submit]"), Object.fromEntries(new FormData(f)), "Saved"); };
  const rm = f.querySelector("[data-rm]"); if (rm) rm.onclick = () => { if (confirm("Remove your payment details? We can't pay you until you add them again.")) send(rm, { remove: true }, "Removed"); };
}

const SAPay = {
  // Payroll → "Copy message for teachers": to paste in WhatsApp.
  message: 'Hello, you can now add your payment details on the Satya Academy website. Please log in, click your name at the top, and choose "Payment details". Add your UPI ID or bank account. We will send ₹1 first to check it. We will never ask for your PIN, OTP or card number.',
  async copyMessage() { try { await navigator.clipboard.writeText(SAPay.message); toast("Message copied. Paste it in WhatsApp."); } catch (e) { prompt("Copy this message:", SAPay.message); } },
  // What a UPI app reads from the QR code.
  link: (d, amount, note) => `upi://pay?pa=${encodeURIComponent(d.upi).replace("%40", "@")}&pn=${encodeURIComponent(d.name)}&am=${Number(amount).toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`,
  // p: payslip, d: the teacher's details (null: none yet), money: formatter
  box(p, d, money) {
    if (p.status === "paid" || p.currency !== "INR") return "";
    const wrap = (html, warn) => `<div data-upi="${p.teacherId}" style="background:var(${warn ? "--warn-bg" : "--surface2"});border-radius:12px;padding:.8rem 1rem;margin:.8rem 0">${html}<div data-qr></div></div>`;
    if (!d) return wrap(`<strong>No payment details yet.</strong> Ask ${esc(p.name)} to add them: teacher dashboard → their name → Payment details.`);
    const bank = d.method === "bank", who = bank ? `<strong>${esc(d.bank)} · account ending ${esc(d.last4)}</strong> · ${esc(d.name)}` : `<strong>${esc(d.upi)}</strong> · ${esc(d.name)}`;
    const copy = bank ? "" : '<button class="btn small secondary" type="button" data-copyupi>Copy UPI ID</button>';
    if (!d.verified) return wrap(`${d.previous ? `<p style="margin:0 0 .4rem"><strong>⚠️ Payment details changed.</strong> The last checked details were: ${esc(d.previous)}. Call ${esc(p.name)} on a number you already have before paying.</p>` : ""}${who} <span class="chip warn">Not verified</span>
      <p class="muted" style="margin:.3rem 0 0">Send ₹1, check the name in your ${bank ? "bank" : "UPI"} app, and ask ${esc(p.name)} if it arrived. Then mark it as verified.</p>
      <div class="actions" style="margin:.5rem 0 0"><button class="btn small" type="button" ${bank ? "data-showbank=\"1\">Show bank details to send ₹1" : "data-showqr=\"1\">Show ₹1 test QR"}</button>${copy}<button class="btn small secondary" type="button" data-verify>Mark as verified</button></div>`, true);
    const pay = p.status === "approved" && p.total > 0;
    return wrap(`${who} <span class="chip ok">Verified</span><div class="actions" style="margin:.5rem 0 0">${pay ? `<button class="btn small" type="button" ${bank ? "data-showbank" : "data-showqr"}="${p.total}">${bank ? "Show bank details to pay" : "Show QR to pay"} ${money(p.total)}</button>` : ""}${copy}</div>${pay ? "" : '<p class="muted" style="margin:.4rem 0 0">You can pay after you approve this payslip.</p>'}`);
  },
  wire(el, p, d, again) {
    const box = el.querySelector("[data-upi]"); if (!box || !d) return;
    const on = (s, fn) => { const b = box.querySelector(s); if (b) b.onclick = () => fn(b); };
    on("[data-copyupi]", async () => { try { await navigator.clipboard.writeText(d.upi); toast("UPI ID copied"); } catch (e) { prompt("Copy the UPI ID:", d.upi); } });
    on("[data-verify]", (b) => { if (confirm(`Did ${p.name} confirm that ₹1 arrived in ${d.method === "bank" ? "the bank account ending " + d.last4 : d.upi}?`)) guarded(b, async () => { try { await api(`/api/admin/teacher-payment/${p.teacherId}/verify`, { json: { rev: d.rev } }); toast("Verified"); } finally { await again(); } }); });
    const how = el.querySelector("[data-pay] [name=method]"); if (how && d.method === "bank") how.value = "Bank transfer";
    // The account number is fetched only now, and refused if the details have changed since this page was opened.
    on("[data-showbank]", (b) => guarded(b, async () => {
      let n; try { n = (await api(`/api/admin/teacher-payment/${p.teacherId}/account`, { json: { rev: d.rev } })).account; } catch (e) { if (e.status === 409) await again(); throw e; }
      const amount = Number(b.dataset.showbank), rows = [["Name", d.name], ["Account number", n], ["IFSC code", d.ifsc], ["Bank", d.bank], ["Amount (₹)", String(amount)]], out = box.querySelector("[data-qr]");
      out.innerHTML = `<div style="margin-top:.8rem">${rows.map(([k, v], i) => `<div style="display:flex;gap:.3rem 1rem;align-items:center;flex-wrap:wrap;padding:.35rem 0;border-top:1px solid var(--line)"><span class="muted" style="flex:0 0 130px">${k}</span><strong style="flex:1 1 140px;overflow-wrap:anywhere">${esc(v)}</strong><button class="btn small secondary" type="button" data-cp="${i}" aria-label="Copy ${k}">Copy</button></div>`).join("")}
        <p class="muted" style="margin:.5rem 0 0">Add this account in your bank app and check the name before you pay.${d.verified ? " Then fill in the reference number below and press Mark as paid." : ""} A new account can take some time before your bank allows a transfer.</p></div>`;
      out.querySelectorAll("[data-cp]").forEach((c) => { c.onclick = async () => { const [k, v] = rows[c.dataset.cp]; try { await navigator.clipboard.writeText(v); toast(k + " copied"); } catch (e) { prompt("Copy:", v); } }; });
    }));
    on("[data-showqr]", (b) => guarded(b, async () => {
      const amount = Number(b.dataset.showqr), test = !d.verified, out = box.querySelector("[data-qr]");
      // Someone may have changed the details since this page was opened: look once more before showing where the money goes.
      const now = (await api("/api/admin/teacher-payment")).details.find((x) => x.teacherId === p.teacherId);
      if (!now || now.rev !== d.rev || now.verified !== d.verified) { toast("The payment details have changed. Check them again.", true); await again(); return; }
      await SAPay.lib();
      const q = qrcode(0, "M"); q.addData(SAPay.link(d, amount, test ? "Satya Academy test" : "Satya Academy " + p.month)); q.make();
      out.innerHTML = `<div style="display:flex;gap:1rem;align-items:center;flex-wrap:wrap;margin-top:.8rem"><div style="background:#fff;padding:12px;border-radius:12px;width:220px" data-svg>${q.createSvgTag({ scalable: true, margin: 0 })}</div>
        <div style="flex:1 1 220px"><p style="font-size:1.4rem;font-weight:700;margin:0">₹${amount.toLocaleString("en-IN")}</p><p class="muted" style="margin:.2rem 0 0">Scan with PhonePe, Google Pay or any UPI app. Check that the name is <strong>${esc(d.name)}</strong> before you enter your PIN.${test ? "" : " Then fill in the reference number below and press Mark as paid."}</p></div></div>`;
    }));
  },
  lib: () => window.qrcode ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement("script"); s.src = "/tools/lib/vendor/qrcode/qrcode.js"; s.onload = ok; s.onerror = () => no(new Error("The QR code could not be loaded. Copy the UPI ID instead.")); document.head.appendChild(s); }),
};
