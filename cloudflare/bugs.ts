// Bug tracker and after-class feedback.
//   POST /api/bugs                    anyone logged in (student, teacher, admin): report a problem {title, details, page, severity}
//   GET  /api/admin/bugs              admin: all reports with counts, and the latest after-class feedback (class_feedback)
//   POST /api/admin/bugs/<id>         admin: change status / severity / note
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, text } from "./platform";
import { currentTeacher } from "./teachers";

const SEV = ["low", "medium", "high", "critical"], STATUS = ["open", "in_progress", "fixed", "wont_fix"];

export async function handleBugs(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  if (p !== "/api/bugs" && !p.startsWith("/api/admin/bugs")) return null;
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
      const r = await db.prepare("INSERT INTO bug_reports (title, details, page, severity, reporter, reporter_role) VALUES (?, ?, ?, ?, ?, ?)")
        .bind(title, details, page, severity, (teacher || user)!.display_name, role).run();
      return json({ ok: true, id: r.meta.last_row_id });
    }
    if (!user || user.role !== "admin") return fail("Admin only.", 403);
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
