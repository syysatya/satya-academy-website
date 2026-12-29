// Trial requests and demo classes.
//   Admin (Trial requests tab):  GET  /api/admin/trials[?count=1]
//                                POST /api/admin/trials/<id>          {status} | {delete:true} | {teacherId, demoAt, demoMinutes}
//                                POST /api/admin/trials/<id>/convert  {username, password}  → student account, status Converted
//                                POST /api/admin/trials/new           a blank demo to fill in (then share or fill the details form)
//   Pre-demo details form (no login, link with a key): GET/POST /api/demo-form/<id>/<key>; page /demo-form?id=&k=
//   Teacher (teach page, Demos): GET  /api/teach/demos
//                                POST /api/teach/demos/<id>/feedback  {level, weakAreas, plan, interest, notes}
// Rules: a demo is free for the parent (never billed). The teacher is paid one full class for it, only once the student converts.
import type { Env } from "./worker";
import { currentUser, fail, hashPassword, int, json, readJson, sha256Hex, text, validPassword, validUsername } from "./platform";
import { currentTeacher } from "./teachers";
import { teacherAlert } from "./notify";
import type { User } from "./platform";

type Row = Record<string, unknown>;
const STATUSES = ["new", "contacted", "booked", "done", "enrolled", "closed"];
const MINUTES = [30, 45, 60];
const INTEREST = ["high", "medium", "low"];

// A class whose Google Calendar title starts with "DEMO" is a demo: never billed to parents or counted in packages.
// "Training:" is a teacher training or meeting made in Admin → Sessions (quick-sessions.ts): never billed or paid either.
export const isDemoTitle = (title: unknown) => /^\s*(demo\b|training:)/i.test(String(title || ""));

const parseFb = (s: unknown) => { try { return s ? JSON.parse(String(s)) : null; } catch { return null; } };
const shape = (r: Row) => ({ id: r.id, parentName: r.parent_name, email: r.email, phone: r.phone, studentName: r.student_name, grade: r.grade,
  subject: r.subject, curriculum: r.curriculum, preferredTime: r.preferred_time, notes: r.notes, status: r.status, createdAt: r.created_at,
  teacherId: r.teacher_id ?? null, teacherName: r.teacher_name ?? "", demoAt: r.demo_at ?? null, demoMinutes: r.demo_minutes ?? 60,
  meetUrl: r.meet_url ?? "", feedback: parseFb(r.feedback), intake: parseFb(r.intake), intakeAt: r.intake_at ?? null, feedbackAt: r.feedback_at ?? null, convertedAt: r.converted_at ?? null, userId: r.user_id ?? null });
const SELECT = "SELECT tr.*, t.display_name AS teacher_name FROM trial_requests tr LEFT JOIN teachers t ON t.id = tr.teacher_id";

