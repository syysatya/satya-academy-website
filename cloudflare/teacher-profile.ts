// Teaching profiles: what each teacher can teach.
//   GET  /api/teach/profile                 the teacher's own profile (live values + pending changes)
//   POST /api/teach/profile                 { subjects[], grades, curricula[], qualifications, experienceYears, languages[], bio }
//        Subjects, grades, curricula and qualifications wait for the admin's approval; the rest saves at once. The admin's own changes go live at once.
//   GET  /api/admin/teacher-profiles        every active teacher's profile, with pending changes (admin)
//   POST /api/admin/teacher-profiles/<id>   { approve: true|false, note }  (admin)
//   GET  /api/teachers                      public: active teachers' approved profiles (Our teachers page)
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, text } from "./platform";
import { currentTeacher } from "./teachers";
import { photoUrl } from "./teacher-feedback";

type Row = Record<string, unknown>;
const APPROVE = ["subjects", "grades", "curricula", "qualifications"] as const;
const list = (v: unknown, n = 20) => (Array.isArray(v) ? v : String(v || "").split(","))
  .map((x) => text(x, 80)).filter(Boolean).slice(0, n);
const arr = (s: unknown) => { try { const a = JSON.parse(String(s || "[]")); return Array.isArray(a) ? a : []; } catch { return []; } };
const shape = (r: Row | null) => ({
  subjects: arr(r?.subjects), grades: String(r?.grades || ""), curricula: arr(r?.curricula), qualifications: String(r?.qualifications || ""),
  experienceYears: Number(r?.experience_years || 0), languages: arr(r?.languages), bio: String(r?.bio || ""),
});

export async function handleTeacherProfile(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method, db = env.DB;
  const mine = p === "/api/teach/profile", admin = p.startsWith("/api/admin/teacher-profiles"), pub = p === "/api/teachers";
  if (!mine && !admin && !pub) return null;
  if (method !== "GET") { const o = request.headers.get("Origin"); if (o && o !== url.origin) return fail("Origin not allowed.", 403); }

  if (pub) {
    if (method !== "GET") return fail("Not found.", 404);
    const rows = (await db.prepare(`SELECT t.id, t.display_name AS name, p.* FROM teachers t JOIN teacher_profiles p ON p.teacher_id = t.id
      WHERE t.active = 1 AND (p.subjects <> '[]' OR p.bio <> '') ORDER BY t.user_id IS NULL, t.display_name`).all<Row>()).results;
    return new Response(JSON.stringify({ teachers: rows.map((r) => ({ id: r.id, name: r.name, ...shape(r), photo: photoUrl(r.id, r.photo_key), gender: r.gender || "" })) }),
      { headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=300" } });
  }

  if (admin) {
    const u = await currentUser(request, env);
    if (!u || u.role !== "admin") return fail("Admins only.", 403);
    if (p === "/api/admin/teacher-profiles" && method === "GET") {
      const rows = (await db.prepare(`SELECT t.id, t.display_name AS name, p.* FROM teachers t LEFT JOIN teacher_profiles p ON p.teacher_id = t.id
        WHERE t.active = 1 ORDER BY p.pending <> '' DESC, t.display_name`).all<Row>()).results;
      return json({ profiles: rows.map((r) => ({ id: r.id, name: r.name, ...shape(r), pending: r.pending ? JSON.parse(String(r.pending)) : null, pendingAt: r.pending_at || "" })) });
    }
    const m = p.match(/^\/api\/admin\/teacher-profiles\/(\d+)$/);
    if (!m || method !== "POST") return fail("Not found.", 404);
    const b = await readJson(request), r = await db.prepare("SELECT pending FROM teacher_profiles WHERE teacher_id = ?").bind(Number(m[1])).first<Row>();
    if (!r || !r.pending) return fail("Nothing is waiting for approval.", 404);
    if (b.approve === true) {
      const pd = JSON.parse(String(r.pending)) as Row;
      await db.prepare(`UPDATE teacher_profiles SET subjects = ?, grades = ?, curricula = ?, qualifications = ?, pending = '', pending_at = NULL, review_note = '', updated_at = datetime('now') WHERE teacher_id = ?`)
        .bind(JSON.stringify(pd.subjects || []), String(pd.grades || ""), JSON.stringify(pd.curricula || []), String(pd.qualifications || ""), Number(m[1])).run();
    } else {
      await db.prepare("UPDATE teacher_profiles SET pending = '', pending_at = NULL, review_note = ? WHERE teacher_id = ?").bind(text(b.note, 500) || "Not approved.", Number(m[1])).run();
    }
    return json({ ok: true });
  }

  const t = await currentTeacher(request, env);
  if (!t) return fail("Please log in.", 401);
  const cur = await db.prepare("SELECT * FROM teacher_profiles WHERE teacher_id = ?").bind(t.id).first<Row>();
  if (method === "GET") return json({ profile: shape(cur), pending: cur && cur.pending ? JSON.parse(String(cur.pending)) : null, pendingAt: cur?.pending_at || "", reviewNote: cur?.review_note || "", isAdmin: t.isAdmin });
  if (method !== "POST") return fail("Not found.", 404);
  const b = await readJson(request), live = shape(cur);
  const next = { subjects: list(b.subjects), grades: text(b.grades, 60), curricula: list(b.curricula, 10), qualifications: text(b.qualifications, 1500),
    experienceYears: Math.max(0, Math.min(60, Math.round(Number(b.experienceYears) || 0))), languages: list(b.languages, 10), bio: text(b.bio, 1500) };
  const changed = APPROVE.some((k) => JSON.stringify(next[k]) !== JSON.stringify(live[k]));
  const direct = t.isAdmin || !changed; // the admin approves their own changes
  const base = direct ? next : live;
  const pending = !direct ? JSON.stringify(Object.fromEntries(APPROVE.map((k) => [k, next[k]]))) : "";
  await db.prepare(`INSERT INTO teacher_profiles (teacher_id, subjects, grades, curricula, qualifications, experience_years, languages, bio, pending, pending_at, review_note, updated_at)
    VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, CASE WHEN ?9 = '' THEN NULL ELSE datetime('now') END, '', datetime('now'))
    ON CONFLICT (teacher_id) DO UPDATE SET subjects = ?2, grades = ?3, curricula = ?4, qualifications = ?5, experience_years = ?6, languages = ?7, bio = ?8,
      pending = ?9, pending_at = CASE WHEN ?9 = '' THEN NULL WHEN pending = ?9 THEN pending_at ELSE datetime('now') END,
      review_note = CASE WHEN ?9 = '' THEN review_note ELSE '' END, updated_at = datetime('now')`)
    .bind(t.id, JSON.stringify(base.subjects), base.grades, JSON.stringify(base.curricula), base.qualifications, next.experienceYears, JSON.stringify(next.languages), next.bio, pending).run();
  return json({ ok: true, pending: !!pending });
}
