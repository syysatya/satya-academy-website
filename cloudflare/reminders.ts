// Upcoming-class reminders and phone/desktop alerts.
//   Every 5 minutes (cron): a 🔔 1 hour and 15 minutes before each class, to its students (their parents see it too)
//   and its teacher. Daily (cron): the admin gets one summary of the next 24 hours of classes.
//   Each reminder also goes out as a phone/desktop alert to devices that tapped "Allow". The alert carries no
//   content: /sw.js then reads the newest 🔔 for whoever is logged in on that device, so nothing personal leaves the site.
//   GET  /api/push/key        the public key a device needs to subscribe
//   POST /api/push/subscribe  { endpoint } this device wants alerts for the logged-in person
//   POST /api/push/unsubscribe { endpoint }
// The site's alert key (P-256) is made on first use and kept in app_settings ('vapid_keys'); no secret to set by hand.
// Tables: migrations/0047_class_reminders.sql.
import type { Env } from "./worker";
import { currentUser, fail, json, readJson } from "./platform";
import { currentParent } from "./billing";
import { currentTeacher } from "./teachers";
import { notifyStudents } from "./notifications";
import { getSetting } from "./classes";

const HOUR = 3600000, MIN = 60000;
const iso = (ms: number) => new Date(ms).toISOString();

// ---------- who gets a reminder ----------
type Session = { id: number; title: string; start_at: string; calendar_id: string; teacher_id: number | null; teacher_user: number | null; cal_name: string };

export async function sendTo(env: Env, s: Session, title: string, body: string) {
  const db = env.DB, link = `/class-board?c=${s.id}`, whos: string[] = [];
  // Students in the class who haven't cancelled it on the site.
  const students = (await db.prepare(`SELECT st.user_id AS id FROM calendar_students st JOIN users u ON u.id = st.user_id AND u.active = 1
      WHERE st.calendar_id = ? AND NOT EXISTS (SELECT 1 FROM class_attendance a WHERE a.session_id = ? AND a.user_id = st.user_id AND a.mark = 'cancelled')`)
    .bind(s.calendar_id, s.id).all<{ id: number }>()).results.map((r) => r.id);
  if (students.length) {
    await notifyStudents(db, students, "info", title, body, link);
    students.forEach((id) => whos.push("u:" + id));
    const ph = students.map(() => "?").join(",");
    (await db.prepare(`SELECT DISTINCT parent_id AS id FROM parent_students WHERE user_id IN (${ph})`).bind(...students).all<{ id: number }>()).results
      .forEach((r) => whos.push("p:" + r.id));
  }
  // The teacher: a teacher account, or the admin (no teacher set, or the admin's own teacher row).
  if (s.teacher_id && !s.teacher_user) {
    await db.prepare("INSERT INTO teacher_notifications (teacher_id, title, body, link) VALUES (?, ?, ?, ?)").bind(s.teacher_id, title, body, link).run();
    whos.push("t:" + s.teacher_id);
  } else {
    const admins = s.teacher_user ? [s.teacher_user] : (await db.prepare("SELECT id FROM users WHERE role = 'admin' AND active = 1").all<{ id: number }>()).results.map((r) => r.id);
    await notifyStudents(db, admins, "info", title, body, link);
    admins.forEach((id) => whos.push("u:" + id));
  }
  await pushTo(env, whos);
}

const SESSIONS = `SELECT s.id, s.title, s.start_at, s.calendar_id, cs.teacher_id, t.user_id AS teacher_user, cs.name AS cal_name
  FROM class_sessions s JOIN calendar_sources cs ON cs.calendar_id = s.calendar_id LEFT JOIN teachers t ON t.id = cs.teacher_id
  WHERE s.gcal_status = 'confirmed' AND s.hidden = 0 AND s.start_at > ?1 AND s.start_at <= ?2 ORDER BY s.start_at`;
const cancelledTitle = (t: string) => /\bcancel(l?ed)?\b/i.test(t) && !/\b(make[- ]?up|extra class|rescheduled)\b/i.test(t); // make-ups keep reminders

// Every 5 minutes. A class gets "in 1 hour" when it is 40–65 minutes away and "in 15 minutes" when 0–16 minutes away;
// class_reminders makes sure each goes out once, even if a run is late or missed.
export async function classReminders(env: Env) {
  const now = Date.now(), db = env.DB;
  const rows = (await db.prepare(SESSIONS).bind(iso(now), iso(now + 65 * MIN)).all<Session>()).results;
  for (const s of rows) {
    if (cancelledTitle(s.title)) continue;
    const mins = (Date.parse(s.start_at) - now) / MIN;
    const stage = mins <= 16 ? "15m" : mins >= 40 ? "1h" : "";
    if (!stage) continue;
    const r = await db.prepare("INSERT OR IGNORE INTO class_reminders (session_id, stage) VALUES (?, ?)").bind(s.id, stage).run();
    if (!r.meta.changes) continue; // already sent
    const name = s.title || s.cal_name || "Your class";
    if (stage === "1h") await sendTo(env, s, `⏰ ${name} starts in 1 hour`, "Get your notes and pen ready. The Join button opens 15 minutes before.");
    else await sendTo(env, s, `🟢 ${name} starts in ${Math.max(1, Math.round(mins))} minutes`, "Tap to open the class board and join.");
  }
  await db.prepare("DELETE FROM class_reminders WHERE sent_at < datetime('now', '-3 days')").run();
}

