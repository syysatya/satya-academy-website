// Class schedule from Google Calendar.
// A small Google Apps Script in the teacher's Google account sends the classes here every 15 minutes
// (/api/calendar-sync/*, protected by a sync key). The teacher links each calendar to a student, and marks no-shows.
// Students see Upcoming, Completed, Cancelled and Expired (no-show) classes in the portal.
import { watchable } from "./class-video";
import { prepFor } from "./class-prep";
import type { Env } from "./worker";
import { shapeLog } from "./classlog";
import { currentUser, fail, int, json, readJson, text } from "./platform";
import { deletedFate, liveBySeries, seriesId, slotContinues } from "./class-rules";
import { validTimeZone } from "./reschedule-slots";
import { viewAsCookie } from "./viewas";
import { clearMarkOnMove } from "./attendance";
import { calendarsOff, forgetCalendar, releaseCalendars } from "./calendar-off";

type Row = Record<string, unknown>;
const KEY_SETTING = "calendar_sync_key_hash";
const LAST_SYNC_SETTING = "calendar_last_sync_at";
const MAX_EVENTS = 4000;
const DAY = 86400000;
// Calendars that are never classes of this academy: hidden (ignored) the first time they are seen. The teacher can change it.
const DEFAULT_IGNORE = /holiday|birthday|code\s*young|codeyoung|preply|personal|todoist|\btasks?\b/i;
// Calendars whose events never block a student's new class time (holidays, birthdays, task lists). Everything else,
// including ignored calendars such as Codeyoung or Preply, counts as busy time. The teacher can change it.
const DEFAULT_NO_AVAILABILITY = /holiday|birthday|todoist|\btasks?\b/i;
const MARKS = ["present", "no_show", "cancelled"];
const enc = new TextEncoder();

async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", enc.encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function sameString(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0; for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
// Accepts an ISO date-time with an offset or Z; returns it as UTC ISO, or "" if it is not a valid time.
export function isoUtc(value: unknown): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)) return "";
  const t = Date.parse(value);
  return Number.isFinite(t) ? new Date(t).toISOString() : "";
}

export type ClassStatus = "upcoming" | "live" | "completed" | "cancelled" | "expired";
// The one rule for every class:
//  cancelled  – one class of a repeating series deleted in Google Calendar (see class-rules.ts), title says "cancel",
//               or the teacher marked it cancelled
//  expired    – the teacher marked the student as a no-show
//  upcoming   – has not started yet;  live – happening now
//  completed  – has finished (the teacher can also tick "present" to confirm)
export function classStatus(s: { gcalStatus: string; title: string; startAt: string; endAt: string; mark: string | null }, nowIso: string): ClassStatus {
  // A make-up, extra or rescheduled class is a real class even if its title still carries "Cancelled" from the class it replaces.
  if (s.mark === "cancelled" || s.gcalStatus === "cancelled" || (/\bcancel(l?ed)?\b/i.test(s.title) && !/\b(make[- ]?up|extra class|rescheduled)\b/i.test(s.title))) return "cancelled";
  if (s.mark === "no_show") return "expired";
  if (s.startAt > nowIso) return "upcoming";
  if (s.endAt > nowIso) return "live";
  return "completed";
}
function shape(r: Row, nowIso: string): Row {
  const out = {
    id: r.id as number, title: String(r.title || r.calendar_name || "Class"), startAt: String(r.start_at), endAt: String(r.end_at),
    gcalStatus: String(r.gcal_status), mark: (r.mark as string | null) ?? null, autoMark: r.auto_mark === 1, calendarName: String(r.calendar_name || ""),
    rescheduledFrom: r.original_start_at && r.original_start_at !== r.start_at && r.gcal_status !== "cancelled" ? String(r.original_start_at) : "",
  };
  return { ...out, status: classStatus(out, nowIso) };
}

export async function getSetting(db: D1Database, key: string): Promise<string> {
  return (await db.prepare("SELECT value FROM app_settings WHERE key = ?").bind(key).first<{ value: string }>())?.value || "";
}
export async function setSetting(db: D1Database, key: string, value: string) {
  await db.prepare("INSERT INTO app_settings (key, value) VALUES (?1, ?2) ON CONFLICT (key) DO UPDATE SET value = ?2, updated_at = datetime('now')").bind(key, value).run();
}
export async function syncKeyOk(request: Request, env: Env): Promise<boolean> {
  const m = (request.headers.get("Authorization") || "").match(/^Bearer ([a-f0-9]{64})$/);
  if (!m) return false;
  const stored = await getSetting(env.DB, KEY_SETTING);
  return !!stored && sameString(await sha256Hex(m[1]), stored);
}
export async function runBatches(db: D1Database, statements: D1PreparedStatement[]) {
  for (let i = 0; i < statements.length; i += 50) await db.batch(statements.slice(i, i + 50));
}

