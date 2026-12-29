// Admin → Sessions: every upcoming class with its invite links — teacher, each student, admin — to copy, share or join.
const SES = { days: 7 };
async function viewSessions() {
  const v = $("#view"); v.innerHTML = '<p class="muted">Loading…</p>';
  let d; try { d = await api("/api/admin/sessions?days=" + SES.days); } catch (e) { v.innerHTML = `<h1>Sessions</h1><div class="card empty"><p>${esc(e.message)}</p></div>`; return; }
  const when = (s) => { const a = new Date(s.startAt), b = new Date(s.endAt);
    return a.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" }) + " · " + a.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) + " – " + b.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); };
  const live = (s) => Date.parse(s.startAt) - 15 * 60000 <= Date.now() && Date.now() <= Date.parse(s.endAt);
  const msg = (s, who, url) => `Satya Academy class: ${s.title}\n${when(s)} (your time zone may differ)\nJoin here${who ? " (" + who + ")" : ""}: ${url}`;
  const linkRow = (label, url, s, who, extra = "", stu = "") => `<div class="row" style="gap:.4rem;flex-wrap:wrap;padding:.35rem 0">
      <span style="flex:1 1 200px"><b>${label}</b> <span class="muted" style="font-size:.8rem;word-break:break-all">${esc(url)}</span></span>
      <button class="btn secondary small" type="button" data-copy="${esc(url)}">Copy</button>
      <button class="btn secondary small" type="button" ${stu || `data-share="${esc(msg(s, who, url))}"`}>${stu ? "Share class" : "Share"}</button>${extra}</div>`;
  v.innerHTML = `<div class="sectionhead" style="gap:1rem"><h1 style="margin:0">Sessions</h1><button class="btn" type="button" id="ses-new">＋ Create session${newDot("quick-session")}</button><select id="ses-days" aria-label="Show" style="width:auto;max-width:220px">${[1, 7, 14, 31].map((n) => `<option value="${n}" ${n === SES.days ? "selected" : ""}>Next ${n === 1 ? "24 hours" : n + " days"}</option>`).join("")}</select></div>
    <p class="muted">Invite links for each class. <b>Teacher</b> and <b>Admin</b> links ask for that person's login. <b>Share with student</b> makes the class message in the student's time zone, with a link that asks for their login; <b>Share with teacher</b> does the same in the teacher's time zone. Each copied <b>student</b> link opens the class board as that student without logging in, so share it only with the student or their parent. <b>Demo</b> classes are included: their student link is the demo link for the parent.</p>
    ${d.sessions.length ? d.sessions.map((s) => `<div class="card" style="padding:.8rem 1rem">
      <div class="row" style="gap:.6rem;flex-wrap:wrap;align-items:center"><span style="flex:1 1 260px">${s.demo ? '<span class="chip warn">Demo</span> ' : ""}<strong>${esc(s.title)}</strong> ${live(s) ? '<span class="chip ok">Live now</span>' : ""}
        <div class="muted" style="font-size:.88rem">${esc(when(s))}${s.teacher ? " · " + esc(s.teacher) : ""}${s.links.students.length ? " · " + s.links.students.map((x) => esc(x.name)).join(", ") : ""}</div></span>
        ${s.links.students.length === 1 ? `<button class="btn secondary small" type="button" data-stu="${s.id}:${s.links.students[0].id}" title="A plain message with the class time in the student's time zone, for WhatsApp or email">Share with student</button>` : ""}
        ${s.teacher ? `<button class="btn secondary small" type="button" data-tea="${s.id}" title="The same message for ${esc(s.teacher)}, with the class time in the teacher's time zone">Share with teacher</button>` : ""}
        <a class="btn small" href="${esc(s.links.admin)}" target="_blank" rel="noopener" title="Join this class as the admin (to monitor or help)">Join as admin ↗</a>
        ${s.site ? `<button class="btn small danger" type="button" data-qcancel="${s.id}">Cancel</button>` : ""}</div>
      <details style="margin-top:.4rem" ${s.demo ? "open" : ""}><summary class="muted" style="cursor:pointer">Invite links</summary>
        ${linkRow("👩‍🏫 Teacher", s.links.teacher, s, "teacher", "", s.teacher ? `data-tea="${s.id}"` : "")}
        ${s.links.students.map((x) => linkRow("🎓 " + esc(x.name), x.url, s, x.name, "", `data-stu="${s.id}:${x.id}"`)).join("") || '<p class="muted" style="margin:.3rem 0">No student in this session.</p>'}
        ${linkRow("🛡 Admin", s.links.admin, s, "admin")}</details></div>`).join("")
      : '<div class="card empty"><p class="muted">No classes in this period.</p></div>'}`;
  $("#ses-new").onclick = () => QuickSession.open();
  v.querySelectorAll("[data-qcancel]").forEach((b) => b.onclick = () => QuickSession.cancel(d.sessions.find((x) => x.id === Number(b.dataset.qcancel))));
  $("#ses-days").onchange = () => { SES.days = Number($("#ses-days").value); viewSessions(); };
  v.querySelectorAll("[data-copy]").forEach((b) => b.onclick = async () => { try { await navigator.clipboard.writeText(b.dataset.copy); toast("Link copied."); } catch (e) { prompt("Copy this link:", b.dataset.copy); } });
  v.querySelectorAll("[data-stu]").forEach((b) => b.onclick = () => { const [sid, uid] = b.dataset.stu.split(":").map(Number), s = d.sessions.find((x) => x.id === sid), x = s.links.students.find((y) => y.id === uid);
    ClassShare.open({ name: s.demo ? s.title.replace(/^Demo – /, "Free demo class - ") : (!s.site && s.calendar) || s.title, names: s.demo ? "" : `${s.title} ${s.calendar || ""}`, startAt: s.startAt, endAt: s.endAt, studentTz: x.tz, key: s.demo ? "demo" + s.id : x.id, phone: s.phone,
      url: s.demo ? x.url : `${location.origin}/class/${s.id}`, noLogin: !!s.demo }); });
  v.querySelectorAll("[data-tea]").forEach((b) => b.onclick = () => { const s = d.sessions.find((x) => x.id === Number(b.dataset.tea));
    ClassShare.open({ who: "teacher", name: s.demo ? s.title.replace(/^Demo – /, "Free demo class - ") : (!s.site && s.calendar) || s.title, names: "", startAt: s.startAt, endAt: s.endAt, studentTz: s.teacherTz, key: "teacher" + s.teacherId, url: s.links.teacher }); });
  v.querySelectorAll("[data-share]").forEach((b) => b.onclick = async () => { const t = b.dataset.share;
    if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { if (e.name === "AbortError") return; } }
    window.open("https://wa.me/?text=" + encodeURIComponent(t), "_blank", "noopener"); });
}
