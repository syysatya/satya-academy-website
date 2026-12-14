// Before a class, a student can share a note and up to 3 worksheets (PDF or image) for the teacher.
// The teacher sees them on the class card; on the class board one click puts them on the board as pages.
//   POST /api/classprep/<sessionId>                       student: form { note, files (0–3), remove: JSON [index] }
//   GET  /api/classprep/<sessionId>                       { items: [{ userId, student, note, files: [{ i, name, type, added }] }] }
//   GET  /api/classprep/<sessionId>/file/<userId>/<i>     the file
//   POST /api/classprep/<sessionId>/added                 { userId, i }: mark a file as put on the board
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, storeUpload, text } from "./platform";
import { currentTeacher, TEACHES } from "./teachers";

type Row = Record<string, unknown>;
type PrepFile = { key: string; name: string; type: string; added: number };
const MAX_FILES = 3;

async function access(request: Request, env: Env, id: number) {
  const s = await env.DB.prepare("SELECT id, calendar_id, start_at, end_at, gcal_status FROM class_sessions WHERE id = ? AND hidden = 0 AND gcal_status <> 'removed'").bind(id).first<Row>();
  if (!s) return null;
  const user = await currentUser(request, env);
  if (user) {
    if (user.role === "admin") return { s, role: "teacher" as const, userId: 0 };
    const linked = await env.DB.prepare("SELECT 1 FROM calendar_students WHERE calendar_id = ? AND user_id = ?").bind(s.calendar_id, user.id).first();
    return linked ? { s, role: "student" as const, userId: user.id } : null;
  }
  const t = await currentTeacher(request, env);
  if (!t) return null;
  const mine = await env.DB.prepare(`SELECT 1 FROM calendar_sources cs WHERE cs.calendar_id = ?2 AND ${TEACHES}`).bind(t.id, s.calendar_id).first();
  return mine ? { s, role: "teacher" as const, userId: 0 } : null;
}

