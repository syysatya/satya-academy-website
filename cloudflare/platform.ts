// Satya Academy learning platform API: login, courses, lessons, enrolment, progress, homework, files.
// Everything under /api/ that is not the original trial/feedback/health routes is handled here.
import { usernameTaken } from "./teachers";
import { healthReport, tidyDatabase } from "./health";
import { viewAsFor } from "./viewas";
import type { Env } from "./worker";
import { teacherLogin, startTeacherSession, teacherCookie } from "./teachers";
import { homeworkHandedIn, ownerOf } from "./homework";
import { releaseCalendars, restoreCalendars } from "./calendar-off";
import { courseSheets } from "./sheet-state";
import { logIn } from "./signup";

type Role = "admin" | "student";
export interface User { id: number; username: string; display_name: string; role: Role; must_change_password: number; web?: number } // web = 1: signed up on the website (signup.ts)
type Row = Record<string, unknown>;

export const SESSION_DAYS = 7;
const PBKDF2_ITERATIONS = 100000; // Cloudflare Workers allows at most 100,000
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;
const ALLOWED_UPLOAD_TYPES: Record<string, string> = {
  pdf: "application/pdf", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp",
};
// Homework, handed-in work and lesson files may also be workbooks and Power BI reports (always downloaded, never opened by the site). Macro files (.xlsm, .xls) are left out on purpose: they can carry viruses.
export const EXCEL_TYPES: Record<string, string> = { xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", csv: "text/csv; charset=utf-8", pbix: "application/octet-stream" };
const enc = new TextEncoder();

// ---------- small helpers ----------
export function json(data: unknown, status = 200, headers: HeadersInit = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
}
export const fail = (message: string, status = 400, code?: string) => json({ error: message, ...(code ? { code } : {}) }, status);
export function text(value: unknown, max: number): string { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
export function int(value: unknown): number | null { const n = Number(value); return Number.isInteger(n) ? n : null; }
function toB64(buf: ArrayBuffer | Uint8Array): string {
  const bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
  let s = ""; for (const b of bytes) s += String.fromCharCode(b); return btoa(s);
}
export function fromB64(s: string): Uint8Array { return Uint8Array.from(atob(s), (c) => c.charCodeAt(0)); }
export function sameString(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0; for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
export async function sha256Hex(value: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", enc.encode(value));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export async function derive(password: string, salt: Uint8Array): Promise<string> {
  const key = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt, iterations: PBKDF2_ITERATIONS }, key, 256);
  return toB64(bits);
}
export async function hashPassword(password: string): Promise<{ hash: string; salt: string }> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return { hash: await derive(password, salt), salt: toB64(salt) };
}
const DUMMY_SALT = new Uint8Array(16);
export async function readJson(request: Request): Promise<Row> {
  try { const body = await request.json(); return body && typeof body === "object" ? (body as Row) : {}; } catch { return {}; }
}
export function validUsername(u: string): boolean { return /^[a-z0-9._-]{3,30}$/.test(u); }
export function validPassword(p: string): boolean { return p.length >= 8 && p.length <= 100; }
export function safeFileName(name: string): string { return name.replace(/[^\w.\- ]+/g, "_").slice(0, 120) || "file"; }
export function validVideoUrl(u: string): boolean { return u === "" || /^https:\/\/[^\s]+$/.test(u); }

