// Teacher dashboard → Classes tab: connect Google Calendar, link calendars to students, mark no-shows.
// The class times come from Google Calendar through a small Google Apps Script (CLASS_SYNC_SCRIPT below).

const CLASS_SYNC_SCRIPT = `// Satya Academy – Google Calendar sync and Drive backup (version 5).
// Every 15 minutes, after you run "setup" once:
//  - sends the classes of the calendars you linked to students in the teacher dashboard to your website
//  - sends your busy times (start and end only, no titles) so students only see free times when they ask to change a class
//  - moves a class in Google Calendar after YOU approve a student's change request in the teacher dashboard
//  - creates a make-up or extra class after YOU approve a student's booking
// Every night at about 2 am (India time):
//  - saves a backup of the website's database to the Drive folder "Satya Academy Backups" (keeps the last 30 days)
//  - copies newly uploaded files (worksheets, notes, homework) into "Satya Academy Backups/Files"
const SITE = "__SITE__";
const SYNC_KEY = "__KEY__";
// "all" = Google emails the new time to guests invited to the event (students/parents). Use "none" for no emails.
const SEND_UPDATES = "all";

// Run this ONE time: it starts the 15-minute timer and does the first sync.
function setup() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "syncClasses") ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger("syncClasses").timeBased().everyMinutes(15).create();
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "backupDaily") ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger("backupDaily").timeBased().everyDays(1).atHour(2).inTimezone("Asia/Kolkata").create();
  syncClasses();
}

// Nightly backup to Google Drive. You can also run it by hand to test.
const BACKUP_KEEP = 30;
function backupDaily() {
  var root = folder_(DriveApp.getRootFolder(), "Satya Academy Backups"), filesDir = folder_(root, "Files");
  var head = { headers: { Authorization: "Bearer " + SYNC_KEY }, muteHttpExceptions: true };
  var res = UrlFetchApp.fetch(SITE + "/api/calendar-sync/backup", head);
  if (res.getResponseCode() !== 200) throw new Error("Backup error " + res.getResponseCode() + ": " + res.getContentText().slice(0, 200));
  var name = "database-" + Utilities.formatDate(new Date(), "Asia/Kolkata", "yyyy-MM-dd") + ".json";
  var same = root.getFilesByName(name); while (same.hasNext()) same.next().setTrashed(true);
  root.createFile(name, res.getContentText(), "application/json");
  var list = [], it = root.getFiles();
  while (it.hasNext()) { var f = it.next(); if (/^database-[0-9-]+[.]json$/.test(f.getName())) list.push(f); }
  list.sort(function (a, b) { return a.getName() < b.getName() ? 1 : -1; });
  list.slice(BACKUP_KEEP).forEach(function (old) { old.setTrashed(true); });
  var props = PropertiesService.getScriptProperties(), since = props.getProperty("filesSince") || "1970-01-01T00:00:00Z";
  var got = JSON.parse(UrlFetchApp.fetch(SITE + "/api/calendar-sync/backup/files?since=" + encodeURIComponent(since), head).getContentText());
  (got.files || []).forEach(function (file) {
    var r = UrlFetchApp.fetch(SITE + "/api/calendar-sync/backup/file?key=" + encodeURIComponent(file.key), head);
    if (r.getResponseCode() === 200) { filesDir.createFile(r.getBlob().setName(file.key.split("/").join("_"))); since = file.uploaded; }
  });
  props.setProperty("filesSince", since);
}
function folder_(parent, name) { var it = parent.getFoldersByName(name); return it.hasNext() ? it.next() : parent.createFolder(name); }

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

  var plan = post_("/api/calendar-sync/calendars", { calendars: calendars, version: 4 });
  var availability = plan.availability || [];

  // 1. Carry out class changes you approved.
  try { applyMoves_(availability); } catch (e) { Logger.log("Moving classes failed: " + e); }
  try { applyCreates_(availability); } catch (e) { Logger.log("Creating booked classes failed: " + e); }

  // 2. Busy times for students' "change class" choices.
  if (plan.busyFrom) {
    var blocks = [];
    availability.forEach(function (id) {
      try { blocks = blocks.concat(busyBlocks_(id, plan.busyFrom, plan.busyTo, "")); }
      catch (e) { Logger.log("Could not read busy times of " + id + ": " + e); }
    });
    post_("/api/calendar-sync/busy", { from: plan.busyFrom, to: plan.busyTo, blocks: blocks });
  }

  // 3. Classes of the linked calendars.
  (plan.wanted || []).forEach(function (id) {
    var events = [], pt = "";
    do {
      var r = gcal_("calendars/" + encodeURIComponent(id) + "/events?singleEvents=true&showDeleted=true&maxResults=2500" +
        "&timeMin=" + encodeURIComponent(plan.from) + "&timeMax=" + encodeURIComponent(plan.to) +
        "&fields=" + encodeURIComponent("nextPageToken,items(id,status,summary,start,end,originalStartTime,recurringEventId,updated,hangoutLink,conferenceData(entryPoints(entryPointType,uri)))") +
        (pt ? "&pageToken=" + encodeURIComponent(pt) : ""));
      (r.items || []).forEach(function (e) {
        events.push({
          id: e.id, status: e.status, title: e.summary || "",
          start: (e.start && e.start.dateTime) || "", end: (e.end && e.end.dateTime) || "",
          originalStart: (e.originalStartTime && e.originalStartTime.dateTime) || "",
          recurringEventId: e.recurringEventId || "", updated: e.updated || "",
          meetUrl: e.hangoutLink || (((e.conferenceData || {}).entryPoints || []).filter(function (x) { return x.entryPointType === "video"; })[0] || {}).uri || ""
        });
      });
      pt = r.nextPageToken || "";
    } while (pt);
    post_("/api/calendar-sync/events", { calendarId: id, from: plan.from, to: plan.to, events: events });
  });
  Logger.log("Synced " + (plan.wanted || []).length + " linked calendar(s), busy times of " + availability.length + " calendar(s).");
}

// Busy times of one calendar between two moments: [{start, end}]. Skips events marked "Free", events you declined,
// and (optionally) one event id. All-day events count only if they are marked "Busy".
function busyBlocks_(calendarId, from, to, skipEventId) {
  var out = [], pt = "";
  do {
    var r = gcal_("calendars/" + encodeURIComponent(calendarId) + "/events?singleEvents=true&maxResults=2500" +
      "&timeMin=" + encodeURIComponent(from) + "&timeMax=" + encodeURIComponent(to) +
      "&fields=" + encodeURIComponent("nextPageToken,timeZone,items(id,status,start,end,transparency,attendees(self,responseStatus))") +
      (pt ? "&pageToken=" + encodeURIComponent(pt) : ""));
    (r.items || []).forEach(function (e) {
      if (e.status === "cancelled" || e.transparency === "transparent" || e.id === skipEventId) return;
      if ((e.attendees || []).some(function (a) { return a.self && a.responseStatus === "declined"; })) return;
      if (e.start && e.start.dateTime && e.end && e.end.dateTime) { out.push({ start: e.start.dateTime, end: e.end.dateTime }); return; }
      if (e.start && e.start.date && e.end && e.end.date) {
        var tz = r.timeZone || Session.getScriptTimeZone();
        out.push({ start: Utilities.parseDate(e.start.date, tz, "yyyy-MM-dd").toISOString(), end: Utilities.parseDate(e.end.date, tz, "yyyy-MM-dd").toISOString() });
      }
    });
    pt = r.nextPageToken || "";
  } while (pt);
  return out;
}

// Moves the classes you approved, one occurrence at a time (the rest of a weekly series stays as it is).
function applyMoves_(availability) {
  var moves = post_("/api/calendar-sync/moves", {}).moves || [];
  moves.forEach(function (m) {
    var result = { id: m.id, ok: false, error: "" };
    try {
      var path = "calendars/" + encodeURIComponent(m.calendarId) + "/events/" + encodeURIComponent(m.eventId);
      var ev = gcal_(path);
      var now = ev.start && Date.parse(ev.start.dateTime);
      if (m.kind === "cancel") { // delete just this one class (a weekly series keeps its other classes)
        if (ev.status === "cancelled") result.ok = true;
        else { var del = UrlFetchApp.fetch("https://www.googleapis.com/calendar/v3/" + path + "?sendUpdates=" + SEND_UPDATES,
          { method: "delete", headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() }, muteHttpExceptions: true });
          var code = del.getResponseCode(); if (code === 204 || code === 200 || code === 410) result.ok = true; else result.error = "Google Calendar error " + code; }
      }
      else if (ev.status === "cancelled") result.error = "The class was deleted in Google Calendar.";
      else if (now === Date.parse(m.start)) result.ok = true; // already moved (an earlier run stopped before reporting)
      else if (now !== Date.parse(m.oldStart)) result.error = "The class time was changed in Google Calendar after the student asked.";
      else {
        var clash = false;
        availability.forEach(function (id) { if (!clash && busyBlocks_(id, m.start, m.end, m.eventId).length) clash = true; });
        if (clash) result.error = "That time is no longer free in your Google Calendar.";
        else {
          var body = { start: { dateTime: m.start }, end: { dateTime: m.end } };
          if (ev.start.timeZone) body.start.timeZone = ev.start.timeZone;
          if (ev.end && ev.end.timeZone) body.end.timeZone = ev.end.timeZone;
          gcal_(path + "?sendUpdates=" + SEND_UPDATES, "patch", body);
          result.ok = true;
        }
      }
    } catch (e) { result.error = String(e).slice(0, 280); }
    post_("/api/calendar-sync/move-result", result);
  });
}

// Creates the make-up / extra classes you approved. Each event is tagged with its booking id, so it is never made twice.
function applyCreates_(availability) {
  var creates = post_("/api/calendar-sync/creates", {}).creates || [];
  creates.forEach(function (c) {
    var result = { id: c.id, ok: false, error: "", eventId: "", title: c.title };
    try {
      var base = "calendars/" + encodeURIComponent(c.calendarId) + "/events";
      var found = gcal_(base + "?privateExtendedProperty=" + encodeURIComponent("satyaBooking=" + c.id) + "&maxResults=1").items || [];
      if (found.length) { result.ok = true; result.eventId = found[0].id; }
      else {
        var clash = false;
        availability.forEach(function (id) { if (!clash && busyBlocks_(id, c.start, c.end, "").length) clash = true; });
        if (clash) result.error = "That time is no longer free in your Google Calendar.";
        else {
          var body = { summary: c.title, start: { dateTime: c.start }, end: { dateTime: c.end },
            extendedProperties: { "private": { satyaBooking: String(c.id) } } };
          if (c.copyFrom) { // a make-up invites the same guests as the cancelled class
            try { var orig = gcal_(base + "/" + encodeURIComponent(c.copyFrom)); if (orig.attendees) body.attendees = orig.attendees.map(function (a) { return { email: a.email }; }); } catch (e) {}
          }
          var ev = gcal_(base + "?sendUpdates=" + SEND_UPDATES, "post", body);
          result.ok = true; result.eventId = ev.id;
        }
      }
    } catch (e) { result.error = String(e).slice(0, 280); }
    post_("/api/calendar-sync/create-result", result);
  });
}

function gcal_(path, method, body) {
  var opts = { method: method || "get", headers: { Authorization: "Bearer " + ScriptApp.getOAuthToken() }, muteHttpExceptions: true };
  if (body) { opts.contentType = "application/json"; opts.payload = JSON.stringify(body); }
  var res = UrlFetchApp.fetch("https://www.googleapis.com/calendar/v3/" + path, opts);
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
    "https://www.googleapis.com/auth/calendar.events",
    "https://www.googleapis.com/auth/script.external_request",
    "https://www.googleapis.com/auth/script.scriptapp",
    "https://www.googleapis.com/auth/drive"
  ]
}`;

