// Teaching profiles: what each teacher can teach.
//   GET  /api/teach/profile                 the teacher's own profile (live values + pending changes)
//   POST /api/teach/profile                 { name, country, subjects[], grades, curricula[], qualifications, experienceYears, languages[], bio, video }
//        Name, video, subjects, grades, curricula and qualifications wait for the admin's approval; the rest saves at once. The admin's own changes go live at once.
//   GET  /api/admin/teacher-profiles        every active teacher's profile, with pending changes (admin)
//   POST /api/admin/teacher-profiles/<id>   { approve: true|false, note }  (admin)
//   POST /api/admin/teacher-profiles/<id>/website { show: true|false }  on or off the public website (admin)
//   POST /api/admin/teacher-profiles/<id>/edit   the same fields as the teacher's form; goes live at once (admin)
//   GET  /api/teachers                      public: active teachers' approved profiles (Our teachers page)
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, text } from "./platform";
import { currentTeacher } from "./teachers";
import { MILESTONES, numbers, photoUrl } from "./teacher-feedback";
import { payTeachers } from "./pay";

type Row = Record<string, unknown>;
const APPROVE = ["name", "video", "subjects", "grades", "curricula", "qualifications"] as const;
const list = (v: unknown, n = 20) => (Array.isArray(v) ? v : String(v || "").split(","))
  .map((x) => text(x, 80)).filter(Boolean).slice(0, n);
const arr = (s: unknown) => { try { const a = JSON.parse(String(s || "[]")); return Array.isArray(a) ? a : []; } catch { return []; } };
const shape = (r: Row | null) => ({
  subjects: arr(r?.subjects), grades: String(r?.grades || ""), curricula: arr(r?.curricula), qualifications: String(r?.qualifications || ""),
  experienceYears: Number(r?.experience_years || 0), languages: arr(r?.languages), bio: String(r?.bio || ""), country: String(r?.country || ""), video: String(r?.video || ""),
});

// "100+ classes taught" on the public page: the last milestone reached, from 25. Counting reads many rows, so it is kept for an hour.
const taught = new WeakMap<D1Database, { at: number; by: Map<number, number> }>();
async function classesTaught(db: D1Database) {
  const was = taught.get(db); if (was && Date.now() - was.at < 3600000) return was.by;
  const by = new Map<number, number>();
  for (const [id, n] of await numbers(db, await payTeachers(db))) by.set(id, [...MILESTONES].reverse().find((m) => m >= 25 && n.classes >= m) || 0);
  taught.set(db, { at: Date.now(), by }); return by;
}
// A YouTube link in any of its usual forms -> the video's id. "" when empty, null when it isn't a YouTube video.
export function youtubeId(v: unknown): string | null {
  const s = text(v, 300); if (!s) return "";
  if (/^[\w-]{11}$/.test(s)) return s;
  const m = s.match(/^(?:https?:\/\/)?(?:www\.|m\.)?(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})(?![\w-])/i);
  return m ? m[1] : null;
}
const BAD_VIDEO = "Paste a YouTube link, for example https://youtu.be/…";
const fields = (b: Row) => ({ country: /^[a-z]{2}$/i.test(String(b.country || "")) ? String(b.country).toUpperCase() : "", video: youtubeId(b.video), subjects: list(b.subjects), grades: text(b.grades, 60), curricula: list(b.curricula, 10), qualifications: text(b.qualifications, 1500),
  experienceYears: Math.max(0, Math.min(60, Math.round(Number(b.experienceYears) || 0))), languages: list(b.languages, 10), bio: text(b.bio, 1500) });

