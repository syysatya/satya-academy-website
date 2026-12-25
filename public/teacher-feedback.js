// Admin → Teacher feedback: every rating and comment about each teacher, private to the admin.
// The teacher sees a comment only after "Share with teacher", without the writer's name. API: cloudflare/teacher-feedback.ts.
async function viewTeacherFeedback(openId) {
  const view = $("#view"); if (!view.querySelector("[data-tf]")) view.innerHTML = '<p class="muted">Loading…</p>';
  let d; try { d = await api("/api/admin/teacher-feedback"); } catch (e) { view.innerHTML = `<div class="card"><p>${esc(e.message)}</p></div>`; return; }
  const SC = { clarity: "Explains clearly", preparation: "Comes prepared", punctuality: "Starts on time", engagement: "Keeps students interested" }, st = (n) => n ? "★".repeat(n) + "☆".repeat(5 - n) : "No stars";
  const isNew = (f) => !f.share && (f.text || (f.rating && f.rating <= 3));
  const item = (f) => `<div class="row" style="align-items:start;gap:.8rem;border-top:1px solid var(--line);padding:.8rem 0"><div style="flex:1 1 260px"><strong>${esc(f.name || "Student")}</strong> <span class="muted">· ${f.kind === "parent" ? "parent form" : "after class"} · ${esc(String(f.at).slice(0, 10))}</span>
      <div><span style="color:#b97a00" aria-label="${f.rating || 0} stars">${st(f.rating)}</span> ${f.praise.map((x) => `<span class="chip">${esc(x)}</span>`).join(" ")}</div>${f.text ? `<div style="white-space:pre-wrap;margin-top:.3rem">${esc(f.text)}</div>` : ""}${f.consent ? '<div class="hint">May be shown on the website.</div>' : ""}</div>
      <div class="actions" style="margin:0">${f.share === 1 ? '<span class="chip ok">Shared</span>' : f.share === 2 ? '<span class="chip">Private</span>' : isNew(f) ? '<span class="chip warn">New</span>' : ""}
        ${f.text && f.share !== 1 ? '<button class="btn small" type="button" data-sh="1">Share with teacher</button>' : ""}${f.share === 1 ? '<button class="btn small secondary" type="button" data-sh="2">Stop sharing</button>' : isNew(f) ? '<button class="btn small secondary" type="button" data-sh="2">Keep private</button>' : ""}</div></div>`;
  view.innerHTML = `<div class="card"><h2 style="margin-top:0">Teacher feedback</h2><p class="muted" style="margin:0">Only you see this page. Teachers see their milestones, the praise students tap, the comments you share (without names), and a star average after ${d.starsAfter} ratings.</p></div>
    ${d.teachers.map((t) => { const n = t.feedback.filter(isNew).length, sc = Object.entries(SC).filter(([k]) => t.scores[k]);
      return `<details class="card" data-tf="${t.id}" ${openId === t.id ? "open" : ""}><summary style="cursor:pointer"><span style="display:inline-flex;gap:.8rem;align-items:center;vertical-align:middle">${SATeacher.avatar(t, 52)}<span><strong style="font-size:1.1rem">${esc(t.name)}</strong>${t.isAdmin ? ' <span class="chip">You</span>' : ""} ${n ? `<span class="chip warn">${n} new</span>` : ""}
          <span class="muted" style="display:block">${t.ratings ? `${t.stars}/5 from ${t.ratings} rating${t.ratings === 1 ? "" : "s"}` : "No ratings yet"} · ${t.classes} class${t.classes === 1 ? "" : "es"} · ${t.students} student${t.students === 1 ? "" : "s"}</span></span></span></summary>
        <div class="sp-tiles"><div><b>${t.classes}</b><span>Classes taught</span></div><div><b>${t.seen ? Math.round(t.onTime / t.seen * 100) + "%" : "—"}</b><span>On time (${t.onTime} of ${t.seen} seen on the class board)</span></div>
          <div><b>${t.stars ?? "—"}</b><span>Stars${t.ratings < d.starsAfter ? " (hidden from the teacher)" : ""}</span></div></div>
        ${sc.length ? `<p style="margin:.6rem 0"><strong>From parents:</strong> ${sc.map(([k, l]) => `${l} ${t.scores[k]}/5`).join(" · ")}</p>` : ""}
        ${t.praise.length ? `<p style="margin:.6rem 0">${t.praise.map((x) => `<span class="chip ok">${esc(x.label)} · ${x.n}</span>`).join(" ")}</p>` : ""}
        <h3>Comments and ratings</h3>${t.feedback.length ? t.feedback.map((f, i) => `<div data-i="${i}">${item(f)}</div>`).join("") : '<p class="muted">Nothing yet.</p>'}
        ${t.isAdmin ? "" : `<h3>Send a note to ${esc(t.name)}</h3><textarea rows="3" maxlength="1000" aria-label="Note" placeholder="In your own words, e.g. Thank you for staying patient with Asha this week."></textarea>
          <div class="actions"><button class="btn small" type="button" data-note="thanks">🙏 Send as thank you</button><button class="btn small secondary" type="button" data-note="idea">💡 Send as idea to try</button></div>`}
        ${t.notes.map((x) => `<div class="row" style="gap:.8rem;border-top:1px solid var(--line);padding:.6rem 0"><div style="flex:1 1 260px"><strong>${x.kind === "idea" ? "💡 Idea to try" : "🙏 Thank you"}</strong> <span class="muted">· ${esc(String(x.at).slice(0, 10))}</span><div style="white-space:pre-wrap">${esc(x.text)}</div></div><button class="btn small secondary" type="button" data-nd="${x.id}">Delete</button></div>`).join("")}
        <div data-pic style="margin-top:1.4rem"></div></details>`; }).join("")}`;
  view.querySelectorAll("[data-tf]").forEach((el) => {
    const t = d.teachers.find((x) => x.id === Number(el.dataset.tf)), again = async () => { BADGES.at = 0; await viewTeacherFeedback(t.id); refreshBadges().then(paintBadges).catch(() => {}); }, post = (a, json) => api("/api/admin/teacher-feedback/" + a, { json });
    el.querySelectorAll("[data-sh]").forEach((b) => b.onclick = () => { const f = t.feedback[Number(b.closest("[data-i]").dataset.i)], share = Number(b.dataset.sh);
      if (share === 1 && ((f.rating && f.rating <= 3) || t.students <= 2) && !confirm(f.rating && f.rating <= 3 ? "This came with a low rating. Share the comment with the teacher anyway? A thank-you or an idea in your own words may be kinder." : "This teacher has very few students, so they may guess who wrote it. Share it?")) return;
      guarded(b, async () => { await post("share", { kind: f.kind, id: f.id, person: f.person, share }); toast(share === 1 ? "Shared with the teacher." : "Kept private."); await again(); }); });
    el.querySelectorAll("[data-note]").forEach((b) => b.onclick = () => guarded(b, async () => { await post("note", { teacherId: t.id, kind: b.dataset.note, text: el.querySelector("textarea").value }); toast("Sent."); await again(); }));
    el.querySelectorAll("[data-nd]").forEach((b) => b.onclick = () => { if (confirm("Delete this note? The teacher won't see it any more.")) guarded(b, async () => { await post("note/delete", { id: Number(b.dataset.nd) }); await again(); }); });
    SATeacher.photoEditor(el.querySelector("[data-pic]"), { ...t, base: "/api/admin/teacher-feedback/" + t.id, done: again });
  });
}
