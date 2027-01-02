// Open sign-up on the website: Google or email + password. Makes "website learners" (users.web = 1), who get the free courses, quizzes and tools.
//   Tutoring students are still made by the admin. The admin can turn a website learner into a tutoring student (Admin -> Website sign-ups).
//   An email account exists only after the link in the email is opened, so nobody can take someone else's address.
//   Age: under 13 cannot sign up. 13 to 17: a parent is emailed and can approve or remove the account; without approval, login stops after GRACE_DAYS.
//   Google: the browser gets a signed ID token from Google's own button and we check the signature here. Needs only GOOGLE_CLIENT_ID (not a secret).
import type { Env } from "./worker";
import { currentUser, fail, hashPassword, json, readJson, sha256Hex, startSession, sessionCookie, text, validPassword, SESSION_DAYS } from "./platform";
import { OWNED } from "./student-manage";

type Row = Record<string, unknown>;
export const GRACE_DAYS = 7;
const MIN_AGE = 13, ADULT = 18, PER_EMAIL_HOUR = 4, PER_IP_HOUR = 20;
const FROM = { email: "noreply@satyaacademy.org", name: "Satya Academy" };
const validEmail = (e: string) => e.length <= 200 && /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]{2,}$/.test(e);
const newToken = () => [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join("");
const ipOf = (r: Request) => r.headers.get("CF-Connecting-IP") || "unknown";

// Age from year and month of birth. In the birth month itself we count the lower age, to be safe.
export function ageFrom(year: number, month: number, now = new Date()): number | null {
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) return null;
  const y = now.getUTCFullYear(), m = now.getUTCMonth() + 1, age = y - year - (m > month ? 0 : 1);
  return y - year < 0 || y - year > 110 ? null : Math.max(0, age);
}

// ---------- Google ID token ----------
const unb64 = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
let keys: { at: number; list: (JsonWebKey & { kid?: string })[] } = { at: 0, list: [] };
async function googleKey(kid: string) {
  const find = () => keys.list.find((k) => k.kid === kid);
  if (Date.now() - keys.at > 3600000 || (!find() && Date.now() - keys.at > 60000)) {
    const r = await fetch("https://www.googleapis.com/oauth2/v3/certs");
    if (!r.ok) throw new Error("Google keys: " + r.status);
    keys = { at: Date.now(), list: ((await r.json()) as { keys: JsonWebKey[] }).keys };
  }
  return find();
}
export interface GooglePerson { sub: string; email: string; name: string }
export async function checkGoogle(credential: string, clientId: string): Promise<GooglePerson | null> {
  const parts = credential.split(".");
  if (!clientId || parts.length !== 3) return null;
  let head: Row, body: Row;
  try { const read = (s: string) => JSON.parse(new TextDecoder().decode(unb64(s))); head = read(parts[0]); body = read(parts[1]); } catch { return null; }
  if (head.alg !== "RS256" || typeof head.kid !== "string") return null;
  const jwk = await googleKey(head.kid);
  if (!jwk) return null;
  const key = await crypto.subtle.importKey("jwk", { kty: "RSA", n: jwk.n, e: jwk.e }, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
  let sig: Uint8Array; try { sig = unb64(parts[2]); } catch { return null; }
  if (!(await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, sig, new TextEncoder().encode(parts[0] + "." + parts[1])))) return null;
  const now = Date.now() / 1000;
  if (body.iss !== "https://accounts.google.com" && body.iss !== "accounts.google.com") return null;
  if (body.aud !== clientId || !(Number(body.exp) > now - 30) || Number(body.iat) > now + 300) return null;
  const email = String(body.email || "").toLowerCase();
  if (body.email_verified !== true || !body.sub || !validEmail(email)) return null;
  return { sub: String(body.sub), email, name: text(body.name, 80) };
}

