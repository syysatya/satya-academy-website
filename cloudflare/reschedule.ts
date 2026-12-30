// Students ask to move an upcoming class to a free one-hour time; the teacher approves; the Google script moves it.
//
//  1. The Google script sends the teacher's busy times (every calendar that "counts for availability", even
//     ignored ones such as Codeyoung or Preply) to /api/calendar-sync/busy every 15 minutes. Only start and end
//     times are sent, never titles.
//  2. A student opens Edit on an upcoming class and sees free one-hour times in their own time zone
//     (rules in reschedule-slots.ts), picks one, and the request waits for the teacher.
//  3. The teacher approves or declines in the Classes tab.
//  4. On its next run the script picks up approved requests (/api/calendar-sync/moves), checks the calendar is
//     still free, moves that one class in Google Calendar and reports back (/api/calendar-sync/move-result).
import { applySiteMove, tellClassChanged } from "./quick-sessions";
import { clearMarkOnMove } from "./attendance";
import type { Env } from "./worker";
import { currentUser, fail, int, json, readJson, text, type User } from "./platform";
import { teacherAlert, istTime, SITE } from "./notify";
import { asTeacherLoop, teachLoopCall } from "./teachers";
import { classStatus, getSetting, isoUtc, setSetting, syncKeyOk } from "./classes";
import { type Block, cleanHours, editBlockReason, freeSlots, withoutOwnClass, SLOT_MS } from "./reschedule-slots";
import { adminTeacherId, busyFresh, hasHours, heldBlocks, heldFor, loadBusy, loadHours, saveTeacherHours, slotContext, teacherForCalendar, teacherHours } from "./availability";
export { busyFresh, hasHours, heldBlocks, loadBusy, loadHours };

type Row = Record<string, unknown>;
const HOURS_SETTING = "teacher_hours";
const BUSY_SETTING = "teacher_busy";
const BUSY_SYNC_SETTING = "teacher_busy_synced_at";
const OPEN = "('pending','approved')";

