// Make-up classes (for a cancelled class) and extra classes, booked by students.
//
//  1. The student picks a free one-hour time (same rules as changing a class: teaching hours, busy times,
//     at least 24 hours ahead, within the next 14 days). A make-up can be booked for any Cancelled class
//     from the last 30 days (or a future cancelled one), once per class. Extra classes have no limit.
//  2. The teacher approves or declines in Teacher → Classes.
//  3. The Google script picks up approved bookings (/api/calendar-sync/creates), creates a one-time event in the
//     student's calendar (tagged with the booking id, so a retry never makes a duplicate) and reports back.
import { applySiteBooking } from "./quick-sessions";
import type { Env } from "./worker";
import { currentUser, fail, int, json, readJson, text, type User } from "./platform";
import { teacherAlert, istTime, SITE } from "./notify";
import { asTeacherLoop, teachLoopCall } from "./teachers";
import { classStatus, isoUtc, syncKeyOk } from "./classes";
import { heldFor, slotContext, teacherForCalendar } from "./availability";
import { type Block, freeSlots, SLOT_MS } from "./reschedule-slots";

type Row = Record<string, unknown>;
const OPEN = "('pending','approved')";
const DAY = 86400000;
const MAKEUP_WINDOW = 30 * DAY;
const overlapsAny = (s: number, e: number, blocks: Block[]) => blocks.some((b) => s < b[1] && b[0] < e);