// ---------- emails ----------
async function sendMail(env: Env, to: string, subject: string, body: string): Promise<boolean> {
  const box = env.SIGNUP_EMAIL || env.EMAIL;
  if (!box) { console.error("Sign-up email not sent: no email binding"); return false; }
  try { await box.send({ to, from: FROM, subject, text: body + "\n\nSatya Academy\nhttps://satyaacademy.org", replyTo: "satya@satyaacademy.org" }); return true; }
  catch (e) { console.error("Sign-up email not sent", (e as { code?: string }).code || "", String(e).slice(0, 200)); return false; }
}
async function makeToken(env: Env, kind: string, email: string, hours: number, ip: string, userId: number | null = null, data: Row = {}): Promise<string> {
  const t = newToken();
  await env.DB.prepare(`INSERT INTO web_tokens (token_hash, kind, email, user_id, data, ip, expires_at) VALUES (?, ?, ?, ?, ?, ?, datetime('now', '+${Math.round(hours)} hours'))`)
    .bind(await sha256Hex(t), kind, email, userId, JSON.stringify(data), ip).run();
  return t;
}
async function readToken(env: Env, kind: string, token: unknown): Promise<Row | null> {
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) return null;
  return await env.DB.prepare("SELECT token_hash, email, user_id, data FROM web_tokens WHERE token_hash = ? AND kind = ? AND used = 0 AND expires_at > datetime('now')").bind(await sha256Hex(token), kind).first<Row>();
}
// One link works once, even if it is pressed twice at the same moment.
const spend = async (env: Env, t: Row) => (await env.DB.prepare("UPDATE web_tokens SET used = 1, data = '{}' WHERE token_hash = ? AND used = 0").bind(t.token_hash).run()).meta.changes === 1;
async function tooMany(env: Env, email: string, ip: string): Promise<boolean> {
  const c = await env.DB.prepare(`SELECT (SELECT COUNT(*) FROM web_tokens WHERE email = ?1 AND created_at > datetime('now','-1 hour')) AS e,
    (SELECT COUNT(*) FROM web_tokens WHERE ip = ?2 AND created_at > datetime('now','-1 hour')) AS i`).bind(email, ip).first<{ e: number; i: number }>();
  return (c?.e ?? 0) >= PER_EMAIL_HOUR || (c?.i ?? 0) >= PER_IP_HOUR;
}
async function askParent(env: Env, origin: string, userId: number, childName: string, childEmail: string, parentEmail: string, ip: string) {
  const t = await makeToken(env, "parent", parentEmail, 30 * 24, ip, userId);
  await sendMail(env, parentEmail, `Please approve ${childName}'s Satya Academy account`,
    `Hello,\n\n${childName} (${childEmail}) made a free learning account at Satya Academy and gave us your email address as their parent or guardian.\n\nWhat we keep: their name, email address, and their lesson and quiz progress. We do not show ads or sell personal information.\n\nPlease approve or remove the account here:\n${origin}/signup#parent=${t}\n\nWithout your approval, the account stops working after ${GRACE_DAYS} days. If you don't know this person, choose "Remove this account" on that page.\n\nPrivacy policy: ${origin}/privacy`);
}

// Once a day (worker.ts): old links are deleted, with the details of sign-ups that were never confirmed.
export const cleanSignupLinks = (env: Env) => env.DB.prepare("DELETE FROM web_tokens WHERE expires_at < datetime('now')").run();

