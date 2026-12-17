// Student enrollment forms (0059_enrollment_forms.sql). No logins or payment here: the admin creates those by hand afterwards.
//   Admin:  GET  /api/admin/enrollments                 all forms (newest first)
//           POST /api/admin/enrollments                 {course, leadName?} -> {link}
//           POST /api/admin/enrollments/<id>            {status: 'filled'|'done'} | {delete: true}
//   Public: GET/POST /api/enrollment/<token>            the parent's form; page /enroll?t=<token>
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, text } from "./platform";
import { teacherAlert } from "./notify";
import { checkEnrollment } from "./enroll-logic";

type Row = Record<string, unknown>;
const token = () => [...crypto.getRandomValues(new Uint8Array(20))].map((b) => b.toString(16).padStart(2, "0")).join("");
const parse = (s: unknown) => { try { return s ? JSON.parse(String(s)) : null; } catch { return null; } };

export async function handleEnroll(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method, db = env.DB;
  const isAdmin = p === "/api/admin/enrollments" || p.startsWith("/api/admin/enrollments/"), pub = p.match(/^\/api\/enrollment\/([a-f0-9]{40})$/);
  if (!isAdmin && !pub) return null;
  if (method === "POST") { const o = request.headers.get("Origin"); if (o && o !== url.origin) return fail("Origin not allowed.", 403); }
  try {
    if (pub) {
      const f = await db.prepare("SELECT * FROM enrollment_forms WHERE token = ?").bind(pub[1]).first<Row>();
      if (!f) return fail("This enrollment link is not valid. Please ask Satya Academy for a new one.", 404);
      if (method === "GET") return json({ course: f.course, leadName: f.lead_name, filled: f.status !== "waiting", done: f.status === "done", answers: f.status === "done" ? null : parse(f.data) });
      if (method !== "POST") return fail("Method not allowed.", 405);
      if (f.status === "done") return fail("This enrollment is already complete. Please contact Satya Academy to change anything.", 409);
      const c = checkEnrollment(await readJson(request), String(f.course));
      if (!c.ok) return fail(c.error);
      const a = c.answers;
      await db.prepare("UPDATE enrollment_forms SET data = ?, status = 'filled', filled_at = datetime('now') WHERE id = ?").bind(JSON.stringify(a), f.id).run();
      await teacherAlert(env, `Enrollment form${f.status === "filled" ? " updated" : ""}: ${a.student.name} (${a.course})`, [
        `${a.parent.name} (${a.parent.relation}) filled in the enrollment form and accepted the terms.`,
        `Student: ${a.student.name}, ${a.student.grade}${a.student.school ? ", " + a.student.school : ""}`, `Parent: ${a.parent.email}, ${a.parent.phone}`,
        `Preferred times (${a.timeZone}): ${a.preferredTimes}`, "", "Next: create the student and parent logins, and send the payment link.", `${url.origin}/teacher`]).catch(() => {});
      return json({ ok: true });
    }
    const user = await currentUser(request, env);
    if (!user) return fail("Please log in.", 401, "login_required");
    if (user.role !== "admin") return fail("Admin only.", 403);
    if (method === "GET" && p === "/api/admin/enrollments") {
      const { results } = await db.prepare("SELECT * FROM enrollment_forms ORDER BY id DESC LIMIT 200").all<Row>();
      return json({ forms: results.map((r) => ({ id: r.id, course: r.course, leadName: r.lead_name, status: r.status, filledAt: r.filled_at, createdAt: r.created_at,
        answers: parse(r.data), link: `${url.origin}/enroll?t=${r.token}` })) });
    }
    if (method !== "POST") return fail("Method not allowed.", 405);
    const b = await readJson(request);
    if (p === "/api/admin/enrollments") {
      const course = text(b.course, 80);
      if (!course) return fail("Type the course, e.g. SAT Math.");
      const tk = token();
      await db.prepare("INSERT INTO enrollment_forms (token, course, lead_name) VALUES (?, ?, ?)").bind(tk, course, text(b.leadName, 120)).run();
      return json({ ok: true, link: `${url.origin}/enroll?t=${tk}` });
    }
    const m = p.match(/^\/api\/admin\/enrollments\/(\d+)$/);
    if (!m) return fail("Not found.", 404);
    if (b.delete === true) { await db.prepare("DELETE FROM enrollment_forms WHERE id = ?").bind(Number(m[1])).run(); return json({ ok: true }); }
    if (b.status !== "filled" && b.status !== "done") return fail("Unknown status.");
    await db.prepare("UPDATE enrollment_forms SET status = ? WHERE id = ? AND data IS NOT NULL").bind(b.status, Number(m[1])).run();
    return json({ ok: true });
  } catch (e) { console.error("Enrollment error", e); return fail("Something went wrong. Please try again.", 500); }
}
