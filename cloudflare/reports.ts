// Admin reports for one India-time month, and the nightly backup that the Google Apps Script saves to Drive.
//   GET /api/admin/reports?month=YYYY-MM               summary, attendance per student, payouts per teacher
//   GET /api/calendar-sync/backup                      every table (login sessions left out), JSON   [sync key]
//   GET /api/calendar-sync/backup/files?since=ISO      uploaded files newer than "since" (max 200)    [sync key]
//   GET /api/calendar-sync/backup/file?key=...         one uploaded file                             [sync key]
import type { Env } from "./worker";
import { currentUser, fail, json } from "./platform";
import { syncKeyOk } from "./classes";
import { paidClasses, payDecisions, payLines, payTeachers, sum } from "./pay";
import { COUNTED } from "./calendar-off";

type Row = Record<string, unknown>;
const IST = 330 * 60000;

export async function handleReports(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname;
  if (p !== "/api/admin/reports" && !p.startsWith("/api/calendar-sync/backup")) return null;
  if (request.method !== "GET") return fail("Not found.", 404);
  try {
    if (p.startsWith("/api/calendar-sync/backup")) {
      if (!(await syncKeyOk(request, env))) return fail("Sync key is missing or wrong.", 401);
      return await backup(env, p, url);
    }
    const user = await currentUser(request, env);
    if (!user || user.role !== "admin") return fail("Admin only.", 403);
    return await monthReport(env, url.searchParams.get("month") || "");
  } catch (error) {
    console.error("Reports error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

// Test accounts (usernames starting test_) stay out of reports and payouts, and so do classes that have
// a test teacher or only test students (e.g. a calendar used to try the classroom).
const REAL_CLASS = `cs.calendar_id NOT LIKE 'site:t:%' AND NOT EXISTS (SELECT 1 FROM teachers tt WHERE tt.id = cs.teacher_id AND tt.username LIKE 'test\\_%' ESCAPE '\\')
      AND EXISTS (SELECT 1 FROM calendar_students rs JOIN users ru ON ru.id = rs.user_id WHERE rs.calendar_id = cs.calendar_id AND ru.username NOT LIKE 'test\\_%' ESCAPE '\\')`;
async function monthReport(env: Env, monthIn: string) {
  const db = env.DB, now = new Date(Date.now() + IST);
  const month = /^\d{4}-\d{2}$/.test(monthIn) ? monthIn : now.toISOString().slice(0, 7);
  const [y, m] = month.split("-").map(Number);
  const from = new Date(Date.UTC(y, m - 1, 1) - IST).toISOString(), to = new Date(Date.UTC(y, m, 1) - IST).toISOString(), nowIso = new Date().toISOString();
  // One row per class: who teaches it, how many students, how many marked absent.
  const classes = (await db.prepare(`SELECT s.id, s.gcal_status AS gcal, s.end_at <= ?3 AS ended, s.calendar_id AS cal,
      (SELECT COUNT(*) FROM calendar_students st WHERE st.calendar_id = s.calendar_id) AS students,
      (SELECT COUNT(*) FROM class_attendance a WHERE a.session_id = s.id AND a.mark = 'no_show') AS absent,
      (SELECT COUNT(*) FROM class_attendance a WHERE a.session_id = s.id AND a.mark = 'cancelled') AS off
    FROM calendar_sources cs CROSS JOIN class_sessions s ON s.calendar_id = cs.calendar_id AND (cs.ignored = 0 OR (s.end_at <= ?3 AND ${COUNTED}))
    WHERE ${REAL_CLASS} AND s.hidden = 0 AND s.gcal_status IN ('confirmed','cancelled') AND s.start_at >= ?1 AND s.start_at < ?2`).bind(from, to, nowIso).all<Row>()).results;
  const kind = (c: Row) => c.gcal === "cancelled" ? "cancelled" : !c.ended ? "upcoming" : Number(c.students) > 0 && Number(c.absent) + Number(c.off) >= Number(c.students) ? (Number(c.absent) ? "no_show" : "cancelled") : "completed";
  const count = (k: string) => classes.filter((c) => kind(c) === k).length;
  // Attendance per student.
  const marks = (await db.prepare(`SELECT st.user_id AS uid, u.display_name AS name, s.id AS sid, s.gcal_status AS gcal, s.end_at <= ?3 AS ended,
      EXISTS (SELECT 1 FROM class_attendance a WHERE a.session_id = s.id AND a.user_id = st.user_id AND a.mark = 'no_show') AS absent
    FROM calendar_students st JOIN users u ON u.id = st.user_id JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id AND cs.ignored = 0 AND ${REAL_CLASS} AND u.username NOT LIKE 'test\\_%' ESCAPE '\\'
    JOIN class_sessions s ON s.calendar_id = st.calendar_id AND s.hidden = 0 AND s.gcal_status IN ('confirmed','cancelled') AND s.start_at >= ?1 AND s.start_at < ?2`).bind(from, to, nowIso).all<Row>()).results;
  const byStudent = new Map<number, Row>();
  for (const r of marks) {
    const s = byStudent.get(Number(r.uid)) || { name: r.name, attended: 0, missed: 0, cancelled: 0, upcoming: 0 };
    if (r.gcal === "cancelled") (s.cancelled as number)++; else if (!r.ended) (s.upcoming as number)++; else if (r.absent) (s.missed as number)++; else (s.attended as number)++;
    byStudent.set(Number(r.uid), s);
  }
  const attendance: Row[] = [...byStudent.values()].map((s): Row => ({ ...s, pct: Number(s.attended) + Number(s.missed) ? Math.round(Number(s.attended) / (Number(s.attended) + Number(s.missed)) * 100) : null }))
    .sort((a, b) => String(a.name).localeCompare(String(b.name)));
  // Teacher payouts: the same calculation as My earnings and Payroll (cloudflare/pay.ts). pay is null when the rates differ.
  const teachers = (await payTeachers(db)).filter((t) => !t.test), pays = await payLines(db, teachers, month, await payDecisions(db, month));
  const payouts = teachers.map((t) => { const lines = pays.get(t.id) || [], paid = paidClasses(lines), rates = new Set(paid.map((l) => l.rate)), fees = lines.filter((l) => l.kind === "no_show");
    return { name: t.name, classes: paid.length, pay: rates.size > 1 ? null : [...rates][0] ?? t.pay, currency: t.currency, noShows: fees.length, noShowPay: sum(fees.map((l) => l.amount)), amount: sum(lines.map((l) => l.amount)) }; })
    .filter((t) => t.classes > 0 || t.noShows > 0);
  const inv = (await db.prepare("SELECT status, currency, COUNT(*) AS n, SUM(total) AS total FROM invoices WHERE month = ? AND NOT (status = 'draft' AND user_id IN (SELECT id FROM users WHERE active = 0)) GROUP BY status, currency").bind(month).all<Row>()).results;
  const newStudents = (await db.prepare("SELECT COUNT(*) AS n FROM users WHERE role = 'student' AND web = 0 AND username NOT LIKE 'test\\_%' ESCAPE '\\' AND created_at >= ? AND created_at < ?").bind(from.replace("T", " ").slice(0, 19), to.replace("T", " ").slice(0, 19)).first<{ n: number }>())?.n || 0;
  return json({ month, summary: { completed: count("completed"), noShows: count("no_show"), cancelled: count("cancelled"), upcoming: count("upcoming"),
    activeStudents: attendance.filter((s) => Number(s.attended) > 0).length, newStudents, invoices: inv }, attendance, payouts });
}

async function backup(env: Env, p: string, url: URL) {
  if (p === "/api/calendar-sync/backup") {
    const tables = (await env.DB.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' AND name NOT LIKE '_cf_%' AND name NOT LIKE '%_sessions' ORDER BY name").all<{ name: string }>()).results;
    const out: Record<string, unknown[]> = {};
    for (const t of tables) out[t.name] = (await env.DB.prepare(`SELECT * FROM "${t.name.replace(/"/g, "")}"`).all()).results;
    return json({ site: "satyaacademy.org", madeAt: new Date().toISOString(), note: "Login sessions are not included.", tables: out });
  }
  if (p === "/api/calendar-sync/backup/files") {
    const since = Date.parse(url.searchParams.get("since") || "") || 0, files: Row[] = [];
    let cursor: string | undefined;
    do {
      const page = await env.FILES.list({ cursor, limit: 1000 });
      for (const o of page.objects) if (o.uploaded.getTime() > since) files.push({ key: o.key, size: o.size, uploaded: o.uploaded.toISOString() });
      cursor = page.truncated ? page.cursor : undefined;
    } while (cursor);
    files.sort((a, b) => String(a.uploaded).localeCompare(String(b.uploaded)));
    return json({ files: files.slice(0, 200), more: files.length > 200 });
  }
  if (p === "/api/calendar-sync/backup/file") {
    const obj = await env.FILES.get(url.searchParams.get("key") || "");
    if (!obj) return fail("Not found.", 404);
    return new Response(obj.body, { headers: { "Content-Type": obj.httpMetadata?.contentType || "application/octet-stream" } });
  }
  return fail("Not found.", 404);
}
