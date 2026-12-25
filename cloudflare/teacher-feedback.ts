// Feedback about teachers, made to motivate and never to hurt:
//   - praise taps and comments the admin has shared go to the teacher, without the writer's name;
//   - every rating and comment goes to the admin first; the teacher is never told that a low one exists;
//   - the student and the parent star averages are separate; each appears only after 10 ratings, and then it includes every rating.
// Students answer on the class board's thank-you card (class_feedback); parents on their page after every 10 classes.
//   GET  /api/teach/growth                              the teacher's own page
//   POST /api/teach/profile/photo (form: photo), /photo/delete, /avatar {gender}
//   GET  /api/teacher-photo/<teacherId>                 public, like the Our teachers page
//   GET/POST /api/parent/child/<uid>/teacher-feedback   parents: which teachers are due; send the form
//   GET  /api/admin/teacher-feedback                    every teacher's numbers and all feedback (?count=1: how many are new)
//   POST /api/admin/teacher-feedback/share {kind, id, person, share}, /note {teacherId, kind, text}, /note/delete {id}
//   POST /api/admin/teacher-feedback/<teacherId>/photo, /photo/delete, /avatar
import type { Env } from "./worker";
import { currentUser, fail, int, json, readJson, text } from "./platform";
import { currentTeacher } from "./teachers";
import { currentParent } from "./billing";
import { COUNTED } from "./calendar-off";
import { ON_TIME_MIN, payTeachers, type PayTeacher } from "./pay";
import { isDemoTitle } from "./trials";

type Row = Record<string, unknown>;
export const PRAISE: Record<string, string> = { clear: "Explains clearly", patient: "Very patient", prepared: "Well prepared", doubts: "Clears my doubts", fun: "Makes it fun", encouraging: "Encouraging" };
export const SCORES = ["clarity", "preparation", "punctuality", "engagement"] as const;
export const STARS_AFTER = 10, PARENT_EVERY = 10, MILESTONES = [1, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000];
const PHOTO_MAX = 2 * 1024 * 1024;
export const praiseList = (v: unknown) => (Array.isArray(v) ? [...new Set(v.map(String))] : []).filter((k) => k in PRAISE);
const parse = <T>(v: unknown, d: T): T => { try { return (JSON.parse(String(v)) as T) ?? d; } catch { return d; } };
const avg = (a: number[]) => (a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length * 10) / 10 : null);
const ADMIN_T = "(SELECT a.id FROM teachers a WHERE a.user_id IS NOT NULL ORDER BY a.id LIMIT 1)";
export const photoUrl = (id: unknown, key: unknown) => (key ? `/api/teacher-photo/${id}?v=${String(key).slice(-12)}` : "");

// The teacher of a class (or demo) at the time feedback is given.
export async function teacherOfClass(db: D1Database, sessionId: number, demoBoard: number): Promise<number | null> {
  const r = sessionId >= demoBoard ? await db.prepare("SELECT teacher_id AS t FROM trial_requests WHERE id = ?").bind(sessionId - demoBoard).first<{ t: number | null }>()
    : await db.prepare(`SELECT COALESCE(cs.teacher_id, ${ADMIN_T}) AS t FROM class_sessions s JOIN calendar_sources cs ON cs.calendar_id = s.calendar_id WHERE s.id = ?`).bind(sessionId).first<{ t: number | null }>();
  return r?.t ?? null;
}