const ymd = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const dayShift = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
const dayIso = (s, plus = 0) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d + plus).toISOString(); }; // local midnight
const CL = { student: "", from: dayShift(-14), to: dayShift(7), editing: null, script: null, hoursOpen: false };
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const minText = (m) => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
const rangesText = (ranges) => (ranges || []).map(([a, b]) => minText(a) + "-" + minText(b)).join(", ");
// "05:30-09:30, 18:30-22:30" → [[330,570],[1110,1350]], or null if not understood.
function parseRangesText(input) {
  const out = [];
  for (const part of String(input || "").split(/[,;]+/).map((x) => x.trim()).filter(Boolean)) {
    const m = part.match(/^(\d{1,2})(?::(\d{2}))?\s*[-–]\s*(\d{1,2})(?::(\d{2}))?$/);
    if (!m) return null;
    const a = Number(m[1]) * 60 + Number(m[2] || 0), b = Number(m[3]) * 60 + Number(m[4] || 0);
    if (a >= b || b > 1440 || Number(m[2] || 0) > 59 || Number(m[4] || 0) > 59) return null;
    out.push([a, b]);
  }
  return out;
}
const REQ_CHIP = { pending: '<span class="chip warn">Waiting for you</span>', approved: '<span class="chip">Approved · moving in Google</span>',
  done: '<span class="chip ok">Moved</span>', declined: '<span class="chip bad">Declined</span>', withdrawn: '<span class="chip">Withdrawn</span>',
  failed: '<span class="chip bad">Could not move</span>', expired: '<span class="chip">Expired</span>' };