// ---------- accounts ----------
interface NewPerson { email: string; name: string; sub: string | null; hash: string; salt: string; minor: boolean; parentEmail: string }
async function createLearner(env: Env, origin: string, ip: string, n: NewPerson): Promise<number> {
  const db = env.DB, username = "web_" + newToken().slice(0, 14);
  await db.batch([
    db.prepare("INSERT INTO users (username, display_name, role, password_hash, password_salt, must_change_password, web) VALUES (?, ?, 'student', ?, ?, 0, 1)").bind(username, n.name, n.hash, n.salt),
    db.prepare(`INSERT INTO web_accounts (user_id, email, google_sub, minor, parent_email, consent) SELECT id, ?, ?, ?, ?, ? FROM users WHERE username = ?`)
      .bind(n.email, n.sub, n.minor ? 1 : 0, n.parentEmail, n.minor ? "waiting" : "not_needed", username),
  ]);
  const id = (await db.prepare("SELECT id FROM users WHERE username = ?").bind(username).first<{ id: number }>())!.id;
  if (n.minor) await askParent(env, origin, id, n.name, n.email, n.parentEmail, ip);
  return id;
}
// Why this website learner may not log in now (a parent has not approved in time), or "" if they may. Emails the parent again, at most once a day.
async function consentBlock(env: Env, origin: string, userId: number, ip = ""): Promise<string> {
  const a = await env.DB.prepare(`SELECT w.email, w.parent_email AS parentEmail, u.display_name AS name FROM web_accounts w JOIN users u ON u.id = w.user_id
    WHERE w.user_id = ? AND w.consent = 'waiting' AND w.created_at < datetime('now', '-${GRACE_DAYS} days')`).bind(userId).first<Row>();
  if (!a) return "";
  const recent = await env.DB.prepare("SELECT 1 AS x FROM web_tokens WHERE user_id = ? AND kind = 'parent' AND created_at > datetime('now','-1 day')").bind(userId).first();
  if (!recent) await askParent(env, origin, userId, String(a.name), String(a.email), String(a.parentEmail), ip);
  return "Your parent or guardian still needs to approve your account. We have emailed them a link. Ask them to check their inbox and spam folder.";
}
export async function logIn(env: Env, origin: string, userId: number, ip: string): Promise<Response> {
  const u = await env.DB.prepare("SELECT id, display_name AS displayName, active FROM users WHERE id = ? AND role = 'student'").bind(userId).first<Row>();
  if (!u || u.active !== 1) return fail("This account is switched off. Please contact Satya Academy.", 403);
  const why = await consentBlock(env, origin, userId, ip);
  if (why) return fail(why, 403, "parent_needed");
  await env.DB.batch([env.DB.prepare("UPDATE users SET last_login_at = datetime('now') WHERE id = ?").bind(userId), env.DB.prepare("DELETE FROM sessions WHERE expires_at < datetime('now')"),
    env.DB.prepare("DELETE FROM login_attempts WHERE username = (SELECT email FROM web_accounts WHERE user_id = ?)").bind(userId)]);
  const web = await env.DB.prepare("SELECT web FROM users WHERE id = ?").bind(userId).first<number>("web");
  const token = await startSession(env, userId);
  // A login made while a parent has not approved yet ends when the waiting time ends.
  await env.DB.prepare(`UPDATE sessions SET expires_at = MIN(expires_at, (SELECT datetime(created_at, '+${GRACE_DAYS} days') FROM web_accounts WHERE user_id = ?1))
    WHERE token_hash = ?2 AND EXISTS (SELECT 1 FROM web_accounts WHERE user_id = ?1 AND consent = 'waiting')`).bind(userId, await sha256Hex(token)).run();
  const res = json({ ok: true, user: { id: u.id, displayName: u.displayName, role: "student", web: web === 1, mustChangePassword: false } }, 200, { "Set-Cookie": sessionCookie(token, SESSION_DAYS * 86400) });
  res.headers.append("Set-Cookie", "sa_viewas=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0");
  return res;
}

