// Teacher dashboard → Reviews tab: feedback links for parents, replies, and which ones show on the homepage.
async function viewReviews() {
  let d;
  try { d = await api("/api/admin/reviews"); }
  catch (e) { $("#view").innerHTML = `<h1>Reviews</h1><div class="card"><p class="muted">Not set up yet: run <code>cloudflare/migrations/0015_reviews.sql</code> in the D1 console.</p></div>`; return; }
  const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n);
  const linkOf = (t) => location.origin + "/review?t=" + t;
  const chip = { pending: '<span class="chip warn">New</span>', approved: '<span class="chip ok">On website</span>', hidden: '<span class="chip">Hidden</span>' };
  const rev = (r) => `<div class="card"><div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap"><div><b style="color:#f59e0b">${stars(r.rating)}</b> ${chip[r.status]}
      <div class="muted">${esc(r.parentName)} · ${esc(r.studentName)} · ${esc(String(r.createdAt).slice(0, 10))}${r.consent ? "" : " · <b>private (no consent to publish)</b>"}</div></div>
      <div class="actions" style="margin:0">${r.consent && r.status !== "approved" ? `<button class="btn small" type="button" data-rv="approved" data-id="${r.id}">Show on website</button>` : ""}
      ${r.status === "approved" ? `<button class="btn small secondary" type="button" data-rv="hidden" data-id="${r.id}">Hide</button>` : ""}
      ${r.consent ? `<button class="btn small secondary" type="button" data-rname="${r.id}">Edit name</button>` : ""}<button class="btn small danger" type="button" data-rdel="${r.id}">Delete</button></div></div>
    <p class="pre" style="margin:.6rem 0 0">${esc(r.comment)}</p>${r.result ? `<p class="muted" style="margin:.3rem 0 0">Result: <b>${esc(r.result)}</b></p>` : ""}
    ${r.consent ? `<p class="hint">Shown as: ${esc(r.displayName)}</p>` : ""}</div>`;
  $("#view").innerHTML = `<h1>Reviews</h1>
    <div class="card tablewrap"><h2 style="margin-top:0">Ask a parent for feedback</h2>
      <p class="hint">Make a private link for a student and send it to the parent (WhatsApp or email). Each link works once. Parents choose whether their words may appear on the website; only those can be shown.</p>
      <table><tbody>${d.students.map((s) => `<tr><td>${esc(s.name)}</td><td>${s.link ? `<input readonly value="${esc(linkOf(s.link))}" style="min-width:16rem" onclick="this.select()">` : '<span class="muted">—</span>'}</td>
        <td><div class="actions" style="margin:0">${s.link ? `<button class="btn small secondary" type="button" data-copy="${esc(linkOf(s.link))}">Copy</button><a class="btn small wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent("Hello! I'd love to hear how " + s.name.split(" ")[0] + "'s classes are going. It takes one minute: " + linkOf(s.link))}">WhatsApp</a>` : `<button class="btn small" type="button" data-mk="${s.id}">Make link</button>`}</div></td></tr>`).join("")}</tbody></table></div>
    <h2>Replies (${d.reviews.length})</h2>${d.reviews.length ? d.reviews.map(rev).join("") : '<div class="card"><p class="muted">No feedback yet.</p></div>'}`;
  document.querySelectorAll("[data-mk]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => { await api("/api/admin/reviews/link", { json: { studentId: Number(b.dataset.mk) } }); await viewReviews(); })));
  document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => { try { await navigator.clipboard.writeText(b.dataset.copy); toast("Link copied"); } catch (e) { toast("Select the link and copy it", true); } }));
  document.querySelectorAll("[data-rv]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => { await api("/api/admin/reviews/" + b.dataset.id, { json: { status: b.dataset.rv } }); toast(b.dataset.rv === "approved" ? "Now on the homepage" : "Hidden"); await viewReviews(); })));
  document.querySelectorAll("[data-rname]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    const r = d.reviews.find((x) => String(x.id) === b.dataset.rname), v = prompt("Name shown on the website:", r.displayName); if (!v) return;
    await api("/api/admin/reviews/" + r.id, { json: { displayName: v } }); await viewReviews(); })));
  document.querySelectorAll("[data-rdel]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => { if (!confirm("Delete this feedback?")) return; await api("/api/admin/reviews/" + b.dataset.rdel, { json: { delete: true } }); await viewReviews(); })));
}
