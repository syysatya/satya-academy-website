// Invite links for each scheduled class (Admin -> Sessions).
//   Teacher link  /class-board?c=<id>&as=teacher          the teacher logs in (their own login)
//   Student link  /class-board?c=<id>&u=<userId>&k=<key>  opens the board as that student without logging in (one per student)
//   Admin link    /class-board?c=<id>&as=admin            the admin logs in to monitor or help
//   GET /api/admin/sessions?days=7   admin: classes from 3 hours ago to N days ahead, with their links
import type { Env } from "./worker";
import { currentUser, fail, json, sha256Hex } from "./platform";

type Row = Record<string, unknown>;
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
    const { results } = await env.DB.prepare(`SELECT s.id, s.title, s.start_at AS startAt, s.end_at AS endAt, s.calendar_id AS cal, s.meet_url AS meetUrl, t.display_name AS teacher
        FROM class_sessions s JOIN calendar_sources cs ON cs.calendar_id = s.calendar_id AND cs.ignored = 0 LEFT JOIN teachers t ON t.id = cs.teacher_id
        WHERE s.hidden = 0 AND s.gcal_status = 'confirmed' AND s.end_at >= ? AND s.start_at <= ? ORDER BY s.start_at LIMIT 400`)
      .bind(new Date(now - 3 * 3600000).toISOString(), new Date(now + days * 86400000).toISOString()).all<Row>();
    const cals = [...new Set(results.map((r) => String(r.cal)))];
    const studs = cals.length ? (await env.DB.prepare(`SELECT st.calendar_id AS cal, u.id, u.display_name AS name FROM calendar_students st JOIN users u ON u.id = st.user_id
        WHERE st.calendar_id IN (${cals.map(() => "?").join(",")}) ORDER BY u.display_name`).bind(...cals).all<Row>()).results : [];
    const base = url.origin + "/class-board?c=";
    const sessions = await Promise.all(results.map(async (r) => {
      const id = Number(r.id), st = studs.filter((x) => x.cal === r.cal);
      return { id, title: r.title, startAt: r.startAt, endAt: r.endAt, teacher: r.teacher || "", meetUrl: r.meetUrl || "",
        links: { teacher: `${base}${id}&as=teacher`, admin: `${base}${id}&as=admin`,
          students: await Promise.all(st.map(async (x) => ({ id: x.id, name: x.name, url: `${base}${id}&u=${x.id}&k=${await classLinkKey(env, id, Number(x.id))}` }))) } };
    }));
    return json({ sessions });
  } catch (e) {
    console.error("Session links error", e);
    return fail("Something went wrong. Please try again.", 500);
  }
}
