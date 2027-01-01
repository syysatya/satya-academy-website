// Admin → Class videos: recorded classes (watch, download, keep, hide, delete) and which parents agreed to video.
async function viewClassVideos() {
  const v = $("#view"); v.innerHTML = '<p class="muted">Loading…</p>';
  let d; try { d = await api("/api/admin/classvideos"); } catch (e) { v.innerHTML = `<h1>Class videos</h1><div class="card empty"><p>${esc(e.message)}</p></div>`; return; }
  const when = (x) => new Date(x).toLocaleString(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }), mb = (n) => (n >= 1e9 ? (n / 1e9).toFixed(1) + " GB" : Math.round(n / 1e6) + " MB");
  const left = (x) => Math.max(0, Math.ceil((Date.parse(x) + d.days * 86400000 - Date.now()) / 86400000)), gb = d.total.bytes / 1e9;
  const live = (x) => !x.endedAt && Date.now() - Date.parse(x.lastAt) < 60000, yes = d.students.filter((s) => s.agreed).length;
  v.innerHTML = `<h1>Class videos</h1><p class="muted">The clean board, the cameras and the voices, saved in the cloud during class. Deleted after ${d.days} days unless you press Keep. To back one up, download it and put the file in Google Drive. Stored now: ${d.total.n} video${d.total.n === 1 ? "" : "s"}, ${mb(d.total.bytes)}${gb > 0.05 ? ` (at most about $${(gb * 0.015).toFixed(2)} a month)` : ""}.</p>
    ${d.videos.length ? d.videos.map((x) => `<div class="card" style="padding:.8rem 1rem" data-v="${x.id}"><b>${esc(x.students || "Class")}</b> <span class="muted">· ${esc(x.title || "Class")} · ${esc(when(x.startedAt))} · ${esc(x.startedBy)}</span>
      <div style="margin:.3rem 0 .5rem">${live(x) ? '<span class="chip bad">● Recording now</span>' : `<span class="chip">${Math.max(1, Math.round(x.ms / 60000))} min · ${mb(x.bytes)}</span>`} ${x.hidden ? '<span class="chip warn">Hidden from family</span>' : ""} ${x.keep ? '<span class="chip ok">Kept</span>' : `<span class="muted" style="font-size:.85rem">deleted in ${left(x.startedAt)} days</span>`}</div>
      <div style="display:flex;gap:.4rem;flex-wrap:wrap"><a class="btn small" href="/class-video?c=${x.sessionId}" target="_blank" rel="noopener">🎬 Watch</a><a class="btn small secondary" href="/api/classvideo/${x.id}/download">⬇ Download</a>
        <button class="btn small secondary" type="button" data-a="${x.keep ? "unkeep" : "keep"}">${x.keep ? "Don't keep" : "Keep"}</button><button class="btn small secondary" type="button" data-a="${x.hidden ? "show" : "hide"}">${x.hidden ? "Show to family" : "Hide"}</button><button class="btn small secondary" type="button" data-a="delete">Delete</button></div></div>`).join("") : '<div class="card empty"><p class="muted">No class videos yet.</p></div>'}
    <h2 class="adm-h">Parents' agreement (${yes} of ${d.students.length})</h2><p class="muted">Parents can agree in their own account. Tick it here only when a parent has clearly told you yes, for example on WhatsApp. Unticking stops new recordings and hides earlier ones.</p>
    <div class="card">${d.students.map((s) => `<label style="display:flex;gap:.6rem;align-items:center;margin:.35rem 0"><input type="checkbox" data-c="${s.id}"${s.agreed ? " checked" : ""} style="width:auto"> <span>${esc(s.name)} ${s.at ? `<span class="muted" style="font-size:.85rem">· ${s.agreed ? "agreed" : "withdrawn"} ${esc(when(s.at.replace(" ", "T") + "Z"))} · ${esc(String(s.setBy).replace(":", " "))}</span>` : ""}</span></label>`).join("") || '<p class="muted">No students.</p>'}</div>`;
  const send = (body) => api("/api/admin/classvideos", { json: body });
  v.querySelectorAll("[data-a]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    if (b.dataset.a === "delete" && !confirm("Delete this class video for good? It can't be brought back.")) return;
    await send({ action: b.dataset.a, id: Number(b.closest("[data-v]").dataset.v) }); toast("Done."); await viewClassVideos(); })));
  v.querySelectorAll("[data-c]").forEach((c) => c.addEventListener("change", async () => {
    if (c.checked && !confirm("Has this student's parent clearly agreed to video recording?")) { c.checked = false; return; }
    c.disabled = true; try { await send({ action: "consent", id: Number(c.dataset.c), agree: c.checked }); toast("Saved."); await viewClassVideos(); } catch (e) { toast(e.message, true); c.checked = !c.checked; c.disabled = false; } }));
}