// The age and parent part of both forms. Under 13: refused, nothing saved, and the browser is remembered for an hour so the date can't simply be changed.
function checkAge(request: Request, b: Row, ownEmail: string): { minor: boolean; parentEmail: string } | Response {
  const no = (why: string) => fail(why + " You can still read the free courses without an account, or ask a parent to contact us or book a free trial class.", 403, "too_young");
  // The block ends by itself after an hour: long enough that a child can't just change the year, short enough for a wrong year or a shared family computer.
  if (/(?:^|;\s*)sa_young=1/.test(request.headers.get("Cookie") || "")) return no("An age under 13 was entered in this browser a short time ago, so new accounts are paused here for up to 1 hour. Please try again later.");
  const age = ageFrom(Number(b.birthYear), Number(b.birthMonth));
  if (age === null) return fail("Choose your month and year of birth.", 400, "need_details");
  if (age < MIN_AGE) {
    const r = no(`You chose ${new Date(Date.UTC(2000, Number(b.birthMonth) - 1, 1)).toLocaleString("en-GB", { month: "long", timeZone: "UTC" })} ${Number(b.birthYear)}. You need to be 13 or older to make your own account.`);
    r.headers.append("Set-Cookie", "sa_young=1; HttpOnly; Secure; SameSite=Lax; Path=/api/signup; Max-Age=3600"); return r;
  }
  if (b.agree !== true) return fail("Please agree to the terms and privacy policy.", 400, "need_details");
  if (age >= ADULT) return { minor: false, parentEmail: "" };
  const parentEmail = text(b.parentEmail, 200).toLowerCase();
  if (!validEmail(parentEmail)) return fail("You are under 18, so enter your parent or guardian's email address.", 400, "need_details");
  if (parentEmail === ownEmail) return fail("Your parent's email address must be different from yours.", 400, "need_details");
  return { minor: true, parentEmail };
}
async function human(request: Request, env: Env, token: unknown): Promise<boolean> {
  if (typeof token !== "string" || !token || !env.TURNSTILE_SECRET) return false;
  const form = new FormData(); form.set("secret", env.TURNSTILE_SECRET); form.set("response", token.slice(0, 2048)); form.set("remoteip", ipOf(request));
  const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: form });
  return r.ok && ((await r.json()) as { success?: boolean }).success === true;
}

export async function handleSignup(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  const admin = p === "/api/admin/signups" || p.startsWith("/api/admin/signups/");
  if (!admin && !p.startsWith("/api/signup/")) return null;
  if (method !== "GET" && request.headers.get("Origin") !== url.origin) return fail("Origin not allowed.", 403); // also stops other sites logging a visitor in
  try { return admin ? await adminRoutes(request, env, p, method) : await publicRoutes(request, env, url, p, method); }
  catch (e) {
    if (String(e).includes("UNIQUE constraint")) return fail("You already have an account. Please log in.", 409, "have_account");
    console.error("Sign-up error", e); return fail("Something went wrong. Please try again.", 500);
  }
}

