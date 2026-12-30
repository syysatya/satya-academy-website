// Invite links for each scheduled class (Admin -> Sessions).
//   Teacher link  /class-board?c=<id>&as=teacher          the teacher logs in (their own login)
//   Student link  /class-board?c=<id>&u=<userId>&k=<key>  opens the board as that student without logging in (one per student)
//   Admin link    /class-board?c=<id>&as=admin            the admin logs in to monitor or help
//   Demo classes (trial requests with a demo time) are listed too: their student link is the no-login demo link.
//   GET /api/admin/sessions?days=7   admin: classes from 3 hours ago to N days ahead, with their links
//   GET /api/admin/sessions?from=<ISO>&to=<ISO>   the calendar view: any period of up to 45 days
import type { Env } from "./worker";
import { currentUser, fail, json, sha256Hex } from "./platform";
import { DEMO_BOARD, demoKey, studentZone } from "./trials";

type Row = Record<string, unknown>;
const TEACHER_ZONE = "Asia/Kolkata"; // teachers are in India; one who saved availability in another zone uses that zone
export async function classLinkKey(env: Env, sessionId: number, userId: number) {
  return (await sha256Hex(`class-link:${sessionId}:${userId}:${env.REALTIME_APP_SECRET || env.TURNSTILE_SECRET || ""}`)).slice(0, 20);
}

export async function handleSessionLinks(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== "/api/admin/sessions" || request.method !== "GET") return null;
  try {
    const user = await currentUser(request, env);
    if (!user || user.role !== "admin") return fail("Admin only.", 403);
    const days = Math.min(31, Math.max(1, Number(url.searchParams.get("days")) || 7)), now = Date.now();
    const f = Date.parse(url.searchParams.get("from") || ""), u = Date.parse(url.searchParams.get("to") || ""), range = Number.isFinite(f) && Number.isFinite(u) && u > f;
    const lo = range ? f : now - 3 * 3600000, hi = range ? Math.min(u, f + 45 * 86400000) : now + days * 86400000;
    const { results } = await env.DB.prepare(`SELECT s.id, s.title, s.start_at AS startAt, s.end_at AS endAt, s.calendar_id AS cal, s.event_id AS event, cs.name AS calendar, s.meet_url AS meetUrl, t.display_name AS teacher, t.id AS teacherId, json_extract(ta.hours, '$.tz') AS teacherTz
        FROM class_sessions s JOIN calendar_sources cs ON cs.calendar_id = s.calendar_id AND cs.ignored = 0 LEFT JOIN teachers t ON t.id = cs.teacher_id LEFT JOIN teacher_availability ta ON ta.teacher_id = t.id
        WHERE s.hidden = 0 AND s.gcal_status = 'confirmed' AND s.end_at >= ? AND s.start_at <= ? ORDER BY s.start_at LIMIT 1000`)
      .bind(new Date(lo).toISOString(), new Date(hi).toISOString()).all<Row>();
    const cals = [...new Set(results.map((r) => String(r.cal)))];
    const studs = cals.length ? (await env.DB.prepare(`SELECT st.calendar_id AS cal, u.id, u.display_name AS name, u.time_zone AS tz FROM calendar_students st JOIN users u ON u.id = st.user_id
        WHERE st.calendar_id IN (SELECT value FROM json_each(?)) ORDER BY u.display_name`).bind(JSON.stringify(cals)).all<Row>()).results : [];
    // A change on its way to Google Calendar, a student's request that waits for an answer, or one that failed lately.
    const changes = new Map((await env.DB.prepare(`SELECT r.session_id AS id, r.kind, r.status, r.new_start_at AS startAt, r.new_end_at AS endAt, r.note FROM class_reschedule_requests r
        WHERE r.id IN (SELECT MAX(id) FROM class_reschedule_requests GROUP BY session_id) AND (r.status IN ('pending', 'approved') OR (r.status = 'failed' AND r.applied_at >= datetime('now', '-3 days')))`).all<Row>()).results.map((r) => [Number(r.id), r]));
    const base = url.origin + "/class-board?c=";
    const sessions = await Promise.all(results.map(async (r) => {
      const id = Number(r.id), st = studs.filter((x) => x.cal === r.cal);
      return { id, title: r.title, calendar: r.calendar || "", startAt: r.startAt, endAt: r.endAt, teacher: r.teacher || "", teacherId: r.teacherId || 0, teacherTz: r.teacher ? r.teacherTz || TEACHER_ZONE : "", meetUrl: r.meetUrl || "", change: changes.get(id) || null,
        site: String(r.cal).startsWith("site:"), series: /_\d{8}T\d{6}Z$/.test(String(r.event)), // made on the site (quick-sessions.ts): can be cancelled here
        links: { teacher: `${base}${id}&as=teacher`, admin: `${base}${id}&as=admin`,
          students: await Promise.all(st.map(async (x) => ({ id: x.id, name: x.name, tz: x.tz || "", url: `${base}${id}&u=${x.id}&k=${await classLinkKey(env, id, Number(x.id))}` }))) } };
    }));
    // Demo classes in the same period.
    const demos = (await env.DB.prepare(`SELECT tr.id, tr.student_name AS name, tr.subject, tr.demo_at AS startAt, tr.demo_minutes AS mins, tr.meet_url AS meetUrl, tr.phone, tr.preferred_time AS pref, t.display_name AS teacher, t.id AS teacherId, json_extract(ta.hours, '$.tz') AS teacherTz
        FROM trial_requests tr LEFT JOIN teachers t ON t.id = tr.teacher_id LEFT JOIN teacher_availability ta ON ta.teacher_id = t.id WHERE tr.demo_at IS NOT NULL AND tr.demo_at <= ? AND tr.demo_at >= ? ORDER BY tr.demo_at LIMIT 100`)
      .bind(new Date(hi).toISOString(), new Date(lo - 3 * 3600000).toISOString()).all<Row>()).results;
    for (const r of demos) {
      const end = new Date(Date.parse(String(r.startAt)) + (Number(r.mins) || 60) * 60000).toISOString();
      if (Date.parse(end) < lo) continue;
      const board = DEMO_BOARD + Number(r.id), key = await demoKey(env, Number(r.id), r.startAt);
      sessions.push({ id: board, demo: true, title: `Demo – ${r.subject || "Math"} · ${r.name || "Student"}`, startAt: r.startAt, endAt: end, teacher: r.teacher || "", teacherId: r.teacherId || 0, teacherTz: r.teacher ? r.teacherTz || TEACHER_ZONE : "", meetUrl: r.meetUrl || "", phone: r.phone || "",
        links: { teacher: `${base}${board}&as=teacher`, admin: `${base}${board}&as=admin`, students: [{ id: 0, name: String(r.name || "Student"), tz: studentZone(r.pref), url: `${url.origin}/demo/${r.id}-${key.slice(0, 12)}` }] } } as never);
    }
    sessions.sort((a, b) => Date.parse(String(a.startAt)) - Date.parse(String(b.startAt)));
    return json({ sessions });
  } catch (e) {
    console.error("Session links error", e);
    return fail("Something went wrong. Please try again.", 500);
  }
}
