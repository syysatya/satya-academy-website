// Teacher availability: weekly hours + dated time off / extra hours, per teacher.
//   Teacher: GET  /api/teach/availability?from=&to=        their hours, changes, classes (and busy times for the admin)
//            POST /api/teach/availability {hours}           save weekly hours
//            POST /api/teach/availability/changes {kind, start, end, note}
//            POST /api/teach/availability/changes/<id>/delete
//   Admin:   GET  /api/admin/availability                  teachers to choose from
//            GET  /api/admin/availability/<teacherId>?from=&to=
// Booked classes are never changed here: they stay booked even inside time off (moving one needs a class-change request).
// Free one-hour slots for students (reschedule, make-up, extra) come from slotContext() + heldFor() below, so each student
// sees only their own teacher's free times.
import type { Env } from "./worker";
import { currentUser, fail, int, json, readJson, text } from "./platform";
import { currentTeacher, TEACHES } from "./teachers";
import { getSetting, isoUtc } from "./classes";
import { type Block, type TeachingHours, cleanHours, emptyHours } from "./reschedule-slots";

type Row = Record<string, unknown>;
const HOURS_SETTING = "teacher_hours";          // the admin's hours before per-teacher availability (fallback)
const BUSY_SETTING = "teacher_busy";            // the admin's busy times, sent by the Google script
const BUSY_SYNC_SETTING = "teacher_busy_synced_at";
const BUSY_FRESH_MS = 2 * 3600000;              // older busy times than this: don't offer slots (the script has stopped)
const OPEN = "('pending','approved')";
const DAY = 86400000;

// ---------- shared helpers (also used by reschedule.ts and bookings.ts) ----------
export const hasHours = (h: TeachingHours) => h.days.some((d) => d.length > 0);
export async function loadHours(db: D1Database): Promise<TeachingHours> {
  try { return cleanHours(JSON.parse(await getSetting(db, HOURS_SETTING))) || emptyHours(); } catch { return emptyHours(); }
}
export async function loadBusy(db: D1Database): Promise<{ blocks: Block[]; syncedAt: string }> {
  const [raw, syncedAt] = await Promise.all([getSetting(db, BUSY_SETTING), getSetting(db, BUSY_SYNC_SETTING)]);
  let blocks: Block[] = [];
  try { const v = JSON.parse(raw); if (Array.isArray(v)) blocks = v.filter((b) => Array.isArray(b) && b.length === 2) as Block[]; } catch { /* none yet */ }
  return { blocks, syncedAt };
}
export const busyFresh = (syncedAt: string, nowMs: number) => !!syncedAt && nowMs - Date.parse(syncedAt) < BUSY_FRESH_MS;
// All open (pending/approved) new times, for any teacher. Kept for older callers.
export async function heldBlocks(db: D1Database, exceptRequestId: number | null, exceptSessionId: number | null, exceptBookingId: number | null = null): Promise<Block[]> {
  const [{ results }, bk] = await Promise.all([
    db.prepare(`SELECT id, session_id, new_start_at, new_end_at FROM class_reschedule_requests WHERE status IN ${OPEN}`).all<Row>(),
    db.prepare(`SELECT id, start_at, end_at FROM class_bookings WHERE status IN ${OPEN}`).all<Row>().catch(() => ({ results: [] as Row[] })),
  ]);
  return results.filter((r) => r.id !== exceptRequestId && r.session_id !== exceptSessionId)
    .map((r) => [Date.parse(String(r.new_start_at)), Date.parse(String(r.new_end_at))] as Block)
    .concat(bk.results.filter((r) => r.id !== exceptBookingId).map((r) => [Date.parse(String(r.start_at)), Date.parse(String(r.end_at))] as Block));
}