async function publicRoutes(request: Request, env: Env, url: URL, p: string, method: string): Promise<Response> {
  const db = env.DB, ip = ipOf(request), origin = url.origin;
  if (method === "GET" && p === "/api/signup/config") return json({ googleClientId: env.GOOGLE_CLIENT_ID || "" });
  if (method !== "POST") return fail("Not found.", 404);
  const b = await readJson(request);

  // Google: an existing account logs in. A new person is first asked for their age, then the same token is sent again with the answers.
  if (p === "/api/signup/google") {
    const g = await checkGoogle(typeof b.credential === "string" ? b.credential.slice(0, 5000) : "", env.GOOGLE_CLIENT_ID || "");
    if (!g) return fail("Google sign-in did not work. Please try again.", 401, "google");
    const known = await db.prepare("SELECT user_id AS id, google_sub AS sub FROM web_accounts WHERE google_sub = ?1 OR email = ?2 ORDER BY google_sub = ?1 DESC LIMIT 1").bind(g.sub, g.email).first<{ id: number; sub: string | null }>();
    if (known) {
      if (known.sub && known.sub !== g.sub) return fail("This email address belongs to another Google account here. Please contact Satya Academy.", 409);
      if (!known.sub) await db.prepare("UPDATE web_accounts SET google_sub = ? WHERE user_id = ?").bind(g.sub, known.id).run();
      return await logIn(env, origin, known.id, ip);
    }
    if (b.birthYear === undefined) return json({ needDetails: true, name: g.name, email: g.email });
    const age = checkAge(request, b, g.email);
    if (age instanceof Response) return age;
    const id = await createLearner(env, origin, ip, { email: g.email, name: g.name || g.email.split("@")[0].slice(0, 80), sub: g.sub, hash: "", salt: "", ...age });
    return await logIn(env, origin, id, ip);
  }

  if (p === "/api/signup/email") {
    const email = text(b.email, 200).toLowerCase(), name = [text(b.firstName, 40), text(b.lastName, 40)].filter(Boolean).join(" "), password = typeof b.password === "string" ? b.password : "";
    if (!text(b.firstName, 40)) return fail("Enter your first name.");
    if (/[<>]|https?:|www\./i.test(name)) return fail("Enter your real name."); // the name goes into an email to the parent
    if (!validEmail(email)) return fail("Enter a correct email address.");
    if (!validPassword(password)) return fail("Use a password of at least 8 characters.");
    const age = checkAge(request, b, email);
    if (age instanceof Response) return age;
    if (!(await human(request, env, b.turnstileToken))) return fail("The security check did not finish. Please try again.", 400, "turnstile");
    if (await tooMany(env, email, ip)) return fail("Too many tries. Please wait an hour and try again.", 429);
    let sent: boolean;
    if (await db.prepare("SELECT 1 AS x FROM web_accounts WHERE email = ?").bind(email).first()) {
      // Same answer on the page as for a new address, so nobody can find out who has an account.
      await makeToken(env, "notice", email, 1, ip);
      sent = await sendMail(env, email, "You already have a Satya Academy account", `Hello,\n\nSomeone tried to sign up at Satya Academy with this email address, but you already have an account.\n\nLog in: ${origin}/login\nForgot your password: ${origin}/signup#forgot\n\nIf this was not you, you can ignore this email.`);
    } else {
      const { hash, salt } = await hashPassword(password);
      const t = await makeToken(env, "verify", email, 24, ip, null, { name, hash, salt, ...age });
      sent = await sendMail(env, email, "Confirm your email for Satya Academy", `Hello ${name},\n\nPlease confirm your email address to start learning:\n${origin}/signup#verify=${t}\n\nThe link works for 24 hours. If you did not sign up, you can ignore this email.`);
    }
    return sent ? json({ ok: true, email }) : fail("We could not send the email. Please check the address, or use Google instead.", 502);
  }

  if (p === "/api/signup/verify") {
    const t = await readToken(env, "verify", b.token);
    if (!t) return fail("This link has expired or was already used. Try logging in, or sign up again.", 410, "expired");
    const d = JSON.parse(String(t.data)) as { name: string; hash: string; salt: string; minor: boolean; parentEmail: string };
    if (!(await spend(env, t))) return fail("This link was already used. Please log in.", 410, "expired");
    const id = await createLearner(env, origin, ip, { email: String(t.email), name: d.name, sub: null, hash: d.hash, salt: d.salt, minor: d.minor, parentEmail: d.parentEmail });
    return await logIn(env, origin, id, ip);
  }

  if (p === "/api/signup/forgot") {
    const email = text(b.email, 200).toLowerCase();
    if (!validEmail(email)) return fail("Enter a correct email address.");
    if (!(await human(request, env, b.turnstileToken))) return fail("The security check did not finish. Please try again.", 400, "turnstile");
    if (await tooMany(env, email, ip)) return fail("Too many tries. Please wait an hour and try again.", 429);
    const a = await db.prepare("SELECT user_id AS id FROM web_accounts WHERE email = ?").bind(email).first<{ id: number }>();
    const t = await makeToken(env, a ? "reset" : "notice", email, 1, ip, a?.id ?? null);
    if (a) await sendMail(env, email, "Choose a new Satya Academy password", `Hello,\n\nChoose a new password here:\n${origin}/signup#reset=${t}\n\nThe link works for 1 hour. If you did not ask for this, you can ignore this email.`);
    return json({ ok: true, email });
  }
  if (p === "/api/signup/reset") {
    const password = typeof b.password === "string" ? b.password : "";
    if (!validPassword(password)) return fail("Use a password of at least 8 characters.");
    const t = await readToken(env, "reset", b.token);
    if (!t || !t.user_id || !(await spend(env, t))) return fail("This link has expired or was already used. Ask for a new one.", 410, "expired");
    const { hash, salt } = await hashPassword(password), id = Number(t.user_id);
    await db.batch([db.prepare("UPDATE users SET password_hash = ?, password_salt = ?, must_change_password = 0 WHERE id = ?").bind(hash, salt, id), db.prepare("DELETE FROM sessions WHERE user_id = ?").bind(id),
      db.prepare("UPDATE web_tokens SET used = 1 WHERE user_id = ? AND kind = 'reset'").bind(id), db.prepare("DELETE FROM login_attempts WHERE username = ?").bind(String(t.email))]);
    return await logIn(env, origin, id, ip);
  }

  // The parent's page: who is asking, then approve or remove.
  if (p === "/api/signup/parent") {
    const t = await readToken(env, "parent", b.token);
    const a = t ? await db.prepare("SELECT w.user_id AS id, w.email, w.consent, u.display_name AS name, u.web FROM web_accounts w JOIN users u ON u.id = w.user_id WHERE w.user_id = ?").bind(t.user_id).first<Row>() : null;
    if (!t || !a) return fail("This link has expired, or the account was already removed.", 410, "expired");
    if (b.action === "approve") {
      await db.batch([db.prepare("UPDATE web_accounts SET consent = 'approved', consent_at = datetime('now') WHERE user_id = ?").bind(a.id)]);
      return json({ ok: true, done: "approved", name: a.name });
    }
    if (b.action === "remove") {
      if (a.web !== 1) return fail("This student now has classes with Satya Academy. Please contact us to remove the account.", 409);
      await removeLearner(env, Number(a.id));
      return json({ ok: true, done: "removed", name: a.name });
    }
    return json({ name: a.name, email: a.email, consent: a.consent });
  }
  return fail("Not found.", 404);
}

