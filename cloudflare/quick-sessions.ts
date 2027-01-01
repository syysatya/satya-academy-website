// Admin -> Sessions -> "Create session": classes made on the site, without Google Calendar.
//   GET  /api/admin/sessions/options          teachers and students to choose from
//   POST /api/admin/sessions/new              {title, kind, teacherId, studentIds, date, time, tz, minutes, meetUrl, repeat, force}
//                                             repeat: null | {days: [0-6], count} | {days, until: "YYYY-MM-DD"}
//   POST /api/admin/sessions/<id>/cancel      {following}  only for sessions made here
//   POST /api/admin/sessions/<id>/change      {kind: "move", date, time, tz, minutes, note, force} | {kind: "cancel", note}   one class, Google Calendar or site
// Every session belongs to a calendar row (calendar_sources), because teachers, students, pay and invoices all hang on it.
// Sessions made here use a site calendar, one per teacher + students, with an id Google never has:
//   site:c:<uuid>  a normal class: billed to the student and paid to the teacher like any other
//   site:t:<uuid>  training or a meeting: its title starts with "Training:", so it is never billed, paid or recorded
// The Google script only reads calendars its own account can open, so it never touches these. Changes a student asks for
// (new time, cancel, make-up) are therefore carried out here, not by the script (applySiteMove, applySiteBooking).
import type { Env } from "./worker";
import { currentUser, fail, int, json, readJson, text } from "./platform";
import { type Block, validTimeZone } from "./reschedule-slots";
import { loadBusy } from "./availability";
import { clearMarkOnMove } from "./attendance";
import { sendTo } from "./reminders";
import { saveForNew } from "./class-options";

type Row = Record<string, unknown>;
const DAY = 86400000, MAX = 100, MINUTES = [30, 45, 60, 75, 90, 120];
export const SITE_CAL = "site:";
export const isSiteCalendar = (id: unknown) => String(id || "").startsWith(SITE_CAL);