export async function handleTeacherProfile(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method, db = env.DB;
  const mine = p === "/api/teach/profile", admin = p.startsWith("/api/admin/teacher-profiles"), pub = p === "/api/teachers";
  if (!mine && !admin && !pub) return null;
  if (method !== "GET") { const o = request.headers.get("Origin"); if (o && o !== url.origin) return fail("Origin not allowed.", 403); }

  if (pub) {
    if (method !== "GET") return fail("Not found.", 404);
    const rows = (await db.prepare(`SELECT t.id, t.display_name AS name, p.* FROM teachers t JOIN teacher_profiles p ON p.teacher_id = t.id
      WHERE t.active = 1 AND p.hidden = 0 AND (p.subjects <> '[]' OR p.bio <> '') AND COALESCE(t.username, '') NOT LIKE 'test\\_%' ESCAPE '\\' ORDER BY t.user_id IS NULL, t.display_name`).all<Row>()).results;
    const n = rows.length ? await classesTaught(db).catch(() => new Map<number, number>()) : new Map<number, number>();
    return new Response(JSON.stringify({ teachers: rows.map((r) => ({ id: r.id, name: r.name, classes: n.get(Number(r.id)) || 0, ...shape(r), photo: photoUrl(r.id, r.photo_key), gender: r.gender || "" })) }),
      { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=300" } });
  }

  if (admin) {
    const u = await currentUser(request, env);
    if (!u || u.role !== "admin") return fail("Admins only.", 403);
    if (p === "/api/admin/teacher-profiles" && method === "GET") {
      const rows = (await db.prepare(`SELECT t.id, t.display_name AS name, p.* FROM teachers t LEFT JOIN teacher_profiles p ON p.teacher_id = t.id
        WHERE t.active = 1 ORDER BY p.pending <> '' DESC, t.display_name`).all<Row>()).results;
      return json({ profiles: rows.map((r) => ({ id: r.id, name: r.name, ...shape(r), hidden: !!r.hidden, photo: photoUrl(r.id, r.photo_key), gender: r.gender || "", pending: r.pending ? JSON.parse(String(r.pending)) : null, pendingAt: r.pending_at || "" })) });
    }
    const w = p.match(/^\/api\/admin\/teacher-profiles\/(\d+)\/(website|edit)$/);
    if (w && method === "POST") {
      const id = Number(w[1]), b = await readJson(request);
      if (!(await db.prepare("SELECT 1 AS x FROM teachers WHERE id = ?").bind(id).first())) return fail("Teacher not found.", 404);
      if (w[2] === "website") await db.prepare("INSERT INTO teacher_profiles (teacher_id, hidden) VALUES (?1, ?2) ON CONFLICT (teacher_id) DO UPDATE SET hidden = ?2").bind(id, b.show === false ? 1 : 0).run();
      else { // a change the teacher sent for approval stays waiting
        const v = fields(b);
        if (v.video === null) return fail(BAD_VIDEO);
        await db.prepare(`INSERT INTO teacher_profiles (teacher_id, subjects, grades, curricula, qualifications, experience_years, languages, bio, country, video, updated_at) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, datetime('now'))
          ON CONFLICT (teacher_id) DO UPDATE SET subjects = ?2, grades = ?3, curricula = ?4, qualifications = ?5, experience_years = ?6, languages = ?7, bio = ?8, country = ?9, video = ?10, updated_at = datetime('now')`)
          .bind(id, JSON.stringify(v.subjects), v.grades, JSON.stringify(v.curricula), v.qualifications, v.experienceYears, JSON.stringify(v.languages), v.bio, v.country, v.video).run();
      }
      return json({ ok: true });
    }
    const m = p.match(/^\/api\/admin\/teacher-profiles\/(\d+)$/);
    if (!m || method !== "POST") return fail("Not found.", 404);
    const b = await readJson(request), r = await db.prepare("SELECT pending FROM teacher_profiles WHERE teacher_id = ?").bind(Number(m[1])).first<Row>();
    if (!r || !r.pending) return fail("Nothing is waiting for approval.", 404);
    if (b.approve === true) {
      const pd = JSON.parse(String(r.pending)) as Row;
      await db.prepare(`UPDATE teacher_profiles SET subjects = ?, grades = ?, curricula = ?, qualifications = ?, video = COALESCE(?, video), pending = '', pending_at = NULL, review_note = '', updated_at = datetime('now') WHERE teacher_id = ?`)
        .bind(JSON.stringify(pd.subjects || []), String(pd.grades || ""), JSON.stringify(pd.curricula || []), String(pd.qualifications || ""), typeof pd.video === "string" ? pd.video : null, Number(m[1])).run();
      if (pd.name) await db.prepare("UPDATE teachers SET display_name = ? WHERE id = ?").bind(String(pd.name), Number(m[1])).run();
    } else {
      await db.prepare("UPDATE teacher_profiles SET pending = '', pending_at = NULL, review_note = ? WHERE teacher_id = ?").bind(text(b.note, 500) || "Not approved.", Number(m[1])).run();
    }
    return json({ ok: true });
  }

  const t = await currentTeacher(request, env);
  if (!t) return fail("Please log in.", 401);
  const cur = await db.prepare("SELECT * FROM teacher_profiles WHERE teacher_id = ?").bind(t.id).first<Row>();
  if (method === "GET") return json({ profile: { name: t.display_name, ...shape(cur) }, pending: cur && cur.pending ? JSON.parse(String(cur.pending)) : null, pendingAt: cur?.pending_at || "", reviewNote: cur?.review_note || "", isAdmin: t.isAdmin });
  if (method !== "POST") return fail("Not found.", 404);
  const b = await readJson(request), live = { name: t.display_name, ...shape(cur) };
  const next = { ...fields(b), name: text(b.name, 80) || live.name };
  if (next.video === null) return fail(BAD_VIDEO);
  if (b.video === undefined) next.video = live.video; // a page opened before this field existed
  if (b.country === undefined) next.country = live.country;
  const changed = APPROVE.some((k) => JSON.stringify(next[k]) !== JSON.stringify(live[k]));
  const direct = t.isAdmin || !changed; // the admin approves their own changes
  const base = direct ? next : live;
  const pending = !direct ? JSON.stringify(Object.fromEntries(APPROVE.map((k) => [k, next[k]]))) : "";
  await db.prepare(`INSERT INTO teacher_profiles (teacher_id, subjects, grades, curricula, qualifications, experience_years, languages, bio, pending, country, video, pending_at, review_note, updated_at)
    VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, CASE WHEN ?9 = '' THEN NULL ELSE datetime('now') END, '', datetime('now'))
    ON CONFLICT (teacher_id) DO UPDATE SET subjects = ?2, grades = ?3, curricula = ?4, qualifications = ?5, experience_years = ?6, languages = ?7, bio = ?8, country = ?10, video = ?11,
      pending = ?9, pending_at = CASE WHEN ?9 = '' THEN NULL WHEN pending = ?9 THEN pending_at ELSE datetime('now') END,
      review_note = CASE WHEN ?9 = '' THEN review_note ELSE '' END, updated_at = datetime('now')`)
    .bind(t.id, JSON.stringify(base.subjects), base.grades, JSON.stringify(base.curricula), base.qualifications, next.experienceYears, JSON.stringify(next.languages), next.bio, pending, next.country, base.video).run();
  if (direct && next.name !== live.name) await db.prepare("UPDATE teachers SET display_name = ? WHERE id = ?").bind(next.name, t.id).run();
  return json({ ok: true, pending: !!pending });
}
