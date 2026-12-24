// Bug tracker and after-class feedback.
//   POST /api/bugs                    anyone logged in (student, teacher, admin): report a problem {title, details, page, severity}
//   GET  /api/admin/bugs              admin: all reports with counts, and the latest after-class feedback (class_feedback)
//   POST /api/admin/bugs/<id>         admin: change status / severity / note
//   GET  /api/admin/live              admin: classes happening now (started? teacher/students joined?) without joining them
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, text } from "./platform";
import { currentTeacher } from "./teachers";

const SEV = ["low", "medium", "high", "critical"], STATUS = ["open", "in_progress", "fixed", "wont_fix"];

export async function handleBugs(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  if (p !== "/api/bugs" && !p.startsWith("/api/admin/bugs") && p !== "/api/admin/live") return null;
  if (method !== "GET") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  }
  try {
    const user = await currentUser(request, env);
    const teacher = user ? null : await currentTeacher(request, env);
    if (!user && !teacher) return fail("Please log in.", 401, "login_required");
    const db = env.DB;
    if (p === "/api/bugs" && method === "POST") {
      const b = await readJson(request);
      const title = text(b.title, 160), details = text(b.details, 4000), page = text(b.page, 300);
      if (!title) return fail("Give the problem a short title.");
      const severity = SEV.includes(String(b.severity)) ? String(b.severity) : "medium";
      const role = teacher ? "teacher" : String(user!.role);
      // Errors the pages report by themselves (public/app.js): one open report per message, so a bug that hits
      // many people adds one line, not thousands.
      if (b.auto === true && await db.prepare("SELECT 1 FROM bug_reports WHERE title = ? AND status IN ('open','in_progress') LIMIT 1").bind(title).first()) return json({ ok: true, duplicate: true });
      const r = await db.prepare("INSERT INTO bug_reports (title, details, page, severity, reporter, reporter_role) VALUES (?, ?, ?, ?, ?, ?)")
        .bind(title, details, page, severity, (teacher || user)!.display_name, role).run();
      return json({ ok: true, id: r.meta.last_row_id });
    }
    if (!user || user.role !== "admin") return fail("Admin only.", 403);
    if (p === "/api/admin/live" && method === "GET") { // one small query; the page refreshes it every 30 seconds
      const now = Date.now(), iso = (ms: number) => new Date(ms).toISOString();
      const { results } = await db.prepare(`SELECT s.id, s.title, s.start_at AS startAt, s.end_at AS endAt, COALESCE(t.display_name, 'Satya') AS teacher,
          (SELECT MIN(first_at) FROM class_joins WHERE session_id = s.id AND is_teacher = 1) AS teacherAt,
          (SELECT group_concat(u.display_name || '|' || COALESCE(j.first_at, ''), ';') FROM calendar_students c JOIN users u ON u.id = c.user_id
             LEFT JOIN class_joins j ON j.session_id = s.id AND j.person_id = c.user_id WHERE c.calendar_id = s.calendar_id) AS students
        FROM class_sessions s JOIN calendar_sources cs ON cs.calendar_id = s.calendar_id LEFT JOIN teachers t ON t.id = cs.teacher_id
        WHERE s.gcal_status = 'confirmed' AND s.hidden = 0 AND cs.ignored = 0 AND s.start_at >= ? AND s.start_at <= ? AND s.end_at >= ? ORDER BY s.start_at LIMIT 100`)
        .bind(iso(now - 6 * 3600000), iso(now + 15 * 60000), iso(now - 30 * 60000)).all<Record<string, unknown>>(); // start_at range uses its index
      const classes = results.map((r) => ({ ...r, students: String(r.students || "").split(";").filter(Boolean).map((x) => { const [name, at] = x.split("|"); return { name, at: at || null }; }) }));
      return json({ now: iso(now), classes });
    }
    if (p === "/api/admin/bugs" && method === "GET") {
      const [bugs, feedback] = await Promise.all([
        db.prepare(`SELECT id, title, details, page, severity, status, reporter, reporter_role AS role, admin_note AS note, created_at AS createdAt, updated_at AS updatedAt
          FROM bug_reports ORDER BY CASE status WHEN 'open' THEN 0 WHEN 'in_progress' THEN 1 ELSE 2 END,
            CASE severity WHEN 'critical' THEN 0 WHEN 'high' THEN 1 WHEN 'medium' THEN 2 ELSE 3 END, id DESC LIMIT 300`).all(),
        db.prepare(`SELECT f.session_id AS sessionId, f.role, f.name, f.rating, f.text, f.created_at AS createdAt, s.title, s.start_at AS startAt
          FROM class_feedback f LEFT JOIN class_sessions s ON s.id = f.session_id ORDER BY f.created_at DESC LIMIT 80`).all(),
      ]);
      return json({ bugs: bugs.results, feedback: feedback.results });
    }
    const m = p.match(/^\/api\/admin\/bugs\/(\d+)$/);
    if (m && method === "POST") {
      const b = await readJson(request), id = Number(m[1]);
      const cur = await db.prepare("SELECT status, severity, admin_note AS note FROM bug_reports WHERE id = ?").bind(id).first<Record<string, string>>();
      if (!cur) return fail("Bug not found.", 404);
      const status = STATUS.includes(String(b.status)) ? String(b.status) : cur.status;
      const severity = SEV.includes(String(b.severity)) ? String(b.severity) : cur.severity;
      const note = typeof b.note === "string" ? text(b.note, 2000) : cur.note;
      await db.prepare("UPDATE bug_reports SET status = ?, severity = ?, admin_note = ?, updated_at = datetime('now') WHERE id = ?").bind(status, severity, note, id).run();
      return json({ ok: true });
    }
    return fail("Not found.", 404);
  } catch (error) {
    console.error("Bugs error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}