// Classes taught and active students at Satya Academy. Calendars with "Glimpse needed" off (e.g. Codeyoung) are other work and never count.
// Classes from before a hired teacher's account was added are not counted: someone else may have taught them.
export async function numbers(db: D1Database, teachers: PayTeacher[]) {
  const only = teachers.length === 1 ? teachers[0].id : 0, T = `COALESCE(cs.teacher_id, ${ADMIN_T})`, by = new Map(teachers.map((t) => [t.id, t]));
  const out = new Map(teachers.map((t) => [t.id, { classes: 0, students: 0, seen: 0, onTime: 0 }]));
  const [rows, kids] = await Promise.all([
    db.prepare(`SELECT ${T} AS t, s.title, s.start_at AS startAt, (SELECT j.first_at FROM class_joins j WHERE j.session_id = s.id AND j.is_teacher = 1 AND j.person_id = -${T}) AS firstAt
      FROM calendar_sources cs CROSS JOIN class_sessions s ON s.calendar_id = cs.calendar_id AND ${COUNTED}
      WHERE (?1 = 0 OR ${T} = ?1) AND cs.needs_log = 1 AND s.hidden = 0 AND s.gcal_status = 'confirmed' AND s.end_at <= ?2 AND s.start_at >= '2020'
        AND EXISTS (SELECT 1 FROM calendar_students st JOIN users u ON u.id = st.user_id WHERE st.calendar_id = cs.calendar_id AND u.username NOT LIKE 'test\\_%' ESCAPE '\\'
          AND NOT EXISTS (SELECT 1 FROM class_attendance a WHERE a.session_id = s.id AND a.user_id = st.user_id AND a.mark IN ('no_show','cancelled')))`).bind(only, new Date().toISOString()).all<Row>(),
    db.prepare(`SELECT ${T} AS t, COUNT(DISTINCT u.id) AS n FROM calendar_sources cs JOIN calendar_students st ON st.calendar_id = cs.calendar_id JOIN users u ON u.id = st.user_id AND u.active = 1 AND u.username NOT LIKE 'test\\_%' ESCAPE '\\'
      WHERE cs.ignored = 0 AND cs.needs_log = 1 GROUP BY 1`).all<{ t: number; n: number }>()]);
  for (const r of rows.results) {
    const t = by.get(Number(r.t)), o = out.get(Number(r.t));
    if (!t || !o || isDemoTitle(r.title) || (!t.isAdmin && String(r.startAt) < t.since)) continue;
    o.classes++;
    if (r.firstAt) { o.seen++; if (Date.parse(String(r.firstAt)) <= Date.parse(String(r.startAt)) + ON_TIME_MIN * 60000) o.onTime++; }
  }
  for (const k of kids.results) { const o = out.get(k.t); if (o) o.students = k.n; }
  return out;
}

async function feedback(db: D1Database, teacherId = 0) {
  const { results } = await db.prepare(`SELECT 'student' AS kind, f.session_id AS id, f.person_id AS person, f.teacher_id AS t, f.name, f.rating, f.praise, f.text, '{}' AS scores, 0 AS consent, f.share, f.created_at AS at
      FROM class_feedback f WHERE f.role = 'student' AND f.teacher_id IS NOT NULL AND (?1 = 0 OR f.teacher_id = ?1) AND NOT EXISTS (SELECT 1 FROM users u WHERE u.id = f.person_id AND u.username LIKE 'test\\_%' ESCAPE '\\')
    UNION ALL SELECT 'parent', f.id, 0, f.teacher_id, p.display_name || ' (parent of ' || u.display_name || ')', f.rating, f.praise, f.text, f.scores, f.consent, f.share, f.created_at
      FROM parent_feedback f JOIN parents p ON p.id = f.parent_id JOIN users u ON u.id = f.user_id WHERE (?1 = 0 OR f.teacher_id = ?1) AND u.username NOT LIKE 'test\\_%' ESCAPE '\\'
    ORDER BY at DESC`).bind(teacherId).all<Row>();
  return results.map((r) => ({ ...r, praise: praiseList(parse(r.praise, [])), scores: parse<Record<string, number>>(r.scores, {}) })) as (Row & { praise: string[]; scores: Record<string, number>; rating: number | null; text: string; share: number })[];
}
const stars = (list: { kind?: unknown; rating: number | null }[], kind: string) => { const a = list.filter((f) => f.kind === kind && f.rating != null).map((f) => Number(f.rating)); return { stars: avg(a), ratings: a.length }; };
const shown = (s: { stars: number | null; ratings: number }) => (s.ratings >= STARS_AFTER ? s : null); // too few: the teacher sees "Building", never how many
const praiseCounts = (list: { praise: string[] }[]) => Object.entries(PRAISE).map(([k, label]) => ({ label, n: list.filter((f) => f.praise.includes(k)).length })).filter((x) => x.n).sort((a, b) => b.n - a.n);

