// Admin → Reports: one month at a time (India time). Every table downloads as CSV; Print saves the page as PDF.
async function viewReports(month) {
  const view = $("#view");
  view.innerHTML = '<p class="muted">Loading…</p>';
  let d; try { d = await api("/api/admin/reports" + (month ? "?month=" + month : "")); } catch (e) { view.innerHTML = `<div class="card"><p>${esc(e.message)}</p></div>`; return; }
  const months = []; for (let i = 0; i < 18; i++) { const x = new Date(); x.setDate(1); x.setMonth(x.getMonth() - i); months.push(x.toISOString().slice(0, 7)); }
  const label = (k) => { const [y, m] = k.split("-").map(Number); return new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" }); };
  const money = (n, c) => new Intl.NumberFormat(c === "INR" ? "en-IN" : "en-US", { style: "currency", currency: c || "INR", maximumFractionDigits: n % 1 ? 2 : 0 }).format(n || 0);
  const s = d.summary, inv = (st, cur) => s.invoices.filter((r) => r.status === st && r.currency === cur);
  const invLine = ["INR", "USD"].map((cur) => { const t = (st) => inv(st, cur).reduce((a, r) => a + Number(r.total), 0); return s.invoices.some((r) => r.currency === cur) ? `<div><b>${money(t("paid") , cur)}</b><span>Paid (${cur}) · due ${money(t("sent"), cur)}${t("draft") ? " · draft " + money(t("draft"), cur) : ""}</span></div>` : ""; }).join("");
  const tables = {
    attendance: { head: ["Student", "Attended", "Missed (no-show)", "Cancelled", "Still to come", "Attendance %"], rows: d.attendance.map((r) => [r.name, r.attended, r.missed, r.cancelled, r.upcoming, r.pct == null ? "" : r.pct + "%"]) },
    payouts: { head: ["Teacher", "Completed classes", "Pay per class", "Amount"], rows: d.payouts.map((r) => [r.name, r.classes, r.pay == null ? "Varies" : money(r.pay, r.currency), money(r.amount, r.currency)]) },
  };
  const table = (k) => { const t = tables[k]; return t.rows.length ? `<div class="tablewrap"><table><thead><tr>${t.head.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${t.rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>` : '<p class="muted">Nothing in this month.</p>'; };
  view.innerHTML = `<div class="card noprint-bar"><div class="row" style="gap:.6rem;flex-wrap:wrap;align-items:center"><h2 style="margin:0;flex:1">Reports</h2>
      <select id="rm" aria-label="Month">${months.map((k) => `<option value="${k}" ${k === d.month ? "selected" : ""}>${label(k)}</option>`).join("")}</select>
      <button class="btn secondary small" type="button" id="rprint">Print / PDF</button></div>
      <p class="muted" style="margin:.4rem 0 0">Months are India time. A class counts as completed after it ends, unless every student in it was marked absent.</p></div>
    <div class="card"><h2 style="margin-top:0">Monthly summary · ${esc(label(d.month))}</h2>
      <div class="sp-tiles" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:.7rem">
        <div><b>${s.completed}</b><span>Classes completed</span></div><div><b>${s.noShows}</b><span>Student no-shows</span></div>
        <div><b>${s.cancelled}</b><span>Cancelled</span></div>${s.upcoming ? `<div><b>${s.upcoming}</b><span>Still to come this month</span></div>` : ""}
        <div><b>${s.activeStudents}</b><span>Active students</span></div><div><b>${s.newStudents}</b><span>New students</span></div>
        <div><b>${money(d.payouts.filter((p) => p.currency === "INR").reduce((a, p) => a + p.amount, 0), "INR")}</b><span>Teacher payouts (INR)</span></div>${invLine}</div></div>
    <div class="card"><div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">Attendance</h2><button class="btn secondary small" type="button" data-csv="attendance">Download CSV</button></div>${table("attendance")}</div>
    <div class="card"><div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">Teacher payouts</h2><button class="btn secondary small" type="button" data-csv="payouts">Download CSV</button></div>${table("payouts")}</div>`;
  $("#rm").onchange = (e) => viewReports(e.target.value);
  $("#rprint").onclick = () => window.print();
  view.querySelectorAll("[data-csv]").forEach((b) => b.onclick = () => {
    const t = tables[b.dataset.csv], q = (v) => `"${String(v).replace(/"/g, '""')}"`;
    const csv = "﻿" + [t.head, ...t.rows].map((r) => r.map(q).join(",")).join("\r\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = `${b.dataset.csv}-${d.month}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
}