export async function handleTrials(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  // Short student link for a demo: /demo/<id>-<12 letters> opens the demo classroom (no login).
  const short = p.match(/^\/demo\/(\d+)-([0-9a-f]{12})$/);
  if (short && method === "GET") {
    const r = await env.DB.prepare("SELECT id, demo_at FROM trial_requests WHERE id = ? AND demo_at IS NOT NULL").bind(Number(short[1])).first<Row>();
    const key = r ? await demoKey(env, Number(r.id), r.demo_at) : "";
    if (!key || !key.startsWith(short[2])) return new Response("This demo link has expired or the class time changed. Please ask Satya Academy for a new link.", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    return Response.redirect(`${url.origin}/class-board?c=${DEMO_BOARD + Number(r!.id)}&k=${key}`, 302);
  }
  const form = p.match(/^\/api\/demo-form\/(\d+)\/([0-9a-f]{16})$/);
  if (form) {
    if (method === "POST") { const origin = request.headers.get("Origin"); if (origin && origin !== url.origin) return fail("Origin not allowed.", 403); }
    try { return await demoForm(request, env, Number(form[1]), form[2], method); } catch (e) { console.error("Demo form error", e); return fail("Something went wrong. Please try again.", 500); }
  }
  const isAdmin = p.startsWith("/api/admin/trials"), isTeach = p.startsWith("/api/teach/demos");
  if (!isAdmin && !isTeach) return null;
  try {
    if (method === "POST") {
      const origin = request.headers.get("Origin");
      if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
    }
    return isAdmin ? await adminRoutes(request, env, url, p, method) : await teachRoutes(request, env, p, method);
  } catch (e) {
    console.error("Trials error", e);
    return fail("Something went wrong. Please try again.", 500);
  }
}

async function adminRoutes(request: Request, env: Env, url: URL, p: string, method: string) {
  const user = await currentUser(request, env);
  if (!user) return fail("Please log in.", 401, "login_required");
  if (user.role !== "admin") return fail("Teacher only.", 403);
  const db = env.DB;
  if (method === "GET" && p === "/api/admin/trials") {
    const c = await db.prepare("SELECT COUNT(*) AS n FROM trial_requests WHERE status = 'new'").first<{ n: number }>();
    if (url.searchParams.get("count")) return json({ newCount: c?.n || 0 });
    const [trs, ts] = await Promise.all([db.prepare(`${SELECT} ORDER BY tr.id DESC LIMIT 500`).all<Row>(),
      db.prepare("SELECT id, display_name AS name FROM teachers WHERE active = 1 ORDER BY user_id IS NULL, display_name COLLATE NOCASE").all<Row>()]);
    const formKeys = await Promise.all(trs.results.map((r) => formKey(env, Number(r.id))));
    return json({ newCount: c?.n || 0, trials: trs.results.map((r, i) => ({ ...shape(r), formUrl: `${url.origin}/demo-form?id=${r.id}&k=${formKeys[i]}` })), teachers: ts.results });
  }
  if (method === "POST" && p === "/api/admin/trials/new") {
    const r = await db.prepare(`INSERT INTO trial_requests (parent_name, email, phone, student_name, grade, subject, curriculum, status)
      VALUES ('', '', '', 'New student', '', 'Math', '', 'contacted')`).run();
    const id = Number(r.meta.last_row_id);
    return json({ ok: true, id, formUrl: `${url.origin}/demo-form?id=${id}&k=${await formKey(env, id)}` });
  }
  const conv = p.match(/^\/api\/admin\/trials\/(\d+)\/convert$/);
  if (method === "POST" && conv) {
    const id = int(conv[1]), b = await readJson(request);
    const tr = await db.prepare("SELECT * FROM trial_requests WHERE id = ?").bind(id).first<Row>();
    if (!tr) return fail("Request not found.", 404);
    if (tr.converted_at) return fail("Already converted.", 409);
    let userId: number | null = int(b.existingUserId);
    if (userId) {
      if (!(await db.prepare("SELECT 1 AS ok FROM users WHERE id = ? AND role = 'student'").bind(userId).first())) return fail("Student not found.", 404);
    } else {
      const username = text(b.username, 30).toLowerCase(), password = typeof b.password === "string" ? b.password : "";
      if (!validUsername(username)) return fail("Username: 3-30 characters, lowercase letters, numbers, dot, dash or underscore.");
      if (!validPassword(password)) return fail("Temporary password must be at least 8 characters.");
      const taken = await db.prepare(`SELECT (SELECT 1 FROM users WHERE username = ?1) AS u, (SELECT 1 FROM parents WHERE username = ?1) AS p,
        (SELECT 1 FROM teachers WHERE username = ?1) AS t`).bind(username).first<Row>();
      if (taken?.u || taken?.p || taken?.t) return fail("That username is already used.", 409);
      const { hash, salt } = await hashPassword(password);
      const r = await db.prepare("INSERT INTO users (username, display_name, role, password_hash, password_salt, must_change_password) VALUES (?, ?, 'student', ?, ?, 1)")
        .bind(username, String(tr.student_name || username), hash, salt).run();
      userId = Number(r.meta.last_row_id);
    }
    await db.prepare("UPDATE trial_requests SET status = 'enrolled', converted_at = datetime('now'), user_id = ? WHERE id = ?").bind(userId, id).run();
    return json({ ok: true, userId });
  }
  const m = p.match(/^\/api\/admin\/trials\/(\d+)$/);
  if (method === "POST" && m) {
    const id = int(m[1]), b = await readJson(request);
    if (b.delete === true) { await db.prepare("DELETE FROM trial_requests WHERE id = ?").bind(id).run(); return json({ ok: true }); }
    if (b.teacherId !== undefined) { // schedule / assign the demo
      const tid = b.teacherId === null || b.teacherId === "" ? null : int(b.teacherId);
      if (tid !== null && !(await db.prepare("SELECT 1 AS ok FROM teachers WHERE id = ? AND active = 1").bind(tid).first())) return fail("Teacher not found.", 404);
      const at = b.demoAt ? new Date(String(b.demoAt)) : null;
      if (b.demoAt && (!at || isNaN(at.getTime()))) return fail("Enter a valid demo date and time.");
      const mins = MINUTES.includes(Number(b.demoMinutes)) ? Number(b.demoMinutes) : 60;
      const meet = text(b.meetUrl, 300);
      if (meet && !/^https:\/\/[^\s]+$/.test(meet)) return fail("The Meet link must start with https://");
      await db.prepare("UPDATE trial_requests SET meet_url = ? WHERE id = ?").bind(meet || null, id).run();
      await db.prepare(`UPDATE trial_requests SET teacher_id = ?, demo_at = ?, demo_minutes = ?,
          status = CASE WHEN ? IS NOT NULL AND status IN ('new','contacted') THEN 'booked' ELSE status END WHERE id = ?`)
        .bind(tid, at ? at.toISOString() : null, mins, at ? 1 : null, id).run();
      return json({ ok: true });
    }
    const status = String(b.status || "");
    if (!STATUSES.includes(status)) return fail("Unknown status.", 400);
    if (status === "enrolled") return fail("Use Convert to mark a demo as converted.", 400);
    // Moving away from Converted takes the teacher's demo pay away again (the student account stays).
    await db.prepare("UPDATE trial_requests SET status = ?, converted_at = CASE WHEN ? = 'enrolled' THEN converted_at ELSE NULL END WHERE id = ?").bind(status, status, id).run();
    return json({ ok: true });
  }
  return fail("Not found.", 404);
}

async function teachRoutes(request: Request, env: Env, p: string, method: string) {
  const t = await currentTeacher(request, env);
  if (!t) return fail("Please log in.", 401, "login_required");
  const db = env.DB;
  if (method === "GET" && p === "/api/teach/demos") {
    // Teachers see only the student and the class details, not the parent's contact details.
    const { results } = await db.prepare(`${SELECT} WHERE tr.teacher_id = ? ORDER BY tr.demo_at IS NULL, tr.demo_at DESC LIMIT 200`).bind(t.id).all<Row>();
    const keys = await Promise.all(results.map((r) => r.demo_at ? demoKey(env, Number(r.id), r.demo_at) : ""));
    return json({ demos: results.map((r, i) => { const s = shape(r); return { id: s.id, boardKey: keys[i], studentName: s.studentName, grade: s.grade, subject: s.subject,
      curriculum: s.curriculum, notes: s.notes, intake: s.intake, meetUrl: s.meetUrl, demoAt: s.demoAt, studentTz: studentZone(r.preferred_time), demoMinutes: s.demoMinutes, feedback: s.feedback, feedbackAt: s.feedbackAt,
      converted: !!s.convertedAt, status: s.status }; }) });
  }
  const m = p.match(/^\/api\/teach\/demos\/(\d+)\/feedback$/);
  if (method === "POST" && m) {
    const id = int(m[1]), b = await readJson(request);
    const tr = await db.prepare("SELECT student_name, subject, status FROM trial_requests WHERE id = ? AND teacher_id = ?").bind(id, t.id).first<Row>();
    if (!tr) return fail("Demo not found.", 404);
    const fb = { level: text(b.level, 300), weakAreas: text(b.weakAreas, 1500), plan: text(b.plan, 2000),
      interest: INTEREST.includes(String(b.interest)) ? String(b.interest) : "", notes: text(b.notes, 2000) };
    if (!fb.level || !fb.plan) return fail("Fill in the student's level and the recommended plan.");
    await db.prepare(`UPDATE trial_requests SET feedback = ?, feedback_at = datetime('now'),
        status = CASE WHEN status IN ('new','contacted','booked') THEN 'done' ELSE status END WHERE id = ?`).bind(JSON.stringify(fb), id).run();
    await teacherAlert(env, `Demo feedback: ${tr.student_name} (${tr.subject})`, [`${t.display_name} sent feedback for the demo class.`, "",
      `Level: ${fb.level}`, `Weak areas: ${fb.weakAreas || "-"}`, `Recommended plan: ${fb.plan}`, `Parent interest: ${fb.interest || "-"}`, fb.notes ? `Notes: ${fb.notes}` : "",
      "", "Open Admin → Trial requests to convert the student."]).catch(() => {});
    return json({ ok: true });
  }
  return fail("Not found.", 404);
}

// Demos whose student joined in a month (UTC range): each one is paid as one full class. teacherId 0 = every teacher.
// The month is when the student joined, not the demo's date, so a late decision never falls in a month already paid.
export async function convertedDemos(db: D1Database, teacherId: number, fromIso: string, toIso: string) {
  const { results } = await db.prepare(`SELECT id, teacher_id AS teacher, student_name AS student, subject, demo_at AS startAt FROM trial_requests
    WHERE teacher_id IS NOT NULL AND (?1 = 0 OR teacher_id = ?1) AND demo_at IS NOT NULL AND datetime(converted_at) >= datetime(?2) AND datetime(converted_at) < datetime(?3) ORDER BY demo_at`).bind(teacherId, fromIso, toIso).all<Row>();
  return results;
}

// Demo classes (Admin → Trial requests) have no calendar class: their board id is DEMO_BOARD + the request id.
// Open to the assigned teacher and the admin, and to the student once converted (their account is then linked).
export const DEMO_BOARD = 900000000;
// Guest link for a demo class board (trial visitors have no login): /class-board?c=<board id>&k=<key>.
// The key changes if the demo time changes, so an old link stops working.
// The pre-demo details form: one link per demo request; the parent (or the admin) fills it before the demo.
const FORM_FIELDS: [string, number][] = [["studentName", 80], ["grade", 40], ["school", 120], ["curriculum", 80], ["country", 60], ["timeZone", 60],
  ["subject", 80], ["goal", 300], ["currentTopics", 600], ["difficulties", 1000], ["recentMarks", 300], ["exams", 300], ["preferredTimes", 300],
  ["device", 60], ["penTablet", 10], ["parentName", 80], ["email", 120], ["phone", 40], ["notes", 1500]];
async function formKey(env: Env, id: number) {
  return (await sha256Hex(`demo-form:${id}:${env.REALTIME_APP_SECRET || env.TURNSTILE_SECRET || ""}`)).slice(0, 16);
}
async function demoForm(request: Request, env: Env, id: number, key: string, method: string) {
  if (key !== await formKey(env, id)) return fail("This form link is not valid. Please ask Satya Academy for a new link.", 404);
  const tr = await env.DB.prepare("SELECT * FROM trial_requests WHERE id = ?").bind(id).first<Row>();
  if (!tr) return fail("This form link is not valid. Please ask Satya Academy for a new link.", 404);
  if (method === "GET") {
    const prev = parseFb(tr.intake) || {};
    const base: Row = { studentName: tr.student_name === "New student" ? "" : tr.student_name, grade: tr.grade, curriculum: tr.curriculum, subject: tr.subject,
      parentName: tr.parent_name, email: tr.email, phone: tr.phone, timeZone: tr.preferred_time || "" };
    return json({ answers: { ...base, ...prev }, savedAt: tr.intake_at ?? null, demoAt: tr.demo_at ?? null });
  }
  if (method !== "POST") return fail("Not found.", 404);
  const b = await readJson(request), a: Record<string, string> = {};
  for (const [k, max] of FORM_FIELDS) a[k] = text(b[k], max);
  if (!a.studentName || !a.grade) return fail("Please fill in the student's name and grade.");
  await env.DB.prepare(`UPDATE trial_requests SET intake = ?, intake_at = datetime('now'), student_name = ?, grade = ?,
      subject = COALESCE(NULLIF(?, ''), subject), curriculum = COALESCE(NULLIF(?, ''), curriculum), parent_name = COALESCE(NULLIF(?, ''), parent_name),
      email = COALESCE(NULLIF(?, ''), email), phone = COALESCE(NULLIF(?, ''), phone), preferred_time = COALESCE(NULLIF(?, ''), preferred_time) WHERE id = ?`)
    .bind(JSON.stringify(a), a.studentName, a.grade, a.subject, a.curriculum, a.parentName, a.email, a.phone, a.timeZone, id).run();
  if (!(await currentUser(request, env))) await teacherAlert(env, `Demo details received: ${a.studentName}`, [`The pre-demo form for ${a.studentName} (${a.grade}) was filled in.`, "", "Open Admin → Trial requests to see it."]).catch(() => {});
  return json({ ok: true });
}

export async function demoKey(env: Env, id: number, demoAt: unknown) {
  return (await sha256Hex(`demo-board:${id}:${String(demoAt || "")}:${env.REALTIME_APP_SECRET || env.TURNSTILE_SECRET || ""}`)).slice(0, 24);
}
export async function demoGuest(env: Env, boardId: number, key: string) {
  const r = await env.DB.prepare(`SELECT id, student_name, subject, demo_at, demo_minutes, meet_url FROM trial_requests WHERE id = ? AND demo_at IS NOT NULL`)
    .bind(boardId - DEMO_BOARD).first<Row>();
  if (!r || !key || key !== await demoKey(env, Number(r.id), r.demo_at)) return null;
  const end = new Date(Date.parse(String(r.demo_at)) + Number(r.demo_minutes || 60) * 60000).toISOString();
  return { s: { id: boardId, title: `Demo – ${r.subject} · ${r.student_name}`, start_at: r.demo_at, end_at: end, gcal_status: "confirmed", meet_url: r.meet_url || "", calendar_id: "" } as Row,
    name: String(r.student_name || "Student") };
}
export async function demoFor(env: Env, id: number, teacherId: number | null, user: User | null) {
  const r = await env.DB.prepare(`SELECT id, student_name, subject, demo_at, demo_minutes, meet_url, teacher_id, user_id FROM trial_requests
    WHERE id = ? AND demo_at IS NOT NULL`).bind(id - DEMO_BOARD).first<Row>();
  if (!r) return null;
  const ok = teacherId != null ? r.teacher_id === teacherId : user?.role === "admin" || (user != null && r.user_id === user.id);
  if (!ok) return null;
  const end = new Date(Date.parse(String(r.demo_at)) + Number(r.demo_minutes || 60) * 60000).toISOString();
  return { id, title: `Demo – ${r.subject} · ${r.student_name}`, start_at: r.demo_at, end_at: end, gcal_status: "confirmed", meet_url: r.meet_url || "", calendar_id: "" } as Row;
}


// The student's time zone from the trial form ("date | time | zone"). The form fills an IANA zone like
// "America/New_York"; parents may also type words like "US Eastern" or "IST". "" when it can't be read.
export function studentZone(pref: unknown): string {
  const z = String(pref || "").split("|").pop()!.trim();
  if (!z) return "";
  try { new Intl.DateTimeFormat("en-US", { timeZone: z }); return z; } catch { /* not an IANA zone */ }
  const w = z.toLowerCase();
  const words: [RegExp, string][] = [[/eastern|\best\b|\bedt\b|new york/, "America/New_York"], [/central|\bcst\b|\bcdt\b|chicago/, "America/Chicago"],
    [/mountain|\bmst\b|\bmdt\b|denver/, "America/Denver"], [/arizona/, "America/Phoenix"], [/pacific|\bpst\b|\bpdt\b|california|los angeles/, "America/Los_Angeles"],
    [/india|\bist\b/, "Asia/Kolkata"], [/\buk\b|london|\bgmt\b|\bbst\b|britain/, "Europe/London"], [/toronto/, "America/Toronto"], [/dubai|\bgst\b|uae/, "Asia/Dubai"],
    [/sydney|aest/, "Australia/Sydney"], [/singapore|\bsgt\b/, "Asia/Singapore"]];
  return words.find(([re]) => re.test(w))?.[1] || "";
}
