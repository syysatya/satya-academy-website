// Admin → Sessions: every upcoming class with its invite links — teacher, each student, admin — to copy, share or join.
// Two ways to look at it: the list with every link, and a calendar (week or month). Any upcoming class can be moved or cancelled.
const SES = { days: 7, view: (() => { try { return localStorage.getItem("sa-ses-view") || "list"; } catch (e) { return "list"; } })(), at: 0 };
const SES_VIEWS = [["list", "☰ List"], ["week", "🗓 Week"], ["month", "📅 Month"]];
const sesTabs = () => `<div class="ses-tabs" role="group" aria-label="View">${SES_VIEWS.map(([k, t]) => `<button class="btn small ${SES.view === k ? "" : "secondary"}" type="button" data-sesv="${k}" aria-pressed="${SES.view === k}">${t}</button>`).join("")}</div>`;
function sesBind(v) {
  v.querySelectorAll("[data-sesv]").forEach((b) => (b.onclick = () => { SES.view = b.dataset.sesv; try { localStorage.setItem("sa-ses-view", SES.view); } catch (e) { /* private window */ } viewSessions(); }));
  if ($("#ses-new")) $("#ses-new").onclick = () => QuickSession.open();
}
const sesTime = (x) => new Date(x).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
const sesDay = (x) => new Date(x).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
const sesCanEdit = (s) => !s.demo && Date.parse(s.startAt) > Date.now();
// A change on its way, a student's request waiting for an answer, or a change Google refused.
function sesChange(s) {
  const c = s.change; if (!c) return "";
  if (c.status === "approved") return `<span class="chip warn">${c.kind === "cancel" ? "Being cancelled" : `Moving to ${esc(sesDay(c.startAt))} ${esc(sesTime(c.startAt))}`} · Google updates within 15 min</span>`;
  if (c.status === "pending") return `<span class="chip warn">Student asked to ${c.kind === "cancel" ? "cancel" : `move to ${esc(sesDay(c.startAt))} ${esc(sesTime(c.startAt))}`}</span>`;
  return `<span class="chip bad">Not changed: ${esc(c.note || "Google Calendar refused it")}</span>`;
}
async function viewSessions() {
  if (!document.getElementById("ses-css")) { const x = document.createElement("style"); x.id = "ses-css"; x.textContent = SES_CSS; document.head.appendChild(x); }
  if (SES.view !== "list") return viewSessionCalendar();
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
  v.innerHTML = `<div class="sectionhead" style="gap:1rem"><h1 style="margin:0">Sessions</h1>${sesTabs()}<button class="btn" type="button" id="ses-new">＋ Create session${newDot("quick-session")}</button><select id="ses-days" aria-label="Show" style="width:auto;max-width:220px">${[1, 7, 14, 31].map((n) => `<option value="${n}" ${n === SES.days ? "selected" : ""}>Next ${n === 1 ? "24 hours" : n + " days"}</option>`).join("")}</select></div>
    <p class="muted">Invite links for each class. <b>Teacher</b> and <b>Admin</b> links ask for that person's login. <b>Share with student</b> makes the class message in the student's time zone, with a link that asks for their login; <b>Share with teacher</b> does the same in the teacher's time zone. Each copied <b>student</b> link opens the class board as that student without logging in, so share it only with the student or their parent. <b>Demo</b> classes are included: their student link is the demo link for the parent.</p>
    ${d.sessions.length ? d.sessions.map((s) => `<div class="card" style="padding:.8rem 1rem">
      <div style="display:flex;gap:.5rem;flex-wrap:wrap;align-items:center"><span style="flex:1 1 300px;min-width:0">${s.demo ? '<span class="chip warn">Demo</span> ' : ""}<strong>${esc(s.title)}</strong> ${live(s) ? '<span class="chip ok">Live now</span>' : ""} ${sesChange(s)}
        <div class="muted" style="font-size:.88rem">${esc(when(s))}${s.teacher ? " · " + esc(s.teacher) : ""}${s.links.students.length ? " · " + s.links.students.map((x) => esc(x.name)).join(", ") : ""}</div></span>
        ${s.links.students.length === 1 ? `<button class="btn secondary small" type="button" data-stu="${s.id}:${s.links.students[0].id}" title="A plain message with the class time in the student's time zone, for WhatsApp or email">Share with student</button>` : ""}
        ${s.teacher ? `<button class="btn secondary small" type="button" data-tea="${s.id}" title="The same message for ${esc(s.teacher)}, with the class time in the teacher's time zone">Share with teacher</button>` : ""}
        <a class="btn small" href="${esc(s.links.admin)}" target="_blank" rel="noopener" title="Join this class as the admin (to monitor or help)">Join as admin ↗</a>
        ${sesCanEdit(s) ? `<button class="btn secondary small" type="button" data-sedit="${s.id}" title="Change the time or cancel this class">✏️ Edit</button>` : ""}</div>
      <details style="margin-top:.4rem" ${s.demo ? "open" : ""}><summary class="muted" style="cursor:pointer">Invite links</summary>
        ${linkRow("👩‍🏫 Teacher", s.links.teacher, s, "teacher", "", s.teacher ? `data-tea="${s.id}"` : "")}
        ${s.links.students.map((x) => linkRow("🎓 " + esc(x.name), x.url, s, x.name, "", `data-stu="${s.id}:${x.id}"`)).join("") || '<p class="muted" style="margin:.3rem 0">No student in this session.</p>'}
        ${linkRow("🛡 Admin", s.links.admin, s, "admin")}</details></div>`).join("")
      : '<div class="card empty"><p class="muted">No classes in this period.</p></div>'}`;
  sesBind(v);
  v.querySelectorAll("[data-sedit]").forEach((b) => b.onclick = () => QuickSession.edit(d.sessions.find((x) => x.id === Number(b.dataset.sedit))));
  $("#ses-days").onchange = () => { SES.days = Number($("#ses-days").value); viewSessions(); };
  sesLinks(v, d);
}
// Copy and share buttons, in the list and in a class opened from the calendar.
function sesLinks(v, d) {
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

// ---------- Calendar ----------
const SES_CSS = `.ses-tabs{display:flex;gap:.35rem}.ses-nav{display:flex;align-items:center;gap:.5rem;flex-wrap:wrap;margin:.2rem 0 .8rem}.ses-nav h2{margin:0;flex:1 1 12rem;font-size:1.15rem}
.sectionhead>#ses-days{flex:0 0 auto}.ses-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--line);gap:1px}
.ses-cal .dn{background:var(--surface2);padding:.4rem;text-align:center;font-size:.78rem;font-weight:700;color:var(--muted)}.ses-d{background:var(--surface);min-height:6.6rem;padding:.35rem;min-width:0;display:flex;flex-direction:column;gap:.25rem}
.ses-cal.week .ses-d{min-height:22rem}.ses-d.out{opacity:.5}.ses-d>b{font-size:.8rem;color:var(--muted);align-self:flex-end;min-width:1.5rem;text-align:center;line-height:1.5rem}.ses-d.today>b{background:var(--btn);color:#fff;border-radius:999px}
.ses-e{display:block;width:100%;text-align:left;border:0;border-left:3px solid var(--btn);border-radius:6px;background:var(--chip);color:var(--ink);padding:.2rem .35rem;font:500 .76rem/1.3 Figtree,sans-serif;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.ses-e:hover,.ses-e:focus-visible{outline:2px solid var(--btn)}.ses-e strong{font-weight:700}.ses-e.demo{border-left-color:#e6a700}.ses-e.chg{border-left-color:var(--bad)}.ses-e.past{opacity:.6}.ses-cal.week .ses-e{white-space:normal;padding:.35rem}.ses-more{border:0;background:none;color:var(--muted);font-size:.75rem;text-align:left;cursor:pointer;padding:0 .3rem}
.ses-e small{display:none;color:var(--muted)}.ses-cal.week .ses-e small{display:block}
@media (max-width:760px){.ses-cal{grid-template-columns:1fr}.ses-cal .dn,.ses-d.none{display:none}.ses-d,.ses-cal.week .ses-d{min-height:0;padding:.6rem}.ses-d>b{align-self:flex-start}.ses-d.today>b{padding:0 .6rem}.ses-e{white-space:normal;padding:.5rem;font-size:.9rem}.ses-d>b .w{display:inline}}@media (min-width:761px){.ses-d>b .w{display:none}}`;
async function viewSessionCalendar() {
  const v = $("#view"), week = SES.view === "week", mid = (x, n = 0) => new Date(x.getFullYear(), x.getMonth(), x.getDate() + n), today = mid(new Date());
  const at = SES.at ? new Date(SES.at) : today, base = week ? at : new Date(at.getFullYear(), at.getMonth(), 1), from = mid(base, -((base.getDay() + 6) % 7)); // weeks start on Monday
  const len = week ? 7 : Math.ceil((((base.getDay() + 6) % 7) + new Date(base.getFullYear(), base.getMonth() + 1, 0).getDate()) / 7) * 7, to = mid(from, len);
  const title = week ? `${from.toLocaleDateString(undefined, { day: "numeric", month: "short" })} – ${mid(from, 6).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}` : base.toLocaleDateString(undefined, { month: "long", year: "numeric" });
  const load = SES.load = (SES.load || 0) + 1;
  if (!v.querySelector(".ses-nav")) v.innerHTML = '<p class="muted">Loading…</p>';
  let d; try { d = await api(`/api/admin/sessions?from=${encodeURIComponent(from.toISOString())}&to=${encodeURIComponent(to.toISOString())}`); } catch (e) { v.innerHTML = `<h1>Sessions</h1>${sesTabs()}<div class="card empty"><p>${esc(e.message)}</p></div>`; return sesBind(v); }
  if (load !== SES.load || SES.view === "list") return; // moved on while it was loading
  const by = new Map(); for (const s of d.sessions) { const k = mid(new Date(s.startAt)).getTime(); by.set(k, (by.get(k) || []).concat(s)); }
  const ev = (s) => { const who = s.links.students.map((x) => x.name).join(", ") || s.title;
    return `<button type="button" class="ses-e ${s.demo ? "demo" : ""} ${s.change ? "chg" : ""} ${Date.parse(s.endAt) < Date.now() ? "past" : ""}" data-ev="${s.id}" title="${esc(`${sesTime(s.startAt)} ${s.title}${s.teacher ? " · " + s.teacher : ""}`)}"><strong>${esc(sesTime(s.startAt))}</strong> ${s.demo ? "Demo · " : ""}${esc(who)}${s.teacher ? `<small>${esc(s.teacher)}</small>` : ""}</button>`; };
  const cells = Array.from({ length: len }, (_, i) => { const x = mid(from, i), L = by.get(x.getTime()) || [], max = week ? 99 : 4, cut = L.length > max && !SES.open?.has(x.getTime());
    return `<div class="ses-d ${!week && x.getMonth() !== base.getMonth() ? "out" : ""} ${x.getTime() === today.getTime() ? "today" : ""} ${L.length ? "" : "none"}"><b><span class="w">${esc(x.toLocaleDateString(undefined, { weekday: "short" }))} </span>${x.getDate()}</b>${(cut ? L.slice(0, max - 1) : L).map(ev).join("")}${cut ? `<button type="button" class="ses-more" data-more="${x.getTime()}">+ ${L.length - max + 1} more</button>` : ""}</div>`; }).join("");
  v.innerHTML = `<div class="sectionhead" style="gap:1rem"><h1 style="margin:0">Sessions</h1>${sesTabs()}<button class="btn" type="button" id="ses-new">＋ Create session</button></div>
    <div class="ses-nav"><button class="btn secondary small" type="button" data-go="-1" aria-label="Previous ${SES.view}">←</button><button class="btn secondary small" type="button" data-go="0">Today</button><button class="btn secondary small" type="button" data-go="1" aria-label="Next ${SES.view}">→</button>
      <h2 aria-live="polite">${esc(title)}</h2><span class="muted" style="font-size:.85rem">${d.sessions.length} class${d.sessions.length === 1 ? "" : "es"} · your time</span></div>
    <div class="ses-cal ${SES.view}">${Array.from({ length: 7 }, (_, i) => `<div class="dn">${esc(mid(from, i).toLocaleDateString(undefined, { weekday: "short" }))}</div>`).join("")}${cells}</div>
    ${d.sessions.length ? '<p class="muted" style="font-size:.88rem">Press a class to see its links, change the time or cancel it.</p>' : '<p class="muted">No classes in this period.</p>'}`;
  sesBind(v);
  v.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => { const n = Number(b.dataset.go); SES.open = null; SES.at = !n ? 0 : (week ? mid(from, n * 7) : new Date(base.getFullYear(), base.getMonth() + n, 1)).getTime(); viewSessions(); }));
  v.querySelectorAll("[data-more]").forEach((b) => (b.onclick = () => { (SES.open ||= new Set()).add(Number(b.dataset.more)); viewSessions(); }));
  v.querySelectorAll("[data-ev]").forEach((b) => (b.onclick = () => sesOpen(d.sessions.find((s) => s.id === Number(b.dataset.ev)), d)));
}
// One class from the calendar: who, when, links and Edit.
function sesOpen(s, d) {
  const dlg = document.createElement("dialog"); dlg.className = "card"; dlg.style.cssText = "margin:auto;max-width:560px;width:calc(100vw - 2rem)";
  const copy = (t, url) => `<button class="btn secondary small" type="button" data-copy="${esc(url)}">Copy ${t} link</button>`;
  dlg.innerHTML = `<h2 style="margin-top:0">${esc(s.title)}</h2><p style="margin:0">${esc(sesDay(s.startAt))} · ${esc(sesTime(s.startAt))} – ${esc(sesTime(s.endAt))}</p>
    <p class="muted" style="margin:.2rem 0 .6rem">${s.teacher ? `Teacher: ${esc(s.teacher)}` : "Teacher: you"}${s.links.students.length ? ` · ${s.links.students.map((x) => esc(x.name)).join(", ")}` : ""}</p>${sesChange(s) ? `<p>${sesChange(s)}</p>` : ""}
    <div style="display:flex;flex-wrap:wrap;gap:.4rem">${s.links.students.map((x) => `<button class="btn secondary small" type="button" data-stu="${s.id}:${x.id}">Share with ${esc(x.name)}</button>`).join("")}${s.teacher ? `<button class="btn secondary small" type="button" data-tea="${s.id}">Share with teacher</button>` : ""}${copy("teacher", s.links.teacher)}${s.links.students.map((x) => copy(esc(x.name) + "'s", x.url)).join("")}</div>
    ${s.demo ? '<p class="muted" style="margin:.7rem 0 0">To move or cancel a demo, open Trial requests.</p>' : ""}
    <div class="actions"><a class="btn" href="${esc(s.links.admin)}" target="_blank" rel="noopener">Join as admin ↗</a>${sesCanEdit(s) ? '<button class="btn secondary" type="button" data-e>✏️ Edit time or cancel</button>' : ""}<button class="btn secondary" type="button" data-x>Close</button></div>`;
  document.body.appendChild(dlg); dlg.addEventListener("close", () => dlg.remove()); dlg.showModal(); sesLinks(dlg, d);
  dlg.querySelectorAll("[data-stu],[data-tea]").forEach((b) => b.addEventListener("click", () => dlg.close()));
  dlg.querySelector("[data-x]").onclick = () => dlg.close();
  const e = dlg.querySelector("[data-e]"); if (e) e.onclick = () => { dlg.close(); QuickSession.edit(s); };
}
