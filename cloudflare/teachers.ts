// Teacher accounts and the teacher's own pages.
//   Teachers log in on the normal login page (cookie sa_teacher; tables in 0019_teachers.sql).
//   The admin also teaches: their teacher row is linked to their user account, so the admin session works here too.
//   Admin:   GET/POST /api/admin/teachers, POST /api/admin/teachers/<id>, POST /api/admin/teachers/calendar
//   Teacher: GET /api/teach/me, GET /api/teach/classes, POST /api/teach/password, POST /api/teach/logout
// A teacher sees only the classes in calendars assigned to them (calendar_sources.teacher_id; NULL = the admin's).
import type { Env } from "./worker";
import { currentUser, derive, fail, fromB64, hashPassword, int, json, readJson, sameString, sha256Hex, text, validPassword, validUsername } from "./platform";

import { studentProfile } from "./student-profile";
import { prepFor } from "./class-prep";
import { viewAsCookie, viewAsFor, onTeachPage } from "./viewas";
import { convertedDemos, isDemoTitle } from "./trials";
import { COUNTED } from "./calendar-off";
type Row = Record<string, unknown>;
const SESSION_DAYS = 7;
const COOKIE = "sa_teacher";
export interface Teacher { id: number; display_name: string; username: string | null; user_id: number | null; must_change_password: number; pay_per_class: number; pay_currency: string; isAdmin: boolean }

export async function startTeacherSession(env: Env, teacherId: number): Promise<string> {
  const token = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join("");
  await env.DB.batch([
    env.DB.prepare("DELETE FROM teacher_sessions WHERE expires_at < datetime('now')"),
    env.DB.prepare(`INSERT INTO teacher_sessions (token_hash, teacher_id, expires_at) VALUES (?, ?, datetime('now', '+${SESSION_DAYS} days'))`).bind(await sha256Hex(token), teacherId),
  ]);
  return token;
}
export const teacherCookie = (token: string, maxAge = SESSION_DAYS * 86400) => `${COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAge}`;

// Login check used by the login route: returns the teacher when the username and password match.
export async function teacherLogin(db: D1Database, username: string, password: string) {
  const t = await db.prepare("SELECT id, display_name, password_hash, password_salt, must_change_password FROM teachers WHERE username = ? AND active = 1 AND password_hash <> ''")
    .bind(username).first<{ id: number; display_name: string; password_hash: string; password_salt: string; must_change_password: number }>().catch(() => null);
  if (!t) return null;
  return sameString(await derive(password, fromB64(t.password_salt)), t.password_hash) ? t : false;
}

