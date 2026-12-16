// Admin → Sessions: every upcoming class with its invite links — teacher, each student, admin — to copy, share or join.
const SES = { days: 7 };
async function viewSessions() {
  const v = $("#view"); v.innerHTML = '<p class="muted">Loading…</p>';
  let d; try { d = await api("/api/admin/sessions?days=" + SES.days); } catch (e) { v.innerHTML = `<h1>Sessions</h1><div class="card empty"><p>${esc(e.message)}</p></div>`; return; }
  const when = (s) => { const a = new Date(s.startAt), b = new Date(s.endAt);
    return a.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }) + " · " + a.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + " – " + b.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); };
  const live = (s) => Date.parse(s.startAt) - 15 * 60000 <= Date.now() && Date.now() <= Date.parse(s.endAt);
  const msg = (s, who, url) => `Satya Academy class: ${s.title}\n${when(s)} (your time zone may differ)\nJoin here${who ? " (" + who + ")" : ""}: ${url}`;
  const linkRow = (label, url, s, who, extra = "") => `<div class="row" style="gap:.4rem;flex-wrap:wrap;padding:.35rem 0">
      <span style="flex:1 1 200px"><b>${label}</b> <span class="muted" style="font-size:.8rem;word-break:break-all">${esc(url)}</span></span>
      <button class="btn secondary small" type="button" data-copy="${esc(url)}">Copy</button>
      <button class="btn secondary small" type="button" data-share="${esc(msg(s, who, url))}">Share</button>${extra}</div>`;
  v.innerHTML = `<div class="sectionhead" style="gap:1rem"><h1 style="margin:0">Sessions</h1><select id="ses-days" aria-label="Show" style="width:auto;max-width:220px">${[1, 7, 14, 31].map((n) => `<option value="${n}" ${n === SES.days ? "selected" : ""}>Next ${n === 1 ? "24 hours" : n + " days"}</option>`).join("")}</select></div>
    <p class="muted">Invite links for each class. <b>Teacher</b> and <b>Admin</b> links ask for that person's login. Each <b>student</b> link opens the class board as that student without logging in, so share it only with the student or their parent. <b>Demo</b> classes are included: their student link is the demo link for the parent.</p>
    ${d.sessions.length ? d.sessions.map((s) => `<div class="card" style="padding:.8rem 1rem">
      <div class="row" style="gap:.6rem;flex-wrap:wrap;align-items:center"><span style="flex:1 1 260px">${s.demo ? '<span class="chip warn">Demo</span> ' : ""}<strong>${esc(s.title)}</strong> ${live(s) ? '<span class="chip ok">Live now</span>' : ""}
        <div class="muted" style="font-size:.88rem">${esc(when(s))}${s.teacher ? " · " + esc(s.teacher) : ""}${s.links.students.length ? " · " + s.links.students.map((x) => esc(x.name)).join(", ") : ""}</div></span>
        <a class="btn small" href="${esc(s.links.admin)}" target="_blank" rel="noopener" title="Join this class as the admin (to monitor or help)">Join as admin ↗</a></div>
      <details style="margin-top:.4rem" ${s.demo ? "open" : ""}><summary class="muted" style="cursor:pointer">Invite links</summary>
        ${linkRow("👩‍🏫 Teacher", s.links.teacher, s, "teacher")}
        ${s.links.students.map((x) => linkRow("🎓 " + esc(x.name), x.url, s, x.name, s.demo && s.phone ? ` <a class="btn secondary small" target="_blank" rel="noopener" href="https://wa.me/${String(s.phone).replace(/[^\d]/g, "")}?text=${encodeURIComponent(msg(s, x.name, x.url))}">WhatsApp parent</a>` : "")).join("") || '<p class="muted" style="margin:.3rem 0">No student linked to this calendar.</p>'}
        ${linkRow("🛡 Admin", s.links.admin, s, "admin")}</details></div>`).join("")
      : '<div class="card empty"><p class="muted">No classes in this period.</p></div>'}`;
  $("#ses-days").onchange = () => { SES.days = Number($("#ses-days").value); viewSessions(); };
  v.querySelectorAll("[data-copy]").forEach((b) => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.copy); toast("Link copied."); } catch (e) { prompt("Copy this link:", b.dataset.copy); } });
  v.querySelectorAll("[data-share]").forEach((b) => b.onclick = async () => { const t = b.dataset.share;
    if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e.name === "AbortError") return; } }
    window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener"); });
}
