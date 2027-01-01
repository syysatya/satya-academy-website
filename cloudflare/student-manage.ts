// Admin → Students → Manage: everything about one student on one screen (MeritHub-style person hub).
//   GET  /api/admin/students/<id>/manage          profile, parents, class calendars (+ teacher, course), courses, package setup and balance, quotes
//   POST /api/admin/students/<id>/calendar        {calendarId, linked}  link or unlink one class calendar
//   POST /api/admin/students/<id>/delete          {confirm: username}   delete the student and everything that belongs only to them
//   POST /api/admin/parents/<id>/delete           {confirm: username}   delete a parent login (children stay)
//   POST /api/admin/package-offers                       {trialId?|userId?, level, currency, discount, days} -> package offer link (/packages?o=…)
//   GET  /api/offer/<token>, POST /api/offer/<token>/choose {packageId} -> pay link for just that package (public)
//   GET  /api/admin/people                         People hub: students, parents, teachers, leads (one call)
//   GET  /api/admin/people/duplicates             people who look like the same person (same name), for cleanup
// The actions themselves (teacher, course, parent login, credits, price tier) use the existing endpoints.
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, text } from "./platform";
import { studentBalance } from "./payments";
import { forgetStudentMedia } from "./class-video";
import { restoreCalendars } from "./calendar-off";
import { round2, quoteTotal } from "./payments-logic";

const SITE = "https://satyaacademy.org";
const tok = () => [...crypto.getRandomValues(new Uint8Array(18))].map((b) => b.toString(16).padStart(2, "0")).join("");
async function offerFor(db: D1Database, t: string) {
  const o = await db.prepare("SELECT * FROM package_offers WHERE token = ?").bind(t).first<Row>();
  if (!o || Date.parse(String(o.expires_at)) < Date.now()) return null;
  const pk = (await db.prepare("SELECT id, name, subject AS level, classes, price_inr, price_usd, validity_days AS days FROM packages WHERE active = 1 ORDER BY sort, classes").all<Row>()).results
    .filter((p) => !o.level || p.level === o.level);
  const off = Math.min(50, Math.max(0, Number(o.discount_pct) || 0)), usd = o.currency === "USD";
  return { o, off, packages: pk.map((p) => { const list = Number(usd ? p.price_usd : p.price_inr);
    return { id: Number(p.id), name: String(p.name), level: String(p.level), classes: Number(p.classes), days: Number(p.days), list, price: round2(list * (1 - off / 100)) }; }).filter((p) => p.list > 0) };
}

type Row = Record<string, unknown>;

// A student's own rows, deleted child-first before the login (most also cascade). Money records (payments, paid quotes/invoices) are kept;
// worksheets are shared resources and are only unlinked. Each delete runs on its own, so a table missing on one database can't block the rest.
export const OWNED: [string, string][] = [["submissions", "user_id"], ["assignments", "user_id"], ["lesson_progress", "user_id"], ["lesson_reflections", "user_id"],
  ["lesson_quiz_results", "user_id"], ["lesson_quiz_attempts", "user_id"], ["lesson_bookmarks", "user_id"], ["practice_attempts", "user_id"], ["practice_access", "user_id"], ["bank_answers", "user_id"], ["bank_question_flags", "user_id"],
  ["bank_quizzes", "user_id"], ["enrollments", "user_id"], ["calendar_students", "user_id"], ["class_attendance", "user_id"], ["class_reschedule_requests", "user_id"],
  ["class_bookings", "user_id"], ["class_prep", "user_id"], ["class_audio", "user_id"], ["recording_consent", "user_id"], ["video_consent", "user_id"], ["class_credits", "user_id"],
  ["student_goals", "user_id"], ["student_plans", "user_id"], ["ptm_reports", "user_id"], ["review_links", "user_id"], ["reviews", "user_id"],
  ["notifications", "user_id"], ["chat_messages", "student_id"], ["parent_students", "user_id"], ["billing_students", "user_id"], ["sessions", "user_id"]];