// ---------- per teacher ----------
export async function adminTeacherId(db: D1Database): Promise<number | null> {
  const r = await db.prepare("SELECT id FROM teachers WHERE user_id IS NOT NULL ORDER BY id LIMIT 1").first<{ id: number }>().catch(() => null);
  return r?.id ?? null;
}
// The teacher who teaches a calendar (calendar_sources.teacher_id; NULL = the admin).
export async function teacherForCalendar(db: D1Database, calendarId: string): Promise<number | null> {
  const r = await db.prepare("SELECT teacher_id FROM calendar_sources WHERE calendar_id = ?").bind(calendarId).first<{ teacher_id: number | null }>();
  return r && r.teacher_id != null ? r.teacher_id : adminTeacherId(db);
}
async function isAdminTeacher(db: D1Database, teacherId: number) {
  const r = await db.prepare("SELECT user_id FROM teachers WHERE id = ?").bind(teacherId).first<{ user_id: number | null }>();
  return !!r && r.user_id != null;
}
export async function teacherHours(db: D1Database, teacherId: number): Promise<TeachingHours> {
  const r = await db.prepare("SELECT hours FROM teacher_availability WHERE teacher_id = ?").bind(teacherId).first<{ hours: string }>().catch(() => null);
  if (r) { try { const h = cleanHours(JSON.parse(r.hours)); if (h) return h; } catch { /* fall through */ } }
  return (await isAdminTeacher(db, teacherId)) ? loadHours(db) : emptyHours();
}
export async function saveTeacherHours(db: D1Database, teacherId: number, hours: TeachingHours) {
  await db.prepare(`INSERT INTO teacher_availability (teacher_id, hours, updated_at) VALUES (?1, ?2, datetime('now'))
    ON CONFLICT(teacher_id) DO UPDATE SET hours = excluded.hours, updated_at = excluded.updated_at`).bind(teacherId, JSON.stringify(hours)).run();
}
async function changesFor(db: D1Database, teacherId: number, fromIso: string, toIso: string) {
  const { results } = await db.prepare(`SELECT id, kind, start_at, end_at, note FROM teacher_availability_changes
    WHERE teacher_id = ?1 AND end_at > ?2 AND start_at < ?3 ORDER BY start_at`).bind(teacherId, fromIso, toIso).all<Row>().catch(() => ({ results: [] as Row[] }));
  return results;
}
async function classesFor(db: D1Database, teacherId: number, fromIso: string, toIso: string) {
  const { results } = await db.prepare(`SELECT s.id, s.title, s.start_at, s.end_at, s.gcal_status,
      (cs.calendar_id LIKE 'site:%' OR EXISTS (SELECT 1 FROM calendar_students st WHERE st.calendar_id = cs.calendar_id)) AS linked FROM calendar_sources cs CROSS JOIN class_sessions s ON s.calendar_id = cs.calendar_id
    WHERE ${TEACHES} AND cs.ignored = 0 AND s.gcal_status <> 'removed' AND s.hidden = 0 AND s.end_at > ?2 AND s.start_at < ?3 AND s.start_at > ?4 ORDER BY s.start_at`)
    .bind(teacherId, fromIso, toIso, new Date(Date.parse(fromIso) - 86400000).toISOString()).all<Row>();
  return results;
}
// Demo classes assigned to this teacher (Admin → Trial requests), unless closed as "not converted".
async function demosFor(db: D1Database, teacherId: number, fromIso: string, toIso: string) {
  const { results } = await db.prepare(`SELECT id, student_name, subject, demo_at AS start_at,
      strftime('%Y-%m-%dT%H:%M:%fZ', demo_at, '+' || demo_minutes || ' minutes') AS end_at FROM trial_requests
    WHERE teacher_id = ?1 AND demo_at IS NOT NULL AND status <> 'closed' AND demo_at < ?3
      AND strftime('%Y-%m-%dT%H:%M:%fZ', demo_at, '+' || demo_minutes || ' minutes') > ?2 ORDER BY demo_at`)
    .bind(teacherId, fromIso, toIso).all<Row>().catch(() => ({ results: [] as Row[] }));
  return results;
}
const toBlocks = (rows: Row[], a = "start_at", b = "end_at") => rows.map((r) => [Date.parse(String(r[a])), Date.parse(String(r[b]))] as Block).filter((x) => x[1] > x[0]);

