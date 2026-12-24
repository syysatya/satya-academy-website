// Admin → Revenue: money received by month, source, student and method, and unpaid invoices (cloudflare/revenue.ts).
const RV = { span: 12, cur: "", due: false };
const RV_SRC = [["invoices", "Monthly invoices"], ["packages", "Packages and quotes"], ["other", "Other payments"]];
const RV_METHOD = { razorpay: "Razorpay", upi: "UPI", bank: "Bank transfer", paypal: "PayPal", cash: "Cash", other: "Other", hand: "Marked paid by hand" };
const RV_CSS = `<style>
.rv{--s1:#257de0;--s2:#f47230;--s3:#00b894}
:root[data-theme=dark] .rv{--s1:#338ced;--s2:#e76624;--s3:#00a888}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .rv{--s1:#338ced;--s2:#e76624;--s3:#00a888}}
.rv-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:.8rem;margin-bottom:1rem}
.rv-tiles div{border:1px solid var(--line);border-radius:14px;padding:.8rem 1rem;background:var(--surface)}
.rv-tiles b{display:block;font-size:1.5rem}.rv-tiles span{font-size:.82rem;color:var(--muted)}
.rv-key{display:flex;flex-wrap:wrap;gap:.3rem 1.1rem;font-size:.85rem;color:var(--muted);margin:.2rem 0 .6rem}
.rv-key i{display:inline-block;width:.7rem;height:.7rem;border-radius:3px;margin-right:.4rem}
.rv-plot{position:relative}.rv-plot svg{display:block;width:100%;height:auto;overflow:visible}
.rv-plot text{fill:var(--muted);font-size:12px}.rv-plot text.v{fill:var(--ink);font-weight:600}
.rv-plot .hit{fill:transparent;outline:0}.rv-plot .hit:hover,.rv-plot .hit:focus-visible{fill:var(--muted);fill-opacity:.12}
.rv-tip{position:absolute;pointer-events:none;background:var(--surface2);color:var(--ink);border:1px solid var(--line);border-radius:10px;padding:.5rem .7rem;font-size:.82rem;box-shadow:var(--shadow);min-width:190px;z-index:2}
.rv-tip div{display:flex;justify-content:space-between;gap:1rem}
.rv-bar{height:8px;border-radius:0 4px 4px 0;background:var(--s1);min-width:2px}
.rv-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:1rem}
.rv td.n,.rv th.n{text-align:right;white-space:nowrap}
</style>`;

