// My folders (teachers' materials) and Past class notes (saved class boards).
//   GET  /api/teach/library?folder=<id>[&teacher=<id> admin]   { path: [{id,name}], items: [{ id, kind, name, size, createdAt }], teachers? }
//   POST /api/teach/library/folder        { name, parent }
//   POST /api/teach/library/upload        form: file (PDF, PNG, JPG, WEBP, .md sheet; 25 MB), parent
//   POST /api/teach/library/<id>/rename   { name }        POST /api/teach/library/<id>/delete  (a folder must be empty)
//   GET  /api/teach/library/<id>/file     the file (owner or admin)
//   GET  /api/notes                       saved class boards: teacher → the classes they teach (admin: all); student → their own
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, storeUpload, text } from "./platform";
import { currentTeacher, TEACHES } from "./teachers";

type Row = Record<string, unknown>;

export async function handleLibrary(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method, db = env.DB;
  if (p === "/api/notes" && method === "GET") return notes(request, env);
  if (p.startsWith("/api/resources")) return resources(request, env);
  if (!p.startsWith("/api/teach/library")) return null;
  const t = await currentTeacher(request, env);
  if (!t) return fail("Please log in.", 401);
  if (method !== "GET") { const o = request.headers.get("Origin"); if (o && o !== url.origin) return fail("Origin not allowed.", 403); }
  const owner = async (id: number) => db.prepare("SELECT * FROM library_items WHERE id = ?").bind(id).first<Row>().then((r) => (r && (t.isAdmin || r.teacher_id === t.id) ? r : null));

  if (p === "/api/teach/library" && method === "GET") {
    const who = t.isAdmin && Number(url.searchParams.get("teacher")) ? Number(url.searchParams.get("teacher")) : t.id;
    const folder = Number(url.searchParams.get("folder")) || 0;
    const path: Row[] = [];
    for (let id = folder, i = 0; id && i < 20; i++) { const r = await db.prepare("SELECT id, name, parent_id FROM library_items WHERE id = ? AND teacher_id = ?").bind(id, who).first<Row>(); if (!r) break; path.unshift({ id: r.id, name: r.name }); id = Number(r.parent_id) || 0; }
    const items = (await db.prepare(`SELECT id, kind, name, size, created_at AS createdAt, shared, (SELECT COUNT(*) FROM library_items c WHERE c.parent_id = l.id) AS n
      FROM library_items l WHERE teacher_id = ?1 AND ((?2 = 0 AND parent_id IS NULL) OR parent_id = ?2) ORDER BY kind DESC, name COLLATE NOCASE`).bind(who, folder).all<Row>()).results;
    const teachers = t.isAdmin ? (await db.prepare("SELECT id, display_name AS name FROM teachers WHERE active = 1 ORDER BY display_name").all<Row>()).results : undefined;
    return json({ path, items, teacher: who, teachers });
  }
  if (p === "/api/teach/library/folder" && method === "POST") {
    const b = await readJson(request), name = text(b.name, 120), parent = Number(b.parent) || null;
    if (!name) return fail("Give the folder a name.");
    if (parent && !(await owner(parent))) return fail("Folder not found.", 404);
    const r = await db.prepare("INSERT INTO library_items (teacher_id, parent_id, kind, name) VALUES (?, ?, 'folder', ?)").bind(t.id, parent, name).run();
    return json({ ok: true, id: r.meta.last_row_id }, 201);
  }
  if (p === "/api/teach/library/upload" && method === "POST") {
    const form = await request.formData(), file = form.get("file"), parent = Number(form.get("parent")) || null;
    if (!(file instanceof File)) return fail("Choose a file to upload.");
    if (parent && !(await owner(parent))) return fail("Folder not found.", 404);
    const used = (await db.prepare("SELECT COALESCE(SUM(size), 0) AS s FROM library_items WHERE teacher_id = ?").bind(t.id).first<{ s: number }>())?.s || 0;
    if (used + file.size > 2e9) return fail("Your folders are full (2 GB). Delete some files first.");
    const st = await storeUpload(env, file, { md: "text/markdown; charset=utf-8" }); if (typeof st === "string") return fail(st); // .md = interactive sheet
    const r = await db.prepare("INSERT INTO library_items (teacher_id, parent_id, kind, name, file_key, size) VALUES (?, ?, 'file', ?, ?, ?)").bind(t.id, parent, st.name, st.key, file.size).run();
    return json({ ok: true, id: r.meta.last_row_id }, 201);
  }
  const m = p.match(/^\/api\/teach\/library\/(\d+)\/(rename|delete|file|share)$/);
  if (!m) return fail("Not found.", 404);
  const row = await owner(Number(m[1]));
  if (!row) return fail("Not found.", 404);
  if (m[2] === "file" && method === "GET") {
    const obj = row.kind === "file" ? await env.FILES.get(String(row.file_key)) : null;
    if (!obj) return fail("File not found.", 404);
    return new Response(obj.body, { headers: { "Content-Type": obj.httpMetadata?.contentType || "application/octet-stream", "Cache-Control": "private, max-age=300", "X-Content-Type-Options": "nosniff" } });
  }
  if (method !== "POST") return fail("Not found.", 404);
  if (m[2] === "share") { // share a folder (and all inside it) with this teacher's students, or stop sharing
    if (row.kind !== "folder") return fail("Share a folder.");
    const on = (await readJson(request)).shared === true;
    await db.prepare("UPDATE library_items SET shared = ? WHERE id = ?").bind(on ? 1 : 0, row.id).run(); return json({ ok: true, shared: on });
  }
  if (m[2] === "rename") {
    const name = text((await readJson(request)).name, 120); if (!name) return fail("Type a name.");
    await db.prepare("UPDATE library_items SET name = ? WHERE id = ?").bind(name, row.id).run(); return json({ ok: true });
  }
  if (row.kind === "folder" && (await db.prepare("SELECT 1 FROM library_items WHERE parent_id = ? LIMIT 1").bind(row.id).first())) return fail("Empty the folder first.");
  if (row.kind === "file" && row.file_key) await env.FILES.delete(String(row.file_key)).catch(() => {});
  await db.prepare("DELETE FROM library_items WHERE id = ?").bind(row.id).run();
  return json({ ok: true });
}