// The teacher behind this request: a teacher login, or the admin (their own teacher row, made if missing).
export async function currentTeacher(request: Request, env: Env): Promise<Teacher | null> {
  const match = (request.headers.get("Cookie") || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([a-f0-9]{64})`));
  const cols = "t.id, t.display_name, t.username, t.user_id, t.must_change_password, t.pay_per_class, t.pay_currency";
  if (match) {
    const t = await env.DB.prepare(`SELECT ${cols} FROM teacher_sessions s JOIN teachers t ON t.id = s.teacher_id
      WHERE s.token_hash = ? AND s.expires_at > datetime('now') AND t.active = 1`).bind(await sha256Hex(match[1])).first<Teacher>();
    if (t) return { ...t, isAdmin: false };
  }
  const user = await currentUser(request, env);
  if (!user || user.role !== "admin") return null;
  const vt = viewAsFor(request, "t"); // admin "view as teacher": read-only (cloudflare/viewas.ts)
  if (vt) { const v = await env.DB.prepare(`SELECT ${cols} FROM teachers t WHERE t.id = ? AND t.user_id IS NULL`).bind(vt).first<Teacher>(); if (v) return { ...v, must_change_password: 0, isAdmin: false }; }
  let t = await env.DB.prepare(`SELECT ${cols} FROM teachers t WHERE t.user_id = ?`).bind(user.id).first<Teacher>();
  if (!t) {
    await env.DB.prepare("INSERT OR IGNORE INTO teachers (display_name, user_id, must_change_password) VALUES (?, ?, 0)").bind(user.display_name, user.id).run();
    t = await env.DB.prepare(`SELECT ${cols} FROM teachers t WHERE t.user_id = ?`).bind(user.id).first<Teacher>();
  }
  return t ? { ...t, isAdmin: true } : null;
}

// SQL condition for "calendars this teacher teaches" on calendar_sources alias cs (binds the teacher id twice).
export const TEACHES = "(cs.teacher_id = ?1 OR (cs.teacher_id IS NULL AND EXISTS (SELECT 1 FROM teachers a WHERE a.id = ?1 AND a.user_id IS NOT NULL)))";

export async function handleTeachers(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  const isAdmin = p.startsWith("/api/admin/teachers"), isTeach = p.startsWith("/api/teach/");
  if (!isAdmin && !isTeach) return null;
  if (method !== "GET") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  }
  try {
    if (isAdmin) {
      const user = await currentUser(request, env);
      if (!user || user.role !== "admin") return fail("Admins only.", 403);
      return await adminRoutes(request, env, p, method);
    }
    if (p === "/api/teach/logout" && method === "POST") {
      const match = (request.headers.get("Cookie") || "").match(new RegExp(`(?:^|;\\s*)${COOKIE}=([a-f0-9]{64})`));
      if (match) await env.DB.prepare("DELETE FROM teacher_sessions WHERE token_hash = ?").bind(await sha256Hex(match[1])).run();
      return json({ ok: true }, 200, { "Set-Cookie": teacherCookie("", 0) });
    }
    const t = await currentTeacher(request, env);
    if (!t) return fail("Please log in.", 401, "login_required");
    if (p === "/api/teach/me" && method === "GET") {
      return json({ teacher: { id: t.id, name: t.display_name, username: t.username, isAdmin: t.isAdmin, mustChangePassword: !t.isAdmin && t.must_change_password === 1 } });
    }
    if (p === "/api/teach/password" && method === "POST") {
      if (t.isAdmin) return fail("Change the admin password from the admin dashboard.");
      const b = await readJson(request), pw = typeof b.password === "string" ? b.password : "";
      if (!validPassword(pw)) return fail("Password must be at least 8 characters.");
      const { hash, salt } = await hashPassword(pw);
      await env.DB.prepare("UPDATE teachers SET password_hash = ?, password_salt = ?, must_change_password = 0 WHERE id = ?").bind(hash, salt, t.id).run();
      return json({ ok: true });
    }
    if (p === "/api/teach/classes" && method === "GET") return await teacherClasses(env, t);
    const ps = p.match(/^\/api\/teach\/prep\/(\d+)\/seen$/);
    if (ps && method === "POST") { // mark a student's pre-class note as seen (or unseen) — only for this teacher's classes
      const own = await env.DB.prepare(`SELECT 1 AS ok FROM class_sessions s JOIN calendar_sources cs ON cs.calendar_id = s.calendar_id WHERE s.id = ?2 AND ${TEACHES}`).bind(t.id, Number(ps[1])).first();
      if (!own) return fail("That class was not found.", 404);
      const body = await request.json().catch(() => ({})) as { seen?: boolean };
      await env.DB.prepare(`UPDATE class_prep SET seen_at = ${body.seen === false ? "NULL" : "datetime('now')"} WHERE session_id = ?`).bind(Number(ps[1])).run();
      return json({ ok: true });
    }
    if (p === "/api/teach/earnings" && method === "GET") return await teacherEarnings(env, t, url.searchParams.get("month") || "");
    const sp = p.match(/^\/api\/teach\/students\/(\d+)(?:\/(goal|homework|mark|plan|report)|\/(file)\/(\d+))?$/);
    if (sp) return await studentProfile(request, env, t, Number(sp[1]), sp[2] || sp[3] || "", method, Number(sp[4]) || 0);
    return fail("Not found.", 404);
  } catch (error) {
    console.error("Teachers error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

// The teacher's classes: the last 30 days and the next 30 days, with the student, class number and links.
async function teacherClasses(env: Env, t: Teacher) {
  const now = Date.now(), DAY = 86400000, nowIso = new Date(now).toISOString();
  // One pass over this teacher's sessions: class numbers come from a window function (cheap on row reads;
  // a per-row COUNT here once read hundreds of thousands of rows per page load).
  const from = new Date(now - 30 * DAY).toISOString(), to = new Date(now + 30 * DAY).toISOString();
  const { results } = await env.DB.prepare(`WITH mine AS (
      SELECT s.id, s.title, s.start_at, s.end_at, s.gcal_status, s.meet_url, s.calendar_id, cs.name AS calendar, cs.needs_log AS needsLogCal
      FROM calendar_sources cs CROSS JOIN class_sessions s ON s.calendar_id = cs.calendar_id AND cs.ignored = 0
      WHERE ${TEACHES} AND s.hidden = 0 AND s.gcal_status <> 'removed' AND s.start_at < ?3
        AND EXISTS (SELECT 1 FROM calendar_students st3 WHERE st3.calendar_id = cs.calendar_id)),
    numbered AS (SELECT id, ROW_NUMBER() OVER (PARTITION BY calendar_id ORDER BY start_at) AS classNo FROM mine WHERE gcal_status = 'confirmed')
    SELECT m.id, m.title, m.start_at AS startAt, m.end_at AS endAt, m.gcal_status AS gcal, m.meet_url AS meetUrl, m.calendar_id AS calendarId,
      m.calendar, m.needsLogCal, n.classNo,
      (SELECT a.mark FROM class_attendance a WHERE a.session_id = m.id LIMIT 1) AS mark,
      EXISTS (SELECT 1 FROM class_boards b WHERE b.session_id = m.id) AS hasBoard,
      EXISTS (SELECT 1 FROM class_logs l WHERE l.session_id = m.id) AS hasLog
    FROM mine m LEFT JOIN numbered n ON n.id = m.id WHERE m.start_at >= ?2 ORDER BY m.start_at`).bind(t.id, from, to).all<Row>();
  const names = new Map<string, string>(), zones = new Map<string, string>(), sids = new Map<string, number[]>();
  for (const r of (await env.DB.prepare(`SELECT st.calendar_id AS c, GROUP_CONCAT(u.display_name, ', ') AS n, GROUP_CONCAT(u.id) AS ids, MAX(u.time_zone) AS z FROM calendar_students st JOIN users u ON u.id = st.user_id
      JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id WHERE ${TEACHES} GROUP BY st.calendar_id`).bind(t.id).all<{ c: string; n: string; ids: string; z: string | null }>()).results) {
    names.set(r.c, r.n); sids.set(r.c, String(r.ids || "").split(",").map(Number).filter(Boolean)); if (r.z) zones.set(r.c, r.z);
  }
  for (const r of results) { r.studentIds = sids.get(String(r.calendarId)) || []; r.students = names.get(String(r.calendarId)) || ""; r.studentTz = zones.get(String(r.calendarId)) || ""; }
  // Glimpses are asked for only from the start date, and only in calendars that need them.
  const start = (await env.DB.prepare("SELECT value FROM app_settings WHERE key = 'glimpse_start'").first<{ value: string }>())?.value || "";
  const classes = results.map((r) => {
    const status = r.gcal === "cancelled" || r.mark === "cancelled" ? "cancelled" : String(r.endAt) <= nowIso ? (r.mark === "no_show" ? "no_show" : "completed")
      : String(r.startAt) <= nowIso ? "live" : "upcoming";
    return { id: r.id, title: r.title, startAt: r.startAt, endAt: r.endAt, status, calendar: r.calendar, students: r.students || "", studentIds: r.studentIds || [], studentTz: r.studentTz || "",
      classNo: r.gcal === "cancelled" ? null : r.classNo, hasBoard: r.hasBoard === 1, hasLog: r.hasLog === 1,
      needsLog: status === "completed" && r.hasLog !== 1 && r.needsLogCal === 1 && String(r.endAt) >= start, meetUrl: status === "upcoming" || status === "live" ? r.meetUrl || "" : "" };
  });
  // My students: each linked student with attendance over the last 90 days (and the last 30, for the trend).
  const d90 = new Date(now - 90 * DAY).toISOString(), d30 = new Date(now - 30 * DAY).toISOString();
  const studs = await env.DB.prepare(`SELECT u.id, u.display_name AS name, u.username, cs.name AS calendar,
      SUM(s.id IS NOT NULL AND COALESCE(a.mark, '') <> 'no_show') AS done, SUM(a.mark = 'no_show') AS missed,
      SUM(s.start_at >= ?3 AND COALESCE(a.mark, '') <> 'no_show') AS done30, SUM(s.start_at >= ?3 AND a.mark = 'no_show') AS missed30
    FROM calendar_students st JOIN users u ON u.id = st.user_id
    JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id AND cs.ignored = 0
    LEFT JOIN class_sessions s ON s.calendar_id = st.calendar_id AND s.hidden = 0 AND s.gcal_status = 'confirmed' AND s.start_at >= ?2 AND s.end_at <= ?4
    LEFT JOIN class_attendance a ON a.session_id = s.id AND a.user_id = u.id
    WHERE ${TEACHES} GROUP BY u.id, cs.calendar_id ORDER BY u.display_name COLLATE NOCASE`).bind(t.id, d90, d30, nowIso).all<Row>();
  const students = studs.results.map((r) => ({ id: r.id, name: r.name, username: r.username, calendar: r.calendar,
    done: Number(r.done) || 0, missed: Number(r.missed) || 0, done30: Number(r.done30) || 0, missed30: Number(r.missed30) || 0 }));
  // Homework handed in by this teacher's students and not marked yet.
  const toMark = (await env.DB.prepare(`SELECT DISTINCT a.id AS assignmentId, a.title, a.max_score AS maxScore, a.file_key <> '' AS hasSheet, u.id AS userId, u.display_name AS student,
      s.submitted_at AS submittedAt, s.text_answer AS answer, s.file_key <> '' AS hasAnswer
    FROM submissions s JOIN assignments a ON a.id = s.assignment_id JOIN users u ON u.id = s.user_id
    JOIN calendar_students st ON st.user_id = s.user_id JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id AND cs.ignored = 0
    WHERE s.graded_at IS NULL AND ${TEACHES} ORDER BY s.submitted_at LIMIT 100`).bind(t.id).all<Row>()).results;
  // What to teach next, from each class's student's lesson plan: the first unit or own topic not done yet.
  const planNext: Record<string, string> = {};
  const plans = (await env.DB.prepare(`SELECT st.calendar_id AS cal, p.units, p.extras FROM student_plans p JOIN calendar_students st ON st.user_id = p.user_id
    JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id WHERE ${TEACHES} ORDER BY p.updated_at DESC`).bind(t.id).all<Row>().catch(() => ({ results: [] as Row[] }))).results;
  if (plans.length) {
    const titles = new Map((await env.DB.prepare("SELECT id, title FROM course_units").all<{ id: number; title: string }>()).results.map((u) => [u.id, u.title]));
    for (const p of plans) {
      if (planNext[String(p.cal)]) continue;
      const items = [...(JSON.parse(String(p.units)) as Row[]).filter((u) => u.include && !u.done).map((u) => ({ title: titles.get(Number(u.unitId)) || "", month: String(u.month || "9999") })),
        ...(JSON.parse(String(p.extras)) as Row[]).filter((x) => !x.done).map((x) => ({ title: String(x.title), month: String(x.month || "9999") }))].filter((x) => x.title);
      items.sort((a, b) => a.month.localeCompare(b.month));
      if (items[0]) planNext[String(p.cal)] = items[0].title;
    }
  }
  for (const c of classes as Row[]) { const r = results.find((x) => x.id === c.id); if (r && planNext[String(r.calendarId)]) c.planNext = planNext[String(r.calendarId)]; }
  const prep = await prepFor(env.DB, (classes as Row[]).filter((c) => c.status === "upcoming" || c.status === "live").map((c) => Number(c.id)));
  for (const c of classes as Row[]) { const p = prep.get(Number(c.id)); if (p) c.prep = { notes: p.notes, files: p.files, seen: p.seen }; }
  return json({ classes, students, toMark: toMark.map((m) => ({ ...m, hasSheet: m.hasSheet === 1, hasAnswer: m.hasAnswer === 1 })), now: nowIso });
}

async function adminRoutes(request: Request, env: Env, p: string, method: string) {
  const db = env.DB;
  if (p === "/api/admin/teachers" && method === "GET") {
    const [teachers, cals, courses] = await Promise.all([
      db.prepare(`SELECT id, username, display_name AS name, user_id IS NOT NULL AS isAdmin, pay_per_class AS pay, pay_currency AS currency, active,
        (SELECT COUNT(*) FROM teacher_sessions s WHERE s.teacher_id = teachers.id AND s.expires_at > datetime('now')) AS loggedIn
        FROM teachers ORDER BY user_id IS NULL, display_name COLLATE NOCASE`).all<Row>(),
      db.prepare(`SELECT cs.calendar_id AS id, cs.name, cs.teacher_id AS teacherId, cs.needs_log AS needsLog, cs.course_id AS courseId, cs.pay_rate AS payRate,
        (SELECT GROUP_CONCAT(u.display_name, ', ') FROM calendar_students st JOIN users u ON u.id = st.user_id WHERE st.calendar_id = cs.calendar_id) AS students
        FROM calendar_sources cs WHERE cs.ignored = 0 AND EXISTS (SELECT 1 FROM calendar_students st WHERE st.calendar_id = cs.calendar_id) ORDER BY cs.name COLLATE NOCASE`).all<Row>(),
      db.prepare("SELECT id, title FROM courses ORDER BY title COLLATE NOCASE").all<Row>(),
    ]);
    return json({ teachers: teachers.results.map((t) => ({ ...t, isAdmin: t.isAdmin === 1, active: t.active === 1 })), calendars: cals.results, courses: courses.results });
  }
  if (p === "/api/admin/teachers" && method === "POST") {
    const b = await readJson(request);
    const username = text(b.username, 30).toLowerCase(), name = text(b.name, 80), password = typeof b.password === "string" ? b.password : "";
    if (!validUsername(username)) return fail("Username: 3-30 characters, lowercase letters, numbers, dot, dash or underscore.");
    if (!name) return fail("Enter the teacher's name.");
    if (!validPassword(password)) return fail("Password must be at least 8 characters.");
    const taken = await db.prepare(`SELECT (SELECT 1 FROM users WHERE username = ?1) AS u, (SELECT 1 FROM parents WHERE username = ?1) AS p,
      (SELECT 1 FROM teachers WHERE username = ?1) AS t`).bind(username).first<Row>();
    if (taken?.u || taken?.p || taken?.t) return fail("That username is already used.", 409);
    const { hash, salt } = await hashPassword(password);
    const pay = Math.max(0, Number(b.pay) || 0), currency = b.currency === "USD" ? "USD" : "INR";
    const r = await db.prepare("INSERT INTO teachers (username, display_name, password_hash, password_salt, pay_per_class, pay_currency) VALUES (?, ?, ?, ?, ?, ?)")
      .bind(username, name, hash, salt, Math.round(pay * 100) / 100, currency).run();
    return json({ ok: true, id: r.meta.last_row_id }, 201);
  }
  if (p === "/api/admin/teachers/calendar" && method === "POST") {
    const b = await readJson(request), cal = text(b.calendarId, 300), tid = b.teacherId === null || b.teacherId === "" ? null : int(b.teacherId);
    if (!cal) return fail("Which calendar?");
    if (b.courseId !== undefined) { // the course taught in this calendar; its students are enrolled in it
      const cid = b.courseId === null || b.courseId === "" ? null : int(b.courseId);
      if (cid !== null && !(await db.prepare("SELECT 1 AS ok FROM courses WHERE id = ?").bind(cid).first())) return fail("Course not found.", 404);
      await db.prepare("UPDATE calendar_sources SET course_id = ? WHERE calendar_id = ?").bind(cid, cal).run();
      if (cid !== null) await db.prepare("INSERT OR IGNORE INTO enrollments (user_id, course_id) SELECT user_id, ? FROM calendar_students WHERE calendar_id = ?").bind(cid, cal).run();
      return json({ ok: true });
    }
    if (b.payRate !== undefined) { // this class's own pay; empty = the teacher's usual pay per class
      const blank = b.payRate === null || b.payRate === "", rate = Number(b.payRate);
      if (!blank && !(rate >= 0 && rate <= 1000000)) return fail("Enter the pay as a number, or leave it empty.");
      await db.prepare("UPDATE calendar_sources SET pay_rate = ? WHERE calendar_id = ?").bind(blank ? null : Math.round(rate * 100) / 100, cal).run();
      return json({ ok: true });
    }
    if (b.needsLog !== undefined) {
      await db.prepare("UPDATE calendar_sources SET needs_log = ? WHERE calendar_id = ?").bind(b.needsLog ? 1 : 0, cal).run();
      return json({ ok: true });
    }
    if (tid !== null && !(await db.prepare("SELECT 1 AS ok FROM teachers WHERE id = ?").bind(tid).first())) return fail("Teacher not found.", 404);
    // The admin's own row is stored as NULL, the default.
    const own = tid !== null && (await db.prepare("SELECT 1 AS ok FROM teachers WHERE id = ? AND user_id IS NOT NULL").bind(tid).first());
    // A class's own pay was agreed with the old teacher, so a new teacher starts at their usual pay.
    await db.prepare("UPDATE calendar_sources SET pay_rate = CASE WHEN teacher_id IS ?1 THEN pay_rate END, teacher_id = ?1 WHERE calendar_id = ?2").bind(own ? null : tid, cal).run();
    return json({ ok: true });
  }
  const m = p.match(/^\/api\/admin\/teachers\/(\d+)$/);
  if (m && method === "POST") {
    const id = Number(m[1]), b = await readJson(request);
    const t = await db.prepare("SELECT id, user_id FROM teachers WHERE id = ?").bind(id).first<{ id: number; user_id: number | null }>();
    if (!t) return fail("Teacher not found.", 404);
    const stmts: D1PreparedStatement[] = [];
    if (b.username !== undefined && !t.user_id) {
      const u = text(b.username, 30).toLowerCase();
      if (!validUsername(u)) return fail("Username: 3-30 characters, lowercase letters, numbers, dot, dash or underscore.");
      if (await usernameTaken(db, u, "teacher", id)) return fail("That username is already used.", 409);
      stmts.push(db.prepare("UPDATE teachers SET username = ? WHERE id = ?").bind(u, id));
    }
    if (b.name !== undefined) { const name = text(b.name, 80); if (!name) return fail("Enter the teacher's name."); stmts.push(db.prepare("UPDATE teachers SET display_name = ? WHERE id = ?").bind(name, id)); }
    if (b.pay !== undefined) stmts.push(db.prepare("UPDATE teachers SET pay_per_class = ?, pay_currency = ? WHERE id = ?")
      .bind(Math.round(Math.max(0, Number(b.pay) || 0) * 100) / 100, b.currency === "USD" ? "USD" : "INR", id));
    if (b.active !== undefined && !t.user_id) {
      stmts.push(db.prepare("UPDATE teachers SET active = ? WHERE id = ?").bind(b.active ? 1 : 0, id));
      if (!b.active) stmts.push(db.prepare("DELETE FROM teacher_sessions WHERE teacher_id = ?").bind(id));
    }
    if (b.password !== undefined && !t.user_id) {
      const pw = typeof b.password === "string" ? b.password : "";
      if (!validPassword(pw)) return fail("Password must be at least 8 characters.");
      const { hash, salt } = await hashPassword(pw);
      stmts.push(db.prepare("UPDATE teachers SET password_hash = ?, password_salt = ?, must_change_password = 1 WHERE id = ?").bind(hash, salt, id),
        db.prepare("DELETE FROM teacher_sessions WHERE teacher_id = ?").bind(id));
    }
    if (stmts.length) await db.batch(stmts);
    return json({ ok: true });
  }
  return fail("Not found.", 404);
}

// Loop: a teacher answers class-change requests (reschedule, make-up, extra) for their own students only.
// The admin's own handlers do the work; this checks ownership first and filters the list.
// Class-request calls made from the teacher dashboard (/teach) always go through the teacher filter,
// even for the admin, so each teacher (or the admin viewing as one) sees only their own students' requests.
export function teachLoopCall(request: Request, p: string, kind: "reschedule" | "bookings") {
  return onTeachPage(request) && (p === `/api/admin/${kind}` || new RegExp(`^/api/admin/${kind}/\\d+/(approve|decline)$`).test(p));
}
export async function asTeacherLoop(request: Request, env: Env, p: string, method: string, kind: "reschedule" | "bookings",
  run: (request: Request, env: Env, p: string, method: string) => Promise<Response>): Promise<Response> {
  // On /teach, an admin "viewing as" a teacher sees exactly that teacher's requests (read-only).
  const vc = viewAsCookie(request), viewing = !!vc && vc.kind === "t" && onTeachPage(request);
  let t = await currentTeacher(request, env);
  if (viewing && t?.isAdmin) {
    const v = await env.DB.prepare("SELECT id, display_name, username FROM teachers WHERE id = ? AND user_id IS NULL").bind(vc!.id).first<Teacher>();
    t = v ? { ...t, ...v, user_id: null, isAdmin: false } : null;
  }
  if (!t) return fail("Please log in.", 401, "login_required");
  if (viewing && method !== "GET") return fail("View only: you are viewing someone else's dashboard. Exit view mode to make changes.", 403, "view_only");
  const students = new Set((await env.DB.prepare(`SELECT DISTINCT st.user_id AS id FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id WHERE ${TEACHES}`)
    .bind(t.id).all<{ id: number }>()).results.map((r) => r.id));
  const owns = async (id: number) => {
    const row = kind === "reschedule"
      ? await env.DB.prepare(`SELECT 1 AS ok FROM class_reschedule_requests r JOIN class_sessions s ON s.id = r.session_id JOIN calendar_sources cs ON cs.calendar_id = s.calendar_id WHERE r.id = ?2 AND ${TEACHES}`).bind(t.id, id).first()
      : await env.DB.prepare("SELECT user_id AS u FROM class_bookings WHERE id = ?").bind(id).first<{ u: number }>().then((b) => (b && students.has(b.u) ? b : null));
    return !!row;
  };
  if (method === "GET" && p === `/api/admin/${kind}`) {
    const res = await run(request, env, p, method);
    if (!res.ok) return res;
    const d = await res.json() as Row;
    if (kind === "reschedule") {
      // Check only the sessions these requests are about (not every class the teacher ever had).
      const ids = [...new Set((d.requests as Row[]).map((r) => Number(r.sessionId)).filter((x) => x > 0))].slice(0, 90);
      const allowed = new Set(ids.length ? (await env.DB.prepare(`SELECT s.id FROM class_sessions s JOIN calendar_sources cs ON cs.calendar_id = s.calendar_id WHERE s.id IN (${ids.map((_, i) => "?" + (i + 2)).join(",")}) AND ${TEACHES}`).bind(t.id, ...ids).all<{ id: number }>()).results.map((r) => r.id) : []);
      return json({ requests: (d.requests as Row[]).filter((r) => allowed.has(Number(r.sessionId))) });
    }
    return json({ bookings: (d.bookings as Row[]).filter((b) => students.has(Number(b.userId))) });
  }
  const m = p.match(new RegExp(`^/api/admin/${kind}/(\\d+)/(approve|decline)$`));
  if (m && method === "POST") {
    if (!(await owns(Number(m[1])))) return fail("Request not found.", 404);
    return run(request, env, p, method);
  }
  return fail("Admins only.", 403);
}

// A username must be unique across students/admin (users), teachers and parents, since they share one login page.
export async function usernameTaken(db: D1Database, u: string, kind: "user" | "teacher" | "parent", selfId: number) {
  const r = await db.prepare(`SELECT (SELECT COUNT(*) FROM users WHERE username = ?1 AND NOT (?2 = 'user' AND id = ?3))
    + (SELECT COUNT(*) FROM teachers WHERE username = ?1 AND NOT (?2 = 'teacher' AND id = ?3))
    + (SELECT COUNT(*) FROM parents WHERE username = ?1 AND NOT (?2 = 'parent' AND id = ?3)) AS n`).bind(u, kind, selfId).first<{ n: number }>();
  return (r?.n || 0) > 0;
}

// My earnings: completed classes in an India-time month × the class's own pay, or else the teacher's usual pay per class.
// A class counts unless every student in it was marked absent (no-show) or it was cancelled.
async function teacherEarnings(env: Env, t: Teacher, monthIn: string) {
  const IST = 330 * 60000, now = new Date(Date.now() + IST);
  const month = /^\d{4}-\d{2}$/.test(monthIn) ? monthIn : now.toISOString().slice(0, 7);
  const [y, m] = month.split("-").map(Number);
  const from = new Date(Date.UTC(y, m - 1, 1) - IST).toISOString(), to = new Date(Date.UTC(y, m, 1) - IST).toISOString(), nowIso = new Date().toISOString();
  const rate = await env.DB.prepare("SELECT pay_per_class AS pay, pay_currency AS currency FROM teachers WHERE id = ?").bind(t.id).first<{ pay: number; currency: string }>();
  const rows = (await env.DB.prepare(`SELECT s.id, s.title, s.start_at AS startAt, s.end_at AS endAt, cs.name AS calendar, cs.pay_rate AS payRate,
      (SELECT COUNT(*) FROM calendar_students st WHERE st.calendar_id = s.calendar_id) AS students,
      (SELECT COUNT(*) FROM class_attendance a WHERE a.session_id = s.id AND a.mark = 'no_show') AS absent,
      (SELECT GROUP_CONCAT(u.display_name, ', ') FROM calendar_students st JOIN users u ON u.id = st.user_id WHERE st.calendar_id = s.calendar_id) AS names
    FROM calendar_sources cs CROSS JOIN class_sessions s ON s.calendar_id = cs.calendar_id AND ${COUNTED}
    WHERE ${TEACHES} AND s.hidden = 0 AND s.gcal_status = 'confirmed' AND s.start_at >= ?2 AND s.start_at < ?3 AND s.end_at <= ?4
    ORDER BY s.start_at`).bind(t.id, from, to, nowIso).all<Row>()).results;
  // Demo classes in a calendar are not paid here; a demo is paid once, below, when the student converts.
  const classes: Row[] = rows.filter((r) => !isDemoTitle(r.title)).map((r) => ({ id: r.id, title: r.title, startAt: r.startAt, calendar: r.calendar, students: r.names || "", pay: Number(r.payRate ?? rate?.pay ?? 0),
    paid: !(Number(r.students) > 0 && Number(r.absent) >= Number(r.students)) }));
  for (const d of await convertedDemos(env.DB, t.id, from, to)) classes.push({ id: "demo-" + d.id, title: `Demo – ${d.subject} (converted)`, startAt: d.startAt, calendar: "", students: d.student, pay: Number(rate?.pay || 0), paid: true, demo: true });
  classes.sort((a, b) => String(a.startAt).localeCompare(String(b.startAt)));
  const done = classes.filter((c) => c.paid).length;
  return json({ month, pay: rate?.pay || 0, currency: rate?.currency || "INR", completed: done, noShows: classes.length - done,
    total: Math.round(classes.reduce((s, c) => s + (c.paid ? Number(c.pay) : 0), 0) * 100) / 100, classes });
}