// The "Class change requests" card: requests to approve, this month's counter, and teaching hours.
function rescheduleCard(rs) {
  if (!rs) return `<div class="card"><h2 style="margin-top:0">Class change requests</h2><p class="muted">Not set up yet: run <code>cloudflare/migrations/0009_class_reschedule.sql</code> in the D1 console.</p></div>`;
  const pending = rs.requests.filter((r) => r.status === "pending"), others = rs.requests.filter((r) => r.status !== "pending");
  const when = (s, e) => classWhen({ startAt: s, endAt: e });
  const hoursSet = rs.hours.days.some((d) => d.length);
  const warn = !rs.busySyncedAt
    ? `<p class="error" style="margin:.4rem 0">⚠ Students can't change classes yet: your Google script is the old version. Click <b>Create a new sync key &amp; script</b> below, paste the new script <b>and</b> the new appsscript.json into your project, run <b>setup</b> again and allow access.</p>`
    : !rs.busyFresh ? `<p class="error" style="margin:.4rem 0">⚠ No busy times from Google for ${esc(agoText(rs.busySyncedAt))}, so students can't change classes right now. Check the script at script.google.com (Executions).</p>`
    : !hoursSet ? `<p class="error" style="margin:.4rem 0">⚠ Set your teaching hours below so students can see free times.</p>` : "";
  const pendRow = (r) => `<div class="item"><div class="info"><strong>${esc(r.studentName)}</strong> · ${esc(r.title)}
      <div>${r.kind === "cancel" ? `❌ <b>Cancel</b> ${esc(when(r.oldStartAt, r.oldEndAt))}` : `${esc(when(r.oldStartAt, r.oldEndAt))} <b>→ ${esc(when(r.newStartAt, r.newEndAt))}</b>`}</div>
      ${r.conflict ? '<div class="error">⚠ The new time now clashes with something in your calendar.</div>' : ""}
      <div class="hint">Asked ${esc(agoText(r.createdAt.replace(" ", "T") + "Z"))}</div></div>
      <div class="actions" style="margin:0"><button class="btn small" type="button" data-rs="approve" data-rid="${r.id}" ${r.conflict ? "disabled" : ""}>Approve</button>
      <button class="btn small secondary" type="button" data-rs="decline" data-rid="${r.id}">Decline</button></div></div>`;
  const histRow = (r) => `<tr><td>${esc(r.studentName)}</td><td style="white-space:nowrap">${esc(when(r.oldStartAt, r.oldEndAt).split(" – ")[0])} → ${esc(when(r.newStartAt, r.newEndAt).split(" – ")[0])}</td>
      <td>${REQ_CHIP[r.status] || esc(r.status)}${r.note ? `<div class="hint">${esc(r.note)}</div>` : ""}</td></tr>`;
  const monthName = new Date().toLocaleDateString(undefined, { month: "long" });
  const hoursForm = `<details ${CL.hoursOpen || !hoursSet ? "open" : ""} id="cl-hours-d"><summary>Teaching hours (when students may move a class to)</summary>
    <form id="cl-hours"><p class="hint">Your time zone: <input id="cl-tz" value="${esc(rs.hours.tz)}" style="max-width:14rem;display:inline-block"> &nbsp; Write times like <code>05:30-09:30, 18:30-22:30</code>. Leave a day empty for no changes on that day.
      New class times start on the hour in US time — that is <b>:30 in India</b> — and are one hour long, so <code>05:30-09:30</code> gives 4 possible times.</p>
      <div class="row">${WEEKDAYS.map((d, i) => `<div><label for="cl-h${i}">${d}</label><input id="cl-h${i}" value="${esc(rangesText(rs.hours.days[i]))}" placeholder="none"></div>`).join("")}</div>
      <div class="actions"><button class="btn small" type="submit">Save teaching hours</button></div></form></details>`;
  return `<div class="card"><h2 style="margin-top:0">Class change requests${pending.length ? ` <span class="chip warn">${pending.length}</span>` : ""}</h2>
    <p class="hint">Students can ask to move an upcoming one-on-one class to a free hour (not within 24 hours of the class, up to 14 days ahead). Nothing changes until you approve; then the Google script moves that one class within about 15 minutes.</p>
    ${warn}
    <div class="hwlist">${pending.length ? pending.map(pendRow).join("") : '<p class="muted" style="margin:0">No requests waiting.</p>'}</div>
    ${rs.monthCounts.length ? `<p style="margin-bottom:.2rem"><b>Changes this month (${esc(monthName)})</b></p><p>${rs.monthCounts.map((c) => `<span class="chip">${esc(c.studentName)}: ${c.requested} asked · ${c.moved || 0} moved</span>`).join(" ")}</p>` : ""}
    ${others.length ? `<details><summary>Recent requests (${others.length})</summary><div class="tablewrap"><table><thead><tr><th>Student</th><th>Change</th><th>Result</th></tr></thead><tbody>${others.map(histRow).join("")}</tbody></table></div></details>` : ""}
    ${hoursForm}</div>`;
}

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
    expired: '<span class="chip bad">Missed (no-show)</span>',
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

