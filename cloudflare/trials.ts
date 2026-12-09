// Teacher dashboard → Trial requests tab: free-trial requests sent from the homepage form, with a status for follow-up.
// Uses the existing trial_requests table (no migration needed).
import type { Env } from "./worker";
import { currentUser, fail, int, json, readJson } from "./platform";

const STATUSES = ["new", "contacted", "booked", "enrolled", "closed"];

export async function handleTrials(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  if (!p.startsWith("/api/admin/trials")) return null;
  try {
    if (method === "POST") {
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
    }
    const user = await currentUser(request, env);
    if (!user) return fail("Please log in.", 401, "login_required");
    if (user.role !== "admin") return fail("Teacher only.", 403);
    const db = env.DB;
    if (method === "GET" && p === "/api/admin/trials") {
      const c = await db.prepare("SELECT COUNT(*) AS n FROM trial_requests WHERE status = 'new'").first<{ n: number }>();
      if (url.searchParams.get("count")) return json({ newCount: c?.n || 0 });
      const { results } = await db.prepare("SELECT * FROM trial_requests ORDER BY id DESC LIMIT 500").all<Record<string, unknown>>();
      return json({ newCount: c?.n || 0, trials: results.map((r) => ({ id: r.id, parentName: r.parent_name, email: r.email, phone: r.phone,
        studentName: r.student_name, grade: r.grade, subject: r.subject, curriculum: r.curriculum, preferredTime: r.preferred_time,
        notes: r.notes, status: r.status, createdAt: r.created_at })) });
    }
    const m = p.match(/^\/api\/admin\/trials\/(\d+)$/);
    if (method === "POST" && m) {
      const id = int(m[1]), b = await readJson(request);
      if (b.delete === true) { await db.prepare("DELETE FROM trial_requests WHERE id = ?").bind(id).run(); return json({ ok: true }); }
      const status = String(b.status || "");
      if (!STATUSES.includes(status)) return fail("Unknown status.", 400);
      await db.prepare("UPDATE trial_requests SET status = ? WHERE id = ?").bind(status, id).run();
      return json({ ok: true });
    }
    return fail("Not found.", 404);
  } catch (e) {
    console.error("Trials error", e);
    return fail("Something went wrong. Please try again.", 500);
  }
}