export async function handleClassPrep(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), m = url.pathname.match(/^\/api\/classprep\/(\d+)(?:\/(added)|\/file\/(\d+)\/(\d+))?$/);
  if (!m) return null;
  const method = request.method;
  if (method !== "GET") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  }
  try {
    const a = await access(request, env, Number(m[1]));
    if (!a) return fail("That class was not found.", 404);
    const sid = Number(m[1]);
    const load = async (uid: number) => {
      const r = await env.DB.prepare("SELECT note, files FROM class_prep WHERE session_id = ? AND user_id = ?").bind(sid, uid).first<{ note: string; files: string }>();
      return { note: r?.note || "", files: JSON.parse(r?.files || "[]") as PrepFile[] };
    };
    if (m[3]) { // a file
      const uid = Number(m[3]);
      if (a.role === "student" && uid !== a.userId) return fail("File not found.", 404);
      const f = (await load(uid)).files[Number(m[4])];
      const obj = f && (await env.FILES.get(f.key));
      if (!obj) return fail("File not found.", 404);
      return new Response(obj.body, { headers: { "Content-Type": f.type || "application/octet-stream", "Content-Disposition": `inline; filename="${f.name.replace(/["\\\r\n]/g, "")}"`, "Cache-Control": "private, no-store" } });
    }
    if (m[2]) { // put on the board
      if (method !== "POST") return fail("Not found.", 404);
      const b = await readJson(request), uid = a.role === "student" ? a.userId : Number(b.userId), cur = await load(uid), i = Number(b.i);
      if (!cur.files[i]) return fail("File not found.", 404);
      cur.files[i].added = 1;
      await env.DB.prepare("UPDATE class_prep SET files = ? WHERE session_id = ? AND user_id = ?").bind(JSON.stringify(cur.files), sid, uid).run();
      return json({ ok: true });
    }
    if (method === "GET") {
      const rows = (await env.DB.prepare(`SELECT p.user_id AS userId, u.display_name AS student, p.note, p.files FROM class_prep p JOIN users u ON u.id = p.user_id
        WHERE p.session_id = ?1 AND (?2 = 0 OR p.user_id = ?2) ORDER BY u.display_name`).bind(sid, a.role === "student" ? a.userId : 0).all<Row>()).results;
      return json({ items: rows.map((r) => ({ userId: r.userId, student: r.student, note: r.note,
        files: (JSON.parse(String(r.files)) as PrepFile[]).map((f, i) => ({ i, name: f.name, type: f.type, added: !!f.added })) })) });
    }
    if (method !== "POST" || a.role !== "student") return fail("Not found.", 404);
    if (String(a.s.gcal_status) !== "confirmed" || String(a.s.end_at) <= new Date().toISOString()) return fail("This class is over, so you can't change what you shared.");
    const form = await request.formData().catch(() => null);
    if (!form) return fail("Expected a form.");
    const cur = await load(a.userId);
    let remove: number[] = [];
    try { remove = (JSON.parse(String(form.get("remove") || "[]")) as unknown[]).map(Number); } catch { /* none */ }
    const gone = cur.files.filter((_, i) => remove.includes(i));
    const files = cur.files.filter((_, i) => !remove.includes(i));
    const uploads = form.getAll("files").filter((f): f is File => typeof f !== "string" && f.size > 0);
    if (files.length + uploads.length > MAX_FILES) return fail(`You can share up to ${MAX_FILES} files for a class.`);
    for (const f of uploads) {
      const up = await storeUpload(env, f);
      if (typeof up === "string") return fail(up);
      files.push({ key: up.key, name: up.name, type: f.type || (up.name.toLowerCase().endsWith(".pdf") ? "application/pdf" : "image/jpeg"), added: 0 });
    }
    const note = text(form.get("note"), 500);
    if (!note && !files.length) await env.DB.prepare("DELETE FROM class_prep WHERE session_id = ? AND user_id = ?").bind(sid, a.userId).run();
    else await env.DB.prepare(`INSERT INTO class_prep (session_id, user_id, note, files, updated_at) VALUES (?1, ?2, ?3, ?4, datetime('now'))
      ON CONFLICT (session_id, user_id) DO UPDATE SET note = ?3, files = ?4, updated_at = datetime('now'), seen_at = NULL`).bind(sid, a.userId, note, JSON.stringify(files)).run();
    for (const f of gone) await env.FILES.delete(f.key).catch(() => undefined);
    return json({ ok: true });
  } catch (error) {
    console.error("Class prep error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

// For the class lists: what was shared for these classes (names only).
export async function prepFor(db: D1Database, ids: number[], userId = 0): Promise<Map<number, { note: string; files: number; students: string[]; notes: string[]; seen: boolean }>> {
  const out = new Map<number, { note: string; files: number; students: string[]; notes: string[]; seen: boolean }>();
  for (let i = 0; i < ids.length; i += 90) {
    const part = ids.slice(i, i + 90);
    const rows = (await db.prepare(`SELECT p.session_id AS sid, p.note, p.files, p.seen_at, u.display_name AS name FROM class_prep p JOIN users u ON u.id = p.user_id
      WHERE p.session_id IN (${part.map(() => "?").join(",")}) ${userId ? "AND p.user_id = ?" : ""}`).bind(...part, ...(userId ? [userId] : [])).all<Row>().catch(() => ({ results: [] as Row[] }))).results;
    for (const r of rows) {
      const cur = out.get(Number(r.sid)) || { note: "", files: 0, students: [], notes: [], seen: true };
      if (!r.seen_at) cur.seen = false;
      cur.files += (JSON.parse(String(r.files)) as unknown[]).length; cur.students.push(String(r.name));
      if (r.note) cur.notes.push(`${r.name}: ${r.note}`); cur.note = String(r.note || cur.note);
      out.set(Number(r.sid), cur);
    }
  }
  return out;
}