export async function handleBookings(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  const isSync = p === "/api/calendar-sync/creates" || p === "/api/calendar-sync/create-result";
  const isStudent = p === "/api/student/bookings" || p.startsWith("/api/student/bookings/");
  const isAdmin = p === "/api/admin/bookings" || p.startsWith("/api/admin/bookings/");
  if (!isSync && !isStudent && !isAdmin) return null;
  try {
    const db = env.DB, nowIso = new Date().toISOString();
    await db.prepare(`UPDATE class_bookings SET status = 'expired', decided_at = COALESCE(decided_at, datetime('now')) WHERE status IN ${OPEN} AND start_at <= ?`).bind(nowIso).run();
    if (isSync) {
      if (method !== "POST") return fail("Method not allowed.", 405);
      if (!(await syncKeyOk(request, env))) return fail("Sync key is missing or wrong. Copy a fresh script from the teacher dashboard.", 401);
      return await syncRoutes(request, env, p);
    }
    if (method === "POST") {
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
    }
    const user = await currentUser(request, env);
    if (!isStudent && (!user || user.role !== "admin" || teachLoopCall(request, p, "bookings"))) return await asTeacherLoop(request, env, p, method, "bookings", adminRoutes);
    if (!user) return fail("Please log in.", 401, "login_required");
    if (user.must_change_password === 1) return fail("Please set a new password first.", 403, "must_change_password");
    if (user.web === 1) return fail("Booking classes here is for tutoring students. Please book a free trial first.", 403, "web");
    if (isStudent) return user.role === "student" ? await studentRoutes(request, env, user, p, method) : fail("Not found.", 404);
    return user.role === "admin" ? await adminRoutes(request, env, p, method) : fail("Teacher only.", 403);
  } catch (error) {
    console.error("Bookings API error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

function shape(r: Row) {
  return { id: r.id as number, kind: String(r.kind), forSessionId: (r.for_session_id as number | null) ?? null, startAt: String(r.start_at), endAt: String(r.end_at),
    status: String(r.status), note: String(r.note || ""), createdAt: String(r.created_at || ""), forStartAt: String(r.for_start_at || ""), title: String(r.title || "") };
}
const LIST_SQL = `SELECT b.*, s.start_at AS for_start_at, s.title FROM class_bookings b LEFT JOIN class_sessions s ON s.id = b.for_session_id`;

// ---------- Google script ----------
async function syncRoutes(request: Request, env: Env, p: string): Promise<Response> {
  const db = env.DB, b = await readJson(request);
  if (p === "/api/calendar-sync/creates") {
    const { results } = await db.prepare(`SELECT b.id, b.kind, b.calendar_id, b.start_at, b.end_at, u.display_name, s.title, s.event_id AS copy_from
      FROM class_bookings b JOIN users u ON u.id = b.user_id LEFT JOIN class_sessions s ON s.id = b.for_session_id
      WHERE b.status = 'approved' ORDER BY b.id LIMIT 20`).all<Row>();
    return json({ creates: results.map((r) => ({ id: r.id, calendarId: r.calendar_id, start: r.start_at, end: r.end_at, copyFrom: r.copy_from || "",
      title: r.kind === "makeup" ? `${String(r.title || r.display_name).replace(/\s*[(\[]?\s*\bcancel(?:l?ed)?\b\s*[)\]]?\s*/gi, " ").replace(/\s+/g, " ").trim()} (Make-up)` : `${String(r.display_name)} – Extra class` })) });
  }
  const id = int(b.id);
  if (id === null) return fail("id is required.");
  const r = await db.prepare("SELECT * FROM class_bookings WHERE id = ?").bind(id).first<Row>();
  if (!r || r.status !== "approved") return json({ ok: true, skipped: true });
  const eventId = text(b.eventId, 1100);
  if (b.ok === true && eventId) {
    await db.batch([
      db.prepare("UPDATE class_bookings SET status = 'done', event_id = ?1, applied_at = datetime('now') WHERE id = ?2").bind(eventId, id),
      // Show it straight away; the next calendar sync confirms it.
      db.prepare(`INSERT OR IGNORE INTO class_sessions (calendar_id, event_id, title, start_at, end_at, gcal_status) VALUES (?1, ?2, ?3, ?4, ?5, 'confirmed')`)
        .bind(r.calendar_id, eventId, text(b.title, 200) || (r.kind === "makeup" ? "Make-up class" : "Extra class"), r.start_at, r.end_at),
    ]);
  } else {
    await db.prepare("UPDATE class_bookings SET status = 'failed', note = ?1, applied_at = datetime('now') WHERE id = ?2")
      .bind(text(b.error, 300) || "Google Calendar could not create the class.", id).run();
  }
  return json({ ok: true });
}

// The calendar a student's one-on-one classes are on (the one with the most classes).
async function studentCalendar(db: D1Database, userId: number): Promise<string> {
  const r = await db.prepare(`SELECT st.calendar_id AS id FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id AND cs.ignored = 0
    WHERE st.user_id = ?1 AND (SELECT COUNT(*) FROM calendar_students x WHERE x.calendar_id = st.calendar_id) = 1
    AND cs.calendar_id NOT LIKE 'site:t:%' ORDER BY cs.calendar_id LIKE 'site:%', (SELECT COUNT(*) FROM class_sessions s WHERE s.calendar_id = st.calendar_id AND s.gcal_status = 'confirmed') DESC LIMIT 1`).bind(userId).first<{ id: string }>();
  return r?.id || "";
}

// ---------- Student ----------
export async function studentRoutes(request: Request, env: Env, user: User, p: string, method: string): Promise<Response> {
  const db = env.DB, nowMs = Date.now(), nowIso = new Date(nowMs).toISOString();
  let m: RegExpMatchArray | null;
  // The student's own teacher (the teacher of their one-on-one class calendar).
  const myCal = await studentCalendar(db, user.id);
  const teacherId = myCal ? await teacherForCalendar(db, myCal) : null;
  const ctx = await slotContext(db, teacherId, nowMs);
  const open = ctx.open;
  const closedMsg = ctx.notice.replace("Changing class times", "Booking") || "Your teacher hasn't opened times for booking yet.";

  if (method === "GET" && p === "/api/student/bookings") {
    const { results } = await db.prepare(LIST_SQL + " WHERE b.user_id = ? AND (b.status IN ('pending','approved','done','declined','failed') AND b.created_at >= datetime('now','-60 days')) ORDER BY b.id DESC").bind(user.id).all<Row>();
    return json({ open, notice: open ? "" : closedMsg, canExtra: !!myCal, bookings: results.map(shape) });
  }
  if ((m = p.match(/^\/api\/student\/bookings\/(\d+)\/withdraw$/)) && method === "POST") {
    const r = await db.prepare("UPDATE class_bookings SET status = 'withdrawn', decided_at = datetime('now') WHERE id = ? AND user_id = ? AND status = 'pending'").bind(Number(m[1]), user.id).run();
    if (!r.meta.changes) return fail("This request can't be withdrawn any more (your teacher may have already answered it).", 409);
    return json({ ok: true });
  }
  if (p !== "/api/student/bookings/slots" && p !== "/api/student/bookings/new") return fail("Not found.", 404);
  if (!open) return fail(closedMsg, 409);
  const slots = freeSlots({ nowMs, hours: ctx.hours, extra: ctx.extra, current: [0, 0], busy: ctx.busy, held: await heldFor(db, teacherId, null, null) });
  if (method === "GET") return json({ slots: slots.map((s) => new Date(s).toISOString()), lengthMinutes: SLOT_MS / 60000 });
  if (method !== "POST") return fail("Method not allowed.", 405);

  const b = await readJson(request), kind = b.kind === "makeup" ? "makeup" : b.kind === "extra" ? "extra" : "";
  if (!kind) return fail("Choose a make-up or an extra class.");
  const start = Date.parse(isoUtc(b.start));
  if (!Number.isFinite(start) || !slots.includes(start)) return fail("That time is no longer free. Please pick another time.", 409);
  let calendarId = "", forSession: number | null = null;
  if (kind === "makeup") {
    forSession = int(b.sessionId);
    const s = forSession === null ? null : await db.prepare(`SELECT s.*, a.mark, (SELECT COUNT(*) FROM calendar_students x WHERE x.calendar_id = s.calendar_id) AS students
      FROM class_sessions s JOIN calendar_students st ON st.calendar_id = s.calendar_id AND st.user_id = ?1
      LEFT JOIN class_attendance a ON a.session_id = s.id AND a.user_id = ?1 WHERE s.id = ?2 AND s.gcal_status <> 'removed' AND s.hidden = 0`).bind(user.id, forSession).first<Row>();
    if (!s) return fail("Class not found.", 404);
    const status = classStatus({ gcalStatus: String(s.gcal_status), title: String(s.title), startAt: String(s.start_at), endAt: String(s.end_at), mark: (s.mark as string | null) ?? null }, nowIso);
    if (status !== "cancelled") return fail("A make-up can only be booked for a cancelled class.", 409);
    if (Date.parse(String(s.start_at)) < nowMs - MAKEUP_WINDOW) return fail("Make-ups can be booked up to 30 days after the cancelled class.", 409);
    if (Number(s.students) > 1) return fail("Group classes can't have a make-up booked here. Please message your teacher.", 409);
    calendarId = String(s.calendar_id);
  } else {
    calendarId = await studentCalendar(db, user.id);
    if (!calendarId) return fail("Extra classes can't be booked yet. Please message your teacher.", 409);
  }
  try {
    await db.prepare("INSERT INTO class_bookings (kind, user_id, calendar_id, for_session_id, start_at, end_at) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(kind, user.id, calendarId, forSession, new Date(start).toISOString(), new Date(start + SLOT_MS).toISOString()).run();
  } catch (e) {
    if (/UNIQUE/i.test(String(e))) return fail("A make-up is already booked for this class.", 409);
    throw e;
  }
  const who = user.display_name || user.username;
  await teacherAlert(env, `${kind === "makeup" ? "Make-up" : "Extra"} class request: ${who}`, [
    `${who} asked for ${kind === "makeup" ? "a make-up class" : "an extra class"}.`, "",
    `Time: ${istTime(new Date(start).toISOString())} (one hour)`, "",
    `Approve or decline it in the teacher dashboard: ${SITE}/teacher`]);
  return json({ ok: true });
}

// ---------- Teacher ----------
async function adminRoutes(request: Request, env: Env, p: string, method: string): Promise<Response> {
  const db = env.DB;
  let m: RegExpMatchArray | null;
  if (method === "GET" && p === "/api/admin/bookings") {
    const nowMs = Date.now();
    const [list] = await Promise.all([
      db.prepare(LIST_SQL.replace("SELECT b.*,", "SELECT b.*, u.display_name AS student_name,") .replace("FROM class_bookings b", "FROM class_bookings b JOIN users u ON u.id = b.user_id")
        + ` WHERE b.status IN ${OPEN} OR b.created_at >= datetime('now','-30 days') ORDER BY (b.status = 'pending') DESC, b.id DESC LIMIT 200`).all<Row>(),
    ]);
    const ctxByCal = new Map<string, { busy: Block[]; held: Block[] }>();
    for (const r of list.results) if (r.status === "pending" && !ctxByCal.has(String(r.calendar_id))) {
      const tid = await teacherForCalendar(db, String(r.calendar_id));
      ctxByCal.set(String(r.calendar_id), { busy: (await slotContext(db, tid, nowMs)).busy, held: await heldFor(db, tid, null, null) });
    }
    return json({ bookings: list.results.map((r) => {
      const out: Row = { ...shape(r), studentName: r.student_name, userId: r.user_id };
      if (r.status === "pending") {
        const s = Date.parse(String(r.start_at)), e = Date.parse(String(r.end_at));
        const c = ctxByCal.get(String(r.calendar_id))!;
        out.conflict = overlapsAny(s, e, c.busy) || overlapsAny(s, e, c.held.filter((x) => !(x[0] === s && x[1] === e)));
      }
      return out;
    }) });
  }
  if (method === "POST" && (m = p.match(/^\/api\/admin\/bookings\/(\d+)\/(approve|decline)$/))) {
    const id = Number(m[1]);
    const r = await db.prepare("SELECT * FROM class_bookings WHERE id = ?").bind(id).first<Row>();
    if (!r) return fail("Request not found.", 404);
    if (r.status !== "pending") return fail(r.status === "expired" ? "Too late: that time has already passed." : "This request was already answered.", 409);
    const note = text((await readJson(request)).note, 300);
    if (m[2] === "approve") {
      const s = Date.parse(String(r.start_at)), e = Date.parse(String(r.end_at));
      const tid = await teacherForCalendar(db, String(r.calendar_id));
      if (overlapsAny(s, e, (await slotContext(db, tid, Date.now())).busy) || overlapsAny(s, e, await heldFor(db, tid, null, null, id))) {
        return fail("That time is no longer free in your calendar. Decline it and ask the student to pick another time.", 409);
      }
    }
    await db.prepare(`UPDATE class_bookings SET status = ?1, note = ?2, decided_at = datetime('now') WHERE id = ?3 AND status = 'pending'`)
      .bind(m[2] === "approve" ? "approved" : "declined", note, id).run();
    if (m[2] === "approve") await applySiteBooking(env, id);
    return json({ ok: true });
  }
  return fail("Not found.", 404);
}