// ---------- dates ----------
/** A wall-clock time in a time zone as UTC milliseconds (daylight saving included). */
export function wallToUtc(date: string, time: string, tz: string): number {
  const want = Date.parse(`${date}T${time}:00Z`);
  const shown = (ms: number) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" }).formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
    return Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`);
  };
  let ms = want;
  for (let i = 0; i < 2; i++) ms += want - shown(ms);
  return ms;
}
export interface Repeat { days: number[]; count?: number; until?: string }
/** Start times: one, or the same clock time on the chosen weekdays (0 = Sunday) until the count or last date. */
export function occurrences(date: string, time: string, tz: string, repeat: Repeat | null): number[] {
  if (!repeat) return [wallToUtc(date, time, tz)];
  const out: number[] = [], first = Date.parse(date + "T00:00:00Z"), last = repeat.until ? Date.parse(repeat.until + "T00:00:00Z") : Infinity;
  for (let d = first; d <= last && d < first + 731 * DAY && out.length < (repeat.count || MAX + 1); d += DAY)
    if (repeat.days.includes(new Date(d).getUTCDay())) out.push(wallToUtc(new Date(d).toISOString().slice(0, 10), time, tz));
  return out;
}
const realDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v + "T00:00:00Z")) && new Date(v + "T00:00:00Z").toISOString().startsWith(v);

// ---------- routes ----------
export async function handleQuickSessions(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  const cancel = p.match(/^\/api\/admin\/sessions\/(\d+)\/cancel$/), change = p.match(/^\/api\/admin\/sessions\/(\d+)\/change$/);
  if (p !== "/api/admin/sessions/options" && p !== "/api/admin/sessions/new" && !cancel && !change) return null;
  try {
    const user = await currentUser(request, env);
    if (!user || user.role !== "admin") return fail("Admin only.", 403);
    if (p.endsWith("/options")) return method === "GET" ? await options(env.DB) : fail("Method not allowed.", 405);
    if (method !== "POST") return fail("Method not allowed.", 405);
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
    const b = await readJson(request);
    if (change) return await changeSession(env, user.id, Number(change[1]), b);
    return cancel ? await cancelSession(env.DB, Number(cancel[1]), b.following === true) : await create(env, b);
  } catch (e) {
    console.error("Quick sessions error", e);
    return fail("Something went wrong. Please try again.", 500);
  }
}

async function options(db: D1Database) {
  const [t, s] = await Promise.all([
    db.prepare("SELECT id, display_name AS name, user_id IS NOT NULL AS own FROM teachers WHERE active = 1 ORDER BY user_id IS NULL, display_name COLLATE NOCASE").all<Row>(),
    db.prepare("SELECT id, display_name AS name, time_zone AS tz FROM users WHERE role = 'student' AND web = 0 AND active = 1 ORDER BY display_name COLLATE NOCASE").all<Row>()]);
  return json({ teachers: t.results.map((x) => ({ ...x, own: x.own === 1 })), students: s.results });
}

async function create(env: Env, b: Row): Promise<Response> {
  const db = env.DB, free = b.kind === "training", minutes = Number(b.minutes), tz = text(b.tz, 60), meet = text(b.meetUrl, 300);
  if (!realDate(b.date) || typeof b.time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(b.time)) return fail("Choose a date and time.");
  if (!tz || !validTimeZone(tz)) return fail("Choose a time zone.");
  if (!MINUTES.includes(minutes)) return fail("Choose a length.");
  if (meet && !/^https:\/\/[^\s]+$/.test(meet)) return fail("The Meet link must start with https://");

  // Who: the admin's own classes have no teacher id on the calendar (calendar_sources.teacher_id NULL).
  let teacherId: number | null = b.teacherId === null || b.teacherId === "" ? null : int(b.teacherId), teacherName = "";
  if (teacherId !== null) {
    const t = await db.prepare("SELECT display_name AS name, user_id FROM teachers WHERE id = ? AND active = 1").bind(teacherId).first<Row>();
    if (!t) return fail("Teacher not found.", 404);
    teacherName = String(t.name); if (t.user_id != null) teacherId = null;
  }
  const ids = [...new Set((Array.isArray(b.studentIds) ? b.studentIds : []).map(int).filter((x): x is number => x !== null))];
  if (ids.length > 30) return fail("Choose up to 30 students.");
  const list = JSON.stringify(ids);
  const students = ids.length ? (await db.prepare("SELECT id, display_name AS name FROM users WHERE role = 'student' AND active = 1 AND id IN (SELECT value FROM json_each(?)) ORDER BY display_name").bind(list).all<Row>()).results : [];
  if (students.length !== ids.length) return fail("A student was not found or is switched off.", 404);
  if (!free && !ids.length) return fail("Choose at least one student. For a session with only a teacher, choose Training / meeting.");
  if (free && !ids.length && teacherId === null) return fail("Choose a teacher or a student.");

  // When.
  let repeat: Repeat | null = null;
  if (b.repeat && typeof b.repeat === "object") {
    const r = b.repeat as Row, days = [...new Set((Array.isArray(r.days) ? r.days : []).map(Number))].filter((d) => Number.isInteger(d) && d >= 0 && d <= 6);
    if (!days.length) return fail("Choose at least one day of the week.");
    if (r.until !== undefined) { if (!realDate(r.until) || r.until < b.date) return fail("The last date must be after the first date."); repeat = { days, until: r.until }; }
    else { const n = Number(r.count); if (!Number.isInteger(n) || n < 1 || n > MAX) return fail(`Choose 1 to ${MAX} sessions.`); repeat = { days, count: n }; }
  }
  const starts = occurrences(b.date, b.time, tz, repeat);
  if (!starts.length) return fail("No session falls between these dates. Check the days of the week.");
  if (starts.length > MAX) return fail(`That is more than ${MAX} sessions. Choose an earlier last date.`);
  if (starts[0] + minutes * 60000 <= Date.now()) return fail("That time has already passed.");

  // Clashes with this teacher's or these students' other classes. The admin can go ahead anyway.
  const iso = (ms: number) => new Date(ms).toISOString(), last = starts[starts.length - 1] + minutes * 60000;
  if (b.force !== true) {
    const clashes = await clashesFor(db, teacherId, list, starts, minutes);
    if (clashes.length) return json({ clashes: clashes.slice(0, 5).map((x) => ({ title: x.title, startAt: x.s })), more: Math.max(0, clashes.length - 5) });
  }

  const names = students.map((x) => String(x.name)).join(", ");
  const label = text(b.title, 120) || (free ? teacherName && teacherId !== null ? teacherName : names : names);
  const title = free ? "Training: " + label.replace(/^\s*training\s*[:–-]?\s*/i, "").trim() : label.replace(/^\s*(training|demo)\b\s*[:–-]?\s*/i, "") || names;
  const stmts: D1PreparedStatement[] = [];
  const prefix = SITE_CAL + (free ? "t:" : "c:");
  const same = `cs.teacher_id IS ?1 AND cs.ignored = 0 AND (SELECT COUNT(*) FROM calendar_students x WHERE x.calendar_id = cs.calendar_id) = ?3
    AND NOT EXISTS (SELECT 1 FROM calendar_students x WHERE x.calendar_id = cs.calendar_id AND x.user_id NOT IN (SELECT value FROM json_each(?2)))`;
  let cal = (await db.prepare(`SELECT cs.calendar_id AS id FROM calendar_sources cs WHERE cs.calendar_id LIKE ?4 AND ${same} LIMIT 1`).bind(teacherId, list, ids.length, prefix + "%").first<{ id: string }>())?.id || "";
  let rate = 0;
  if (cal) rate = Number((await db.prepare("SELECT rate FROM billing_rates WHERE calendar_id = ?").bind(cal).first<Row>())?.rate || 0);
  else {
    cal = prefix + crypto.randomUUID();
    // A class with the same teacher and students keeps the course, pay and hourly rate of their usual calendar.
    const usual = free ? null : await db.prepare(`SELECT cs.course_id, cs.pay_rate, cs.needs_log, r.rate FROM calendar_sources cs LEFT JOIN billing_rates r ON r.calendar_id = cs.calendar_id
      WHERE cs.calendar_id NOT LIKE 'site:%' AND ${same} ORDER BY (SELECT MAX(s.start_at) FROM class_sessions s WHERE s.calendar_id = cs.calendar_id) DESC LIMIT 1`).bind(teacherId, list, ids.length).first<Row>();
    rate = Number(usual?.rate || 0);
    stmts.push(db.prepare("INSERT INTO calendar_sources (calendar_id, name, time_zone, ignored, availability, teacher_id, course_id, pay_rate, needs_log) VALUES (?, ?, ?, 0, 1, ?, ?, ?, ?)")
      .bind(cal, (free ? "Training" : names).slice(0, 200), tz, teacherId, usual?.course_id ?? null, usual?.pay_rate ?? null, free ? 0 : Number(usual?.needs_log ?? 1)));
    for (const id of ids) stmts.push(db.prepare("INSERT INTO calendar_students (calendar_id, user_id) VALUES (?, ?)").bind(cal, id));
    if (rate) stmts.push(db.prepare("INSERT INTO billing_rates (calendar_id, rate) VALUES (?, ?)").bind(cal, rate));
  }
  const base = crypto.randomUUID().replace(/-/g, ""), eventId = (ms: number) => repeat ? `${base}_${iso(ms).replace(/[-:]|\.\d{3}/g, "")}` : base;
  for (const s of starts) stmts.push(insertSession(env, cal, eventId(s), title, iso(s), iso(s + minutes * 60000), meet));
  await db.batch(stmts);
  // Options chosen in the form. The sessions exist by now, so a problem here is reported, not fatal.
  const optionsSaved = !b.options || await saveForNew(db, cal, base, b.options).then(() => true, (e) => { console.error("Class options not saved", e); return false; });

  const made = await db.prepare("SELECT s.id, s.title, s.start_at, s.calendar_id FROM class_sessions s WHERE s.calendar_id = ? AND s.event_id = ?").bind(cal, eventId(starts[0])).first<Row>();
  // One 🔔 (and phone alert) for the teacher, students and parents; the usual reminders follow before each session.
  const when = new Date(starts[0]).toLocaleString("en-IN", { timeZone: tz, weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) + ` (${tz.replace(/_/g, " ")})`;
  await sendTo(env, { id: Number(made!.id), title, start_at: iso(starts[0]), calendar_id: cal, teacher_id: teacherId, teacher_user: null, cal_name: "" },
    `📅 New session: ${title}`, `${starts.length > 1 ? `${starts.length} sessions, first on ` : ""}${when}, ${minutes} minutes.`).catch((e) => console.error("New session alert failed", e));
  return json({ ok: true, id: made!.id, count: starts.length, firstAt: iso(starts[0]), noRate: !free && !rate, optionsSaved });
}

// Other classes and demos of this teacher (null = the admin) or these students (JSON list of ids) at these start times.
async function clashesFor(db: D1Database, teacherId: number | null, list: string, starts: number[], minutes: number, exceptId = 0): Promise<Row[]> {
  const iso = (ms: number) => new Date(ms).toISOString(), last = starts[starts.length - 1] + minutes * 60000;
  const busy = (await db.prepare(`SELECT s.title, s.start_at AS s, s.end_at AS e FROM calendar_sources cs CROSS JOIN class_sessions s ON s.calendar_id = cs.calendar_id
      WHERE cs.ignored = 0 AND s.hidden = 0 AND s.gcal_status = 'confirmed' AND s.id <> ?6 AND s.start_at > ?1 AND s.start_at < ?2 AND s.end_at > ?3
        AND ((EXISTS (SELECT 1 FROM calendar_students x WHERE x.calendar_id = cs.calendar_id) OR cs.calendar_id LIKE 'site:%')
          AND (cs.teacher_id IS ?4 OR (?4 IS NULL AND cs.teacher_id IN (SELECT id FROM teachers WHERE user_id IS NOT NULL)))
          OR EXISTS (SELECT 1 FROM calendar_students x WHERE x.calendar_id = cs.calendar_id AND x.user_id IN (SELECT value FROM json_each(?5))))
      ORDER BY s.start_at`).bind(iso(starts[0] - DAY), iso(last), iso(starts[0]), teacherId, list, exceptId).all<Row>()).results
    .concat((await db.prepare(`SELECT 'Demo – ' || student_name AS title, demo_at AS s, strftime('%Y-%m-%dT%H:%M:%fZ', demo_at, '+' || demo_minutes || ' minutes') AS e FROM trial_requests
      WHERE demo_at IS NOT NULL AND status <> 'closed' AND demo_at > ?1 AND demo_at < ?2 AND teacher_id IS NOT NULL
        AND (teacher_id IS ?3 OR (?3 IS NULL AND teacher_id IN (SELECT id FROM teachers WHERE user_id IS NOT NULL)))`).bind(iso(starts[0] - DAY), iso(last), teacherId).all<Row>()).results);
  return busy.filter((x) => starts.some((s) => s < Date.parse(String(x.e)) && Date.parse(String(x.s)) < s + minutes * 60000));
}

// ---------- the admin moves or cancels one class ----------
// Kept as an already approved request (class_reschedule_requests) in the admin's own name, so it uses the same road as a student's:
// a session made on the site changes at once, and the Google script moves or deletes a Google Calendar class on its next run (every 15 minutes).
async function changeSession(env: Env, adminId: number, id: number, b: Row): Promise<Response> {
  const db = env.DB, now = Date.now(), cancel = b.kind === "cancel";
  if (!cancel && b.kind !== "move") return fail("Choose a new time or cancel.");
  const s = await db.prepare(`SELECT s.id, s.calendar_id, s.title, s.start_at, s.end_at, cs.teacher_id FROM class_sessions s JOIN calendar_sources cs ON cs.calendar_id = s.calendar_id
    WHERE s.id = ? AND s.gcal_status = 'confirmed' AND s.hidden = 0`).bind(id).first<Row>();
  if (!s) return fail("Session not found.", 404);
  const from = Date.parse(String(s.start_at)), to = Date.parse(String(s.end_at)), site = isSiteCalendar(s.calendar_id), iso = (ms: number) => new Date(ms).toISOString();
  if (from <= now) return fail("This class has already started, so it can't be changed here.", 409);
  let start = from, end = to;
  if (!cancel) {
    const tz = text(b.tz, 60), minutes = Number(b.minutes);
    if (!realDate(b.date) || typeof b.time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(b.time)) return fail("Choose a date and time.");
    if (!tz || !validTimeZone(tz)) return fail("Choose a time zone.");
    if (!Number.isInteger(minutes) || minutes < 15 || minutes > 240) return fail("Choose a length.");
    start = wallToUtc(b.date, b.time, tz); end = start + minutes * 60000;
    if (start <= now) return fail("That time has already passed.");
    if (start === from && end === to) return fail("That is the time it already has.");
    if (!site) { // the script refuses a time that is busy in the admin's Google calendars, so say it now
      const own = (x: Block) => x[0] === from && x[1] === to;
      if ((await loadBusy(db)).blocks.some((x) => !own(x) && start < x[1] && x[0] < end)) return fail("Your Google Calendar is busy at that time, so Google can't move the class there. Choose another time.", 409);
    }
    if (b.force !== true) {
      const list = JSON.stringify((await db.prepare("SELECT user_id AS id FROM calendar_students WHERE calendar_id = ?").bind(s.calendar_id).all<Row>()).results.map((x) => x.id));
      const own = await db.prepare("SELECT 1 AS ok FROM teachers WHERE id = ? AND user_id IS NOT NULL").bind(s.teacher_id).first();
      const clashes = await clashesFor(db, own ? null : (s.teacher_id as number | null), list, [start], (end - start) / 60000, id);
      if (clashes.length) return json({ clashes: clashes.slice(0, 5).map((x) => ({ title: x.title, startAt: x.s })), more: Math.max(0, clashes.length - 5) });
    }
  }
  const note = text(b.note, 300);
  const out = await db.batch([ // the admin's change answers any request that was still open for this class
    db.prepare("UPDATE class_reschedule_requests SET status = CASE status WHEN 'pending' THEN 'declined' ELSE 'withdrawn' END, note = 'Changed by the admin.', decided_at = datetime('now') WHERE session_id = ? AND status IN ('pending', 'approved')").bind(id),
    db.prepare(`INSERT INTO class_reschedule_requests (session_id, user_id, old_start_at, old_end_at, new_start_at, new_end_at, status, note, kind, decided_at) VALUES (?, ?, ?, ?, ?, ?, 'approved', ?, ?, datetime('now'))`)
      .bind(id, adminId, s.start_at, s.end_at, iso(start), iso(end), note, cancel ? "cancel" : "move")]);
  const request = Number(out[1].meta.last_row_id);
  if (site) { await applySiteMove(db, request); await tellClassChanged(env, request); }
  return json({ ok: true, waiting: !site });
}

/** Tells the teacher, students and parents about a change the admin made, once it is really done. Students' own requests are answered elsewhere. */
export async function tellClassChanged(env: Env, requestId: number) {
  try {
    const r = await env.DB.prepare(`SELECT r.kind, r.note, r.old_start_at, r.new_start_at, s.id, s.title, s.calendar_id, cs.teacher_id, cs.name AS cal_name, t.user_id AS teacher_user,
        (SELECT x.time_zone FROM calendar_students st JOIN users x ON x.id = st.user_id WHERE st.calendar_id = s.calendar_id AND COALESCE(x.time_zone, '') <> '' LIMIT 1) AS tz
      FROM class_reschedule_requests r JOIN users u ON u.id = r.user_id AND u.role = 'admin' JOIN class_sessions s ON s.id = r.session_id JOIN calendar_sources cs ON cs.calendar_id = s.calendar_id LEFT JOIN teachers t ON t.id = cs.teacher_id
      WHERE r.id = ? AND r.status = 'done'`).bind(requestId).first<Row>();
    if (!r) return;
    await env.DB.prepare("DELETE FROM class_reminders WHERE session_id = ?").bind(r.id).run(); // the new time gets its own reminders
    const at = (v: unknown, tz: string) => new Date(String(v)).toLocaleString("en-IN", { timeZone: tz, weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
    const tz = String(r.tz || ""), both = (v: unknown) => at(v, "Asia/Kolkata") + " India time" + (tz && validTimeZone(tz) && !/^Asia\/(Kolkata|Calcutta)$/.test(tz) ? ` / ${at(v, tz)} ${tz.split("/").pop()!.replace(/_/g, " ")} time` : "");
    const name = String(r.title || r.cal_name || "Your class"), why = r.note ? ` ${r.note}` : "";
    await sendTo(env, { id: Number(r.id), title: name, start_at: String(r.new_start_at), calendar_id: String(r.calendar_id), teacher_id: r.teacher_id as number | null, teacher_user: r.teacher_user as number | null, cal_name: String(r.cal_name || "") },
      r.kind === "cancel" ? `❌ Class cancelled: ${name}` : `📅 Class moved: ${name}`, (r.kind === "cancel" ? `The class on ${both(r.old_start_at)} is cancelled.` : `New time: ${both(r.new_start_at)}. It was ${both(r.old_start_at)}.`) + why);
  } catch (e) { console.error("Class change alert failed", e); }
}

// On the test site, class ids also arrive from the live site (class-mirror.ts); its own sessions start at 500,000,001 so that
// a live class can never overwrite one. Both stay below DEMO_BOARD (trials.ts).
function insertSession(env: Env, cal: string, eventId: string, title: string, start: string, end: string, meet = "") {
  const test = !!(env as Env & { LIVE_DB?: D1Database }).LIVE_DB;
  return env.DB.prepare(`INSERT INTO class_sessions (id, calendar_id, event_id, title, start_at, end_at, gcal_status, meet_url)
    VALUES (${test ? "(SELECT MAX(500000000, COALESCE(MAX(id), 0)) + 1 FROM class_sessions)" : "NULL"}, ?, ?, ?, ?, ?, 'confirmed', ?)`).bind(cal, eventId, title, start, end, meet);
}

// One session of a series is shown as cancelled; a one-time session, or "this and later", is taken off the schedule
// (the same rule as a class deleted in Google Calendar, class-rules.ts).
async function cancelSession(db: D1Database, id: number, following: boolean): Promise<Response> {
  const s = await db.prepare("SELECT calendar_id, event_id, start_at, end_at FROM class_sessions WHERE id = ? AND gcal_status = 'confirmed'").bind(id).first<Row>();
  if (!s) return fail("Session not found.", 404);
  if (!isSiteCalendar(s.calendar_id)) return fail("This class is in Google Calendar. Cancel it there.", 409);
  if (String(s.end_at) <= new Date().toISOString()) return fail("This session is already over.", 409);
  const series = String(s.event_id).match(/^(\w+)_\d{8}T\d{6}Z$/)?.[1] || "";
  const r = following && series
    ? await db.prepare("UPDATE class_sessions SET gcal_status = 'removed', updated_at = datetime('now') WHERE calendar_id = ?1 AND substr(event_id, 1, length(?2) + 1) = ?2 || '_' AND start_at >= ?3 AND gcal_status = 'confirmed'").bind(s.calendar_id, series, s.start_at).run()
    : await db.prepare("UPDATE class_sessions SET gcal_status = ?, updated_at = datetime('now') WHERE id = ?").bind(series ? "cancelled" : "removed", id).run();
  return json({ ok: true, count: r.meta.changes });
}

// ---------- approved requests for sessions made on the site ----------
/** A student's approved time change or cancellation. Does nothing for Google Calendar classes: the script handles those. */
export async function applySiteMove(db: D1Database, requestId: number) {
  const r = await db.prepare(`SELECT r.kind, r.session_id, r.old_start_at, r.new_start_at, r.new_end_at, s.calendar_id FROM class_reschedule_requests r
    JOIN class_sessions s ON s.id = r.session_id WHERE r.id = ? AND r.status = 'approved'`).bind(requestId).first<Row>();
  if (!r || !isSiteCalendar(r.calendar_id)) return;
  await db.batch([
    ...(r.kind === "cancel" ? [] : [clearMarkOnMove(db, r.session_id, r.new_start_at)]),
    r.kind === "cancel" ? db.prepare("UPDATE class_sessions SET gcal_status = 'cancelled', updated_at = datetime('now') WHERE id = ?").bind(r.session_id)
      : db.prepare(`UPDATE class_sessions SET start_at = ?1, end_at = ?2, original_start_at = CASE WHEN original_start_at = '' THEN ?3 ELSE original_start_at END,
          updated_at = datetime('now') WHERE id = ?4`).bind(r.new_start_at, r.new_end_at, r.old_start_at, r.session_id),
    db.prepare("UPDATE class_reschedule_requests SET status = 'done', applied_at = datetime('now') WHERE id = ?").bind(requestId)]);
}
/** An approved make-up or extra class in a site calendar. */
export async function applySiteBooking(env: Env, bookingId: number) {
  const db = env.DB, r = await db.prepare(`SELECT b.kind, b.calendar_id, b.start_at, b.end_at, u.display_name AS name, s.title FROM class_bookings b JOIN users u ON u.id = b.user_id
    LEFT JOIN class_sessions s ON s.id = b.for_session_id WHERE b.id = ? AND b.status = 'approved'`).bind(bookingId).first<Row>();
  if (!r || !isSiteCalendar(r.calendar_id)) return;
  const eventId = "booking" + bookingId;
  await db.batch([
    insertSession(env, String(r.calendar_id), eventId, r.kind === "makeup" ? `${r.title || r.name} (Make-up)` : `${r.name} – Extra class`, String(r.start_at), String(r.end_at)),
    db.prepare("UPDATE class_bookings SET status = 'done', event_id = ?, applied_at = datetime('now') WHERE id = ?").bind(eventId, bookingId)]);
}