// Daily: one 🔔 for each admin listing the classes in the next 24 hours, in the admin's own time zone.
export async function adminDailySummary(env: Env) {
  const now = Date.now(), db = env.DB;
  const day = iso(now).slice(0, 10);
  const r = await db.prepare("INSERT OR IGNORE INTO class_reminders (session_id, stage) VALUES (0, ?)").bind("day:" + day).run();
  if (!r.meta.changes) return;
  const rows = (await db.prepare(SESSIONS.replace("SELECT s.id", "SELECT t.display_name AS teacher, s.id")).bind(iso(now), iso(now + 24 * HOUR)).all<Session & { teacher: string | null }>()).results
    .filter((s) => !cancelledTitle(s.title));
  const admins = (await db.prepare("SELECT id, time_zone FROM users WHERE role = 'admin' AND active = 1").all<{ id: number; time_zone: string }>()).results;
  for (const a of admins) {
    let tz = a.time_zone || "Asia/Kolkata";
    try { new Intl.DateTimeFormat("en", { timeZone: tz }); } catch { tz = "Asia/Kolkata"; }
    const t = (x: string) => new Date(x).toLocaleTimeString("en-IN", { timeZone: tz, hour: "numeric", minute: "2-digit" });
    const lines = rows.map((s) => `${t(s.start_at)} ${s.title || s.cal_name}${s.teacher && !s.teacher_user ? " (" + s.teacher + ")" : ""}`);
    const body = lines.length ? (lines.slice(0, 12).join(" · ") + (lines.length > 12 ? ` · and ${lines.length - 12} more` : "")) : "No classes in the next 24 hours.";
    await notifyStudents(db, [a.id], "info", `📅 ${rows.length} class${rows.length === 1 ? "" : "es"} in the next 24 hours`, body, "/teach");
    await pushTo(env, ["u:" + a.id]);
  }
}

// ---------- phone/desktop alerts (Web Push, no content) ----------
const b64u = (b: ArrayBuffer | Uint8Array) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const fromB64u = (s: string) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4)), (c) => c.charCodeAt(0));
type Vapid = { pub: string; key: CryptoKey };
let keyCache: Vapid | null = null;
async function vapid(env: Env): Promise<Vapid> {
  if (keyCache) return keyCache;
  let k: { pub: string; x: string; y: string; d: string } | null = null;
  try { k = JSON.parse(await getSetting(env.DB, "vapid_keys") || "null"); } catch { k = null; }
  if (!k) { // first use: make the site's key pair
    const pair = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]) as CryptoKeyPair;
    const j = await crypto.subtle.exportKey("jwk", pair.privateKey) as JsonWebKey;
    const raw = new Uint8Array([4, ...fromB64u(j.x!), ...fromB64u(j.y!)]);
    k = { pub: b64u(raw), x: j.x!, y: j.y!, d: j.d! };
    await env.DB.prepare("INSERT OR IGNORE INTO app_settings (key, value) VALUES ('vapid_keys', ?)").bind(JSON.stringify(k)).run();
    k = JSON.parse(await getSetting(env.DB, "vapid_keys")); // another run may have made one first
  }
  const key = await crypto.subtle.importKey("jwk", { kty: "EC", crv: "P-256", x: k!.x, y: k!.y, d: k!.d }, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  return (keyCache = { pub: k!.pub, key });
}
async function vapidAuth(env: Env, endpoint: string) {
  const enc = (o: unknown) => b64u(new TextEncoder().encode(JSON.stringify(o)));
  const unsigned = enc({ typ: "JWT", alg: "ES256" }) + "." + enc({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: "https://satyaacademy.org" });
  const v = await vapid(env), sig = await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, v.key, new TextEncoder().encode(unsigned));
  return `vapid t=${unsigned}.${b64u(sig)}, k=${v.pub}`;
}
export async function pushTo(env: Env, whos: string[]) {
  if (!whos.length) return;
  const ph = whos.map(() => "?").join(",");
  const subs = (await env.DB.prepare(`SELECT endpoint FROM push_subscriptions WHERE who IN (${ph})`).bind(...new Set(whos)).all<{ endpoint: string }>()).results;
  await Promise.all(subs.map(async ({ endpoint }) => {
    try {
      const r = await fetch(endpoint, { method: "POST", headers: { Authorization: await vapidAuth(env, endpoint), TTL: "900", Urgency: "high", "Content-Length": "0" } });
      if (r.status === 404 || r.status === 410) await env.DB.prepare("DELETE FROM push_subscriptions WHERE endpoint = ?").bind(endpoint).run(); // device unsubscribed
    } catch (e) { console.error("Push failed", e); }
  }));
}

// Who is logged in on this device, as stored in push_subscriptions.who.
export async function whoIs(request: Request, env: Env): Promise<string> {
  const user = await currentUser(request, env);
  if (user) return "u:" + user.id;
  const parent = await currentParent(request, env);
  if (parent) return "p:" + parent.id;
  const t = await currentTeacher(request, env);
  return t ? "t:" + t.id : "";
}

export async function handlePush(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname;
  if (!p.startsWith("/api/push/")) return null;
  if (p === "/api/push/key" && request.method === "GET") return json({ key: (await vapid(env)).pub });
  if (request.method !== "POST") return fail("Not found.", 404);
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  const b = await readJson(request), endpoint = String(b.endpoint || "");
  if (!/^https:\/\/\S{10,600}$/.test(endpoint)) return fail("That device address doesn't look right.");
  if (p === "/api/push/unsubscribe") { await env.DB.prepare("DELETE FROM push_subscriptions WHERE endpoint = ?").bind(endpoint).run(); return json({ ok: true }); }
  if (p !== "/api/push/subscribe") return fail("Not found.", 404);
  const who = await whoIs(request, env);
  if (!who) return fail("Please log in.", 401, "login_required");
  await env.DB.prepare("INSERT INTO push_subscriptions (endpoint, who) VALUES (?, ?) ON CONFLICT (endpoint) DO UPDATE SET who = excluded.who, created_at = datetime('now')").bind(endpoint, who).run();
  return json({ ok: true });
}
