// Parent feedback and homepage reviews.
//  Teacher: makes a private link per student (/review?t=TOKEN), sees replies, approves or hides them.
//  Parent: opens the link, gives a 1-5 rating, a comment, an optional result, and may allow it on the website.
//  Homepage: /api/reviews/public lists approved reviews that have the parent's consent (first name only).
import type { Env } from "./worker";
import { currentUser, fail, int, json, readJson, text } from "./platform";

type Row = Record<string, unknown>;
const firstName = (n: unknown) => String(n || "").trim().split(/\s+/)[0] || "";

export async function handleReviews(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  if (!p.startsWith("/api/reviews/") && !p.startsWith("/api/admin/reviews")) return null;
  const db = env.DB;
  try {
    if (method === "POST") {
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
    }
    let m: RegExpMatchArray | null;
    if (method === "GET" && p === "/api/reviews/public") {
      const { results } = await db.prepare(`SELECT display_name, rating, comment, result FROM reviews WHERE status = 'approved' AND consent = 1 ORDER BY id DESC LIMIT 12`).all<Row>();
      return json({ reviews: results.map((r) => ({ name: r.display_name, rating: r.rating, comment: r.comment, result: r.result })) }, 200, { "Cache-Control": "public, max-age=300" });
    }
    if ((m = p.match(/^\/api\/reviews\/form\/([a-f0-9]{32})$/))) {
      const link = await db.prepare(`SELECT l.token, l.used_at, u.display_name FROM review_links l JOIN users u ON u.id = l.user_id WHERE l.token = ?`).bind(m[1]).first<Row>();
      if (!link) return fail("This feedback link is not valid. Please ask your teacher for a new one.", 404);
      if (method === "GET") return json({ student: firstName(link.display_name), done: !!link.used_at });
      if (link.used_at) return fail("Thank you, your feedback was already received.", 409);
      const b = await readJson(request), rating = int(b.rating);
      const parent = text(b.parentName, 80), comment = text(b.comment, 1500);
      if (!parent || !comment || rating === null || rating < 1 || rating > 5) return fail("Please give a rating, your name and a few words.");
      const consent = b.consent === true ? 1 : 0, display = text(b.displayName, 80) || `${firstName(parent)}, parent of ${firstName(link.display_name)}`;
      const owner = await db.prepare("SELECT user_id FROM review_links WHERE token = ?").bind(m[1]).first<{ user_id: number }>();
      await db.batch([
        db.prepare("INSERT INTO reviews (user_id, token, parent_name, display_name, rating, comment, result, consent) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
          .bind(owner!.user_id, m[1], parent, display, rating, comment, text(b.result, 200), consent),
        db.prepare("UPDATE review_links SET used_at = datetime('now') WHERE token = ?").bind(m[1]),
      ]);
      return json({ ok: true });
    }

    // ---------- Teacher ----------
    const user = await currentUser(request, env);
    if (!user) return fail("Please log in.", 401, "login_required");
    if (user.role !== "admin") return fail("Teacher only.", 403);
    if (method === "GET" && p === "/api/admin/reviews") {
      const [students, links, reviews] = await Promise.all([
        db.prepare("SELECT id, display_name AS name FROM users WHERE role = 'student' AND web = 0 AND active = 1 ORDER BY display_name COLLATE NOCASE").all<Row>(),
        db.prepare("SELECT token, user_id, created_at, used_at FROM review_links ORDER BY created_at DESC").all<Row>(),
        db.prepare("SELECT r.*, u.display_name AS student_name FROM reviews r JOIN users u ON u.id = r.user_id ORDER BY r.id DESC").all<Row>(),
      ]);
      return json({ students: students.results.map((s) => ({ ...s, link: links.results.find((l) => l.user_id === s.id && !l.used_at)?.token || "" })),
        reviews: reviews.results.map((r) => ({ id: r.id, studentName: r.student_name, parentName: r.parent_name, displayName: r.display_name, rating: r.rating,
          comment: r.comment, result: r.result, consent: r.consent === 1, status: r.status, createdAt: r.created_at })) });
    }
    if (method === "POST" && p === "/api/admin/reviews/link") {
      const sid = int((await readJson(request)).studentId);
      if (sid === null || !(await db.prepare("SELECT 1 AS ok FROM users WHERE id = ? AND role = 'student'").bind(sid).first())) return fail("Student not found.", 404);
      const open = await db.prepare("SELECT token FROM review_links WHERE user_id = ? AND used_at IS NULL").bind(sid).first<{ token: string }>();
      if (open) return json({ token: open.token });
      const token = [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, "0")).join("");
      await db.prepare("INSERT INTO review_links (token, user_id) VALUES (?, ?)").bind(token, sid).run();
      return json({ token });
    }
    if (method === "POST" && (m = p.match(/^\/api\/admin\/reviews\/(\d+)$/))) {
      const b = await readJson(request), id = Number(m[1]);
      const r = await db.prepare("SELECT consent FROM reviews WHERE id = ?").bind(id).first<{ consent: number }>();
      if (!r) return fail("Review not found.", 404);
      if (b.delete === true) { await db.prepare("DELETE FROM reviews WHERE id = ?").bind(id).run(); return json({ ok: true }); }
      const status = ["pending", "approved", "hidden"].includes(String(b.status)) ? String(b.status) : null;
      if (status === "approved" && r.consent !== 1) return fail("This parent did not allow showing it on the website, so it can't be published.", 409);
      await db.prepare(`UPDATE reviews SET status = COALESCE(?1, status), display_name = COALESCE(NULLIF(?2, ''), display_name), result = COALESCE(?3, result) WHERE id = ?4`)
        .bind(status, text(b.displayName, 80), typeof b.result === "string" ? text(b.result, 200) : null, id).run();
      return json({ ok: true });
    }
    return fail("Not found.", 404);
  } catch (error) {
    console.error("Reviews API error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}