// Past class notes: every class that has a saved board, newest first, with its course (from the class calendar).
async function notes(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url), student = Number(url.searchParams.get("student")) || 0, session = Number(url.searchParams.get("session")) || 0, db = env.DB;
  // ?session=<class>: only the classes of that class's calendar (the same student or group).
  const same = session ? ` AND s.calendar_id = (SELECT calendar_id FROM class_sessions WHERE id = ${session})` : "";
  const cols = `s.id, s.title, s.start_at AS startAt, COALESCE(c.title, cs.name, '') AS course, b.updated_at AS savedAt`;
  const base = `FROM class_boards b CROSS JOIN class_sessions s ON s.id = b.session_id CROSS JOIN calendar_sources cs ON cs.calendar_id = s.calendar_id LEFT JOIN courses c ON 0`; // live site: no course per calendar yet (multi-course is on the test site); grouped by calendar name
  const t = await currentTeacher(request, env);
  if (t) {
    const own = t.isAdmin ? "?1 > 0" : TEACHES;
    const sq = " AND (?2 = 0 OR EXISTS (SELECT 1 FROM calendar_students x WHERE x.calendar_id = s.calendar_id AND x.user_id = ?2))";
    const rows = (await db.prepare(`SELECT ${cols}, (SELECT GROUP_CONCAT(u.display_name, ', ') FROM calendar_students st JOIN users u ON u.id = st.user_id WHERE st.calendar_id = s.calendar_id) AS students
      ${base} WHERE ${own}${sq}${same} AND s.start_at <= datetime('now', '+1 day') ORDER BY s.start_at DESC LIMIT 400`).bind(t.id, student).all<Row>()).results;
    return json({ notes: rows });
  }
  const u = await currentUser(request, env);
  if (!u || u.role !== "student") return fail("Please log in.", 401);
  const rows = (await db.prepare(`SELECT ${cols} ${base} JOIN calendar_students st ON st.calendar_id = s.calendar_id AND st.user_id = ?1
    WHERE s.start_at <= datetime('now', '+1 day')${same} ORDER BY s.start_at DESC LIMIT 400`).bind(u.id).all<Row>()).results;
  return json({ notes: rows });
}