export async function currentUser(request: Request, env: Env): Promise<User | null> {
  const user = await sessionUser(request, env);
  // Admin "view as student" (cloudflare/viewas.ts): read-only, outside admin routes and the admin page.
  const sid = user?.role === "admin" ? viewAsFor(request, "s") : null;
  if (!sid) return user;
  const s = await env.DB.prepare("SELECT id, username, display_name, role, 0 AS must_change_password FROM users WHERE id = ? AND role = 'student'").bind(sid).first<User>();
  return s || user;
}
async function sessionUser(request: Request, env: Env): Promise<User | null> {
  const match = (request.headers.get("Cookie") || "").match(/(?:^|;\s*)sa_session=([a-f0-9]{64})/);
  if (!match) return null;
  return await env.DB.prepare(
    `SELECT u.id, u.username, u.display_name, u.role, u.must_change_password, u.web
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ? AND s.expires_at > datetime('now') AND u.active = 1`,
  ).bind(await sha256Hex(match[1])).first<User>();
}
export function sessionCookie(token: string, maxAge: number): string {
  return `sa_session=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAge}`;
}
export async function startSession(env: Env, userId: number): Promise<string> {
  const token = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join("");
  await env.DB.prepare(`INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, datetime('now', '+${SESSION_DAYS} days'))`)
    .bind(await sha256Hex(token), userId).run();
  return token;
}
async function startParentSession(env: Env, parentId: number): Promise<string> {
  const token = [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join("");
  await env.DB.batch([
    env.DB.prepare("DELETE FROM parent_sessions WHERE expires_at < datetime('now')"),
    env.DB.prepare(`INSERT INTO parent_sessions (token_hash, parent_id, expires_at) VALUES (?, ?, datetime('now', '+${SESSION_DAYS} days'))`).bind(await sha256Hex(token), parentId),
  ]);
  return token;
}
const publicUser = (u: User) => ({ id: u.id, username: u.username, displayName: u.display_name, role: u.role, mustChangePassword: u.must_change_password === 1, web: u.web === 1 });

export async function storeUpload(env: Env, file: File, extra: Record<string, string> = {}): Promise<{ key: string; name: string } | string> {
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  const type = ALLOWED_UPLOAD_TYPES[ext] || extra[ext];
  if (!type && extra.xlsx) return /^xl(s|sm|sb)$/.test(ext) ? "Save the file as an Excel Workbook (.xlsx) first. Macro and old Excel files are not allowed." : "Only PDF, PNG, JPG, WEBP, XLSX, CSV and PBIX files are allowed.";
  if (!type) return extra.md ? "Only PDF, PNG, JPG, WEBP and .md sheet files are allowed." : "Only PDF, PNG, JPG and WEBP files are allowed.";
  if (file.size > MAX_UPLOAD_BYTES) return "File is too large (limit 25 MB).";
  if (file.size === 0) return "File is empty.";
  if (ext === "xlsx" || ext === "pbix") { const b = new Uint8Array(await file.slice(0, 2).arrayBuffer()); if (b[0] !== 0x50 || b[1] !== 0x4b) return ext === "pbix" ? "This is not a real .pbix file. Save the report in Power BI Desktop first." : "This is not a real .xlsx file. Open it in Excel and save it as an Excel Workbook."; }
  const key = `uploads/${crypto.randomUUID()}`;
  await env.FILES.put(key, await file.arrayBuffer(), { httpMetadata: { contentType: type }, customMetadata: { name: safeFileName(file.name) } });
  return { key, name: safeFileName(file.name) };
}
// Deletes stored files, but keeps any that a topic or homework still uses (copied courses share their notes PDFs).
export async function dropFiles(env: Env, keys: string[]): Promise<void> {
  for (const key of keys) {
    const used = await env.DB.prepare("SELECT 1 AS x FROM lessons WHERE file_key=?1 UNION ALL SELECT 1 FROM assignments WHERE file_key=?1 LIMIT 1").bind(key).first();
    if (!used) await env.FILES.delete(key);
  }
}
export const validFileKey = (k: string) => /^uploads\/[0-9a-f-]{36}$/.test(k);

// ---------- main entry ----------
export async function handlePlatform(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url);
  const p = url.pathname;
  if (!p.startsWith("/api/")) return null;
  if (p === "/api/trial" || p === "/api/feedback" || p === "/api/health") return null;
  const method = request.method;

  if (method !== "GET" && method !== "HEAD") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  }
  try {
    return await route(request, env, url, p, method);
  } catch (error) {
    if (String(error).includes("UNIQUE constraint")) return fail("That already exists.", 409);
    console.error("Platform API error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

async function route(request: Request, env: Env, url: URL, p: string, method: string): Promise<Response> {
  let m: RegExpMatchArray | null;
  const db = env.DB;

  // ===== public auth routes =====
  if (method === "POST" && p === "/api/auth/login") {
    const b = await readJson(request);
    const username = text(b.username, 200).toLowerCase();
    const password = typeof b.password === "string" ? b.password.slice(0, 200) : "";
    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    const counts = await db.prepare(
      `SELECT (SELECT COUNT(*) FROM login_attempts WHERE username = ?1 AND at > datetime('now','-15 minutes')) AS u,
              (SELECT COUNT(*) FROM login_attempts WHERE ip = ?2 AND at > datetime('now','-15 minutes')) AS i`,
    ).bind(username, ip).first<{ u: number; i: number }>();
    if ((counts?.u ?? 0) >= 6 || (counts?.i ?? 0) >= 30) return fail("Too many attempts. Please wait 15 minutes and try again.", 429);
    // Website learners log in with their email address (signup.ts).
    const mail = username.includes("@") ? await db.prepare("SELECT u.username FROM web_accounts w JOIN users u ON u.id = w.user_id WHERE w.email = ?").bind(username).first<string>("username") : null;
    const row = await db.prepare("SELECT id, password_hash, password_salt FROM users WHERE username = ? AND active = 1")
      .bind(mail || (username.startsWith("web_") ? "" : username)).first<{ id: number; password_hash: string; password_salt: string }>();
    let ok = false;
    if (row) ok = sameString(await derive(password, fromB64(row.password_salt)), row.password_hash);
    else {
      // Parent accounts live in their own table (see billing.ts).
      const parent = await db.prepare("SELECT id, display_name, password_hash, password_salt FROM parents WHERE username = ? AND active = 1").bind(username)
        .first<{ id: number; display_name: string; password_hash: string; password_salt: string }>().catch(() => null);
      if (parent && sameString(await derive(password, fromB64(parent.password_salt)), parent.password_hash)) {
        await db.prepare("DELETE FROM login_attempts WHERE username = ?").bind(username).run();
        const token = await startParentSession(env, parent.id);
        return json({ ok: true, user: { id: parent.id, username, displayName: parent.display_name, role: "parent", mustChangePassword: false } }, 200,
          { "Set-Cookie": `sa_parent=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${SESSION_DAYS * 86400}` });
      }
      // Teacher accounts also live in their own table (see teachers.ts).
      const teacher = parent ? null : await teacherLogin(db, username, password);
      if (teacher) {
        await db.prepare("DELETE FROM login_attempts WHERE username = ?").bind(username).run();
        const token = await startTeacherSession(env, teacher.id);
        return json({ ok: true, user: { id: teacher.id, username, displayName: teacher.display_name, role: "teacher", mustChangePassword: teacher.must_change_password === 1 } }, 200,
          { "Set-Cookie": teacherCookie(token) });
      }
      if (!parent && teacher === null) await derive(password, DUMMY_SALT); // keep timing similar when the username does not exist
    }
    if (!ok || !row) {
      await db.prepare("INSERT INTO login_attempts (username, ip) VALUES (?, ?)").bind(username, ip).run();
      return fail("Incorrect username or password.", 401);
    }
    if (mail) return await logIn(env, url.origin, row.id, ip);
    await db.batch([
      db.prepare("DELETE FROM login_attempts WHERE username = ? OR at < datetime('now','-1 day')").bind(username),
      db.prepare("UPDATE users SET last_login_at = datetime('now') WHERE id = ?").bind(row.id),
      db.prepare("DELETE FROM sessions WHERE expires_at < datetime('now')"),
    ]);
    const token = await startSession(env, row.id);
    const user = await db.prepare("SELECT id, username, display_name, role, must_change_password, web FROM users WHERE id = ?").bind(row.id).first<User>();
    const res = json({ ok: true, user: publicUser(user!) }, 200, { "Set-Cookie": sessionCookie(token, SESSION_DAYS * 86400) });
    res.headers.append("Set-Cookie", "sa_viewas=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0"); // a fresh login always ends "view as"
    return res;
  }

  if (method === "POST" && p === "/api/auth/setup-admin") {
    if (!env.SETUP_TOKEN) return fail("First-time setup is switched off.", 403);
    const b = await readJson(request);
    if (!sameString(text(b.setupToken, 200), env.SETUP_TOKEN)) return fail("Setup code is incorrect.", 403);
    if (await db.prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1").first()) return fail("A teacher account already exists.", 409);
    const username = text(b.username, 30).toLowerCase(), displayName = text(b.displayName, 80), password = typeof b.password === "string" ? b.password : "";
    if (!validUsername(username) || !displayName || !validPassword(password)) return fail("Use a username of 3-30 letters/numbers, a name, and a password of at least 8 characters.");
    const { hash, salt } = await hashPassword(password);
    await db.prepare("INSERT INTO users (username, display_name, role, password_hash, password_salt) VALUES (?, ?, 'admin', ?, ?)").bind(username, displayName, hash, salt).run();
    return json({ ok: true }, 201);
  }

  // ===== everything below needs a login =====
  const user = await currentUser(request, env);
  if (!user) return fail("Please log in.", 401, "login_required");

  if (method === "GET" && p === "/api/auth/me") return json({ user: publicUser(user) });
  if (method === "POST" && p === "/api/auth/logout") {
    const match = (request.headers.get("Cookie") || "").match(/(?:^|;\s*)sa_session=([a-f0-9]{64})/);
    if (match) await db.prepare("DELETE FROM sessions WHERE token_hash = ?").bind(await sha256Hex(match[1])).run();
    return json({ ok: true }, 200, { "Set-Cookie": sessionCookie("", 0) });
  }
  if (method === "POST" && p === "/api/auth/change-password") {
    const b = await readJson(request);
    const current = typeof b.currentPassword === "string" ? b.currentPassword : "", next = typeof b.newPassword === "string" ? b.newPassword : "";
    if (!validPassword(next)) return fail("New password must be 8-100 characters.");
    const row = await db.prepare("SELECT password_hash, password_salt FROM users WHERE id = ?").bind(user.id).first<{ password_hash: string; password_salt: string }>();
    if (!row || !sameString(await derive(current, fromB64(row.password_salt)), row.password_hash)) return fail("Current password is incorrect.", 403);
    const { hash, salt } = await hashPassword(next);
    await db.batch([
      db.prepare("UPDATE users SET password_hash = ?, password_salt = ?, must_change_password = 0 WHERE id = ?").bind(hash, salt, user.id),
      // log out other devices
      db.prepare("DELETE FROM sessions WHERE user_id = ? AND token_hash != ?").bind(user.id, await sha256Hex((request.headers.get("Cookie") || "").match(/sa_session=([a-f0-9]{64})/)![1])),
    ]);
    return json({ ok: true });
  }

  if (user.must_change_password === 1) return fail("Please set a new password first.", 403, "must_change_password");

  // ===== files (admin: any; student: only files in their courses or their own submissions) =====
  if ((method === "GET") && (m = p.match(/^\/api\/files\/([0-9a-f-]{36})$/))) {
    const key = `uploads/${m[1]}`;
    if (user.role !== "admin") {
      const allowed = await db.prepare(
        `SELECT 1 AS ok FROM lessons l JOIN enrollments e ON e.course_id = l.course_id AND e.user_id = ?1
           JOIN courses c ON c.id = l.course_id AND c.published = 1 WHERE l.file_key = ?2 AND l.published = 1
         UNION ALL SELECT 1 FROM lessons l JOIN courses c ON c.id = l.course_id AND c.published = 1 AND c.visibility = 'public' WHERE l.file_key = ?2 AND l.published = 1
         UNION ALL SELECT 1 FROM assignments a JOIN enrollments e ON e.course_id = a.course_id AND e.user_id = ?1
           JOIN courses c ON c.id = a.course_id AND c.published = 1 WHERE a.file_key = ?2 AND (a.user_id IS NULL OR a.user_id = ?1)
         UNION ALL SELECT 1 FROM submissions s WHERE s.user_id = ?1 AND s.file_key = ?2 LIMIT 1`,
      ).bind(user.id, key).first();
      if (!allowed) return fail("File not found.", 404);
    }
    const obj = await env.FILES.get(key);
    if (!obj) return fail("File not found.", 404);
    const name = safeFileName(obj.customMetadata?.name || "file");
    return new Response(obj.body, { headers: {
      "Content-Type": obj.httpMetadata?.contentType || "application/octet-stream",
      "Content-Disposition": `${/\.(xlsx|csv|pbix)$/i.test(name) ? "attachment" : "inline"}; filename="${name}"`,
      "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store",
      "Content-Security-Policy": "sandbox; default-src 'none'; img-src 'self' data:; style-src 'unsafe-inline'",
    } });
  }

  if (user.role === "admin") return adminRoutes(request, env, p, method);
  return studentRoutes(request, env, user, p, method);
}

// ================= TEACHER =================
async function adminRoutes(request: Request, env: Env, p: string, method: string): Promise<Response> {
  const db = env.DB;
  let m: RegExpMatchArray | null;

  if (method === "GET" && p === "/api/admin/health") return healthReport(env, request);
  if (method === "POST" && p === "/api/admin/health/tidy") return tidyDatabase(env);

  if (method === "POST" && p === "/api/admin/upload") {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File)) return fail("Choose a file to upload.");
    const result = await storeUpload(env, file, EXCEL_TYPES);
    return typeof result === "string" ? fail(result) : json(result, 201);
  }

  // --- students ---
  if (method === "GET" && p === "/api/admin/students") {
    const { results } = await db.prepare(
      `SELECT u.id, u.username, u.display_name AS displayName, u.active, u.last_login_at AS lastLoginAt,
              (SELECT COUNT(*) FROM enrollments e WHERE e.user_id = u.id) AS courseCount
         FROM users u WHERE u.role = 'student' AND u.web = 0 ORDER BY u.active DESC, u.display_name COLLATE NOCASE`).all(); // archived (switched off) last
    return json({ students: results });
  }
  if (method === "POST" && p === "/api/admin/students") {
    const b = await readJson(request);
    const username = text(b.username, 30).toLowerCase(), displayName = text(b.displayName, 80), password = typeof b.password === "string" ? b.password : "";
    if (!validUsername(username)) return fail("Username: 3-30 characters, lowercase letters, numbers, dot, dash or underscore.");
    if (!displayName) return fail("Enter the student's name.");
    if (!validPassword(password)) return fail("Temporary password must be at least 8 characters.");
    const { hash, salt } = await hashPassword(password);
    const r = await db.prepare("INSERT INTO users (username, display_name, role, password_hash, password_salt, must_change_password) VALUES (?, ?, 'student', ?, ?, 1)").bind(username, displayName, hash, salt).run();
    return json({ ok: true, id: r.meta.last_row_id }, 201);
  }
  if (method === "POST" && (m = p.match(/^\/api\/admin\/students\/(\d+)\/reset-password$/))) {
    const b = await readJson(request);
    const password = typeof b.password === "string" ? b.password : "";
    if (!validPassword(password)) return fail("Temporary password must be at least 8 characters.");
    const { hash, salt } = await hashPassword(password);
    const id = Number(m[1]);
    const r = await db.prepare("UPDATE users SET password_hash = ?, password_salt = ?, must_change_password = 1 WHERE id = ? AND role = 'student'").bind(hash, salt, id).run();
    if (!r.meta.changes) return fail("Student not found.", 404);
    await db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(id).run();
    return json({ ok: true });
  }
  if (method === "POST" && (m = p.match(/^\/api\/admin\/students\/(\d+)\/profile$/))) { // rename a student or change their username
    const id = Number(m[1]), b = await readJson(request), name = text(b.name, 80), u = text(b.username, 30).toLowerCase();
    if (!name) return fail("Enter the student's name.");
    if (!validUsername(u)) return fail("Username: 3-30 characters, lowercase letters, numbers, dot, dash or underscore.");
    if (!(await db.prepare("SELECT 1 AS ok FROM users WHERE id = ? AND role = 'student'").bind(id).first())) return fail("Student not found.", 404);
    if (await usernameTaken(db, u, "user", id)) return fail("That username is already used.", 409);
    await db.prepare("UPDATE users SET display_name = ?, username = ? WHERE id = ?").bind(name, u, id).run();
    return json({ ok: true });
  }
  if (method === "POST" && (m = p.match(/^\/api\/admin\/students\/(\d+)\/active$/))) {
    const b = await readJson(request);
    const id = Number(m[1]);
    const r = await db.prepare("UPDATE users SET active = ? WHERE id = ? AND role = 'student'").bind(b.active === true ? 1 : 0, id).run();
    if (!r.meta.changes) return fail("Student not found.", 404);
    if (b.active !== true) await db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(id).run();
    await (b.active === true ? restoreCalendars(db) : releaseCalendars(db)); // their class calendar: free its times, or take it back
    return json({ ok: true });
  }
  if (method === "GET" && (m = p.match(/^\/api\/admin\/students\/(\d+)\/progress$/))) {
    const id = Number(m[1]);
    const student = await db.prepare("SELECT id, username, display_name AS displayName FROM users WHERE id = ? AND role = 'student'").bind(id).first();
    if (!student) return fail("Student not found.", 404);
    const { results } = await db.prepare(
      `SELECT c.id, c.title,
         (SELECT COUNT(*) FROM lessons l WHERE l.course_id = c.id AND l.published = 1) AS lessonsTotal,
         (SELECT COUNT(*) FROM lesson_progress lp JOIN lessons l ON l.id = lp.lesson_id WHERE lp.user_id = ?1 AND l.course_id = c.id AND l.published = 1) AS lessonsDone,
         (SELECT COUNT(*) FROM assignments a WHERE a.course_id = c.id AND a.user_id = ?1) AS homeworkTotal,
         (SELECT COUNT(*) FROM submissions s JOIN assignments a ON a.id = s.assignment_id WHERE s.user_id = ?1 AND a.course_id = c.id AND a.user_id = ?1) AS homeworkSubmitted,
         (SELECT COUNT(*) FROM submissions s JOIN assignments a ON a.id = s.assignment_id WHERE s.user_id = ?1 AND a.course_id = c.id AND a.user_id = ?1 AND s.graded_at IS NOT NULL) AS homeworkGraded
       FROM enrollments e JOIN courses c ON c.id = e.course_id WHERE e.user_id = ?1 ORDER BY c.title`).bind(id).all();
    return json({ student, courses: results });
  }

  // --- courses ---
  if (method === "GET" && p === "/api/admin/courses") {
    const { results } = await db.prepare(
      `SELECT c.id, c.title, c.description, c.grade, c.published, c.archived_at AS archivedAt,
         (SELECT COUNT(*) FROM lessons l WHERE l.course_id = c.id) AS lessonCount,
         (SELECT COUNT(*) FROM enrollments e WHERE e.course_id = c.id) AS studentCount
       FROM courses c ORDER BY c.created_at DESC, c.id DESC`).all();
    return json({ courses: results });
  }
  if (method === "POST" && p === "/api/admin/courses") {
    const b = await readJson(request);
    const title = text(b.title, 120);
    if (!title) return fail("Enter a course title.");
    const r = await db.prepare("INSERT INTO courses (title, description, grade) VALUES (?, ?, ?)").bind(title, text(b.description, 2000), text(b.grade, 60)).run();
    return json({ ok: true, id: r.meta.last_row_id }, 201);
  }
  if (method === "GET" && (m = p.match(/^\/api\/admin\/courses\/(\d+)$/))) {
    const id = Number(m[1]);
    const course = await db.prepare("SELECT id, title, description, grade, published, visibility, archived_at AS archivedAt FROM courses WHERE id = ?").bind(id).first();
    if (!course) return fail("Course not found.", 404);
    const [lessons, assignments, students] = await Promise.all([
      db.prepare("SELECT id, position, title, content, video_url AS videoUrl, file_key AS fileKey, file_name AS fileName, published FROM lessons WHERE course_id = ? ORDER BY position, id").bind(id).all(),
      db.prepare("SELECT id, title, instructions, file_key AS fileKey, file_name AS fileName, due_date AS dueDate, max_score AS maxScore FROM assignments WHERE course_id = ? AND user_id IS NULL ORDER BY id").bind(id).all(),
      db.prepare("SELECT u.id, u.display_name AS displayName, u.username FROM enrollments e JOIN users u ON u.id = e.user_id WHERE e.course_id = ? ORDER BY u.display_name COLLATE NOCASE").bind(id).all(),
    ]);
    const courseWork = !!(await db.prepare("SELECT 1 AS x FROM course_grading WHERE course_id = ?").bind(id).first().catch(() => null)); // has weighted grades and labs (course-work.ts)
    return json({ course, lessons: lessons.results, assignments: assignments.results, students: students.results, courseWork });
  }
  if (method === "POST" && (m = p.match(/^\/api\/admin\/courses\/(\d+)\/update$/))) {
    const b = await readJson(request);
    const title = text(b.title, 120);
    if (!title) return fail("Enter a course title.");
    // An archived course stays hidden until it is restored.
    await db.prepare("UPDATE courses SET title = ?, description = ?, grade = ?, published = CASE WHEN archived_at = '' THEN ? ELSE 0 END, visibility = COALESCE(?, visibility) WHERE id = ?")
      .bind(title, text(b.description, 2000), text(b.grade, 60), b.published === true ? 1 : 0, b.visibility === "public" || b.visibility === "private" ? b.visibility : null, Number(m[1])).run();
    return json({ ok: true });
  }
  if (method === "POST" && (m = p.match(/^\/api\/admin\/courses\/(\d+)\/delete$/))) {
    const id = Number(m[1]);
    const state = await db.prepare("SELECT archived_at FROM courses WHERE id = ?").bind(id).first<{ archived_at: string }>();
    if (!state) return fail("Course not found.", 404);
    if (!state.archived_at) return fail("Archive the course first. Only archived courses can be deleted.", 409);
    const { results } = await db.prepare(
      `SELECT file_key FROM lessons WHERE course_id = ?1 AND file_key != ''
       UNION SELECT file_key FROM assignments WHERE course_id = ?1 AND file_key != ''
       UNION SELECT s.file_key FROM submissions s JOIN assignments a ON a.id = s.assignment_id WHERE a.course_id = ?1 AND s.file_key != ''`).bind(id).all<{ file_key: string }>();
    await db.prepare("DELETE FROM courses WHERE id = ?").bind(id).run();
    await dropFiles(env, results.map((r) => r.file_key));
    return json({ ok: true });
  }

  // --- lessons ---
  if (method === "POST" && (m = p.match(/^\/api\/admin\/courses\/(\d+)\/lessons$/))) {
    const b = await readJson(request);
    const title = text(b.title, 140), videoUrl = text(b.videoUrl, 500), fileKey = text(b.fileKey, 60);
    if (!title) return fail("Enter a lesson title.");
    if (!validVideoUrl(videoUrl)) return fail("Video link must start with https://");
    if (fileKey && !validFileKey(fileKey)) return fail("Invalid file.");
    const courseId = Number(m[1]);
    const last = await db.prepare("SELECT COALESCE(MAX(position), 0) AS n FROM lessons WHERE course_id = ?").bind(courseId).first<{ n: number }>();
    const r = await db.prepare("INSERT INTO lessons (course_id, position, title, content, video_url, file_key, file_name) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .bind(courseId, (last?.n ?? 0) + 1, title, text(b.content, 20000), videoUrl, fileKey, fileKey ? text(b.fileName, 120) : "").run();
    return json({ ok: true, id: r.meta.last_row_id }, 201);
  }
  if (method === "POST" && (m = p.match(/^\/api\/admin\/lessons\/(\d+)\/update$/))) {
    const b = await readJson(request);
    const title = text(b.title, 140), videoUrl = text(b.videoUrl, 500), fileKey = text(b.fileKey, 60);
    if (!title) return fail("Enter a lesson title.");
    if (!validVideoUrl(videoUrl)) return fail("Video link must start with https://");
    if (fileKey && !validFileKey(fileKey)) return fail("Invalid file.");
    const position = int(b.position);
    await db.prepare("UPDATE lessons SET title = ?, content = ?, video_url = ?, file_key = ?, file_name = ?, published = ?, position = COALESCE(?, position) WHERE id = ?")
      .bind(title, text(b.content, 20000), videoUrl, fileKey, fileKey ? text(b.fileName, 120) : "", b.published === false ? 0 : 1, position, Number(m[1])).run();
    return json({ ok: true });
  }
  if (method === "POST" && (m = p.match(/^\/api\/admin\/lessons\/(\d+)\/delete$/))) {
    const id = Number(m[1]);
    const row = await db.prepare("SELECT file_key FROM lessons WHERE id = ?").bind(id).first<{ file_key: string }>();
    await db.prepare("DELETE FROM lessons WHERE id = ?").bind(id).run();
    if (row?.file_key) await dropFiles(env, [row.file_key]);
    return json({ ok: true });
  }

  // --- homework ---
  if (method === "POST" && (m = p.match(/^\/api\/admin\/courses\/(\d+)\/assignments$/))) {
    const b = await readJson(request);
    const title = text(b.title, 140), fileKey = text(b.fileKey, 60), maxScore = int(b.maxScore) ?? 10;
    if (!title) return fail("Enter a homework title.");
    if (maxScore < 1 || maxScore > 1000) return fail("Maximum score must be between 1 and 1000.");
    if (fileKey && !validFileKey(fileKey)) return fail("Invalid file.");
    const r = await db.prepare("INSERT INTO assignments (course_id, title, instructions, file_key, file_name, due_date, max_score) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .bind(Number(m[1]), title, text(b.instructions, 10000), fileKey, fileKey ? text(b.fileName, 120) : "", text(b.dueDate, 10), maxScore).run();
    // Course-wide items are optional course practice; real homework is set per student (Glimpse, student page, Assign), so no notice to everyone.
    return json({ ok: true, id: r.meta.last_row_id }, 201);
  }
  if (method === "POST" && (m = p.match(/^\/api\/admin\/assignments\/(\d+)\/delete$/))) {
    const id = Number(m[1]);
    const { results } = await db.prepare(
      `SELECT file_key FROM assignments WHERE id = ?1 AND file_key != '' UNION SELECT file_key FROM submissions WHERE assignment_id = ?1 AND file_key != ''`).bind(id).all<{ file_key: string }>();
    await db.prepare("DELETE FROM assignments WHERE id = ?").bind(id).run();
    await dropFiles(env, results.map((r) => r.file_key));
    return json({ ok: true });
  }

  // --- enrolment ---
  if (method === "POST" && (m = p.match(/^\/api\/admin\/courses\/(\d+)\/enroll$/))) {
    const b = await readJson(request);
    const userId = int(b.userId);
    if (userId === null) return fail("Choose a student.");
    const student = await db.prepare("SELECT id FROM users WHERE id = ? AND role = 'student'").bind(userId).first();
    if (!student) return fail("Student not found.", 404);
    await db.prepare("INSERT OR IGNORE INTO enrollments (user_id, course_id) VALUES (?, ?)").bind(userId, Number(m[1])).run();
    const c = await db.prepare("SELECT published FROM courses WHERE id = ?").bind(Number(m[1])).first<{ published: number }>();
    return json({ ok: true, courseIsDraft: c?.published === 0 }, 201);
  }
  if (method === "POST" && (m = p.match(/^\/api\/admin\/courses\/(\d+)\/unenroll$/))) {
    const b = await readJson(request);
    await db.prepare("DELETE FROM enrollments WHERE user_id = ? AND course_id = ?").bind(int(b.userId), Number(m[1])).run();
    return json({ ok: true });
  }

  // --- marking ---
  if (method === "GET" && p === "/api/admin/submissions") {
    const pending = new URL(request.url).searchParams.get("status") !== "all";
    const { results } = await db.prepare(
      `SELECT s.id, s.text_answer AS textAnswer, s.file_key AS fileKey, s.file_name AS fileName, s.submitted_at AS submittedAt,
              s.score, s.feedback, s.graded_at AS gradedAt,
              a.id AS assignmentId, a.title AS assignmentTitle, a.max_score AS maxScore, c.title AS courseTitle,
              u.display_name AS studentName, u.username, (SELECT o.display_name FROM teachers o WHERE o.id = ${ownerOf("s.user_id")}) AS teacherName
         FROM submissions s JOIN assignments a ON a.id = s.assignment_id JOIN courses c ON c.id = a.course_id JOIN users u ON u.id = s.user_id
        ${pending ? "WHERE s.graded_at IS NULL" : ""} ORDER BY s.submitted_at DESC LIMIT 200`).all();
    return json({ submissions: results });
  }
  if (method === "POST" && (m = p.match(/^\/api\/admin\/submissions\/(\d+)\/grade$/))) {
    const b = await readJson(request);
    const row = await db.prepare("SELECT a.max_score AS maxScore FROM submissions s JOIN assignments a ON a.id = s.assignment_id WHERE s.id = ?").bind(Number(m[1])).first<{ maxScore: number }>();
    if (!row) return fail("Submission not found.", 404);
    const score = int(b.score);
    if (score === null || score < 0 || score > row.maxScore) return fail(`Score must be a whole number from 0 to ${row.maxScore}.`);
    await db.prepare("UPDATE submissions SET score = ?, feedback = ?, graded_at = datetime('now') WHERE id = ?").bind(score, text(b.feedback, 3000), Number(m[1])).run();
    return json({ ok: true });
  }

  return fail("Not found.", 404);
}

// ================= STUDENT =================
async function studentRoutes(request: Request, env: Env, user: User, p: string, method: string): Promise<Response> {
  const db = env.DB;
  let m: RegExpMatchArray | null;

  if (method === "GET" && p === "/api/student/courses") {
    const { results } = await db.prepare(
      `SELECT c.id, c.title, c.description, c.grade,
         (SELECT COUNT(*) FROM lessons l WHERE l.course_id = c.id AND l.published = 1) AS lessonsTotal,
         (SELECT COUNT(*) FROM lesson_progress lp JOIN lessons l ON l.id = lp.lesson_id WHERE lp.user_id = ?1 AND l.course_id = c.id AND l.published = 1) AS lessonsDone,
         (SELECT COUNT(*) FROM assignments a WHERE a.course_id = c.id AND a.user_id = ?1) AS homeworkTotal,
         (SELECT COUNT(*) FROM submissions s JOIN assignments a ON a.id = s.assignment_id WHERE s.user_id = ?1 AND a.course_id = c.id AND a.user_id = ?1) AS homeworkSubmitted
       FROM enrollments e JOIN courses c ON c.id = e.course_id AND c.published = 1 WHERE e.user_id = ?1 ORDER BY c.title`).bind(user.id).all();
    return json({ courses: results });
  }
  if (method === "GET" && (m = p.match(/^\/api\/student\/courses\/(\d+)$/))) {
    const id = Number(m[1]);
    const course = await db.prepare(
      `SELECT c.id, c.title, c.description, c.grade FROM courses c JOIN enrollments e ON e.course_id = c.id AND e.user_id = ? WHERE c.id = ? AND c.published = 1`).bind(user.id, id).first();
    if (!course) return fail("Course not found.", 404);
    const [sheets, lessons, assignments] = await Promise.all([
      courseSheets(env, user, id).catch((e) => { console.error("Course worksheets", e); return new Map<number, unknown[]>(); }),
      db.prepare(
        `SELECT l.id, l.title, l.unit_title AS unitTitle, l.content <> '' AS hasContent, l.video_url AS videoUrl, l.file_key AS fileKey, l.file_name AS fileName,
                CASE WHEN lp.user_id IS NULL THEN 0 ELSE 1 END AS completed,
                (SELECT COUNT(*) FROM lesson_questions q WHERE q.lesson_id = l.id) AS questionCount, qr.best_score AS quizBest, COALESCE(qr.mastery, '') AS mastery
           FROM lessons l LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ?1 LEFT JOIN lesson_quiz_results qr ON qr.lesson_id = l.id AND qr.user_id = ?1
          WHERE l.course_id = ?2 AND l.published = 1 ORDER BY l.position, l.id`).bind(user.id, id).all(),
      db.prepare(
        `SELECT a.id, a.title, a.instructions, a.file_key AS fileKey, a.file_name AS fileName, a.due_date AS dueDate, a.max_score AS maxScore, a.user_id IS NOT NULL AS mine,
                s.text_answer AS answerText, s.file_name AS answerFileName, s.file_key AS answerFileKey, s.submitted_at AS submittedAt,
                s.score, s.feedback, s.graded_at AS gradedAt
           FROM assignments a LEFT JOIN submissions s ON s.assignment_id = a.id AND s.user_id = ?1
          WHERE a.course_id = ?2 AND (a.user_id IS NULL OR a.user_id = ?1) ORDER BY a.id`).bind(user.id, id).all(),
    ]);
    // Graded course work (exams, projects) has its own page, /course-work, which also hides exams that are not open yet.
    const graded = new Set((await db.prepare("SELECT x.assignment_id AS id FROM course_assessments x JOIN assignments a ON a.id = x.assignment_id WHERE a.course_id = ?").bind(id).all<{ id: number }>().catch(() => ({ results: [] as { id: number }[] }))).results.map((r) => r.id));
    return json({ course, lessons: lessons.results.map((l) => ({ ...l, sheets: sheets.get(Number(l.id)) || [] })), assignments: assignments.results.filter((a) => !graded.has(Number(a.id))) });
  }
  if (method === "POST" && (m = p.match(/^\/api\/student\/lessons\/(\d+)\/complete$/))) {
    const b = await readJson(request);
    const lessonId = Number(m[1]);
    const ok = await db.prepare(
      `SELECT 1 AS ok FROM lessons l JOIN enrollments e ON e.course_id = l.course_id AND e.user_id = ? JOIN courses c ON c.id = l.course_id AND c.published = 1 WHERE l.id = ? AND l.published = 1`).bind(user.id, lessonId).first();
    if (!ok) return fail("Lesson not found.", 404);
    // A topic with a quiz is done only by passing it (learn.ts); the button is for topics that have no quiz yet.
    if (await db.prepare("SELECT 1 AS ok FROM lesson_questions WHERE lesson_id = ? LIMIT 1").bind(lessonId).first()) return fail("Score 80% or more in the quiz to finish this topic.", 409, "quiz_needed");
    if (b.completed === false) await db.prepare("DELETE FROM lesson_progress WHERE user_id = ? AND lesson_id = ?").bind(user.id, lessonId).run();
    else await db.prepare("INSERT OR IGNORE INTO lesson_progress (user_id, lesson_id) VALUES (?, ?)").bind(user.id, lessonId).run();
    return json({ ok: true });
  }
  if (method === "POST" && (m = p.match(/^\/api\/student\/assignments\/(\d+)\/submit$/))) {
    const assignmentId = Number(m[1]);
    const ok = await db.prepare(
      `SELECT 1 AS ok FROM assignments a JOIN enrollments e ON e.course_id = a.course_id AND e.user_id = ?1 JOIN courses c ON c.id = a.course_id AND c.published = 1 WHERE a.id = ?2 AND (a.user_id IS NULL OR a.user_id = ?1)`).bind(user.id, assignmentId).first();
    if (!ok) return fail("Homework not found.", 404);
    if (await db.prepare("SELECT 1 AS x FROM course_assessments WHERE assignment_id = ? AND is_open = 0").bind(assignmentId).first().catch(() => null)) return fail("This assessment is not open yet.", 409);
    const existing = await db.prepare("SELECT file_key, graded_at FROM submissions WHERE assignment_id = ? AND user_id = ?").bind(assignmentId, user.id).first<{ file_key: string; graded_at: string | null }>();
    if (existing?.graded_at) return fail("This homework has already been marked, so it can't be changed.", 409);
    const form = await request.formData();
    const answer = text(form.get("answer"), 10000);
    const file = form.get("file");
    let fileKey = existing?.file_key || "", fileName = "";
    if (file instanceof File && file.size > 0) {
      const stored = await storeUpload(env, file, EXCEL_TYPES);
      if (typeof stored === "string") return fail(stored);
      if (existing?.file_key) await env.FILES.delete(existing.file_key);
      fileKey = stored.key; fileName = stored.name;
    }
    if (!answer && !fileKey) return fail("Write an answer or attach a file.");
    if (fileKey && !fileName) fileName = (await db.prepare("SELECT file_name FROM submissions WHERE assignment_id = ? AND user_id = ?").bind(assignmentId, user.id).first<{ file_name: string }>())?.file_name || "";
    await db.prepare(
      `INSERT INTO submissions (assignment_id, user_id, text_answer, file_key, file_name) VALUES (?1, ?2, ?3, ?4, ?5)
       ON CONFLICT (assignment_id, user_id) DO UPDATE SET text_answer = ?3, file_key = ?4, file_name = ?5, submitted_at = datetime('now')`).bind(assignmentId, user.id, answer, fileKey, fileName).run();
    // Only the teacher who gave it is told, and sees it under "Homework to mark".
    await homeworkHandedIn(env, assignmentId, user.id, user.display_name);
    return json({ ok: true }, 201);
  }
  return fail("Not found.", 404);
}