export async function handleStudentManage(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  // Public: one parent's package offer, and choosing a package from it.
  const om = p.match(/^\/api\/offer\/([0-9a-f]{36})(\/choose)?$/);
  if (om) {
    const db = env.DB, f = await offerFor(db, om[1]);
    if (!f) return fail("This offer link has expired. Please ask Satya Academy for a new one.", 404);
    if (!om[2] && method === "GET") return json({ name: f.o.name, parentName: f.o.parent_name, level: f.o.level, currency: f.o.currency, discount: f.off, expiresAt: f.o.expires_at, packages: f.packages });
    if (method !== "POST") return fail("Method not allowed.", 405);
    const b = await readJson(request), pk = f.packages.find((x) => x.id === Number(b.packageId));
    if (!pk) return fail("Please choose one of the packages shown.");
    const lines = [{ label: `${pk.name} – ${pk.level}${f.off ? ` (incl. ${f.off}% special discount)` : ""}`, qty: 1, rate: pk.price, amount: pk.price, classes: pk.classes, packageId: pk.id, validityDays: pk.days || undefined }];
    const t = tok(), o = f.o, who = String(o.parent_name || o.name || "Parent");
    const r = await db.prepare(`INSERT INTO quotes (token, user_id, lead_name, lead_email, lead_phone, trial_id, currency, lines, discount, total, note, status, sent_at, expires_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, 'sent', datetime('now'), ?)`).bind(t, o.user_id ?? null, who, String(o.email || ""), String(o.phone || ""), o.trial_id ?? null, String(o.currency),
      JSON.stringify(lines), quoteTotal(lines, 0), `Chosen by the parent from a package offer${o.name ? " for " + o.name : ""}`, new Date(Date.now() + 7 * 86400000).toISOString()).run();
    await db.prepare("UPDATE package_offers SET quote_id = ? WHERE id = ?").bind(r.meta.last_row_id, o.id).run();
    return json({ ok: true, link: `${SITE}/pay?t=${t}` });
  }
  // Public price list for the shareable /packages page (no login).
  if (p === "/api/packages" && method === "GET") {
    const r = await env.DB.prepare("SELECT name, subject AS level, classes, price_inr AS inr, price_usd AS usd, validity_days AS days FROM packages WHERE active = 1 ORDER BY sort, classes").all<Row>();
    return json({ packages: r.results }, 200, { "Cache-Control": "public, max-age=300" });
  }
  const mm = p.match(/^\/api\/admin\/students\/(\d+)\/(manage|calendar|delete|discount)$/), pd = p.match(/^\/api\/admin\/parents\/(\d+)\/delete$/);
  if (!mm && !pd && p !== "/api/admin/people/duplicates" && p !== "/api/admin/people" && p !== "/api/admin/package-offers") return null;
  const user = await currentUser(request, env);
  if (!user) return fail("Please log in.", 401, "login_required");
  if (user.role !== "admin") return fail("Admin only.", 403);
  if (method === "POST") { const o = request.headers.get("Origin"); if (o && o !== url.origin) return fail("Origin not allowed.", 403); }
  const db = env.DB;

  if (p === "/api/admin/package-offers" && method === "POST") {
    const b = await readJson(request), trialId = Number(b.trialId) || null, userId = Number(b.userId) || null;
    let name = text(b.name, 80), parent = "", email = "", phone = "";
    if (trialId) { const t = await db.prepare("SELECT student_name, parent_name, email, phone FROM trial_requests WHERE id = ?").bind(trialId).first<Row>();
      if (!t) return fail("Trial request not found.", 404); name ||= String(t.student_name || ""); parent = String(t.parent_name || ""); email = String(t.email || ""); phone = String(t.phone || ""); }
    if (userId) { const u = await db.prepare("SELECT display_name FROM users WHERE id = ? AND role = 'student'").bind(userId).first<Row>(); if (!u) return fail("Student not found.", 404); name ||= String(u.display_name); }
    const disc = Math.min(50, Math.max(0, Number(b.discount) || 0)), days = Math.min(60, Math.max(1, Math.round(Number(b.days) || 14))), t = tok();
    await db.prepare(`INSERT INTO package_offers (token, trial_id, user_id, name, parent_name, email, phone, level, currency, discount_pct, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(t, trialId, userId, name, parent, email, phone, text(b.level, 120), b.currency === "INR" ? "INR" : "USD", disc, new Date(Date.now() + days * 86400000).toISOString()).run();
    return json({ ok: true, link: `${SITE}/packages?o=${t}`, name, parentName: parent, phone });
  }
  if (p === "/api/admin/people" && method === "GET") {
    const now = new Date().toISOString();
    const [studs, pars, links, teach, leads] = await Promise.all([
      db.prepare(`SELECT u.id, u.username, u.display_name AS name, u.active, u.last_login_at AS lastLoginAt, COALESCE(b.prepaid, 0) AS prepaid, COALESCE(b.currency, 'INR') AS currency,
          COALESCE(b.price_tier, '') AS tier, (SELECT COUNT(*) FROM enrollments e WHERE e.user_id = u.id) AS courses,
          (SELECT MIN(s.start_at) FROM calendar_students x JOIN class_sessions s ON s.calendar_id = x.calendar_id WHERE x.user_id = u.id AND s.hidden = 0 AND s.gcal_status = 'confirmed' AND s.start_at > ?1) AS nextAt
        FROM users u LEFT JOIN billing_students b ON b.user_id = u.id WHERE u.role = 'student' AND u.web = 0 ORDER BY u.active DESC, u.display_name COLLATE NOCASE`).bind(now).all<Row>(),
      db.prepare("SELECT id, username, display_name AS name, active FROM parents ORDER BY display_name COLLATE NOCASE").all<Row>(),
      db.prepare("SELECT ps.parent_id, ps.user_id FROM parent_students ps").all<Row>(),
      db.prepare(`SELECT t.id, t.username, t.display_name AS name, t.active, t.user_id IS NOT NULL AS own,
          (SELECT COUNT(DISTINCT x.user_id) FROM calendar_sources cs JOIN calendar_students x ON x.calendar_id = cs.calendar_id
            WHERE cs.ignored = 0 AND (cs.teacher_id = t.id OR (cs.teacher_id IS NULL AND t.user_id IS NOT NULL))) AS students
        FROM teachers t ORDER BY (t.user_id IS NULL), t.display_name COLLATE NOCASE`).all<Row>(),
      db.prepare(`SELECT id, parent_name AS parentName, student_name AS studentName, email, phone, grade, subject, status, demo_at AS demoAt, created_at AS createdAt, user_id AS userId
        FROM trial_requests ORDER BY id DESC LIMIT 300`).all<Row>(),
    ]);
    const cal = await db.prepare(`SELECT x.user_id, cs.calendar_id, COALESCE(t.display_name, (SELECT display_name FROM teachers WHERE user_id IS NOT NULL LIMIT 1)) AS teacher
      FROM calendar_students x JOIN calendar_sources cs ON cs.calendar_id = x.calendar_id AND cs.ignored = 0 LEFT JOIN teachers t ON t.id = cs.teacher_id`).all<Row>();
    const names = new Map(studs.results.map((x) => [x.id, x.name])), pnames = new Map(pars.results.map((x) => [x.id, x.name]));
    const norm = (n: unknown) => String(n || "").toLowerCase().replace(/[^a-z]/g, "");
    const students = [];
    for (const x of studs.results) {
      const mine = cal.results.filter((c) => c.user_id === x.id);
      const bal = Number(x.prepaid) === 1 ? await studentBalance(db, Number(x.id)) : null;
      students.push({ ...x, active: !!x.active, prepaid: Number(x.prepaid) === 1, calendars: mine.length, teachers: [...new Set(mine.map((c) => String(c.teacher || "")))].filter(Boolean),
        parents: links.results.filter((l) => l.user_id === x.id).map((l) => pnames.get(l.parent_id)).filter(Boolean), remaining: bal ? bal.remaining : null });
    }
    return json({
      students,
      parents: pars.results.map((x) => ({ ...x, active: !!x.active, children: links.results.filter((l) => l.parent_id === x.id).map((l) => ({ id: l.user_id, name: names.get(l.user_id) })) })),
      teachers: teach.results.map((x) => ({ ...x, active: !!x.active, own: !!x.own })),
      leads: leads.results.map((l) => ({ ...l, match: l.userId ? null : (studs.results.find((x) => norm(x.name) && norm(x.name) === norm(l.studentName))?.name ?? null) })),
    });
  }
  if (p === "/api/admin/people/duplicates" && method === "GET") {
    const r = await db.prepare(`SELECT 'student' AS kind, id, username, display_name AS name, active FROM users WHERE role = 'student'
      UNION ALL SELECT 'parent', id, username, display_name, active FROM parents`).all<Row>();
    const key = (n: unknown) => String(n || "").toLowerCase().replace(/^(mr|mrs|ms|dr)\.?\s+/, "").replace(/[^a-z]/g, "");
    const groups = new Map<string, Row[]>();
    for (const x of r.results) { const k = x.kind + ":" + key(x.name); if (key(x.name)) groups.set(k, [...(groups.get(k) || []), x]); }
    return json({ groups: [...groups.values()].filter((g) => g.length > 1) });
  }

  if (pd) {
    if (method !== "POST") return fail("Method not allowed.", 405);
    const id = Number(pd[1]), b = await readJson(request);
    const par = await db.prepare("SELECT username FROM parents WHERE id = ?").bind(id).first<Row>();
    if (!par) return fail("Parent not found.", 404);
    if (String(b.confirm || "").trim().toLowerCase() !== String(par.username).toLowerCase()) return fail("Type the parent's username to confirm.");
    await db.batch([db.prepare("DELETE FROM parent_sessions WHERE parent_id = ?").bind(id), db.prepare("DELETE FROM parent_students WHERE parent_id = ?").bind(id),
      db.prepare("DELETE FROM parents WHERE id = ?").bind(id)]);
    return json({ ok: true });
  }

  const id = Number(mm![1]), what = mm![2];
  const st = await db.prepare("SELECT id, username, display_name AS name, active, last_login_at AS lastLoginAt, created_at AS createdAt FROM users WHERE id = ? AND role = 'student'").bind(id).first<Row>();
  if (!st) return fail("Student not found.", 404);

  if (what === "manage" && method === "GET") {
    const [parents, cals, teachers, courses, enr, bill, pkgs, quotes, siblings] = await Promise.all([
      db.prepare("SELECT p.id, p.username, p.display_name AS name, p.gender, p.active FROM parent_students ps JOIN parents p ON p.id = ps.parent_id WHERE ps.user_id = ?").bind(id).all<Row>(),
      db.prepare(`SELECT cs.calendar_id AS id, cs.name, cs.teacher_id AS teacherId, cs.course_id AS courseId, cs.ignored,
          EXISTS (SELECT 1 FROM calendar_students x WHERE x.calendar_id = cs.calendar_id AND x.user_id = ?1) AS linked,
          (SELECT group_concat(u.display_name, ', ') FROM calendar_students x JOIN users u ON u.id = x.user_id WHERE x.calendar_id = cs.calendar_id AND x.user_id <> ?1) AS others,
          (SELECT MIN(s.start_at) FROM class_sessions s WHERE s.calendar_id = cs.calendar_id AND s.hidden = 0 AND s.gcal_status = 'confirmed' AND s.start_at > strftime('%Y-%m-%dT%H:%M:%fZ','now')) AS nextAt
        FROM calendar_sources cs ORDER BY linked DESC, cs.ignored, cs.name COLLATE NOCASE`).bind(id).all<Row>(),
      db.prepare("SELECT id, display_name AS name, user_id IS NOT NULL AS own, active FROM teachers ORDER BY (user_id IS NULL), display_name COLLATE NOCASE").all<Row>(),
      db.prepare("SELECT id, title FROM courses ORDER BY title COLLATE NOCASE").all<Row>(),
      db.prepare("SELECT course_id FROM enrollments WHERE user_id = ?").bind(id).all<Row>(),
      db.prepare("SELECT * FROM billing_students WHERE user_id = ?").bind(id).first<Row>(),
      db.prepare("SELECT id, name, subject, classes, price_inr AS inr, price_usd AS usd, validity_days AS days, active, sort FROM packages WHERE active = 1 ORDER BY sort, classes").all<Row>(),
      db.prepare("SELECT id, status, currency, total, lines, created_at AS createdAt, token FROM quotes WHERE user_id = ? ORDER BY id DESC LIMIT 10").bind(id).all<Row>(),
      db.prepare(`SELECT DISTINCT u.id, u.display_name AS name FROM parent_students a JOIN parent_students b ON b.parent_id = a.parent_id AND b.user_id <> a.user_id
        JOIN users u ON u.id = b.user_id WHERE a.user_id = ?`).bind(id).all<Row>(),
    ]);
    const own = teachers.results.find((t) => Number(t.own) === 1);
    const bal = bill && Number(bill.prepaid) === 1 ? await studentBalance(db, id) : null;
    return json({
      student: st, parents: parents.results, siblings: siblings.results,
      calendars: cals.results.map((c) => ({ ...c, linked: !!c.linked, ignored: !!c.ignored, teacherId: c.teacherId ?? (own ? own.id : null) })),
      teachers: teachers.results, courses: courses.results, enrolled: enr.results.map((e) => e.course_id),
      billing: { mode: !bill ? "hourly" : Number(bill.prepaid) === 1 ? "package" : String(bill.billing_type || "hourly"), currency: bill?.currency || "INR", tier: bill?.price_tier || "", trialOk: Number(bill?.trial_ok) === 1,
        discount: Number(bill?.discount_pct) || 0, monthlyFee: bill?.monthly_fee || 0, parentName: bill?.parent_name || "", parentEmail: bill?.parent_email || "" },
      balance: bal ? { purchased: bal.purchased, used: bal.used, remaining: bal.remaining, unpaid: bal.unpaid, nextExpiry: bal.nextExpiry ? new Date(bal.nextExpiry).toISOString() : "" } : null,
      packages: pkgs.results, tiers: [...new Set(pkgs.results.map((x) => String(x.subject)))],
      quotes: quotes.results.map((q) => ({ ...q, lines: JSON.parse(String(q.lines || "[]")) })),
    });
  }
  if (method !== "POST") return fail("Method not allowed.", 405);
  const b = await readJson(request);

  if (what === "discount") {
    const pct = Number(b.pct);
    if (!Number.isFinite(pct) || pct < 0 || pct > 50) return fail("Give a discount from 0 to 50%.");
    await db.batch([db.prepare("INSERT OR IGNORE INTO billing_students (user_id) VALUES (?)").bind(id),
      db.prepare("UPDATE billing_students SET discount_pct = ?, updated_at = datetime('now') WHERE user_id = ?").bind(Math.round(pct * 10) / 10, id)]);
    return json({ ok: true });
  }
  if (what === "calendar") {
    const cal = text(b.calendarId, 300);
    if (!cal || !(await db.prepare("SELECT 1 AS ok FROM calendar_sources WHERE calendar_id = ?").bind(cal).first())) return fail("Calendar not found.", 404);
    if (b.linked === true) {
      const c = await db.prepare("SELECT course_id FROM calendar_sources WHERE calendar_id = ?").bind(cal).first<Row>();
      await db.batch([db.prepare("INSERT OR IGNORE INTO calendar_students (calendar_id, user_id) VALUES (?, ?)").bind(cal, id),
        ...(c?.course_id ? [db.prepare("INSERT OR IGNORE INTO enrollments (user_id, course_id) VALUES (?, ?)").bind(id, c.course_id)] : [])]);
      await restoreCalendars(db); // it may have been set aside for a switched-off student
      if (st.active) await db.prepare("UPDATE calendar_sources SET ignored = 0 WHERE calendar_id = ?").bind(cal).run();
    } else await db.prepare("DELETE FROM calendar_students WHERE calendar_id = ? AND user_id = ?").bind(cal, id).run();
    return json({ ok: true });
  }

  // delete: only with the username typed back; removes the student's own rows in every table, then the login.
  if (String(b.confirm || "").trim().toLowerCase() !== String(st.username).toLowerCase()) return fail("Type the student's username to confirm.");
  const money = await db.prepare(`SELECT (SELECT COUNT(*) FROM payments WHERE user_id = ?1) + (SELECT COUNT(*) FROM invoices WHERE user_id = ?1 AND status = 'paid')
    + (SELECT COUNT(*) FROM quotes WHERE user_id = ?1 AND status = 'paid') AS n`).bind(id).first<{ n: number }>();
  if (Number(money?.n) > 0) return fail("This student has payment records, so they can't be deleted. Switch them off (archive) instead — their payments stay on record.", 409);
  try { await forgetStudentMedia(env, id); } // recordings in file storage, while the rows still say where they are
  catch (e) { console.error("Student recordings not deleted", id, e); return fail("Couldn't delete this student's class recordings. Nothing else was deleted; please try again.", 502); }
  await db.batch([db.prepare("UPDATE worksheets SET student_id = NULL WHERE student_id = ?").bind(id), db.prepare("UPDATE quotes SET user_id = NULL WHERE user_id = ?").bind(id),
    db.prepare("DELETE FROM invoices WHERE user_id = ? AND status <> 'paid'").bind(id)]).catch(() => {});
  for (const [t, c] of OWNED) await db.prepare(`DELETE FROM ${t} WHERE ${c} = ?`).bind(id).run().catch(() => {});
  try { await db.prepare("DELETE FROM users WHERE id = ? AND role = 'student'").bind(id).run(); }
  catch (e) { return fail("Couldn't delete this student completely (" + String((e as Error).message).slice(0, 120) + "). Archive (switch off) instead.", 409); }
  return json({ ok: true });
}