// ---------- Monthly summary (months in your own time zone) ----------
function monthOf(iso) { const d = new Date(iso); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }
function monthLabel(k) { const [y, m] = k.split("-").map(Number); return new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: "long", year: "numeric" }); }
function monthShift(k, n) { const [y, m] = k.split("-").map(Number); const d = new Date(y, m - 1 + n, 1); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }
function tally(list) {
  const t = { taken: 0, cancelled: 0, noshow: 0, ahead: 0, makeup: 0, extra: 0 };
  list.forEach((c) => { if (c.kind === "makeup") t.makeup++; else if (c.kind === "extra") t.extra++; if (c.status === "completed") t.taken++; else if (c.status === "cancelled") t.cancelled++; else if (c.status === "expired") t.noshow++; else t.ahead++; });
  t.total = t.taken + t.cancelled + t.noshow + t.ahead;
  return t;
}
function monthlyCard(stats) {
  if (!stats) return "";
  const now = monthOf(new Date().toISOString());
  const months = []; for (let i = 1; i >= -5; i--) months.push(monthShift(now, i));
  const lo = dayIso(CL.from), hi = dayIso(CL.to, 1);
  const inMonth = stats.classes.filter((c) => c.startAt >= lo && c.startAt < hi), t = tally(inMonth);
  const rate = t.taken + t.noshow ? Math.round((100 * t.taken) / (t.taken + t.noshow)) + "%" : "–";
  const row = (label, x) => `<tr><td>${label}</td><td><b>${x.taken}</b></td><td>${x.cancelled}</td><td>${x.noshow}</td><td>${x.ahead}</td><td>${x.total}</td><td>${x.makeup}</td><td>${x.extra}</td></tr>`;
  const head = `<thead><tr><th></th><th>Taken</th><th>Cancelled</th><th>Missed</th><th>Still to come</th><th>Scheduled</th><th>Make-ups</th><th>Extra</th></tr></thead>`;
  const byStudent = new Map();
  inMonth.forEach((c) => { if (!byStudent.has(c.studentName)) byStudent.set(c.studentName, []); byStudent.get(c.studentName).push(c); });
  const names = [...byStudent.keys()].sort((a, b) => String(a).localeCompare(String(b)));
  const trend = months.slice(1).map((k) => row(esc(monthLabel(k)), tally(stats.classes.filter((c) => monthOf(c.startAt) === k)))).join("");
  const nice = (x) => new Date(dayIso(x)).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  // Month dropdown picks a whole month; the From/To dates (below, shared with the class list) allow any range.
  const monthBounds = (k) => { const [y, m] = k.split("-").map(Number); return [ymd(new Date(y, m - 1, 1)), ymd(new Date(y, m, 0))]; };
  const picked = months.find((k) => { const [f, t] = monthBounds(k); return f === CL.from && t === CL.to; }) || "";
  return `<div class="card tablewrap"><h2 style="margin-top:0">Summary · ${esc(nice(CL.from))} – ${esc(nice(CL.to))}</h2>
    <div class="row"><div><label for="cl-month">Month</label><select id="cl-month"><option value="" ${picked ? "" : "selected"}>Custom dates</option>${months.map((k) => `<option value="${k}" ${k === picked ? "selected" : ""}>${esc(monthLabel(k))}</option>`).join("")}</select></div>
      <div><label for="cl-sfrom">Start date</label><input type="date" id="cl-sfrom" value="${CL.from}"></div><div><label for="cl-sto">End date</label><input type="date" id="cl-sto" value="${CL.to}"></div></div>
    <div class="card statstrip" style="margin:.8rem 0"><div><b>${t.taken}</b><span>Classes taken</span></div><div><b>${t.cancelled}</b><span>Cancelled</span></div><div><b>${t.noshow}</b><span>Missed (no-show)</span></div><div><b>${t.ahead}</b><span>Still to come</span></div><div><b>${rate}</b><span>Attendance</span></div></div>
    ${!CL.student && names.length ? `<table>${head.replace("<th></th>", "<th>Student</th>")}<tbody>${names.map((n) => row(esc(n), tally(byStudent.get(n)))).join("")}</tbody></table>` : ""}
    <details style="margin-top:.8rem"><summary>Last 6 months${CL.student ? "" : " (all students)"}</summary><table>${head.replace("<th></th>", "<th>Month</th>")}<tbody>${trend}</tbody></table></details>
    <p class="hint"><b>Taken</b>: the class time has passed and it is not marked No-show or Cancelled. <b>Cancelled</b>: one class deleted in Google Calendar while the same weekly slot carries on, a title with "cancel", or marked Cancelled. Deleting a whole series, "this and following events", or changing a series' day/time is <b>not</b> counted as cancelled: the old times simply disappear. <b>No-show</b>: the student did not join and did not tell you at least 24 hours before. <b>Attendance</b> = taken ÷ (taken + no-shows). <b>Make-ups</b> and <b>Extra</b> are classes students booked (already included in the other columns).</p></div>`;
}

