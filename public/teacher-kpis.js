// Admin → KPIs, and the same tiles at the top of the admin home (cloudflare/kpis.ts).
const KP = { month: "" };
const KP_CSS = `<style>.kp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(205px,1fr));gap:.8rem;margin-bottom:1rem}
.kp{border:1px solid var(--line);border-radius:14px;padding:.8rem 1rem;background:var(--surface);color:var(--ink);font:inherit;text-align:left;display:flex;flex-direction:column;justify-content:flex-start}
button.kp{cursor:pointer}button.kp:hover{background:var(--surface2)}
.kp span,.kp small{display:block}.kp .l{font-weight:600;font-size:.92rem}.kp .m,.kp small{color:var(--muted);font-size:.82rem}
.kp b{display:block;font-size:1.55rem;margin:.25rem 0 .1rem}.kp small{margin-top:.35rem}</style>`;
const kpMonth = (m, o = { month: "long", year: "numeric" }) => { const [y, k] = m.split("-").map(Number); return new Date(y, k - 1, 1).toLocaleDateString("en-GB", o); };
const kpValue = (k, v) => v == null ? "—" : k.unit === "percent" ? v + "%" : k.unit === "inr" ? "₹" + v.toLocaleString("en-IN") : v.toLocaleString("en-IN");
const kpTile = (d, k, full) => { const tag = full && !k.tab ? "div" : "button";
  return `<${tag} class="kp" ${tag === "button" ? `type="button" data-kp="${full ? k.tab : "kpis"}"` : ""}><span class="l">${esc(k.label)}</span><span class="m">${esc(k.means)}</span><b>${esc(kpValue(k, k.value))}</b><span class="m">${esc(kpMonth(d.prevMonth, { month: "short" }))}: ${esc(kpValue(k, k.prev))}</span>${full ? `<small>${esc(k.detail)}</small>` : ""}</${tag}>`; };
const kpBind = (el) => el.querySelectorAll("[data-kp]").forEach((b) => b.onclick = () => setTab(b.dataset.kp));

// The admin home opens at once: first the numbers from last time (if any), then the fresh ones over them.
async function kpiHome() {
  const box = $("#kpi-home"); if (!box) return;
  const draw = (d, note) => { box.innerHTML = KP_CSS + `<h2 class="adm-h">KPIs: ${esc(kpMonth(d.month))}${d.running ? " so far" : ""}${note ? ` <small class="muted">· ${note}</small>` : ""}</h2><div class="kp-grid">${d.kpis.map((k) => kpTile(d, k, false)).join("")}</div>`; kpBind(box); };
  const saved = window.savedGet ? savedGet("kpis") : null; if (saved) draw(saved, "updating…");
  try {
    const d = await apiCached("/api/admin/kpis"); if (window.savedSet) savedSet("kpis", d); if (box.isConnected) draw(d);
  } catch { if (saved) draw(saved, "could not update, showing the last numbers"); else box.innerHTML = ""; }
}

async function viewKpis() {
  const v = $("#view"); v.innerHTML = '<p class="muted">Loading…</p>';
  let d; try { d = await api("/api/admin/kpis" + (KP.month ? "?month=" + KP.month : "")); } catch (e) { v.innerHTML = `<h1>KPIs</h1><div class="card"><p>${esc(e.message)}</p></div>`; return; }
  markSeen("kpis");
  v.innerHTML = KP_CSS + `<div style="display:flex;gap:.6rem 1rem;align-items:center;flex-wrap:wrap;margin-bottom:1rem"><h1 style="flex:1;margin:0">KPIs</h1>
      <label style="margin:0">Month <select id="kp-m" style="width:auto">${d.months.map((m) => `<option value="${m}"${m === d.month ? " selected" : ""}>${esc(kpMonth(m))}</option>`).join("")}</select></label></div>
    <div class="kp-grid">${d.kpis.map((k) => kpTile(d, k, true)).join("")}</div>
    <form class="card" id="kp-costs"><h2 style="margin-top:0">Costs for ${esc(kpMonth(d.month))}</h2><div class="row" style="flex-wrap:wrap">
      <div><label for="kp-s">Marketing spend (₹)</label><input id="kp-s" name="marketing" type="number" min="0" step="any" value="${d.costs.marketing ?? ""}" placeholder="Ads, posters, referrals"></div>
      <div><label for="kp-r">₹ for $1</label><input id="kp-r" name="usdInr" type="number" min="1" step="any" value="${d.costs.usdInr ?? ""}" placeholder="${d.usdInr}"></div></div>
      <div class="actions"><button class="btn">Save</button></div><p class="hint">Enter 0 if you spent nothing. The dollar rate turns USD payments and pay into rupees here only; ${d.usdInr} is used now.</p></form>
    <p class="hint">Months are in India time. Test accounts are left out. Gross profit is money received less teacher pay; your own classes count at the pay set for you in Teachers. A package counts in full in the month it is paid, so that month’s margin looks higher.</p>`;
  kpBind(v);
  $("#kp-m").onchange = (e) => { KP.month = e.target.value; viewKpis(); };
  $("#kp-costs").onsubmit = (e) => { e.preventDefault(); const f = new FormData(e.target);
    guarded(e.submitter, async () => { await api("/api/admin/kpis/costs", { json: { month: d.month, marketing: f.get("marketing"), usdInr: f.get("usdInr") } }); toast("Saved."); await viewKpis(); }); };
}