// What freeSlots() needs for one teacher: weekly hours, extra hours, and everything busy (classes, time off,
// and for the admin the Google script's busy times). open = false when there is nothing to offer yet.
export async function slotContext(db: D1Database, teacherId: number | null, nowMs: number) {
  if (teacherId == null) return { open: false, notice: "Your teacher hasn't opened times yet.", hours: emptyHours(), extra: [] as Block[], busy: [] as Block[] };
  const fromIso = new Date(nowMs - DAY).toISOString(), toIso = new Date(nowMs + 16 * DAY).toISOString();
  const [hours, changes, admin] = await Promise.all([teacherHours(db, teacherId), changesFor(db, teacherId, fromIso, toIso), isAdminTeacher(db, teacherId)]);
  const extra = toBlocks(changes.filter((c) => c.kind === "extra"));
  let busy = toBlocks(changes.filter((c) => c.kind === "off"));
  if (admin) {
    const b = await loadBusy(db);
    if (!busyFresh(b.syncedAt, nowMs)) return { open: false, notice: "Changing class times is paused for a moment. Please try again later.", hours, extra, busy };
    // The admin's linked classes are busy too, whatever the calendar's own setting and without waiting for the script.
    busy = busy.concat(b.blocks, toBlocks((await classesFor(db, teacherId, fromIso, toIso)).filter((c) => c.gcal_status === "confirmed" && c.linked === 1)));
  } else {
    busy = busy.concat(toBlocks(await classesFor(db, teacherId, fromIso, toIso)));
  }
  busy = busy.concat(toBlocks(await demosFor(db, teacherId, fromIso, toIso))); // booked demos are never offered to students
  const open = hasHours(hours) || extra.length > 0;
  return { open, notice: open ? "" : "Your teacher hasn't opened times yet.", hours, extra, busy };
}
// Open (pending/approved) new times of this teacher's students only.
export async function heldFor(db: D1Database, teacherId: number | null, exceptRequestId: number | null, exceptSessionId: number | null, exceptBookingId: number | null = null): Promise<Block[]> {
  if (teacherId == null) return heldBlocks(db, exceptRequestId, exceptSessionId, exceptBookingId);
  const [{ results }, bk] = await Promise.all([
    db.prepare(`SELECT r.id, r.session_id, r.new_start_at, r.new_end_at FROM class_reschedule_requests r JOIN class_sessions s ON s.id = r.session_id
      JOIN calendar_sources cs ON cs.calendar_id = s.calendar_id WHERE r.status IN ${OPEN} AND ${TEACHES}`).bind(teacherId).all<Row>(),
    db.prepare(`SELECT b.id, b.start_at, b.end_at FROM class_bookings b JOIN calendar_sources cs ON cs.calendar_id = b.calendar_id
      WHERE b.status IN ${OPEN} AND ${TEACHES}`).bind(teacherId).all<Row>().catch(() => ({ results: [] as Row[] })),
  ]);
  return results.filter((r) => r.id !== exceptRequestId && r.session_id !== exceptSessionId).map((r) => [Date.parse(String(r.new_start_at)), Date.parse(String(r.new_end_at))] as Block)
    .concat(bk.results.filter((r) => r.id !== exceptBookingId).map((r) => [Date.parse(String(r.start_at)), Date.parse(String(r.end_at))] as Block));
}

// ---------- routes ----------
function range(url: URL, nowMs: number): [string, string] | null {
  const f = Date.parse(isoUtc(url.searchParams.get("from") || "")), t = Date.parse(isoUtc(url.searchParams.get("to") || ""));
  const from = Number.isFinite(f) ? f : nowMs - 7 * DAY, to = Number.isFinite(t) ? t : nowMs + 21 * DAY;
  if (to <= from || to - from > 62 * DAY) return null;
  return [new Date(from).toISOString(), new Date(to).toISOString()];
}
async function weekData(db: D1Database, teacherId: number, url: URL) {
  const nowMs = Date.now(), r = range(url, nowMs);
  if (!r) return fail("Choose a range of up to 8 weeks.");
  const [t, hours, changes, classes, admin] = await Promise.all([
    db.prepare("SELECT id, display_name FROM teachers WHERE id = ?").bind(teacherId).first<Row>(),
    teacherHours(db, teacherId), changesFor(db, teacherId, r[0], r[1]), classesFor(db, teacherId, r[0], r[1]), isAdminTeacher(db, teacherId),
  ]);
  const demos = await demosFor(db, teacherId, r[0], r[1]);
  if (!t) return fail("Teacher not found.", 404);
  let busy: Block[] = [], busySyncedAt = "";
  if (admin) {
    const b = await loadBusy(db), f = Date.parse(r[0]), e = Date.parse(r[1]);
    // The script's busy times include the admin's own class calendars: leave out blocks that are exactly a class.
    const cls = new Set(classes.map((c) => Date.parse(String(c.start_at)) + "|" + Date.parse(String(c.end_at))));
    busy = b.blocks.filter((x) => x[1] > f && x[0] < e && !cls.has(x[0] + "|" + x[1])); busySyncedAt = b.syncedAt;
  }
  return json({
    teacher: { id: t.id, name: t.display_name, isAdmin: admin }, hours, from: r[0], to: r[1],
    changes: changes.map((c) => ({ id: c.id, kind: c.kind, startAt: c.start_at, endAt: c.end_at, note: c.note })),
    classes: classes.map((c) => ({ id: c.id, title: c.title, startAt: c.start_at, endAt: c.end_at })),
    demos: demos.map((d) => ({ id: d.id, title: `Demo – ${d.subject} · ${d.student_name}`, startAt: d.start_at, endAt: d.end_at })),
    busy: busy.map((x) => ({ startAt: new Date(x[0]).toISOString(), endAt: new Date(x[1]).toISOString() })), busySyncedAt,
  });
}