// Make-up and extra classes students asked for.
function bookingsCard(bk) {
  if (!bk) return `<div class="card"><h2 style="margin-top:0">Make-up &amp; extra class requests</h2><p class="muted">Not set up yet: run <code>cloudflare/migrations/0013_class_bookings.sql</code> in the D1 console.</p></div>`;
  const pending = bk.bookings.filter((b) => b.status === "pending"), others = bk.bookings.filter((b) => b.status !== "pending");
  const what = (b) => b.kind === "makeup" ? `Make-up${b.forStartAt ? " for " + esc(classWhen({ startAt: b.forStartAt, endAt: b.forStartAt }).split(" – ")[0]) : ""}` : "Extra class";
  const row = (b) => `<div class="item"><div class="info"><strong>${esc(b.studentName)}</strong> · ${what(b)}
      <div><b>${esc(classWhen(b))}</b></div>${b.conflict ? '<div class="error">⚠ This time now clashes with something in your calendar.</div>' : ""}
      <div class="hint">Asked ${esc(agoText(b.createdAt.replace(" ", "T") + "Z"))}</div></div>
      <div class="actions" style="margin:0"><button class="btn small" type="button" data-bk="approve" data-bid="${b.id}" ${b.conflict ? "disabled" : ""}>Approve</button>
      <button class="btn small secondary" type="button" data-bk="decline" data-bid="${b.id}">Decline</button></div></div>`;
  return `<div class="card"><h2 style="margin-top:0">Make-up &amp; extra class requests${pending.length ? ` <span class="chip warn">${pending.length}</span>` : ""}</h2>
    <p class="hint">Students book a free one-hour time (24 hours to 14 days ahead) for a make-up of a cancelled class or an extra class. After you approve, the Google script adds it to the student's calendar within about 15 minutes.</p>
    <div class="hwlist">${pending.length ? pending.map(row).join("") : '<p class="muted" style="margin:0">No requests waiting.</p>'}</div>
    ${others.length ? `<details><summary>Recent (${others.length})</summary><div class="tablewrap"><table><thead><tr><th>Student</th><th>What</th><th>When</th><th>Result</th></tr></thead><tbody>${others.map((b) => `<tr><td>${esc(b.studentName)}</td><td>${what(b)}</td><td style="white-space:nowrap">${esc(classWhen(b).split(" – ")[0])}</td><td>${REQ_CHIP[b.status] || esc(b.status)}${b.note ? `<div class="hint">${esc(b.note)}</div>` : ""}</td></tr>`).join("")}</tbody></table></div></details>` : ""}</div>`;
}