export async function handleTeacherFeedback(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method, db = env.DB;
  const pic = p.match(/^\/api\/teacher-photo\/(\d+)$/), kid = p.match(/^\/api\/parent\/child\/(\d+)\/teacher-feedback$/), admin = p.startsWith("/api/admin/teacher-feedback");
  const own = p === "/api/teach/growth" ? "growth" : p.match(/^\/api\/teach\/profile\/(photo|photo\/delete|avatar)$/)?.[1];
  if (!pic && !kid && !admin && !own) return null;
  if (method !== "GET") { const o = request.headers.get("Origin"); if (o && o !== url.origin) return fail("Origin not allowed.", 403); }
  try {
    if (pic) {
      const r = method === "GET" ? await db.prepare("SELECT p.photo_key AS k FROM teacher_profiles p JOIN teachers t ON t.id = p.teacher_id WHERE p.teacher_id = ? AND t.active = 1").bind(Number(pic[1])).first<{ k: string }>() : null;
      const f = r?.k ? await env.FILES.get(r.k) : null;
      if (!f) return fail("No photo.", 404);
      return new Response(f.body, { headers: { "Content-Type": f.httpMetadata?.contentType || "image/jpeg", "Cache-Control": "public, max-age=86400", "X-Content-Type-Options": "nosniff" } });
    }
    if (kid) return await parentForm(request, env, Number(kid[1]), method);
    if (own) {
      const t = await currentTeacher(request, env);
      if (!t) return fail("Please log in.", 401, "login_required");
      if (own === "growth") return method === "GET" ? await growth(db, t.id) : fail("Not found.", 404);
      return method === "POST" ? await picture(request, env, t.id, own) : fail("Not found.", 404);
    }
    const user = await currentUser(request, env);
    if (!user || user.role !== "admin") return fail("Admins only.", 403);
    if (method === "GET" && p === "/api/admin/teacher-feedback") return url.searchParams.get("count") ? json({ newCount: await newCount(db) }) : await overview(db);
    if (method !== "POST") return fail("Not found.", 404);
    const m = p.match(/^\/api\/admin\/teacher-feedback\/(\d+)\/(photo|photo\/delete|avatar)$/);
    if (m) return await db.prepare("SELECT 1 AS x FROM teachers WHERE id = ?").bind(Number(m[1])).first() ? await picture(request, env, Number(m[1]), m[2]) : fail("Teacher not found.", 404);
    const b = await readJson(request), act = p.slice("/api/admin/teacher-feedback/".length);
    if (act === "share") {
      const share = Number(b.share), id = int(b.id);
      if (![0, 1, 2].includes(share) || !id) return fail("Not found.", 404);
      const r = b.kind === "parent" ? await db.prepare("UPDATE parent_feedback SET share = ? WHERE id = ?").bind(share, id).run()
        : await db.prepare("UPDATE class_feedback SET share = ? WHERE session_id = ? AND person_id = ? AND role = 'student'").bind(share, id, Number(b.person)).run();
      return r.meta.changes ? json({ ok: true }) : fail("That feedback was not found.", 404);
    }
    if (act === "note") {
      const tid = int(b.teacherId), t = text(b.text, 1000), kind = b.kind === "idea" ? "idea" : "thanks";
      if (!t) return fail("Write a note first.");
      if (!tid || !(await db.prepare("SELECT 1 AS x FROM teachers WHERE id = ?").bind(tid).first())) return fail("Teacher not found.", 404);
      await db.prepare("INSERT INTO teacher_notes (teacher_id, kind, text) VALUES (?, ?, ?)").bind(tid, kind, t).run();
      return json({ ok: true });
    }
    if (act === "note/delete") { const r = await db.prepare("DELETE FROM teacher_notes WHERE id = ?").bind(int(b.id)).run(); return r.meta.changes ? json({ ok: true }) : fail("Note not found.", 404); }
    return fail("Not found.", 404);
  } catch (error) {
    console.error("Teacher feedback error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

async function newCount(db: D1Database) { // a comment to read, or a low rating
  const r = await db.prepare(`SELECT (SELECT COUNT(*) FROM class_feedback WHERE role = 'student' AND teacher_id IS NOT NULL AND share = 0 AND (text <> '' OR rating <= 3))
    + (SELECT COUNT(*) FROM parent_feedback WHERE share = 0 AND (text <> '' OR rating <= 3)) AS n`).first<{ n: number }>();
  return r?.n || 0;
}

// What the teacher sees: only encouraging things. Nothing here reveals private comments or low ratings.
async function growth(db: D1Database, id: number) {
  const me = (await payTeachers(db)).filter((t) => t.id === id);
  if (!me.length) return fail("Not found.", 404);
  const [num, list, prof, notes] = await Promise.all([numbers(db, me), feedback(db, id), db.prepare("SELECT photo_key, gender, subjects, country, video, experience_years FROM teacher_profiles WHERE teacher_id = ?").bind(id).first<Row>(),
    db.prepare("SELECT kind, text, created_at AS at FROM teacher_notes WHERE teacher_id = ? ORDER BY id DESC LIMIT 20").bind(id).all<Row>()]);
  const n = num.get(id)!, pct = n.seen ? Math.round(n.onTime / n.seen * 100) : 0;
  return json({ name: me[0].name, photo: photoUrl(id, prof?.photo_key), gender: prof?.gender || "", subjects: parse(prof?.subjects, []), country: prof?.country || "", video: prof?.video || "", experienceYears: Number(prof?.experience_years || 0), classes: n.classes, students: n.students,
    onTime: n.seen >= 10 && pct >= 80 ? pct : null, student: shown(stars(list, "student")), parent: shown(stars(list, "parent")), starsAfter: STARS_AFTER,
    reached: [...MILESTONES].reverse().find((x) => n.classes >= x) || 0, next: MILESTONES.find((x) => n.classes < x) || null,
    praise: praiseCounts(list), comments: list.filter((f) => f.share === 1 && f.text).slice(0, 20).map((f) => ({ from: f.kind === "parent" ? "A parent" : "A student", text: f.text, month: String(f.at).slice(0, 7) })),
    notes: notes.results.map((x) => ({ kind: x.kind, text: x.text, month: String(x.at).slice(0, 7) })) });
}

async function overview(db: D1Database) {
  const all = (await payTeachers(db)).filter((t) => !t.test), live = new Set((await db.prepare("SELECT id FROM teachers WHERE active = 1").all<{ id: number }>()).results.map((r) => r.id)), teachers = all.filter((t) => live.has(t.id));
  const [num, list, profs, notes] = await Promise.all([numbers(db, teachers), feedback(db), db.prepare("SELECT teacher_id AS t, photo_key AS k, gender FROM teacher_profiles").all<Row>(),
    db.prepare("SELECT id, teacher_id AS t, kind, text, created_at AS at FROM teacher_notes ORDER BY id DESC LIMIT 300").all<Row>()]);
  return json({ praise: PRAISE, starsAfter: STARS_AFTER, teachers: teachers.map((t) => {
    const mine = list.filter((f) => Number(f.t) === t.id), pr = profs.results.find((x) => Number(x.t) === t.id);
    return { id: t.id, name: t.name, isAdmin: t.isAdmin, photo: photoUrl(t.id, pr?.k), gender: pr?.gender || "", ...num.get(t.id), student: stars(mine, "student"), parent: stars(mine, "parent"),
      scores: Object.fromEntries(SCORES.map((k) => [k, avg(mine.map((f) => Number(f.scores[k])).filter((x) => x >= 1))])), praise: praiseCounts(mine),
      feedback: mine.slice(0, 100).map(({ t: _t, praise, ...f }) => ({ ...f, praise: praise.map((k) => PRAISE[k]) })), notes: notes.results.filter((x) => Number(x.t) === t.id) };
  }) });
}

// Which of the child's teachers are due for feedback: 10 more classes taken since the last form (or since the start).
async function parentForm(request: Request, env: Env, uid: number, method: string) {
  const db = env.DB, parent = await currentParent(request, env);
  if (!parent) return fail("Please log in.", 401, "login_required");
  if (!(await db.prepare("SELECT 1 AS x FROM parent_students ps JOIN users u ON u.id = ps.user_id AND u.active = 1 WHERE ps.parent_id = ? AND ps.user_id = ?").bind(parent.id, uid).first())) return fail("Not found.", 404);
  const people = await payTeachers(db), rows = (await db.prepare(`SELECT COALESCE(cs.teacher_id, ${ADMIN_T}) AS t, s.title, s.start_at AS startAt FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id AND cs.ignored = 0
      JOIN class_sessions s ON s.calendar_id = cs.calendar_id WHERE st.user_id = ?1 AND s.hidden = 0 AND s.gcal_status = 'confirmed' AND s.end_at <= ?2
        AND NOT EXISTS (SELECT 1 FROM class_attendance a WHERE a.session_id = s.id AND a.user_id = ?1 AND a.mark IN ('no_show','cancelled'))`).bind(uid, new Date().toISOString()).all<Row>()).results;
  const last = new Map((await db.prepare("SELECT teacher_id AS t, MAX(created_at) AS at FROM parent_feedback WHERE user_id = ? AND parent_id = ? GROUP BY teacher_id").bind(uid, parent.id).all<{ t: number; at: string }>()).results.map((r) => [r.t, r.at.replace(" ", "T") + "Z"]));
  const due = people.map((t) => ({ id: t.id, name: t.name, classes: rows.filter((r) => Number(r.t) === t.id && !isDemoTitle(r.title) && (t.isAdmin || String(r.startAt) >= t.since) && Date.parse(String(r.startAt)) > Date.parse(last.get(t.id) || "2000-01-01")).length })).filter((t) => t.classes >= PARENT_EVERY);
  if (method === "GET") return json({ due, praise: PRAISE });
  if (method !== "POST") return fail("Not found.", 404);
  const b = await readJson(request), t = due.find((x) => x.id === int(b.teacherId)), rating = Number(b.rating);
  if (!t) return fail("Thank you! Your feedback for this teacher is already in.", 409);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return fail("Tap the stars for an overall rating.");
  const s = (b.scores || {}) as Row, scores = Object.fromEntries(SCORES.map((k) => [k, Number(s[k])]).filter(([, v]) => Number.isInteger(v) && Number(v) >= 1 && Number(v) <= 5));
  await db.prepare("INSERT INTO parent_feedback (parent_id, user_id, teacher_id, rating, scores, praise, text, consent) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
    .bind(parent.id, uid, t.id, rating, JSON.stringify(scores), JSON.stringify(praiseList(b.praise)), text(b.text, 2000), b.consent === true ? 1 : 0).run();
  return json({ ok: true });
}

// The file's first bytes, so only a real JPG, PNG or WEBP is ever served from the public photo address.
export function imageType(b: Uint8Array): string {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "image/jpeg";
  if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return "image/png";
  const s = String.fromCharCode(...b.slice(0, 12)); return s.startsWith("RIFF") && s.slice(8) === "WEBP" ? "image/webp" : "";
}
async function picture(request: Request, env: Env, id: number, act: string) {
  const db = env.DB, old = (await db.prepare("SELECT photo_key AS k FROM teacher_profiles WHERE teacher_id = ?").bind(id).first<{ k: string }>())?.k || "";
  if (act === "avatar") {
    const g = (await readJson(request)).gender, gender = g === "m" || g === "f" ? g : "";
    await db.prepare("INSERT INTO teacher_profiles (teacher_id, gender) VALUES (?1, ?2) ON CONFLICT (teacher_id) DO UPDATE SET gender = ?2").bind(id, gender).run();
    return json({ ok: true });
  }
  let key = "";
  if (act === "photo") {
    const f = (await request.formData().catch(() => null))?.get("photo") as unknown;
    if (!(f instanceof File) || !f.size) return fail("Choose a photo.");
    if (f.size > PHOTO_MAX) return fail("The photo is too large (limit 2 MB).");
    const data = await f.arrayBuffer(), type = imageType(new Uint8Array(data));
    if (!type) return fail("Use a JPG, PNG or WEBP photo.");
    key = `uploads/${crypto.randomUUID()}`;
    await env.FILES.put(key, data, { httpMetadata: { contentType: type }, customMetadata: { name: "teacher-photo" } });
  }
  await db.prepare("INSERT INTO teacher_profiles (teacher_id, photo_key) VALUES (?1, ?2) ON CONFLICT (teacher_id) DO UPDATE SET photo_key = ?2").bind(id, key).run();
  if (old && old !== key) await env.FILES.delete(old).catch(() => {});
  return json({ ok: true, photo: photoUrl(id, key) });
}