// Resources (students): folders their own teachers shared, read-only.
//   GET /api/resources[?folder=<id>]   { path, items: [{ id, kind, name, size, teacher? }] }
//   GET /api/resources/<id>/file        a file inside a shared folder
async function resources(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url), db = env.DB;
  if (request.method !== "GET") return fail("Not found.", 404);
  const u = await currentUser(request, env);
  if (!u || u.role !== "student") return fail("Please log in.", 401);
  // The student's teachers: each class calendar's teacher (none set = the admin).
  const tids = new Set((await db.prepare(`SELECT DISTINCT COALESCE(cs.teacher_id, (SELECT id FROM teachers WHERE user_id IS NOT NULL ORDER BY id LIMIT 1)) AS t
    FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id WHERE st.user_id = ? AND cs.ignored = 0`).bind(u.id).all<Row>()).results.map((r) => Number(r.t)).filter(Boolean));
  // Visible: an item of one of these teachers inside (or being) a shared folder. Returns the path from the shared folder down.
  const visible = async (id: number) => {
    const path: Row[] = [];
    for (let at = id, i = 0; at && i < 25; i++) {
      const r = await db.prepare("SELECT id, kind, name, parent_id, teacher_id, shared, file_key FROM library_items WHERE id = ?").bind(at).first<Row>();
      if (!r || !tids.has(Number(r.teacher_id))) return null;
      path.unshift(r);
      if (r.shared === 1 && r.kind === "folder") return path;
      at = Number(r.parent_id) || 0;
    }
    return null;
  };
  const fm = url.pathname.match(/^\/api\/resources\/(\d+)\/file$/);
  if (fm) {
    const path = await visible(Number(fm[1])), row = path && path[path.length - 1];
    const obj = row && row.kind === "file" ? await env.FILES.get(String(row.file_key)) : null;
    if (!obj) return fail("File not found.", 404);
    return new Response(obj.body, { headers: { "Content-Type": obj.httpMetadata?.contentType || "application/octet-stream", "Cache-Control": "private, max-age=300", "X-Content-Type-Options": "nosniff" } });
  }
  if (url.pathname !== "/api/resources") return fail("Not found.", 404);
  if (!tids.size) return json({ path: [], items: [] });
  const folder = Number(url.searchParams.get("folder")) || 0, ids = [...tids], marks = ids.map(() => "?").join(",");
  if (!folder) { // the shared folders, by teacher
    const items = (await db.prepare(`SELECT l.id, l.kind, l.name, 0 AS size, t.display_name AS teacher FROM library_items l JOIN teachers t ON t.id = l.teacher_id
      WHERE l.shared = 1 AND l.kind = 'folder' AND l.teacher_id IN (${marks}) ORDER BY t.display_name, l.name COLLATE NOCASE`).bind(...ids).all<Row>()).results;
    return json({ path: [], items });
  }
  const path = await visible(folder);
  if (!path || path[path.length - 1].kind !== "folder") return fail("Folder not found.", 404);
  const items = (await db.prepare("SELECT id, kind, name, size FROM library_items WHERE parent_id = ? ORDER BY kind DESC, name COLLATE NOCASE").bind(folder).all<Row>()).results;
  return json({ path: path.map((r) => ({ id: r.id, name: r.name })), items });
}
