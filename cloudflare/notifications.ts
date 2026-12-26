// In-site notifications for students and parents: homework, class summaries and "what's new" announcements.
//   GET  /api/notifications          the latest 30 for this student or parent, and how many are new
//   POST /api/notifications/seen     mark them as read
//   Admin: GET/POST /api/admin/announcements, POST /api/admin/announcements/<id>/delete
// Parents see their children's personal notifications too. Table: 0022_notifications.sql.
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, text } from "./platform";
import { currentParent } from "./billing";
import { currentTeacher } from "./teachers";

type Row = Record<string, unknown>;
const AUDIENCES = ["students", "parents", "everyone"];

// Adds a notification for each of these students (used when homework or a class summary is posted).
export async function notifyStudents(db: D1Database, userIds: number[], kind: string, title: string, body: string, link: string) {
  if (!userIds.length) return;
  try {
    await db.batch(userIds.map((id) => db.prepare("INSERT INTO notifications (audience, user_id, kind, title, body, link) VALUES ('user', ?, ?, ?, ?, ?)")
      .bind(id, kind, title.slice(0, 160), body.slice(0, 500), link.slice(0, 200))));
  } catch (e) { console.error("Notification not saved", e); }
}

export async function handleNotifications(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  if (!p.startsWith("/api/notifications") && !p.startsWith("/api/admin/announcements")) return null;
  if (method !== "GET") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  }
  try {
    const db = env.DB;
    if (p.startsWith("/api/admin/announcements")) {
      const user = await currentUser(request, env);
      if (!user || user.role !== "admin") return fail("Admins only.", 403);
      if (method === "GET" && p === "/api/admin/announcements") {
        return json({ announcements: (await db.prepare("SELECT id, audience, kind, title, body, link, created_at AS createdAt FROM notifications WHERE audience <> 'user' ORDER BY id DESC LIMIT 50").all()).results });
      }
      if (method === "POST" && p === "/api/admin/announcements") {
        const b = await readJson(request), title = text(b.title, 160), audience = String(b.audience);
        if (!title) return fail("Write a title.");
        if (!AUDIENCES.includes(audience)) return fail("Choose who should see it.");
        const link = text(b.link, 200);
        if (link && !/^(\/|https:\/\/)/.test(link)) return fail("The link must start with / or https://");
        await db.prepare("INSERT INTO notifications (audience, kind, title, body, link) VALUES (?, ?, ?, ?, ?)")
          .bind(audience, b.kind === "info" ? "info" : "feature", title, text(b.body, 500), link).run();
        return json({ ok: true }, 201);
      }
      const m = p.match(/^\/api\/admin\/announcements\/(\d+)\/delete$/);
      if (m && method === "POST") { await db.prepare("DELETE FROM notifications WHERE id = ? AND audience <> 'user'").bind(Number(m[1])).run(); return json({ ok: true }); }
      return fail("Not found.", 404);
    }
    // A student (or the admin, who sees announcements for everyone), or a parent.
    const user = await currentUser(request, env);
    let who = "", sql = "", binds: unknown[] = [];
    if (user) {
      who = "u:" + user.id;
      sql = "(audience = 'user' AND user_id = ?1) OR audience IN ('students', 'everyone')";
      binds = [user.id];
    } else {
      const parent = await currentParent(request, env);
      if (!parent) {
        // A teacher account: their own class reminders (teacher_notifications, 0047).
        const t = await currentTeacher(request, env);
        if (!t) return fail("Please log in.", 401, "login_required");
        const tw = "t:" + t.id;
        if (method === "POST" && p === "/api/notifications/seen") {
          await db.prepare("INSERT INTO notification_seen (who, seen_at) VALUES (?, datetime('now')) ON CONFLICT (who) DO UPDATE SET seen_at = datetime('now')").bind(tw).run();
          return json({ ok: true });
        }
        if (method === "GET" && p === "/api/notifications") {
          const seen = (await db.prepare("SELECT seen_at FROM notification_seen WHERE who = ?").bind(tw).first<{ seen_at: string }>())?.seen_at || "";
          const rows = await db.prepare(`SELECT id, 'info' AS kind, title, body, link, created_at AS createdAt FROM teacher_notifications
            WHERE teacher_id = ? AND created_at > datetime('now', '-60 days') ORDER BY id DESC LIMIT 30`).bind(t.id).all<Row>();
          const list = rows.results.map((r) => ({ ...r, isNew: String(r.createdAt) > seen }));
          return json({ notifications: list, unread: list.filter((n) => n.isNew).length });
        }
        return fail("Not found.", 404);
      }
      who = "p:" + parent.id;
      sql = "(audience = 'user' AND user_id IN (SELECT user_id FROM parent_students WHERE parent_id = ?1)) OR audience IN ('parents', 'everyone')";
      binds = [parent.id];
    }
    if (method === "POST" && p === "/api/notifications/seen") {
      await db.prepare("INSERT INTO notification_seen (who, seen_at) VALUES (?, datetime('now')) ON CONFLICT (who) DO UPDATE SET seen_at = datetime('now')").bind(who).run();
      return json({ ok: true });
    }
    if (method === "GET" && p === "/api/notifications") {
      const seen = (await db.prepare("SELECT seen_at FROM notification_seen WHERE who = ?").bind(who).first<{ seen_at: string }>())?.seen_at || "";
      const rows = await db.prepare(`SELECT n.id, n.kind, n.title, n.body, n.link, n.created_at AS createdAt,
          (SELECT display_name FROM users WHERE id = n.user_id) AS student
        FROM notifications n WHERE (${sql}) AND n.created_at > datetime('now', '-60 days') ORDER BY n.id DESC LIMIT 30`).bind(...binds).all<Row>();
      const list = rows.results.map((r) => ({ ...r, isNew: String(r.createdAt) > seen }));
      return json({ notifications: list, unread: list.filter((n) => n.isNew).length });
    }
    return fail("Not found.", 404);
  } catch (error) {
    console.error("Notifications error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

// Daily (cron in wrangler.jsonc): a 🔔 to each student whose homework is due tomorrow and not handed in yet.
export async function homeworkReminders(db: D1Database) {
  const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const rows = (await db.prepare(`SELECT e.user_id AS userId, a.title FROM assignments a JOIN enrollments e ON e.course_id = a.course_id AND a.user_id = e.user_id
    JOIN users u ON u.id = e.user_id AND u.active = 1
    WHERE a.due_date = ? AND NOT EXISTS (SELECT 1 FROM submissions s WHERE s.assignment_id = a.id AND s.user_id = e.user_id)`).bind(tomorrow).all<{ userId: number; title: string }>()).results;
  for (const r of rows) await notifyStudents(db, [r.userId], "homework", "Homework due tomorrow: " + r.title, "Hand it in before the due date.", "/portal#/homework");
  // Topic quizzes given as homework: one message for each student, however many are due.
  const tq = (await db.prepare(`SELECT h.user_id AS userId, COUNT(*) AS n, MAX(l.title) AS title FROM topic_homework h JOIN users u ON u.id = h.user_id AND u.active = 1 JOIN lessons l ON l.id = h.lesson_id
    WHERE h.due_date = ? AND h.done_at IS NULL GROUP BY h.user_id`).bind(tomorrow).all<{ userId: number; n: number; title: string }>().catch(() => ({ results: [] }))).results;
  for (const r of tq) await notifyStudents(db, [r.userId], "homework", "Homework due tomorrow: " + (r.n === 1 ? r.title : r.n + " topic quizzes"), "Finish it before the due date.", "/portal#/homework");
}