async function viewRevenue() {
  if (RV.due) return viewReceivable();
  const view = $("#view");
  let d; try { d = await api("/api/admin/revenue?months=" + RV.span); } catch (e) { view.innerHTML = `<h1>Revenue</h1><div class="card"><p>${esc(e.message)}</p></div>`; return; }
  if (typeof markSeen === "function") markSeen("revenue");
  const c = d.currencies.find((x) => x.currency === RV.cur) || d.currencies[0];
  const label = (k, o = { month: "long", year: "numeric" }) => { const [y, m] = k.split("-").map(Number); return new Date(y, m - 1, 1).toLocaleDateString("en-GB", o); };
  const seg = (items, on, attr) => items.map(([v, t]) => `<button class="btn small ${v === on ? "" : "secondary"}" type="button" aria-pressed="${v === on}" ${attr}="${v}">${t}</button>`).join("");
  const head = `<h1>Revenue</h1><div class="actions" style="margin:0 0 1rem">${d.currencies.length > 1 ? seg(d.currencies.map((x) => [x.currency, x.currency === "INR" ? "₹ INR" : "$ USD"]), c.currency, "data-cur") : ""}
    ${seg([[6, "6 months"], [12, "12 months"], [24, "24 months"]], RV.span, "data-span")}<button class="btn small secondary" type="button" aria-pressed="false" data-due>Receivable</button></div>`;
  const bind = () => {
    view.querySelectorAll("[data-cur]").forEach((b) => b.onclick = () => { RV.cur = b.dataset.cur; viewRevenue(); });
    view.querySelector("[data-due]").onclick = () => { RV.due = true; viewRevenue(); };
    view.querySelectorAll("[data-span]").forEach((b) => b.onclick = () => { RV.span = Number(b.dataset.span); viewRevenue(); });
  };
  if (!c) { view.innerHTML = head + '<div class="card"><p class="muted" style="margin:0">No payments or unpaid invoices yet. Money shows here once a payment is recorded or an invoice is marked paid.</p></div>'; bind(); return; }
  const money = (n) => new Intl.NumberFormat(c.currency === "INR" ? "en-IN" : "en-US", { style: "currency", currency: c.currency, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n || 0);
  const short = (n) => new Intl.NumberFormat(c.currency === "INR" ? "en-IN" : "en-US", { style: "currency", currency: c.currency, notation: "compact", maximumFractionDigits: 1 }).format(n);
  const src = RV_SRC.map((s, i) => [...s, `var(--s${i + 1})`]).filter(([k]) => c.months.some((x) => x[k]));
  const prev = c.months[c.months.length - 2].month;
  const share = (rows, name) => { const top = Math.max(...rows.map((r) => r.amount), 1); return rows.length ? `<table><tbody>${rows.map((r) => `<tr><td style="width:45%">${esc(name(r))}</td><td style="width:35%;vertical-align:middle"><div class="rv-bar" style="width:${Math.max(0, r.amount / top * 100)}%"></div></td><td class="n"><b>${esc(money(r.amount))}</b></td></tr>`).join("")}</tbody></table>` : '<p class="muted">No money received in this period.</p>'; };
  const months = [...c.months].reverse();
  view.innerHTML = RV_CSS + `<div class="rv">${head}
    <div class="rv-tiles"><div><b>${esc(money(c.thisMonth))}</b><span>Received for ${esc(label(d.thisMonth, { month: "long" }))} so far</span></div>
      <div><b>${esc(money(c.lastMonth))}</b><span>Received for ${esc(label(prev, { month: "long" }))}</span></div>
      <div><b>${esc(money(c.total))}</b><span>Received for the last ${d.span} months</span></div>
      <div><b>${esc(money(c.unpaidTotal))}</b><span>Still unpaid · ${c.unpaid.length} invoice${c.unpaid.length === 1 ? "" : "s"}</span></div></div>
    <div class="card"><h2 style="margin-top:0">Received for each month</h2>
      ${src.length > 1 ? `<div class="rv-key">${src.map(([, t, col]) => `<span><i style="background:${col}"></i>${t}</span>`).join("")}</div>` : src.length ? `<p class="hint" style="margin-top:0">All from ${src[0][1].toLowerCase()}.</p>` : ""}
      <div class="rv-plot" id="rv-plot"></div>
      <details style="margin-top:.8rem"><summary>Show as a table</summary><div class="tablewrap"><table><thead><tr><th>Month</th>${RV_SRC.map(([, t]) => `<th class="n">${t}</th>`).join("")}<th class="n">Total</th></tr></thead>
        <tbody>${months.map((x) => `<tr><td>${esc(label(x.month))}</td>${RV_SRC.map(([k]) => `<td class="n">${esc(money(x[k]))}</td>`).join("")}<td class="n"><b>${esc(money(x.total))}</b></td></tr>`).join("")}</tbody></table></div>
        <div class="actions"><button class="btn secondary small" type="button" id="rv-csv">Download CSV</button></div></details></div>
    <div class="rv-two"><div class="card"><h2 style="margin-top:0">By student</h2>${share(c.students, (r) => r.name)}</div>
      <div class="card"><h2 style="margin-top:0">By payment method</h2>${share(c.methods, (r) => RV_METHOD[r.method] || r.method)}</div></div>
    <div class="card tablewrap"><h2 style="margin-top:0">Unpaid invoices</h2>${c.unpaid.length ? `<table><thead><tr><th>Student</th><th>Month</th><th class="n">Amount</th><th></th></tr></thead><tbody>${c.unpaid.map((u) => `<tr><td>${esc(u.name)}</td><td>${esc(label(u.month))}</td><td class="n"><b>${esc(money(u.total))}</b></td><td><a class="btn small secondary" href="/invoice?id=${u.id}" target="_blank" rel="noopener">View</a></td></tr>`).join("")}</tbody></table>` : '<p class="muted" style="margin:0">Nothing unpaid.</p>'}</div>
    <p class="hint">Money received, less refunds. An invoice counts in the month it is for, even if it is paid or marked paid later. Packages count in full in the month they are paid (India time). Teacher pay is not taken off (see Reports).</p></div>`;
  bind();
  $("#rv-csv").onclick = () => {
    const q = (v) => `"${String(v).replace(/"/g, '""')}"`, rows = [["Month", ...RV_SRC.map(([, t]) => t), "Total", "Currency"], ...months.map((x) => [x.month, ...RV_SRC.map(([k]) => x[k]), x.total, c.currency])];
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + rows.map((r) => r.map(q).join(",")).join("\r\n")], { type: "text/csv" }));
    a.download = `revenue-${c.currency}-${d.thisMonth}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };
  rvChart($("#rv-plot"), c, src, { money, short, label });
}

// Receivable tab: what parents owe up to today (GET /api/admin/receivables in cloudflare/billing.ts).
async function viewReceivable() {
  const view = $("#view");
  let d; try { d = await api("/api/admin/receivables"); } catch (e) { view.innerHTML = `<h1>Revenue</h1><div class="card"><p>${esc(e.message)}</p></div>`; return; }
  const curs = ["INR", "USD"].filter((k) => [...d.rows, ...d.drafts].some((r) => r.currency === k)), cur = curs.includes(RV.cur) ? RV.cur : curs[0] || "INR";
  const money = (n) => new Intl.NumberFormat(cur === "INR" ? "en-IN" : "en-US", { style: "currency", currency: cur, maximumFractionDigits: n % 1 ? 2 : 0 }).format(n || 0);
  const name = (k, o = { month: "long", year: "numeric" }) => { const [y, m] = k.split("-").map(Number); return new Date(y, m - 1, 1).toLocaleDateString("en-GB", o); };
  const rows = d.rows.filter((r) => r.currency === cur), sum = (a) => a.reduce((s, r) => s + r.amount, 0), mon = name(d.month, { month: "long" });
  const now = rows.filter((r) => r.month === d.month && r.status !== "paid"), old = rows.filter((r) => r.month < d.month), paid = rows.filter((r) => r.status === "paid"), drafts = d.drafts.filter((r) => r.currency === cur);
  const today = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" });
  const chip = { unsent: '<span class="chip">Not sent yet</span>', sent: '<span class="chip warn">Sent · due</span>' };
  const table = (list, col, val) => `<table><thead><tr><th>Student</th><th>${col}</th><th>Status</th><th class="n">Amount</th></tr></thead><tbody>${list.map((r) => `<tr><td>${esc(r.name)}</td><td>${esc(val(r))}</td><td>${chip[r.status]}</td><td class="n"><b>${esc(money(r.amount))}</b></td></tr>`).join("")}</tbody></table>`;
  const byMonth = [...new Set(drafts.map((r) => r.month))].map((k) => `${name(k)}: ${money(sum(drafts.filter((r) => r.month === k)))}`);
  view.innerHTML = RV_CSS + `<div class="rv"><h1>Revenue</h1><div class="actions" style="margin:0 0 1rem">${curs.length > 1 ? curs.map((k) => `<button class="btn small ${k === cur ? "" : "secondary"}" type="button" aria-pressed="${k === cur}" data-cur="${k}">${k === "INR" ? "₹ INR" : "$ USD"}</button>`).join("") : ""}
      ${[6, 12, 24].map((n) => `<button class="btn small secondary" type="button" aria-pressed="false" data-span="${n}">${n} months</button>`).join("")}<button class="btn small" type="button" aria-pressed="true">Receivable</button></div>
    <div class="rv-tiles"><div><b>${esc(money(sum(now) + sum(old)))}</b><span>Total to collect, as of ${esc(today)}</span></div>
      <div><b>${esc(money(sum(now)))}</b><span>For ${esc(mon)} so far</span></div>
      <div><b>${esc(money(sum(old)))}</b><span>Unpaid from earlier months</span></div>
      <div><b>${esc(money(sum(paid)))}</b><span>Invoices already paid for ${esc(mon)}</span></div></div>
    <div class="card tablewrap"><h2 style="margin-top:0">${esc(mon)} so far</h2>${now.length ? table(now, "Classes", (r) => r.classes) : '<p class="muted" style="margin:0">Nothing to collect for this month yet.</p>'}</div>
    <div class="card tablewrap"><h2 style="margin-top:0">Earlier months, sent but not paid</h2>${old.length ? table(old, "Month", (r) => name(r.month)) : '<p class="muted" style="margin:0">Nothing unpaid.</p>'}</div>
    ${byMonth.length ? `<div class="card"><h2 style="margin-top:0">Earlier drafts, never sent</h2><p style="margin:0">${esc(byMonth.join(" · "))}</p><p class="hint" style="margin-bottom:0">Not counted above. Send them, mark them paid or delete them in Billing.</p></div>` : ""}
    <p class="hint">Hourly students: classes completed or missed up to now × rate. Fixed students: the full monthly fee once they have had a class this month. A sent invoice counts at its own amount. Prepaid packages are left out, and so are archived students, except invoices already sent to them.</p></div>`;
  view.querySelectorAll("[data-cur]").forEach((b) => b.onclick = () => { RV.cur = b.dataset.cur; viewRevenue(); });
  view.querySelectorAll("[data-span]").forEach((b) => b.onclick = () => { RV.due = false; RV.span = Number(b.dataset.span); viewRevenue(); });
}

// Stacked columns; hover, tap or Tab to a month for its split.
function rvChart(box, c, src, { money, short, label }) {
  const W = Math.max(320, Math.round(box.clientWidth || 900)), H = 260, L = 56, R = 8, T = 24, B = 28, n = c.months.length, band = (W - L - R) / n, bw = Math.min(24, band * 0.6);
  const top = Math.max(...c.months.map((x) => x.total), 1), pow = 10 ** Math.floor(Math.log10(top / 4)), step = [1, 2, 2.5, 5, 10].map((k) => k * pow).find((s) => s * 4 >= top), max = step * Math.ceil(top / step);
  const Y = (v) => T + (H - T - B) * (1 - v / max), best = c.months.reduce((a, x, i) => (x.total > c.months[a].total ? i : a), 0), every = Math.ceil(n / (W / 62));
  let g = "";
  for (let v = 0; v <= max + step / 2; v += step) g += `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L - 8}" y="${Y(v) + 4}" text-anchor="end">${esc(short(v))}</text>`;
  c.months.forEach((x, i) => {
    const mid = L + band * (i + 0.5), left = mid - bw / 2, parts = src.filter(([k]) => x[k] > 0); let base = 0;
    parts.forEach(([k, , col], j) => {
      const y0 = Y(base) - (j ? 2 : 0), y1 = Math.min(Y(base + x[k]), y0 - 1), r = j === parts.length - 1 ? Math.min(4, y0 - y1) : 0; base += x[k];
      g += `<path d="M${left} ${y0}V${y1 + r}Q${left} ${y1} ${left + r} ${y1}H${left + bw - r}Q${left + bw} ${y1} ${left + bw} ${y1 + r}V${y0}Z" fill="${col}"/>`;
    });
    if (x.total > 0 && (i === best || i === n - 1) && (i === best || band >= 60)) g += `<text class="v" x="${mid}" y="${Y(x.total) - 7}" text-anchor="${i === n - 1 && band < 60 ? "end" : "middle"}" ${i === n - 1 && band < 60 ? `dx="${bw / 2}"` : ""}>${esc(short(x.total))}</text>`;
    if ((n - 1 - i) % every === 0) g += `<text x="${mid}" y="${H - 8}" text-anchor="middle">${esc(label(x.month, { month: "short" }))}${x.month.endsWith("-01") || band > 90 ? " " + x.month.slice(2, 4) : ""}</text>`;
    g += `<rect class="hit" tabindex="0" data-i="${i}" x="${L + band * i}" y="${T}" width="${band}" height="${H - T - B}" role="img" aria-label="${esc(label(x.month))}: ${esc(money(x.total))}"/>`;
  });
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="Money received for each month">${g}</svg><div class="rv-tip" hidden></div>`;
  const tip = box.querySelector(".rv-tip"), hide = () => { tip.hidden = true; };
  box.querySelectorAll(".hit").forEach((h) => {
    const show = () => { const i = Number(h.dataset.i), x = c.months[i], k = box.clientWidth / W, mid = (L + band * (i + 0.5)) * k;
      tip.innerHTML = `<b>${esc(label(x.month))}</b>${src.map(([s, t]) => `<div><span>${t}</span><span>${esc(money(x[s]))}</span></div>`).join("")}<div><b>Total</b><b>${esc(money(x.total))}</b></div>`;
      tip.hidden = false; tip.style.top = "0px"; tip.style.left = Math.max(0, mid > box.clientWidth / 2 ? mid - band * k / 2 - tip.offsetWidth - 6 : mid + band * k / 2 + 6) + "px"; };
    h.addEventListener("mouseenter", show); h.addEventListener("focus", show); h.addEventListener("click", show); h.addEventListener("mouseleave", hide); h.addEventListener("blur", hide);
  });
}