async function removeLearner(env: Env, id: number) {
  for (const [t, c] of OWNED) await env.DB.prepare(`DELETE FROM ${t} WHERE ${c} = ?`).bind(id).run().catch(() => {});
  await env.DB.batch([env.DB.prepare("DELETE FROM sessions WHERE user_id = ?").bind(id), env.DB.prepare("DELETE FROM web_tokens WHERE user_id = ?").bind(id),
    env.DB.prepare("DELETE FROM web_accounts WHERE user_id = ?").bind(id), env.DB.prepare("DELETE FROM users WHERE id = ? AND web = 1").bind(id)]);
}

async function adminRoutes(request: Request, env: Env, p: string, method: string): Promise<Response> {
  const user = await currentUser(request, env), db = env.DB;
  if (!user || user.role !== "admin") return fail("Admin only.", 403);
  if (method === "GET" && p === "/api/admin/signups") {
    const [list, n] = await Promise.all([db.prepare(`SELECT u.id, u.display_name AS name, w.email, w.google_sub IS NOT NULL AS google, w.minor, w.consent, w.parent_email AS parentEmail, w.created_at AS createdAt, u.last_login_at AS lastLoginAt, u.web,
        (SELECT COUNT(*) FROM lesson_quiz_results q WHERE q.user_id = u.id) AS quizzes, (SELECT COUNT(*) FROM lesson_progress l WHERE l.user_id = u.id) AS done,
        (SELECT c.title FROM lesson_quiz_results q JOIN lessons l ON l.id = q.lesson_id JOIN courses c ON c.id = l.course_id WHERE q.user_id = u.id GROUP BY c.id ORDER BY COUNT(*) DESC LIMIT 1) AS course
      FROM web_accounts w JOIN users u ON u.id = w.user_id ORDER BY w.created_at DESC LIMIT 300`).all<Row>(),
      db.prepare(`SELECT COUNT(*) AS total, COALESCE(SUM(created_at > datetime('now','-7 days')), 0) AS week, COALESCE(SUM(consent = 'waiting'), 0) AS waiting FROM web_accounts`).first<Row>()]);
    return json({ learners: list.results, ...n });
  }
  const m = p.match(/^\/api\/admin\/signups\/(\d+)\/(tutoring|remove)$/);
  if (!m || method !== "POST") return fail("Not found.", 404);
  const id = Number(m[1]);
  if (!(await db.prepare("SELECT 1 AS x FROM users WHERE id = ? AND web = 1").bind(id).first())) return fail("Website learner not found.", 404);
  if (m[2] === "tutoring") await db.prepare("UPDATE users SET web = 0 WHERE id = ? AND web = 1").bind(id).run();
  else await removeLearner(env, id);
  return json({ ok: true });
}
