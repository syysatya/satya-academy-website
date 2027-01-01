// Admin -> Website sign-ups: people who made their own free account (cloudflare/signup.ts). Warm leads for tutoring.
async function viewSignups() {
  const view = $("#view"); view.innerHTML = '<p class="muted">Loading…</p>';
  let d; try { d = await api("/api/admin/signups"); } catch (e) { view.innerHTML = `<div class="card"><p>${esc(e.message)}</p></div>`; return; }
  const chip = (x) => !x.minor ? "" : x.consent === "approved" ? ' <span class="chip ok">Parent approved</span>' : ' <span class="chip warn">Waiting for parent</span>';
  view.innerHTML = `<div class="card"><h2 style="margin-top:0">Website sign-ups</h2><p class="muted">People who made a free account themselves. They see only public courses, quizzes and tools. They are not in your Students list, billing or reports until you move them.</p>
    <div class="sp-tiles"><div><b>${d.total}</b><span>Accounts</span></div><div><b>${d.week}</b><span>New this week</span></div><div><b>${d.waiting}</b><span>Waiting for a parent</span></div></div></div>
    ${d.learners.map((x) => `<div class="card topicrow su-row" data-id="${x.id}"><div class="main"><h3>${esc(x.name)}${chip(x)}${x.web ? "" : ' <span class="chip ok">Tutoring student</span>'}</h3>
      <p class="muted">${esc(x.email)}${x.parentEmail ? " · parent: " + esc(x.parentEmail) : ""}</p>
      <p class="muted">Joined ${formatDate(x.createdAt)} with ${x.google ? "Google" : "email"} · last login ${formatDate(x.lastLoginAt) || "never"} · ${x.quizzes} quiz${x.quizzes === 1 ? "" : "zes"}, ${x.done} topic${x.done === 1 ? "" : "s"} done${x.course ? " · mostly " + esc(x.course) : ""}</p></div>
      ${x.web ? '<div class="actions" style="margin:0"><button class="btn small" type="button" data-su="tutoring">Make tutoring student</button><button class="btn secondary small" type="button" data-su="remove">Delete</button></div>' : ""}</div>`).join("") || '<div class="card empty"><p>No sign-ups yet.</p></div>'}`;
  view.querySelectorAll("[data-su]").forEach((b) => b.addEventListener("click", async () => {
    const row = b.closest("[data-id]"), x = d.learners.find((y) => y.id === Number(row.dataset.id)), del = b.dataset.su === "remove";
    if (!confirm(del ? `Delete ${x.name}'s account and all their progress? This can't be undone.` : `Move ${x.name} to your Students list? They will get the student portal, and keep their login and progress.`)) return;
    b.disabled = true; try { await api(`/api/admin/signups/${x.id}/${b.dataset.su}`, { json: {} }); toast(del ? "Account deleted" : "Moved to Students"); viewSignups(); } catch (e) { toast(e.message, true); b.disabled = false; }
  }));
}
