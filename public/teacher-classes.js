// Teacher dashboard → Classes tab: connect Google Calendar, link calendars to students, mark no-shows.
// The class times come from Google Calendar through a small Google Apps Script (CLASS_SYNC_SCRIPT below).

const CLASS_SYNC_SCRIPT = `// Satya Academy – Google Calendar sync.
// Reads your Google Calendars (read-only) and sends the classes of the calendars you linked
// to students in the teacher dashboard to your website. Runs every 15 minutes after you run "setup" once.
const SITE = "__SITE__";
const SYNC_KEY = "__KEY__";

// Run this ONE time: it starts the 15-minute timer and does the first sync.
function setup() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "syncClasses") ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger("syncClasses").timeBased().everyMinutes(15).create();
  syncClasses();
}

function syncClasses() {
  var calendars = [], pageToken = "";
  do {
    var list = gcal_("users/me/calendarList?maxResults=250&showHidden=true" + (pageToken ? "&pageToken=" + encodeURIComponent(pageToken) : ""));
    (list.items || []).forEach(function (c) {
      if (/#(holiday|contacts|weeknum)@/.test(c.id)) return;
      calendars.push({ id: c.id, name: c.summaryOverride || c.summary || c.id, timeZone: c.timeZone || "" });
    });
    pageToken = list.nextPageToken || "";
  } while (pageToken);

  var plan = post_("/api/calendar-sync/calendars", { calendars: calendars });
  (plan.wanted || []).forEach(function (id) {
    var events = [], pt = "";
    do {
      var r = gcal_("calendars/" + encodeURIComponent(id) + "/events?singleEvents=true&showDeleted=true&maxResults=2500" +
        "&timeMin=" + encodeURIComponent(plan.from) + "&timeMax=" + encodeURIComponent(plan.to) +
        "&fields=" + encodeURIComponent("nextPageToken,items(id,status,summary,start,end,originalStartTime)") +
        (pt ? "&pageToken=" + encodeURIComponent(pt) : ""));
      (r.items || []).forEach(function (e) {
        events.push({
          id: e.id, status: e.status, title: e.summary || "",
          start: (e.start && e.start.dateTime) || "", end: (e.end && e.end.dateTime) || "",
          originalStart: (e.originalStartTime && e.originalStartTime.dateTime) || ""
        });
      });
      pt = r.nextPageToken || "";
    } while (pt);
    post_("/api/calendar-sync/events", { calendarId: id, from: plan.from, to: plan.to, events: events });
  });
  Logger.log("Synced " + (plan.wanted || []).length + " linked calendar(s).");
}

function gcal_(path) {
  var res = UrlFetchApp.fetch("https://www.googleapis.com/calendar/v3/" + path, {
    headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() }, muteHttpExceptions: true
  });
  if (res.getResponseCode() !== 200) throw new Error("Google Calendar error " + res.getResponseCode() + ": " + res.getContentText().slice(0, 300));
  return JSON.parse(res.getContentText());
}

function post_(path, body) {
  var res = UrlFetchApp.fetch(SITE + path, {
    method: "post", contentType: "application/json", payload: JSON.stringify(body),
    headers: { Authorization: "Bearer " + SYNC_KEY }, muteHttpExceptions: true
  });
  if (res.getResponseCode() !== 200) throw new Error("Website error " + res.getResponseCode() + ": " + res.getContentText().slice(0, 300));
  return JSON.parse(res.getContentText());
}
`;

const CLASS_SYNC_MANIFEST = `{
  "timeZone": "Asia/Kolkata",
  "runtimeVersion": "V8",
  "exceptionLogging": "STACKDRIVER",
  "oauthScopes": [
    "https://www.googleapis.com/auth/calendar.readonly",
    "https://www.googleapis.com/auth/script.external_request",
    "https://www.googleapis.com/auth/script.scriptapp"
  ]
}`;

const CL = { student: "", back: 14, ahead: 7, editing: null, script: null };