export async function handleReschedule(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  const isSync = p === "/api/calendar-sync/busy" || p === "/api/calendar-sync/moves" || p === "/api/calendar-sync/move-result";
  const isStudent = p === "/api/student/reschedule" || /^\/api\/student\/classes\/\d+\/(slots|reschedule)$/.test(p) || /^\/api\/student\/reschedule\/\d+\/withdraw$/.test(p);
  const isAdmin = p === "/api/admin/reschedule" || p.startsWith("/api/admin/reschedule/");
  if (!isSync && !isStudent && !isAdmin) return null;
  try {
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
    if (isAdmin && (!user || user.role !== "admin" || teachLoopCall(request, p, "reschedule"))) return await asTeacherLoop(request, env, p, method, "reschedule", adminRoutes);
    if (!user) return fail("Please log in.", 401, "login_required");
    if (user.must_change_password === 1) return fail("Please set a new password first.", 403, "must_change_password");
    if (isStudent) {
      if (user.role !== "student") return fail("Not found.", 404);
      return await studentRoutes(request, env, user, p, method);
    }
    if (user.role !== "admin") return fail("Teacher only.", 403);
    return await adminRoutes(request, env, p, method);
  } catch (error) {
    console.error("Reschedule API error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

// ---------- shared ----------
// Requests whose class (or new time) has already started can no longer happen.
async function expireStale(db: D1Database, nowIso: string) {
  await db.prepare(`UPDATE class_reschedule_requests SET status = 'expired', decided_at = COALESCE(decided_at, datetime('now'))
    WHERE status IN ${OPEN} AND (old_start_at <= ?1 OR new_start_at <= ?1)`).bind(nowIso).run();
}
const monthStartIso = (nowMs: number) => { const d = new Date(nowMs); return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1)).toISOString().replace("T", " ").slice(0, 19); };
const overlapsAny = (s: number, e: number, blocks: Block[]) => blocks.some((b) => s < b[1] && b[0] < e);
function shapeRequest(r: Row) {
  return { id: r.id as number, sessionId: r.session_id as number, status: String(r.status), note: String(r.note || ""),
    oldStartAt: String(r.old_start_at), oldEndAt: String(r.old_end_at), newStartAt: String(r.new_start_at), newEndAt: String(r.new_end_at),
    kind: String(r.kind || "move"), createdAt: String(r.created_at || ""), decidedAt: String(r.decided_at || ""), appliedAt: String(r.applied_at || "") };
}

// One of the student's classes, with what is needed to decide whether it can be changed.
const SESSION_SQL = `SELECT s.id, s.calendar_id, s.event_id, s.title, s.start_at, s.end_at, s.gcal_status, a.mark,
    (SELECT COUNT(*) FROM calendar_students x WHERE x.calendar_id = s.calendar_id) AS students
  FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id AND cs.ignored = 0
  JOIN class_sessions s ON s.calendar_id = st.calendar_id AND s.gcal_status <> 'removed' AND s.hidden = 0
  LEFT JOIN class_attendance a ON a.session_id = s.id AND a.user_id = st.user_id
  WHERE st.user_id = ?1`;
function sessionInfo(r: Row, nowIso: string, openRequest: boolean) {
  const status = classStatus({ gcalStatus: String(r.gcal_status), title: String(r.title), startAt: String(r.start_at), endAt: String(r.end_at), mark: (r.mark as string | null) ?? null }, nowIso);
  const reason = editBlockReason({ startMs: Date.parse(String(r.start_at)), status, groupClass: Number(r.students) > 1, openRequest }, Date.parse(nowIso));
  return { status, reason };
}

// ---------- Google script ----------
async function syncRoutes(request: Request, env: Env, p: string): Promise<Response> {
  const db = env.DB, b = await readJson(request), nowMs = Date.now(), nowIso = new Date(nowMs).toISOString();

  // Busy times from every calendar that counts for availability (start/end only).
  if (p === "/api/calendar-sync/busy") {
    const list = Array.isArray(b.blocks) ? (b.blocks as Row[]).slice(0, 5000) : [];
    const blocks: Block[] = [];
    for (const x of list) {
      const s = Date.parse(isoUtc(x.start)), e = Date.parse(isoUtc(x.end));
      if (Number.isFinite(s) && Number.isFinite(e) && e > s && e - s <= 31 * 86400000) blocks.push([s, e]);
    }
    blocks.sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    const value = JSON.stringify(blocks);
    // Write only when something changed (keeps D1 writes low), but always record that the script is alive.
    if (value !== (await getSetting(db, BUSY_SETTING))) await setSetting(db, BUSY_SETTING, value);
    await setSetting(db, BUSY_SYNC_SETTING, nowIso);
    return json({ ok: true, blocks: blocks.length });
  }

  // Approved requests for the script to carry out.
  if (p === "/api/calendar-sync/moves") {
    await expireStale(db, nowIso);
    const { results } = await db.prepare(`SELECT r.id, r.kind, s.calendar_id, s.event_id, r.old_start_at, r.old_end_at, r.new_start_at, r.new_end_at
      FROM class_reschedule_requests r JOIN class_sessions s ON s.id = r.session_id WHERE r.status = 'approved' ORDER BY r.id LIMIT 20`).all<Row>();
    return json({ moves: results.map((r) => ({ id: r.id, kind: r.kind || "move", calendarId: r.calendar_id, eventId: r.event_id,
      oldStart: r.old_start_at, oldEnd: r.old_end_at, start: r.new_start_at, end: r.new_end_at })) });
  }

  // The script reports one move.
  const id = int(b.id);
  if (id === null) return fail("id is required.");
  const r = await db.prepare("SELECT * FROM class_reschedule_requests WHERE id = ?").bind(id).first<Row>();
  if (!r || r.status !== "approved") return json({ ok: true, skipped: true });
  if (b.ok === true && r.kind === "cancel") { // deleted in Google Calendar; the next calendar sync records it as cancelled
    await db.prepare("UPDATE class_reschedule_requests SET status = 'done', applied_at = datetime('now') WHERE id = ?").bind(id).run();
  } else if (b.ok === true) {
    await db.batch([
      db.prepare("UPDATE class_reschedule_requests SET status = 'done', applied_at = datetime('now') WHERE id = ?").bind(id),
      clearMarkOnMove(db, r.session_id, r.new_start_at),
      // Show the new time straight away; the next calendar sync confirms it.
      db.prepare(`UPDATE class_sessions SET start_at = ?1, end_at = ?2, original_start_at = CASE WHEN original_start_at = '' THEN ?3 ELSE original_start_at END,
        updated_at = datetime('now') WHERE id = ?4`).bind(r.new_start_at, r.new_end_at, r.old_start_at, r.session_id),
    ]);
  } else {
    await db.prepare("UPDATE class_reschedule_requests SET status = 'failed', note = ?1, applied_at = datetime('now') WHERE id = ?2")
      .bind(text(b.error, 300) || "Google Calendar could not move the class.", id).run();
  }
  if (b.ok === true) await tellClassChanged(env, id); // only for changes the admin made (Sessions)
  return json({ ok: true });
}

// ---------- Student ----------
export async function studentRoutes(request: Request, env: Env, user: User, p: string, method: string): Promise<Response> {
  const db = env.DB, nowMs = Date.now(), nowIso = new Date(nowMs).toISOString();
  await expireStale(db, nowIso);
  let m: RegExpMatchArray | null;

  // Everything the Classes page needs: which classes can be changed, open/answered requests, and this month's count.
  if (method === "GET" && p === "/api/student/reschedule") {
    const [sess, reqs, count] = await Promise.all([
      db.prepare(SESSION_SQL + " AND s.start_at >= ?2 ORDER BY s.start_at").bind(user.id, nowIso).all<Row>(),
      db.prepare(`SELECT r.* FROM class_reschedule_requests r WHERE r.user_id = ? AND r.id IN
        (SELECT MAX(id) FROM class_reschedule_requests WHERE user_id = ? GROUP BY session_id)`).bind(user.id, user.id).all<Row>(),
      db.prepare("SELECT COUNT(*) AS n FROM class_reschedule_requests WHERE user_id = ? AND created_at >= ? AND status <> 'withdrawn'").bind(user.id, monthStartIso(nowMs)).first<{ n: number }>(),
    ]);
    const latest = new Map<number, Row>(reqs.results.map((r) => [r.session_id as number, r]));
    // Each class's own teacher decides whether times are open (most students have one teacher).
    const ctx = new Map<string, { open: boolean; notice: string }>();
    for (const r of sess.results) {
      const cal = String(r.calendar_id);
      if (!ctx.has(cal)) { const c = await slotContext(db, await teacherForCalendar(db, cal), nowMs); ctx.set(cal, { open: c.open, notice: c.notice }); }
    }
    const first = ctx.values().next().value as { open: boolean; notice: string } | undefined;
    const open = first ? first.open : false;
    const sessions: Record<string, unknown> = {};
    for (const r of sess.results) {
      const req = latest.get(r.id as number);
      const isOpen = !!req && (req.status === "pending" || req.status === "approved");
      const { reason } = sessionInfo(r, nowIso, isOpen);
      // Show the latest request unless it is finished business (done, withdrawn, expired).
      const show = req && ["pending", "approved", "declined", "failed"].includes(String(req.status));
      const o = ctx.get(String(r.calendar_id))!.open;
      sessions[String(r.id)] = { canEdit: o && !reason, reason: reason || (o ? "" : "closed"), request: show ? shapeRequest(req) : null };
    }
    return json({ open, notice: open ? "" : first ? first.notice : "Your teacher hasn't opened times for class changes yet.",
      monthCount: count?.n ?? 0, sessions });
  }

  if ((m = p.match(/^\/api\/student\/reschedule\/(\d+)\/withdraw$/)) && method === "POST") {
    const r = await db.prepare("UPDATE class_reschedule_requests SET status = 'withdrawn', decided_at = datetime('now') WHERE id = ? AND user_id = ? AND status = 'pending'")
      .bind(Number(m[1]), user.id).run();
    if (!r.meta.changes) return fail("This request can't be withdrawn any more (your teacher may have already answered it).", 409);
    return json({ ok: true });
  }

  m = p.match(/^\/api\/student\/classes\/(\d+)\/(slots|reschedule|cancel)$/)!;
  const sessionId = Number(m[1]);
  const row = await db.prepare(SESSION_SQL + " AND s.id = ?2").bind(user.id, sessionId).first<Row>();
  if (!row) return fail("Class not found.", 404);
  const openReq = await db.prepare(`SELECT 1 AS ok FROM class_reschedule_requests WHERE session_id = ? AND status IN ${OPEN}`).bind(sessionId).first();
  const { reason } = sessionInfo(row, nowIso, !!openReq);
  if (reason) return fail(reason, 409);
  if (method === "POST" && m[2] === "cancel") { // same rules as a move (24 hours ahead, one open request); the teacher approves
    const note = text((await readJson(request)).note, 300);
    try {
      await db.prepare(`INSERT INTO class_reschedule_requests (session_id, user_id, old_start_at, old_end_at, new_start_at, new_end_at, note, kind)
        VALUES (?1, ?2, ?3, ?4, ?3, ?4, ?5, 'cancel')`).bind(sessionId, user.id, row.start_at, row.end_at, note).run();
    } catch (e) { if (/UNIQUE/i.test(String(e))) return fail("You already asked to change this class.", 409); throw e; }
    await teacherAlert(env, `Class cancel request: ${user.display_name || user.username}`, [
      `${user.display_name || user.username} asked to cancel a class.`, "", `Class: ${String(row.title)}`, `When: ${istTime(String(row.start_at))}`,
      note ? `Reason: ${note}` : "", "", `Approve or decline it in the teacher dashboard: ${SITE}/teacher`]);
    return json({ ok: true });
  }
  const teacherId = await teacherForCalendar(db, String(row.calendar_id));
  const c = await slotContext(db, teacherId, nowMs);
  if (!c.open) return fail(c.notice, 409);
  const current: Block = [Date.parse(String(row.start_at)), Date.parse(String(row.end_at))];
  const slots = freeSlots({ nowMs, hours: c.hours, extra: c.extra, current, busy: withoutOwnClass(c.busy, current), held: await heldFor(db, teacherId, null, sessionId) });

  if (method === "GET" && m[2] === "slots") {
    return json({ slots: slots.map((s) => new Date(s).toISOString()), lengthMinutes: SLOT_MS / 60000,
      current: { startAt: String(row.start_at), endAt: String(row.end_at) }, title: String(row.title) });
  }
  if (method === "POST" && m[2] === "reschedule") {
    const b = await readJson(request);
    const start = Date.parse(isoUtc(b.start));
    if (!Number.isFinite(start) || !slots.includes(start)) return fail("That time is no longer free. Please pick another time.", 409);
    const end = start + SLOT_MS; // classes are one hour
    try {
      await db.prepare(`INSERT INTO class_reschedule_requests (session_id, user_id, old_start_at, old_end_at, new_start_at, new_end_at)
        VALUES (?, ?, ?, ?, ?, ?)`).bind(sessionId, user.id, row.start_at, row.end_at, new Date(start).toISOString(), new Date(end).toISOString()).run();
    } catch (e) {
      if (/UNIQUE/i.test(String(e))) return fail("You already asked to change this class.", 409);
      throw e;
    }
    await teacherAlert(env, `Class change request: ${user.display_name || user.username}`, [
      `${user.display_name || user.username} asked to move a class.`, "",
      `Class: ${String(row.title)}`, `From: ${istTime(String(row.start_at))}`, `To: ${istTime(new Date(start).toISOString())}`, "",
      `Approve or decline it in the teacher dashboard: ${SITE}/teacher`]);
    return json({ ok: true });
  }
  return fail("Not found.", 404);
}

// ---------- Teacher ----------
async function adminRoutes(request: Request, env: Env, p: string, method: string): Promise<Response> {
  const db = env.DB, nowMs = Date.now(), nowIso = new Date(nowMs).toISOString();
  let m: RegExpMatchArray | null;

  if (p === "/api/admin/reschedule/hours") {
    const tid = await adminTeacherId(db);
    if (method === "GET") return json({ hours: tid != null ? await teacherHours(db, tid) : await loadHours(db) });
    if (method !== "POST") return fail("Method not allowed.", 405);
    const hours = cleanHours((await readJson(request)).hours);
    if (!hours) return fail("Teaching hours could not be read. Use times like 05:30-09:30, 18:30-22:30.");
    await setSetting(db, HOURS_SETTING, JSON.stringify(hours));
    if (tid != null) await saveTeacherHours(db, tid, hours);
    return json({ ok: true, hours });
  }

  if (method === "GET" && p === "/api/admin/reschedule") {
    await expireStale(db, nowIso);
    const [list, counts, hours, busy] = await Promise.all([
      db.prepare(`SELECT r.*, u.display_name AS student_name, s.title, s.calendar_id, cs.name AS calendar_name
        FROM class_reschedule_requests r JOIN users u ON u.id = r.user_id JOIN class_sessions s ON s.id = r.session_id
        JOIN calendar_sources cs ON cs.calendar_id = s.calendar_id
        WHERE r.status IN ${OPEN} OR r.created_at >= datetime('now', '-30 days') ORDER BY (r.status = 'pending') DESC, r.id DESC LIMIT 200`).all<Row>(),
      db.prepare(`SELECT u.id AS userId, u.display_name AS studentName, COUNT(*) AS requested, SUM(r.status = 'done') AS moved
        FROM class_reschedule_requests r JOIN users u ON u.id = r.user_id AND u.role = 'student'
        WHERE r.created_at >= ? AND r.status <> 'withdrawn' GROUP BY u.id ORDER BY requested DESC`).bind(monthStartIso(nowMs)).all<Row>(),
      loadHours(db), loadBusy(db),
    ]);
    const held = list.results.filter((r) => r.status === "pending" || r.status === "approved");
    const busyByCal = new Map<string, Block[]>();
    for (const r of list.results) if (r.status === "pending" && !busyByCal.has(String(r.calendar_id)))
      busyByCal.set(String(r.calendar_id), (await slotContext(db, await teacherForCalendar(db, String(r.calendar_id)), nowMs)).busy);
    const requests = list.results.map((r) => {
      const out: Row = { ...shapeRequest(r), studentName: r.student_name, title: r.title || r.calendar_name };
      if (r.status === "pending" && r.kind !== "cancel") {
        const s = Date.parse(String(r.new_start_at)), e = Date.parse(String(r.new_end_at));
        const own: Block = [Date.parse(String(r.old_start_at)), Date.parse(String(r.old_end_at))];
        const others = held.filter((x) => x.id !== r.id).map((x) => [Date.parse(String(x.new_start_at)), Date.parse(String(x.new_end_at))] as Block);
        out.conflict = overlapsAny(s, e, withoutOwnClass(busyByCal.get(String(r.calendar_id)) || busy.blocks, own)) || overlapsAny(s, e, others);
      }
      return out;
    });
    return json({ requests, monthCounts: counts.results, hours, busySyncedAt: busy.syncedAt, busyFresh: busyFresh(busy.syncedAt, nowMs) });
  }

  if (method === "POST" && (m = p.match(/^\/api\/admin\/reschedule\/(\d+)\/(approve|decline)$/))) {
    const id = Number(m[1]);
    await expireStale(db, nowIso);
    const r = await db.prepare("SELECT * FROM class_reschedule_requests WHERE id = ?").bind(id).first<Row>();
    if (!r) return fail("Request not found.", 404);
    if (r.status !== "pending") return fail(r.status === "expired" ? "Too late: the class time has already passed." : "This request was already answered.", 409);
    const note = text((await readJson(request)).note, 300);
    if (m[2] === "decline") {
      await db.prepare("UPDATE class_reschedule_requests SET status = 'declined', note = ?1, decided_at = datetime('now') WHERE id = ?2").bind(note, id).run();
      return json({ ok: true });
    }
    if (r.kind === "cancel") {
      await db.prepare("UPDATE class_reschedule_requests SET status = 'approved', note = ?1, decided_at = datetime('now') WHERE id = ?2 AND status = 'pending'").bind(note || String(r.note || ""), id).run();
      await applySiteMove(db, id);
      return json({ ok: true });
    }
    const sess = await db.prepare("SELECT calendar_id FROM class_sessions WHERE id = ?").bind(r.session_id).first<{ calendar_id: string }>();
    const tid = sess ? await teacherForCalendar(db, sess.calendar_id) : null;
    const busy = (await slotContext(db, tid, nowMs)).busy;
    const s = Date.parse(String(r.new_start_at)), e = Date.parse(String(r.new_end_at));
    const own: Block = [Date.parse(String(r.old_start_at)), Date.parse(String(r.old_end_at))];
    if (overlapsAny(s, e, withoutOwnClass(busy, own)) || overlapsAny(s, e, await heldFor(db, tid, id, r.session_id as number))) {
      return fail("That time is no longer free in your calendar. Decline this request and ask the student to pick another time.", 409);
    }
    await db.prepare("UPDATE class_reschedule_requests SET status = 'approved', note = ?1, decided_at = datetime('now') WHERE id = ?2 AND status = 'pending'").bind(note, id).run();
    await applySiteMove(db, id); // a session made on the site changes at once; Google Calendar classes wait for the script
    return json({ ok: true });
  }
  return fail("Not found.", 404);
}