export async function handleClasses(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  const isSync = p.startsWith("/api/calendar-sync/"), isAdmin = p === "/api/admin/classes" || p.startsWith("/api/admin/classes/"), isStudent = p === "/api/student/classes";
  if (!isSync && !isAdmin && !isStudent) return null;
  try {
    if (isSync) return await syncRoutes(request, env, p, method);
    if (method === "POST") {
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
    }
    const user = await currentUser(request, env);
    if (!user) return fail("Please log in.", 401, "login_required");
    if (user.must_change_password === 1) return fail("Please set a new password first.", 403, "must_change_password");
    if (isStudent) {
      if (method !== "GET" || user.role !== "student") return fail("Not found.", 404);
      // The portal sends the student's own time zone, so teachers can see class times as the student sees them. Not while the admin views as the student: that is the admin's zone.
      const tz = text(url.searchParams.get("tz"), 60);
      if (tz && validTimeZone(tz) && !viewAsCookie(request)) await env.DB.prepare("UPDATE users SET time_zone = ?1 WHERE id = ?2 AND time_zone <> ?1").bind(tz, user.id).run().catch(() => {});
      return await studentClasses(env, user.id);
    }
    if (user.role !== "admin") return fail("Teacher only.", 403);
    return await adminRoutes(request, env, url, p, method);
  } catch (error) {
    console.error("Classes API error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

// ================= Google Apps Script → site =================
async function syncRoutes(request: Request, env: Env, p: string, method: string): Promise<Response> {
  if (method !== "POST") return fail("Method not allowed.", 405);
  if (!(await syncKeyOk(request, env))) return fail("Sync key is missing or wrong. Copy a fresh script from the teacher dashboard.", 401);
  const db = env.DB, b = await readJson(request);

  // Step 1: the script reports every calendar; the reply says which calendars to read and for which dates.
  if (p === "/api/calendar-sync/calendars") {
    const list = Array.isArray(b.calendars) ? b.calendars.slice(0, 300) : [];
    const stmts: D1PreparedStatement[] = [];
    for (const c of list as Row[]) {
      const id = text(c.id, 300), name = text(c.name, 200), tz = text(c.timeZone, 60);
      if (!id) continue;
      stmts.push(db.prepare(`INSERT INTO calendar_sources (calendar_id, name, time_zone, ignored, availability) VALUES (?1, ?2, ?3, ?4, ?5)
        ON CONFLICT (calendar_id) DO UPDATE SET name = ?2, time_zone = ?3, last_seen_at = datetime('now')`)
        .bind(id, name, tz, DEFAULT_IGNORE.test(name) ? 1 : 0, DEFAULT_NO_AVAILABILITY.test(name) ? 0 : 1));
    }
    await runBatches(db, stmts);
    await releaseCalendars(db); // students switched off: their calendars are not read and do not block time
    const { results } = await db.prepare(`SELECT DISTINCT cs.calendar_id AS id FROM calendar_sources cs
      JOIN calendar_students st ON st.calendar_id = cs.calendar_id WHERE cs.ignored = 0`).all<{ id: string }>();
    const now = Date.now();
    // Calendars whose busy times block students' new class times (script version 2 and later reads these).
    // The admin's own calendars that are linked to a student always count. Other teachers' classes already block their own times.
    const { results: avail } = await db.prepare(`SELECT cs.calendar_id AS id FROM calendar_sources cs WHERE cs.availability = 1 OR (cs.ignored = 0
      AND (cs.teacher_id IS NULL OR cs.teacher_id IN (SELECT id FROM teachers WHERE user_id IS NOT NULL))
      AND EXISTS (SELECT 1 FROM calendar_students st WHERE st.calendar_id = cs.calendar_id))`).all<{ id: string }>();
    // Only calendars this Google account can still open (a deleted or unshared calendar made the whole sync stop with "Not Found").
    const seen = new Set((list as Row[]).map((c) => text(c.id, 300)));
    const ok = (id: string) => !seen.size || seen.has(id);
    return json({ wanted: results.map((r) => r.id).filter(ok), from: new Date(now - 120 * DAY).toISOString(), to: new Date(now + 180 * DAY).toISOString(),
      availability: avail.map((r) => r.id).filter(ok), busyFrom: new Date(now).toISOString(), busyTo: new Date(now + 16 * DAY).toISOString() });
  }

  // Step 2: all classes of one calendar between from and to.
  if (p === "/api/calendar-sync/events") {
    const calendarId = text(b.calendarId, 300), from = isoUtc(b.from), to = isoUtc(b.to);
    if (!calendarId || !from || !to || from >= to) return fail("calendarId, from and to are required.");
    const linked = await db.prepare(`SELECT 1 AS ok FROM calendar_sources cs JOIN calendar_students st ON st.calendar_id = cs.calendar_id
      WHERE cs.calendar_id = ? AND cs.ignored = 0 LIMIT 1`).bind(calendarId).first();
    if (!linked) return json({ ok: true, skipped: true });
    const events = Array.isArray(b.events) ? (b.events as Row[]) : [];
    if (events.length > MAX_EVENTS) return fail("Too many events in one request.", 413);
    // Only write what changed: compare each event with the row already stored. Rewriting every class on
    // every 15-minute run used ~12,000 D1 rows written per hour and hit the free daily limit.
    // Only the stored classes in this window (plus a day): reading whole calendars on every 15-minute run
    // added up against D1's daily read limit. An event that moved in from outside is simply written again.
    const since = new Date(Date.parse(from) - 86400000).toISOString();
    const { results: existingRows } = await db.prepare(`SELECT event_id, title, start_at, end_at, original_start_at, gcal_status, meet_url
      FROM class_sessions WHERE calendar_id = ?1 AND (start_at >= ?2 OR original_start_at >= ?2)`).bind(calendarId, since).all<Row>();
    const existing = new Map<string, Row>();
    for (const r of existingRows) existing.set(String(r.event_id), r);
    const seen = new Set<string>();
    const stmts: D1PreparedStatement[] = [];
    const nowIso = new Date().toISOString();
    let saved = 0, changed = 0;
    // A deleted class only counts as Cancelled when the same weekly slot of its series goes on after it (see class-rules.ts).
    const live = liveBySeries(events.map((e) => ({ id: text(e.id, 1100), status: String(e.status), start: isoUtc(e.start), recurringEventId: text(e.recurringEventId, 1100) })));
    const markRemoved = (eventId: string) => db.prepare("UPDATE class_sessions SET gcal_status = 'removed', updated_at = datetime('now') WHERE calendar_id = ?1 AND event_id = ?2").bind(calendarId, eventId);
    for (const e of events) {
      const eventId = text(e.id, 1100), status = e.status === "cancelled" ? "cancelled" : "confirmed";
      if (!eventId) continue;
      let title = text(e.title, 200);
      const original = isoUtc(e.originalStart);
      let start = isoUtc(e.start), end = isoUtc(e.end);
      const meet = meetLink(e.meetUrl);
      const old = existing.get(eventId);
      if (status === "cancelled") {
        seen.add(eventId);
        // Deleted classes often come without times: use the original start, or the times we already have.
        start = start || original || (old ? String(old.start_at) : "");
        if (!end || end <= start) end = old && String(old.start_at) === start ? String(old.end_at) : start ? new Date(Date.parse(start) + 3600000).toISOString() : "";
        const series = seriesId(eventId, text(e.recurringEventId, 1100));
        const fate = start ? deletedFate({
          series, continues: slotContinues(start, live.get(series) || []),
          wasHeld: !!old && old.gcal_status === "confirmed" && String(old.end_at) <= nowIso,
        }) : "removed";
        if (fate === "removed") {
          if (old && old.gcal_status !== "removed") stmts.push(markRemoved(eventId));
          continue;
        }
        saved++;
        if (fate === "held") {
          // The series was deleted later (student left / schedule changed); this class had already happened.
          title = old ? String(old.title) : title; // keep the real title (Google may send "CANCELLED")
          if (old && old.gcal_status === "confirmed" && String(old.start_at) === start && String(old.end_at) === end && String(old.title) === title) continue;
          stmts.push(db.prepare(`INSERT INTO class_sessions (calendar_id, event_id, title, start_at, end_at, original_start_at, gcal_status)
            VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'confirmed')
            ON CONFLICT (calendar_id, event_id) DO UPDATE SET title = ?3, start_at = ?4, end_at = ?5, gcal_status = 'confirmed', updated_at = datetime('now')`)
            .bind(calendarId, eventId, title, start, end, original));
          continue;
        }
        if (old && old.gcal_status === "cancelled" && (!title || title === String(old.title))) continue;
        stmts.push(db.prepare(`INSERT INTO class_sessions (calendar_id, event_id, title, start_at, end_at, original_start_at, gcal_status)
          VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'cancelled')
          ON CONFLICT (calendar_id, event_id) DO UPDATE SET gcal_status = 'cancelled', title = CASE WHEN ?3 <> '' THEN ?3 ELSE title END, updated_at = datetime('now')`)
          .bind(calendarId, eventId, title, start, end, original));
        continue;
      }
      if (!start || !end || end <= start) continue; // all-day or broken events are not classes
      seen.add(eventId);
      saved++;
      if (old && old.gcal_status === "confirmed" && String(old.title) === title && String(old.start_at) === start
        && String(old.end_at) === end && String(old.original_start_at ?? "") === original && String(old.meet_url ?? "") === meet) continue;
      if (start > nowIso && (!old || String(old.start_at) !== start)) // no "old": it may have moved here from outside this date range
        stmts.push(clearMarkOnMove(db, null, start, calendarId, eventId));
      stmts.push(db.prepare(`INSERT INTO class_sessions (calendar_id, event_id, title, start_at, end_at, original_start_at, gcal_status, meet_url)
        VALUES (?1, ?2, ?3, ?4, ?5, ?6, 'confirmed', ?7)
        ON CONFLICT (calendar_id, event_id) DO UPDATE SET title = ?3, start_at = ?4, end_at = ?5, original_start_at = ?6, gcal_status = 'confirmed', meet_url = ?7, updated_at = datetime('now')`)
        .bind(calendarId, eventId, title, start, end, original, meet));
    }
    // Classes in this date range that Google no longer has at all are hidden (not shown as cancelled),
    // except finished classes of a repeating series: Google drops a deleted series after a while, but they happened.
    for (const r of existingRows) {
      const id = String(r.event_id), st = String(r.start_at);
      if (r.gcal_status === "confirmed" && String(r.end_at) <= nowIso && seriesId(id)) continue;
      if (!seen.has(id) && r.gcal_status !== "removed" && st >= from && st < to) {
        stmts.push(db.prepare("UPDATE class_sessions SET gcal_status = 'removed', updated_at = datetime('now') WHERE calendar_id = ?1 AND event_id = ?2").bind(calendarId, id));
      }
    }
    changed = stmts.length;
    stmts.push(db.prepare("UPDATE calendar_sources SET last_synced_at = datetime('now') WHERE calendar_id = ?").bind(calendarId));
    await runBatches(db, stmts);
    await setSetting(db, LAST_SYNC_SETTING, new Date().toISOString());
    return json({ ok: true, saved, changed });
  }
  return fail("Not found.", 404);
}

// ================= Student =================
// Only https video-call links (Google Meet, Zoom, Teams) are kept.
export function meetLink(v: unknown): string {
  const s = typeof v === "string" ? v.trim() : "";
  return /^https:\/\/(meet\.google\.com|([\w-]+\.)?zoom\.us|teams\.microsoft\.com)\/[^\s"'<>]{1,300}$/.test(s) ? s : "";
}

export async function studentClasses(env: Env, userId: number): Promise<Response> {
  const now = Date.now(), nowIso = new Date(now).toISOString();
  const { results } = await env.DB.prepare(`SELECT s.id, s.title, s.start_at, s.end_at, s.original_start_at, s.gcal_status, s.meet_url, a.mark, cs.name AS calendar_name,
        COALESCE((SELECT t.display_name FROM teachers t WHERE t.id = cs.teacher_id), (SELECT t.display_name FROM teachers t WHERE t.user_id IS NOT NULL ORDER BY t.id LIMIT 1), '') AS teacher_name,
        EXISTS (SELECT 1 FROM class_boards b WHERE b.session_id = s.id) AS has_board
      FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id AND cs.ignored = 0
      JOIN class_sessions s ON s.calendar_id = st.calendar_id AND s.gcal_status <> 'removed' AND s.hidden = 0
      LEFT JOIN class_attendance a ON a.session_id = s.id AND a.user_id = st.user_id
     WHERE st.user_id = ?1 AND s.start_at >= ?2 AND s.start_at < ?3 ORDER BY s.start_at`)
    .bind(userId, new Date(now - 180 * DAY).toISOString(), new Date(now + 180 * DAY).toISOString()).all<Row>();
  // The join link is only sent for classes starting within a day that have not ended (the page shows Join 15 minutes before).
  const soon = new Date(now + DAY).toISOString();
  // Class logs (glimpses) the teacher wrote, without the private note; topic ids become names.
  const logs = await env.DB.prepare(`SELECT l.* FROM class_logs l JOIN class_sessions s ON s.id = l.session_id
    JOIN calendar_students st ON st.calendar_id = s.calendar_id AND st.user_id = ?`).bind(userId).all<Row>();
  const logBy = new Map(logs.results.map((l) => [Number(l.session_id), shapeLog(l, false)]));
  const skillIds = [...new Set([...logBy.values()].flatMap((l) => l.skillIds as number[]))];
  const names = new Map<number, string>();
  for (let i = 0; i < skillIds.length; i += 90) {
    const part = skillIds.slice(i, i + 90);
    const r2 = await env.DB.prepare(`SELECT id, title FROM bank_skills WHERE id IN (${part.map(() => "?").join(",")})`).bind(...part).all<{ id: number; title: string }>();
    r2.results.forEach((k) => names.set(k.id, k.title));
  }
  const videos = await watchable(env.DB, userId); // classes with a video this student can watch (class-video.ts)
  const classes = results.map((r) => {
    const c = shape(r, nowIso) as Row;
    if (videos.has(Number(r.id))) c.hasVideo = true;
    const lg = logBy.get(Number(r.id));
    if (lg) c.log = { ...lg, skills: (lg.skillIds as number[]).map((id) => names.get(id)).filter(Boolean) };
    const joinable = r.gcal_status === "confirmed" && String(r.start_at) <= soon && String(r.end_at) > nowIso;
    const out = { ...c, hasBoard: r.has_board === 1, teacher: String(r.teacher_name || "") };
    return joinable ? { ...out, joinable: true } : out; // Join opens the class board; Meet is a backup the teacher unlocks there
  });
  // What the student shared for upcoming classes.
  const up = (classes as Row[]).filter((c) => String(c.endAt) > nowIso).map((c) => Number(c.id)), prep = await prepFor(env.DB, up, userId);
  for (const c of classes as Row[]) { const p = prep.get(Number(c.id)); if (p) c.prep = { note: p.note, files: p.files }; }
  return json({ classes, lastSyncAt: await getSetting(env.DB, LAST_SYNC_SETTING), now: nowIso });
}

// ================= Teacher =================
async function adminRoutes(request: Request, env: Env, url: URL, p: string, method: string): Promise<Response> {
  const db = env.DB;
  let m: RegExpMatchArray | null;

  if (method === "GET" && p === "/api/admin/classes/overview") {
    await releaseCalendars(db); // also covers students switched off before this existed
    const [cals, links, students, hasKey, lastSync, off] = await Promise.all([
      db.prepare("SELECT calendar_id AS id, name, time_zone AS timeZone, ignored, availability, last_synced_at AS lastSyncedAt FROM calendar_sources ORDER BY ignored, name COLLATE NOCASE").all<Row>(),
      db.prepare("SELECT calendar_id AS id, user_id AS userId FROM calendar_students").all<{ id: string; userId: number }>(),
      db.prepare("SELECT id, display_name AS displayName, active FROM users WHERE role = 'student' AND web = 0 ORDER BY display_name COLLATE NOCASE").all<Row>(),
      getSetting(db, KEY_SETTING), getSetting(db, LAST_SYNC_SETTING), calendarsOff(db),
    ]);
    const calendars = cals.results.map((c) => ({ ...c, studentsOff: off.has(String(c.id)), studentIds: links.results.filter((l) => l.id === c.id).map((l) => l.userId) }));
    return json({ connected: !!hasKey, lastSyncAt: lastSync, calendars, students: students.results });
  }
  // New sync key: shown once, kept only as a hash. Any older script stops working.
  if (method === "POST" && p === "/api/admin/classes/sync-key") {
    const key = [...crypto.getRandomValues(new Uint8Array(32))].map((x) => x.toString(16).padStart(2, "0")).join("");
    await setSetting(db, KEY_SETTING, await sha256Hex(key));
    return json({ key, site: url.origin });
  }
  // Does this calendar's events block students' new class times? (one click in the calendar list)
  if (method === "POST" && p === "/api/admin/classes/calendar-busy") {
    const b = await readJson(request);
    const r = await db.prepare("UPDATE calendar_sources SET availability = ? WHERE calendar_id = ?").bind(b.busy === true ? 1 : 0, text(b.calendarId, 300)).run();
    if (!r.meta.changes) return fail("Calendar not found.", 404);
    return json({ ok: true });
  }
  if (method === "POST" && p === "/api/admin/classes/calendar") {
    const b = await readJson(request);
    const id = text(b.calendarId, 300);
    if (!id || !(await db.prepare("SELECT 1 AS ok FROM calendar_sources WHERE calendar_id = ?").bind(id).first())) return fail("Calendar not found.", 404);
    const ids = Array.isArray(b.studentIds) ? [...new Set(b.studentIds.map(int).filter((n): n is number => n !== null))].slice(0, 100) : [];
    const stmts = [
      db.prepare("UPDATE calendar_sources SET ignored = ?1, availability = CASE WHEN ?3 IS NULL THEN availability ELSE ?3 END WHERE calendar_id = ?2")
        .bind(b.ignored === true ? 1 : 0, id, typeof b.availability === "boolean" ? (b.availability ? 1 : 0) : null),
      // Switched-off students are not in the form's list, so their link is kept (it returns with them when they are switched on).
      db.prepare("DELETE FROM calendar_students WHERE calendar_id = ? AND user_id IN (SELECT id FROM users WHERE active = 1)").bind(id),
      ...ids.map((uid) => db.prepare("INSERT OR IGNORE INTO calendar_students (calendar_id, user_id) SELECT ?, id FROM users WHERE id = ? AND role = 'student'").bind(id, uid)),
    ];
    await db.batch(stmts);
    if (await db.prepare("SELECT 1 AS ok FROM calendar_students x JOIN users u ON u.id = x.user_id AND u.active = 1 WHERE x.calendar_id = ? LIMIT 1").bind(id).first()) await forgetCalendar(db, id).run(); // in use again, with the ticks just saved
    return json({ ok: true });
  }
  // Classes for every linked student between two dates (default: last 14 days and next 7 days).
  if (method === "GET" && p === "/api/admin/classes") {
    const now = Date.now(), nowIso = new Date(now).toISOString();
    const q = (name: string) => { const v = url.searchParams.get(name); return v === null || v === "" ? null : int(v); };
    const back = Math.min(Math.max(q("back") ?? 14, 0), 180), ahead = Math.min(Math.max(q("ahead") ?? 7, 0), 180);
    const studentId = q("student");
    // Optional exact dates (YYYY-MM-DD, teacher's own day boundaries sent as ISO) override back/ahead. Max ~13 months.
    const fromQ = isoUtc(url.searchParams.get("from")), toQ = isoUtc(url.searchParams.get("to"));
    const range = fromQ && toQ && fromQ < toQ && Date.parse(toQ) - Date.parse(fromQ) <= 400 * DAY ? [fromQ, toQ] : null;
    const { results } = await db.prepare(`SELECT s.id, s.title, s.start_at, s.end_at, s.original_start_at, s.gcal_status, s.hidden, a.mark, a.auto AS auto_mark, cs.name AS calendar_name,
          COALESCE((SELECT t.display_name FROM teachers t WHERE t.id = cs.teacher_id), (SELECT t.display_name FROM teachers t WHERE t.user_id IS NOT NULL ORDER BY t.id LIMIT 1), '') AS teacher_name,
          u.id AS user_id, u.display_name AS student_name
        FROM calendar_sources cs CROSS JOIN class_sessions s ON s.calendar_id = cs.calendar_id AND cs.ignored = 0
        JOIN calendar_students st ON st.calendar_id = s.calendar_id JOIN users u ON u.id = st.user_id
        LEFT JOIN class_attendance a ON a.session_id = s.id AND a.user_id = u.id
       WHERE s.gcal_status <> 'removed' AND s.start_at >= ?1 AND s.start_at < ?2 AND (?3 IS NULL OR u.id = ?3)
       ORDER BY s.start_at, u.display_name COLLATE NOCASE`)
      .bind(range ? range[0] : new Date(now - back * DAY).toISOString(), range ? range[1] : new Date(now + ahead * DAY).toISOString(), studentId).all<Row>();
    return json({ classes: results.map((r) => ({ ...shape(r, nowIso), hidden: r.hidden === 1, studentId: r.user_id, studentName: r.student_name, teacherName: String(r.teacher_name || "") })), now: nowIso });
  }
  // Monthly summary: every class of the last ~6 months and next ~2 months, slim (the page groups them by month).
  if (method === "GET" && p === "/api/admin/classes/stats") {
    const now = Date.now(), nowIso = new Date(now).toISOString(), sv = url.searchParams.get("student"), studentId = sv ? int(sv) : null;
    const fromQ = isoUtc(url.searchParams.get("from")), toQ = isoUtc(url.searchParams.get("to"));
    const from = fromQ && Date.parse(fromQ) > now - 400 * DAY ? Math.min(Date.parse(fromQ), now - 190 * DAY) : now - 190 * DAY;
    const to = toQ && Date.parse(toQ) < now + 400 * DAY ? Math.max(Date.parse(toQ), now + 62 * DAY) : now + 62 * DAY;
    const { results } = await db.prepare(`SELECT s.title, s.start_at, s.end_at, s.gcal_status, a.mark, u.id AS user_id, u.display_name AS student_name,
          (SELECT b.kind FROM class_bookings b WHERE b.event_id = s.event_id AND b.calendar_id = s.calendar_id LIMIT 1) AS kind
        FROM calendar_sources cs CROSS JOIN class_sessions s ON s.calendar_id = cs.calendar_id AND cs.ignored = 0
        JOIN calendar_students st ON st.calendar_id = s.calendar_id JOIN users u ON u.id = st.user_id
        LEFT JOIN class_attendance a ON a.session_id = s.id AND a.user_id = u.id
       WHERE s.gcal_status <> 'removed' AND s.hidden = 0 AND s.start_at >= ?1 AND s.start_at < ?2 AND (?3 IS NULL OR u.id = ?3)`)
      .bind(new Date(from).toISOString(), new Date(to).toISOString(), studentId).all<Row>();
    return json({ now: nowIso, classes: results.map((r) => ({ startAt: String(r.start_at), studentId: r.user_id, studentName: r.student_name, kind: r.kind || "",
      status: classStatus({ gcalStatus: String(r.gcal_status), title: String(r.title || ""), startAt: String(r.start_at), endAt: String(r.end_at), mark: (r.mark as string | null) ?? null }, nowIso) })) });
  }
  // Hide a class created by mistake (for every student on that calendar), or show it again.
  if (method === "POST" && (m = p.match(/^\/api\/admin\/classes\/(\d+)\/hide$/))) {
    const b = await readJson(request);
    const r = await db.prepare("UPDATE class_sessions SET hidden = ? WHERE id = ?").bind(b.hidden === false ? 0 : 1, Number(m[1])).run();
    if (!r.meta.changes) return fail("Class not found.", 404);
    return json({ ok: true });
  }
  if (method === "POST" && (m = p.match(/^\/api\/admin\/classes\/(\d+)\/mark$/))) {
    const b = await readJson(request);
    const sessionId = Number(m[1]), userId = int(b.userId), mark = typeof b.mark === "string" ? b.mark : "";
    if (userId === null || (mark !== "" && !MARKS.includes(mark))) return fail("Choose present, no-show or cancelled.");
    const ok = await db.prepare(`SELECT 1 AS ok FROM class_sessions s JOIN calendar_students st ON st.calendar_id = s.calendar_id AND st.user_id = ? WHERE s.id = ?`).bind(userId, sessionId).first();
    if (!ok) return fail("Class not found for this student.", 404);
    if (!mark) await db.prepare("DELETE FROM class_attendance WHERE session_id = ? AND user_id = ?").bind(sessionId, userId).run();
    else await db.prepare(`INSERT INTO class_attendance (session_id, user_id, mark) VALUES (?1, ?2, ?3)
      ON CONFLICT (session_id, user_id) DO UPDATE SET mark = ?3, auto = 0, marked_at = datetime('now')`).bind(sessionId, userId, mark).run();
    return json({ ok: true });
  }
  return fail("Not found.", 404);
}