function classWhen(c) {
  const s = new Date(c.startAt), e = new Date(c.endAt);
  const day = s.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
  const t = (d) => d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
  return `${day}, ${t(s)} – ${t(e)}`;
}
function classChip(status) {
  return ({
    upcoming: '<span class="chip">Upcoming</span>', live: '<span class="chip ok">Happening now</span>',
    completed: '<span class="chip ok">Completed</span>', cancelled: '<span class="chip warn">Cancelled</span>',
    expired: '<span class="chip bad">Expired · no-show</span>',
  })[status] || "";
}
function agoText(iso) {
  if (!iso) return "never";
  const min = Math.round((Date.now() - Date.parse(iso)) / 60000);
  return min < 1 ? "just now" : min < 60 ? min + " min ago" : min < 1440 ? Math.round(min / 60) + " h ago" : Math.round(min / 1440) + " days ago";
}
function suggestStudents(cal, students) {
  const words = String(cal.name).toLowerCase().split(/[^a-z]+/).filter((w) => w.length >= 3);
  return students.filter((s) => { const f = String(s.displayName).toLowerCase().split(/\s+/)[0]; return f.length >= 3 && words.includes(f); });
}

async function viewClasses() {
  const [ov, list] = await Promise.all([
    api("/api/admin/classes/overview"),
    api(`/api/admin/classes?back=${CL.back}&ahead=${CL.ahead}${CL.student ? "&student=" + CL.student : ""}`),
  ]);
  const byId = new Map(ov.students.map((s) => [s.id, s]));
  const active = ov.calendars.filter((c) => !c.ignored), ignored = ov.calendars.filter((c) => c.ignored);
  const linkedCount = active.filter((c) => c.studentIds.length).length;

  const steps = `<ol class="steps">
    <li>Click <b>Create sync key &amp; script</b> below and copy the script.</li>
    <li>Open <a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener">script.google.com → New project</a> (signed in as your teaching Google account). Name it “Satya Academy calendar sync”.</li>
    <li>Delete what is in the editor, paste the script, and press <b>Save</b> (💾).</li>
    <li>Click <b>⚙ Project Settings</b> (left side) → tick <b>Show "appsscript.json" manifest file</b>. Go back to <b>Editor</b>, open <code>appsscript.json</code>, replace everything with the second box below, and Save.</li>
    <li>On the left, click <b>+</b> next to <b>Services</b> → choose <b>Google Calendar API</b> → <b>Add</b>. (This switches the Calendar API on for the script.)</li>
    <li>Back in <code>Code.gs</code>, choose <b>setup</b> in the function list at the top and press <b>Run</b>. Google asks for permission: <b>Review permissions</b> → your account → <b>Advanced</b> → <b>Go to … (unsafe)</b> → <b>Allow</b>. (Google shows this for any script you write yourself; it only gets read-only access to your calendars.)</li>
    <li>Come back here and reload. Your calendars appear under <b>Link calendars to students</b>. After linking, classes arrive within 15 minutes.</li></ol>`;

  const scriptBox = CL.script ? `<div class="card" style="background:var(--surface2)"><p><b>Script (Code.gs)</b> — contains your private sync key, don't share it.</p>
      <textarea id="cl-script" rows="8" readonly style="font-family:monospace;font-size:.8rem">${esc(CL.script)}</textarea>
      <div class="actions"><button class="btn small" type="button" data-copy="cl-script">Copy script</button></div>
      <p><b>appsscript.json</b></p><textarea id="cl-manifest" rows="6" readonly style="font-family:monospace;font-size:.8rem">${esc(CLASS_SYNC_MANIFEST)}</textarea>
      <div class="actions"><button class="btn small secondary" type="button" data-copy="cl-manifest">Copy manifest</button></div></div>` : "";

  const calRow = (c) => {
    const names = c.studentIds.map((id) => byId.get(id)).filter(Boolean).map((s) => `<span class="chip">${esc(s.displayName)}</span>`).join(" ");
    const sug = !c.studentIds.length && !c.ignored ? suggestStudents(c, ov.students) : [];
    if (CL.editing === c.id) {
      return `<tr><td colspan="3"><form id="cl-edit"><p style="margin-top:0"><b>${esc(c.name)}</b></p>
        <p class="hint">Tick every student who attends classes on this calendar (more than one for a group class).</p>
        <div class="checkgrid">${ov.students.map((s) => `<label class="check"><input type="checkbox" value="${s.id}" ${c.studentIds.includes(s.id) ? "checked" : ""}> ${esc(s.displayName)}${s.active ? "" : " (switched off)"}</label>`).join("") || '<span class="muted">Add students first (Students tab).</span>'}</div>
        <label class="check" style="margin-top:.6rem"><input type="checkbox" id="cl-ign" ${c.ignored ? "checked" : ""}> Ignore this calendar (not my Satya Academy classes, e.g. Codeyoung or personal)</label>
        <div class="actions"><button class="btn small" type="submit">Save</button><button class="btn small secondary" type="button" id="cl-cancel">Cancel</button></div></form></td></tr>`;
    }
    return `<tr><td>${esc(c.name)}<div class="hint">${c.lastSyncedAt ? "Classes synced " + agoText(c.lastSyncedAt.replace(" ", "T") + "Z") : c.studentIds.length ? "Waiting for the next sync" : ""}</div></td>
      <td>${names || (sug.length ? `<span class="muted">Suggested:</span> ${sug.map((s) => `<button class="btn small secondary" type="button" data-quick="${esc(c.id)}" data-sid="${s.id}">Link ${esc(s.displayName)}</button>`).join(" ")}` : '<span class="muted">Not linked</span>')}</td>
      <td><button class="btn small secondary" type="button" data-edit="${esc(c.id)}">${c.ignored ? "Use this calendar" : "Change"}</button></td></tr>`;
  };

  const counts = { upcoming: 0, live: 0, completed: 0, cancelled: 0, expired: 0 };
  list.classes.forEach((c) => { if (!c.hidden) counts[c.status]++; });
  const markBtns = (c) => {
    const past = c.status !== "upcoming";
    const b = (mark, label, cls) => `<button class="btn small ${c.mark === mark ? "" : "secondary"} ${cls || ""}" type="button" data-mark="${mark}" data-sess="${c.id}" data-uid="${c.studentId}" aria-pressed="${c.mark === mark}">${label}</button>`;
    if (c.hidden) return `<button class="btn small secondary" type="button" data-hide="${c.id}" data-on="0">Show again</button>`;
    return `<div class="actions" style="margin:0">${past ? b("present", "Present") + b("no_show", "No-show") : ""}${b("cancelled", "Cancelled")}${c.mark ? b("", "Clear") : ""}<button class="btn small danger" type="button" data-hide="${c.id}" data-on="1" title="Created by mistake: remove it from every student's dashboard">Hide</button></div>`;
  };

  $("#view").innerHTML = `<h1>Classes</h1>
  <div class="card"><h2 style="margin-top:0">Google Calendar</h2>
    <p>${ov.connected ? (ov.lastSyncAt ? `✅ Connected. Last sync ${esc(agoText(ov.lastSyncAt))}.` : "🔑 Sync key created. Waiting for the first sync from Google — finish the steps below.") : "Not connected yet. Follow these steps once (about 5 minutes)."}</p>
    <details ${ov.connected && ov.lastSyncAt ? "" : "open"}><summary>Setup steps</summary>${steps}</details>
    <div class="actions"><button class="btn ${ov.connected ? "secondary" : ""}" type="button" id="cl-key">${ov.connected ? "Create a new sync key & script" : "Create sync key & script"}</button></div>
    ${scriptBox}</div>

  <div class="card tablewrap"><h2 style="margin-top:0">Link calendars to students</h2>
    <p class="hint">Only linked calendars are read. Calendars you don't link (Codeyoung, personal…) are never shown to students. ${linkedCount} of ${active.length} calendars linked.</p>
    ${active.length ? `<table><thead><tr><th>Google calendar</th><th>Students</th><th></th></tr></thead><tbody>${active.map(calRow).join("")}</tbody></table>` : '<p class="muted">No calendars yet. They appear after the script runs for the first time.</p>'}
    ${ignored.length ? `<details style="margin-top:.8rem"><summary>Ignored calendars (${ignored.length})</summary><table><tbody>${ignored.map(calRow).join("")}</tbody></table></details>` : ""}</div>

  <div class="card tablewrap"><h2 style="margin-top:0">Classes and attendance</h2>
    <div class="row"><div><label for="cl-stu">Student</label><select id="cl-stu"><option value="">All students</option>${ov.students.map((s) => `<option value="${s.id}" ${String(s.id) === CL.student ? "selected" : ""}>${esc(s.displayName)}</option>`).join("")}</select></div>
    <div><label for="cl-back">Show past</label><select id="cl-back">${[7, 14, 30, 90, 180].map((n) => `<option value="${n}" ${n === CL.back ? "selected" : ""}>${n} days</option>`).join("")}</select></div>
    <div><label for="cl-ahead">Show coming</label><select id="cl-ahead">${[1, 7, 14, 30, 60, 90, 180].map((n) => `<option value="${n}" ${n === CL.ahead ? "selected" : ""}>${n} days</option>`).join("")}</select></div></div>
    <p class="hint">A past class counts as <b>Completed</b> unless you mark it <b>No-show</b> (shown to the student as Expired) or <b>Cancelled</b>. Deleting one class of a repeating series in Google Calendar shows it as Cancelled; deleting a one-time event removes it. <b>Hide</b> removes a class created by mistake from the students' dashboards.</p>
    <p>${classChip("upcoming")} ${counts.upcoming + counts.live} &nbsp; ${classChip("completed")} ${counts.completed} &nbsp; ${classChip("cancelled")} ${counts.cancelled} &nbsp; ${classChip("expired")} ${counts.expired}</p>
    ${list.classes.length ? `<table><thead><tr><th>When (your time)</th><th>Student</th><th>Class</th><th>Status</th><th>Mark</th></tr></thead><tbody>
    ${list.classes.map((c) => `<tr><td style="white-space:nowrap">${esc(classWhen(c))}${c.rescheduledFrom ? `<div class="hint">Moved from ${esc(classWhen({ startAt: c.rescheduledFrom, endAt: c.rescheduledFrom }).split(" – ")[0])}</div>` : ""}</td>
      <td>${esc(c.studentName)}</td><td>${esc(c.title)}</td><td>${c.hidden ? '<span class="chip">Hidden</span>' : classChip(c.status)}</td><td>${markBtns(c)}</td></tr>`).join("")}</tbody></table>`
      : '<p class="muted">No classes in these dates. Link calendars above, then wait for the next sync.</p>'}</div>`;

  $("#cl-key").addEventListener("click", () => guarded($("#cl-key"), async () => {
    if (ov.connected && !confirm("Create a new key? The script you already set up in Google will stop working until you paste the new script into it.")) return;
    const { key, site } = await api("/api/admin/classes/sync-key", { json: {} });
    CL.script = CLASS_SYNC_SCRIPT.replace("__SITE__", site).replace("__KEY__", key);
    await viewClasses();
    const box = $("#cl-script"); if (box) box.scrollIntoView({ block: "center" });
  }));
  document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
    const ta = $("#" + b.dataset.copy);
    try { await navigator.clipboard.writeText(ta.value); } catch (e) { ta.select(); document.execCommand("copy"); }
    toast("Copied");
  }));
  document.querySelectorAll("[data-edit]").forEach((b) => b.addEventListener("click", () => { CL.editing = b.dataset.edit; viewClasses(); }));
  document.querySelectorAll("[data-quick]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    await api("/api/admin/classes/calendar", { json: { calendarId: b.dataset.quick, studentIds: [Number(b.dataset.sid)], ignored: false } });
    toast("Linked"); await viewClasses();
  })));
  const edit = $("#cl-edit");
  if (edit) {
    $("#cl-cancel").addEventListener("click", () => { CL.editing = null; viewClasses(); });
    edit.addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
      const ids = [...edit.querySelectorAll(".checkgrid input:checked")].map((i) => Number(i.value));
      await api("/api/admin/classes/calendar", { json: { calendarId: CL.editing, studentIds: ids, ignored: $("#cl-ign").checked } });
      CL.editing = null; toast("Saved"); await viewClasses();
    }); });
  }
  $("#cl-stu").addEventListener("change", (e) => { CL.student = e.target.value; viewClasses(); });
  $("#cl-back").addEventListener("change", (e) => { CL.back = Number(e.target.value); viewClasses(); });
  $("#cl-ahead").addEventListener("change", (e) => { CL.ahead = Number(e.target.value); viewClasses(); });
  document.querySelectorAll("[data-hide]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    if (b.dataset.on === "1" && !confirm("Hide this class from every student on this calendar? You can show it again later.")) return;
    await api("/api/admin/classes/" + b.dataset.hide + "/hide", { json: { hidden: b.dataset.on === "1" } });
    await viewClasses();
  })));
  document.querySelectorAll("[data-mark]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    const mark = b.getAttribute("aria-pressed") === "true" ? "" : b.dataset.mark;
    await api("/api/admin/classes/" + b.dataset.sess + "/mark", { json: { userId: Number(b.dataset.uid), mark } });
    await viewClasses();
  })));
}