// Saves weekly hours, adds time off / extra hours, or removes one, for one teacher. sub = "", "/changes" or "/changes/<id>/delete".
// Used by teachers for themselves and by the admin for any teacher (e.g. after a WhatsApp confirmation).
async function writeAvailability(db: D1Database, teacherId: number, sub: string, b: Row): Promise<Response | null> {
  let m: RegExpMatchArray | null;
    if (sub === "") {
      const hours = cleanHours(b.hours);
      if (!hours) return fail("Your hours could not be read. Please try again.");
      await saveTeacherHours(db, teacherId, hours);
      return json({ ok: true, hours });
    }
    if (sub === "/changes") {
      const kind = b.kind === "off" ? "off" : b.kind === "extra" ? "extra" : "";
      const s = Date.parse(isoUtc(b.start)), e = Date.parse(isoUtc(b.end)), now = Date.now();
      if (!kind) return fail("Choose time off or extra hours.");
      if (!Number.isFinite(s) || !Number.isFinite(e) || e <= s) return fail("The end must be after the start.");
      if (e - s > 31 * DAY) return fail("Keep each entry to 31 days or less.");
      if (e < now || s > now + 366 * DAY) return fail("Choose a time within the next year.");
      const startAt = new Date(s).toISOString(), endAt = new Date(e).toISOString();
      const r = await db.prepare("INSERT INTO teacher_availability_changes (teacher_id, kind, start_at, end_at, note) VALUES (?, ?, ?, ?, ?)")
        .bind(teacherId, kind, startAt, endAt, text(b.note, 200)).run();
      // Booked classes are locked: they stay booked. Tell the teacher how many fall inside the time off.
      const clash = kind === "off" ? (await classesFor(db, teacherId, startAt, endAt)).length : 0;
      return json({ ok: true, id: r.meta.last_row_id, lockedClasses: clash });
    }
    if ((m = sub.match(/^\/changes\/(\d+)\/delete$/))) {
      const id = int(m[1]);
      const r = await db.prepare("DELETE FROM teacher_availability_changes WHERE id = ? AND teacher_id = ?").bind(id, teacherId).run();
      if (!r.meta.changes) return fail("Not found.", 404);
      return json({ ok: true });
    }
  return null;
}

export async function handleAvailability(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method, db = env.DB;
  const isTeach = p === "/api/teach/availability" || p.startsWith("/api/teach/availability/");
  const isAdmin = p === "/api/admin/availability" || p.startsWith("/api/admin/availability/");
  if (!isTeach && !isAdmin) return null;
  if (method !== "GET") { const o = request.headers.get("Origin"); if (o && o !== url.origin) return fail("Origin not allowed.", 403); }
  try {
    let m: RegExpMatchArray | null;
    if (isAdmin) {
      const user = await currentUser(request, env);
      if (!user || user.role !== "admin") return fail("Admin only.", 403);
      if (method === "POST" && (m = p.match(/^\/api\/admin\/availability\/(\d+)(\/changes(?:\/\d+\/delete)?)?\/?(hours)?$/))) {
        // Admin edits a teacher's availability (confirmed with the teacher, e.g. on WhatsApp). The teacher is told in their bell.
        const teacherId = Number(m[1]), sub = m[2] || "", b = await readJson(request);
        const how = text(b.confirmed, 120) || "Confirmed on WhatsApp";
        if (sub === "/changes" && !b.note) b.note = how;
        const res = await writeAvailability(db, teacherId, sub, b);
        if (!res || !res.ok) return res || fail("Not found.", 404);
        const what = sub === "" ? "updated your weekly hours" : sub === "/changes" ? `added ${b.kind === "off" ? "time off" : "extra hours"}` : "removed a time off / extra hours entry";
        await db.prepare("INSERT INTO teacher_notifications (teacher_id, title, body, link) VALUES (?, ?, ?, ?)")
          .bind(teacherId, `Admin ${what}`, how, "/teach#/availability").run().catch(() => {});
        return res;
      }
      if (method !== "GET") return fail("Method not allowed.", 405);
      if (p === "/api/admin/availability") {
        const { results } = await db.prepare("SELECT id, display_name AS name, user_id FROM teachers WHERE active = 1 ORDER BY (user_id IS NULL), display_name COLLATE NOCASE").all<Row>();
        return json({ teachers: results.map((t) => ({ id: t.id, name: t.name, isAdmin: t.user_id != null })) });
      }
      if ((m = p.match(/^\/api\/admin\/availability\/(\d+)$/))) return await weekData(db, Number(m[1]), url);
      return fail("Not found.", 404);
    }
    const t = await currentTeacher(request, env);
    if (!t) return fail("Please log in.", 401, "login_required");
    if (method === "GET" && p === "/api/teach/availability") return await weekData(db, t.id, url);
    if (method !== "POST") return fail("Method not allowed.", 405);
    const b = await readJson(request);
    const res = await writeAvailability(db, t.id, p.slice("/api/teach/availability".length), b);
    if (res) return res;
    return fail("Not found.", 404);
  } catch (error) {
    console.error("Availability API error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}