async function viewClasses() {
  const [ov, list, rs, stats, bk] = await Promise.all([
    api("/api/admin/classes/overview"),
    api(`/api/admin/classes?from=${encodeURIComponent(dayIso(CL.from))}&to=${encodeURIComponent(dayIso(CL.to, 1))}${CL.student ? "&student=" + CL.student : ""}`),
    api("/api/admin/reschedule").catch(() => null),
    api(`/api/admin/classes/stats?from=${encodeURIComponent(dayIso(CL.from))}&to=${encodeURIComponent(dayIso(CL.to, 1))}${CL.student ? "&student=" + CL.student : ""}`).catch(() => null),
    api("/api/admin/bookings").catch(() => null),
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
    <li>Back in <code>Code.gs</code>, choose <b>setup</b> in the function list at the top and press <b>Run</b>. Google asks for permission: <b>Review permissions</b> → your account → <b>Advanced</b> → <b>Go to … (unsafe)</b> → <b>Allow</b>. (Google shows this for any script you write yourself. It reads your calendars, and only moves a class after you approve a student's change request here.)</li>
    <li>Come back here and reload. Your calendars appear under <b>Link calendars to students</b>. After linking, classes arrive within 15 minutes.</li></ol>`;

  const scriptBox = CL.script ? `<div class="card" style="background:var(--surface2)"><p><b>Script (Code.gs)</b> — contains your private sync key, don't share it.</p>
      <textarea id="cl-script" rows="8" readonly style="font-family:monospace;font-size:.8rem">${esc(CL.script)}</textarea>
      <div class="actions"><button class="btn small" type="button" data-copy="cl-script">Copy script</button></div>
      <p><b>appsscript.json</b></p><textarea id="cl-manifest" rows="6" readonly style="font-family:monospace;font-size:.8rem">${esc(CLASS_SYNC_MANIFEST)}</textarea>
      <div class="actions"><button class="btn small secondary" type="button" data-copy="cl-manifest">Copy manifest</button></div>
      <p class="hint">Pasted both and ran <b>setup</b>? Close this box. The key is no longer shown after you close it or reload the page.</p>
      <div class="actions"><button class="btn small" type="button" id="cl-script-done">Done — close</button></div></div>` : "";

  // One click: do this calendar's events count as busy when students pick a new class time?
  const busyBtn = (c) => c.availability === 0
    ? `<button class="btn small secondary" type="button" data-busy="${esc(c.id)}" data-on="1" title="Events here do NOT block students' new class times. Click to count them as busy.">✗ Not counted</button>`
    : `<button class="btn small" type="button" data-busy="${esc(c.id)}" data-on="0" title="Events here block students' new class times. Click to stop counting them.">✓ Busy</button>`;
  const calRow = (c) => {
    const names = c.studentIds.map((id) => byId.get(id)).filter(Boolean).map((s) => `<span class="chip">${esc(s.displayName)}</span>`).join(" ");
    const sug = !c.studentIds.length && !c.ignored ? suggestStudents(c, ov.students.filter((s) => s.active)) : [];
    const offNames = c.studentIds.map((id) => byId.get(id)).filter((s) => s && !s.active).map((s) => esc(s.displayName)).join(", ");
    if (CL.editing === c.id) {
      return `<tr><td colspan="4"><form id="cl-edit"><p style="margin-top:0"><b>${esc(c.name)}</b></p>
        <p class="hint">Tick every student who attends classes on this calendar (more than one for a group class).</p>
        <div class="checkgrid">${ov.students.filter((s) => s.active).map((s) => `<label class="check"><input type="checkbox" value="${s.id}" ${c.studentIds.includes(s.id) ? "checked" : ""}> ${esc(s.displayName)}</label>`).join("") || '<span class="muted">Add students first (Students tab).</span>'}</div>
        ${offNames ? `<p class="hint">Switched off: ${offNames}. Their link is kept, and comes back when you switch them on.</p>` : ""}
        <label class="check" style="margin-top:.6rem"><input type="checkbox" id="cl-ign" ${c.ignored ? "checked" : ""}> Ignore this calendar (not my Satya Academy classes, e.g. Codeyoung or personal)</label>
        <label class="check"><input type="checkbox" id="cl-avail" ${c.availability !== 0 ? "checked" : ""}> I'm busy during this calendar's events (students can't move a class onto them — keep this on for Codeyoung, Preply, personal)</label>
        <div class="actions"><button class="btn small" type="submit">Save</button><button class="btn small secondary" type="button" id="cl-cancel">Cancel</button></div></form></td></tr>`;
    }
    return `<tr><td>${esc(c.name)}<div class="hint">${c.lastSyncedAt ? "Classes synced " + agoText(c.lastSyncedAt.replace(" ", "T") + "Z") : c.studentIds.length ? "Waiting for the next sync" : ""}</div>${c.studentsOff && c.ignored ? `<div class="hint">Ignored because the student is switched off. Its times are free.</div>` : ""}</td>
      <td>${names || (sug.length ? `<span class="muted">Suggested:</span> ${sug.map((s) => `<button class="btn small secondary" type="button" data-quick="${esc(c.id)}" data-sid="${s.id}">Link ${esc(s.displayName)}</button>`).join(" ")}` : '<span class="muted">Not linked</span>')}</td>
      <td>${busyBtn(c)}</td>
      <td><button class="btn small secondary" type="button" data-edit="${esc(c.id)}">Change</button></td></tr>`;
  };

  const counts = { upcoming: 0, live: 0, completed: 0, cancelled: 0, expired: 0 };
  list.classes.forEach((c) => { if (!c.hidden) counts[c.status]++; });
  const markBtns = (c) => {
    const past = c.status !== "upcoming";
    const b = (mark, label, cls, tip) => `<button class="btn small ${c.mark === mark ? "" : "secondary"} ${cls || ""}" type="button"${tip ? ` title="${tip}"` : ""} data-mark="${mark}" data-sess="${c.id}" data-uid="${c.studentId}" aria-pressed="${c.mark === mark}">${label}</button>`;
    if (c.hidden) return `<button class="btn small secondary" type="button" data-hide="${c.id}" data-on="0">Show again</button>`;
    return `<div class="actions" style="margin:0">${c.mark === "no_show" && c.autoMark ? '<span class="chip warn" title="The teacher waited 14 minutes on the class board and the student did not join. Change it to Cancelled if the parent informed you.">Auto no-show</span>' : ""}${past ? b("present", "Present") + b("no_show", "No-show", "", "Did not join and did not tell you 24 hours before") : ""}${b("cancelled", "Cancelled")}${c.mark ? b("", "Clear") : ""}<button class="btn small danger" type="button" data-hide="${c.id}" data-on="1" title="Created by mistake: remove it from every student's dashboard">Hide</button></div>`;
  };

  $("#view").innerHTML = `<h1>Classes</h1>
  ${rescheduleCard(rs)}
  ${bookingsCard(bk)}
  <div class="card"><h2 style="margin-top:0">Google Calendar</h2>
    <p>${ov.connected ? (ov.lastSyncAt ? `✅ Connected. Last sync ${esc(agoText(ov.lastSyncAt))}.` : "🔑 Sync key created. Waiting for the first sync from Google — finish the steps below.") : "Not connected yet. Follow these steps once (about 5 minutes)."}</p>
    <details ${ov.connected && ov.lastSyncAt ? "" : "open"}><summary>Setup steps</summary>${steps}</details>
    <div class="actions"><button class="btn ${ov.connected ? "secondary" : ""}" type="button" id="cl-key">${ov.connected ? "Create a new sync key & script" : "Create sync key & script"}</button></div>
    ${scriptBox}</div>

  <div class="card tablewrap"><h2 style="margin-top:0">Link calendars to students</h2>
    <p class="hint">Only linked calendars are shown to students. <b>Blocks class changes</b>: ✓ Busy means students can't move a class onto that calendar's events (keep it on for Code Young, Preply, personal and every class calendar). ${linkedCount} of ${active.length} calendars linked.</p>
    ${active.length ? `<table><thead><tr><th>Google calendar</th><th>Students</th><th title="Can students move a class onto this calendar's events?">Blocks class changes</th><th></th></tr></thead><tbody>${active.map(calRow).join("")}</tbody></table>` : '<p class="muted">No calendars yet. They appear after the script runs for the first time.</p>'}
    ${ignored.length ? `<details style="margin-top:.8rem"><summary>Ignored calendars (${ignored.length})</summary><table><tbody>${ignored.map(calRow).join("")}</tbody></table></details>` : ""}</div>

  ${monthlyCard(stats)}
  <div class="card tablewrap"><h2 style="margin-top:0">Classes and attendance</h2>
    <div class="row"><div><label for="cl-stu">Student</label><select id="cl-stu"><option value="">All students</option>${ov.students.map((s) => `<option value="${s.id}" ${String(s.id) === CL.student ? "selected" : ""}>${esc(s.displayName)}</option>`).join("")}</select></div>
    <div><label for="cl-from">From</label><input type="date" id="cl-from" value="${CL.from}"></div>
    <div><label for="cl-to">To</label><input type="date" id="cl-to" value="${CL.to}"></div></div>
    <div class="chips" role="group" aria-label="Quick dates">${[["thism", "This month"], ["lastm", "Last month"], ["3m", "Last 3 months"], ["next", "Next 30 days"]].map(([k, l]) => `<button type="button" data-qr="${k}">${l}</button>`).join("")}</div>
    <p class="hint">A past class counts as <b>Completed</b> unless you mark it <b>No-show</b> (the student did not join and did not tell you 24 hours before; shown as Missed) or <b>Cancelled</b> (the student told you in time, or you cancelled). Deleting one class of a repeating series in Google Calendar shows it as Cancelled. Deleting the whole series or "this and following" does not: those classes simply stop. Deleting a one-time event removes it. <b>Hide</b> removes a class created by mistake from the students' dashboards.</p>
    <p>${classChip("upcoming")} ${counts.upcoming + counts.live} &nbsp; ${classChip("completed")} ${counts.completed} &nbsp; ${classChip("cancelled")} ${counts.cancelled} &nbsp; ${classChip("expired")} ${counts.expired}</p>
    ${list.classes.length ? `<table><thead><tr><th>When (your time)</th><th>Student</th><th>Class</th><th>Status</th><th>Mark</th></tr></thead><tbody>
    ${list.classes.map((c) => `<tr><td style="white-space:nowrap">${esc(classWhen(c))}${c.rescheduledFrom ? `<div class="hint">Moved from ${esc(classWhen({ startAt: c.rescheduledFrom, endAt: c.rescheduledFrom }).split(" – ")[0])}</div>` : ""}</td>
      <td>${esc(c.studentName)}</td><td>${esc(c.title)} <a class="btn secondary small" href="/class-board?c=${c.id}" target="_blank" rel="noopener" title="Open the live class board">Board</a></td><td>${c.hidden ? '<span class="chip">Hidden</span>' : classChip(c.status)}</td><td>${markBtns(c)}</td></tr>`).join("")}</tbody></table>`
      : '<p class="muted">No classes in these dates. Link calendars above, then wait for the next sync.</p>'}</div>`;

  $("#cl-key").addEventListener("click", () => guarded($("#cl-key"), async () => {
    if (ov.connected && !confirm("Create a new key? The script you already set up in Google will stop working until you paste the new script into it.")) return;
    const { key, site } = await api("/api/admin/classes/sync-key", { json: {} });
    CL.script = CLASS_SYNC_SCRIPT.replace("__SITE__", site).replace("__KEY__", key);
    await viewClasses();
    const box = $("#cl-script"); if (box) box.scrollIntoView({ block: "center" });
  }));
  const scriptDone = $("#cl-script-done");
  if (scriptDone) scriptDone.addEventListener("click", () => { CL.script = null; viewClasses(); });
  document.querySelectorAll("[data-busy]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    await api("/api/admin/classes/calendar-busy", { json: { calendarId: b.dataset.busy, busy: b.dataset.on === "1" } });
    toast(b.dataset.on === "1" ? "Counted as busy — students' free times update within 15 minutes" : "No longer counted as busy");
    await viewClasses();
  })));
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
      await api("/api/admin/classes/calendar", { json: { calendarId: CL.editing, studentIds: ids, ignored: $("#cl-ign").checked, availability: $("#cl-avail").checked } });
      CL.editing = null; toast("Saved"); await viewClasses();
    }); });
  }
  document.querySelectorAll("[data-rs]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    let note = "";
    if (b.dataset.rs === "decline") {
      const v = prompt("Decline this change? You can add a short note for the student (optional):", "");
      if (v === null) return;
      note = v;
    }
    await api("/api/admin/reschedule/" + b.dataset.rid + "/" + b.dataset.rs, { json: { note } });
    toast(b.dataset.rs === "approve" ? "Approved — Google Calendar updates within about 15 minutes" : "Declined");
    await viewClasses();
  })));
  document.querySelectorAll("[data-bk]").forEach((b) => b.addEventListener("click", () => guarded(b, async () => {
    let note = "";
    if (b.dataset.bk === "decline") { const v = prompt("Decline this request? You can add a short note for the student (optional):", ""); if (v === null) return; note = v; }
    await api("/api/admin/bookings/" + b.dataset.bid + "/" + b.dataset.bk, { json: { note } });
    toast(b.dataset.bk === "approve" ? "Approved — it is added to Google Calendar within about 15 minutes" : "Declined");
    await viewClasses();
  })));
  const hoursD = $("#cl-hours-d");
  if (hoursD) hoursD.addEventListener("toggle", () => { CL.hoursOpen = hoursD.open; });
  const hoursForm = $("#cl-hours");
  if (hoursForm) hoursForm.addEventListener("submit", (e) => { e.preventDefault(); guarded(e.submitter, async () => {
    const days = [];
    for (let i = 0; i < 7; i++) {
      const r = parseRangesText($("#cl-h" + i).value);
      if (!r) { toast(WEEKDAYS[i] + ": write times like 05:30-09:30, 18:30-22:30", true); return; }
      days.push(r);
    }
    await api("/api/admin/reschedule/hours", { json: { hours: { tz: $("#cl-tz").value.trim() || "Asia/Kolkata", days } } });
    toast("Teaching hours saved"); await viewClasses();
  }); });
  const setRange = (f, t) => { if (f && t && f <= t) { CL.from = f; CL.to = t; viewClasses(); } else toast("Pick a From date before the To date", true); };
  $("#cl-from").addEventListener("change", (e) => setRange(e.target.value, CL.to));
  const mSel = $("#cl-month");
  if (mSel) {
    mSel.addEventListener("change", (e) => { const k = e.target.value; if (!k) return; const [y, m] = k.split("-").map(Number); setRange(ymd(new Date(y, m - 1, 1)), ymd(new Date(y, m, 0))); });
    $("#cl-sfrom").addEventListener("change", (e) => setRange(e.target.value, CL.to));
    $("#cl-sto").addEventListener("change", (e) => setRange(CL.from, e.target.value));
  }
  $("#cl-to").addEventListener("change", (e) => setRange(CL.from, e.target.value));
  document.querySelectorAll("[data-qr]").forEach((b) => b.addEventListener("click", () => {
    const d = new Date(), y = d.getFullYear(), m = d.getMonth(), k = b.dataset.qr;
    if (k === "thism") setRange(ymd(new Date(y, m, 1)), ymd(new Date(y, m + 1, 0)));
    else if (k === "lastm") setRange(ymd(new Date(y, m - 1, 1)), ymd(new Date(y, m, 0)));
    else if (k === "3m") setRange(ymd(new Date(y, m - 2, 1)), ymd(new Date(y, m + 1, 0)));
    else setRange(dayShift(0), dayShift(30));
  }));
  $("#cl-stu").addEventListener("change", (e) => { CL.student = e.target.value; viewClasses(); });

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
