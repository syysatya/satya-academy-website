// Student Notebook (OneNote-style): every saved class board of a student becomes a page, filed under the
// Learning Plan unit that the class log says was taught (first ticked topic → its unit); no unit → "Unsorted".
//   GET /api/notebook[?student=<id>][&session=<class id>]
//     teacher/admin: any student they teach (?session picks that class's student); student: themself.
//   → { student, students?, sections: [{ key, course, unit, no, pages: [{ id, s?, date, title, tag, homework, logged }] }] }
import type { Env } from "./worker";
import { currentUser, fail, json, storeUpload, text } from "./platform";
import { currentTeacher, teacherCourses, TEACHES } from "./teachers";

type Row = Record<string, unknown>;

export async function handleNotebook(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname.startsWith("/api/notebook/")) return notebookFiles(request, env, url);
  if (url.pathname !== "/api/notebook") return null;
  if (request.method !== "GET") return fail("Not found.", 404);
  const db = env.DB;
  const t = await currentTeacher(request, env);
  let sid = 0, students: Row[] | undefined;
  if (t) {
    const own = t.isAdmin ? "?1 > 0" : TEACHES;
    students = (await db.prepare(`SELECT DISTINCT u.id, u.display_name AS name FROM calendar_students st JOIN users u ON u.id = st.user_id
      JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id WHERE ${own} AND cs.ignored = 0 ORDER BY u.display_name COLLATE NOCASE`).bind(t.id).all<Row>()).results;
    const session = Number(url.searchParams.get("session")) || 0;
    sid = Number(url.searchParams.get("student")) || 0;
    if (!sid && session) sid = Number((await db.prepare("SELECT st.user_id AS id FROM class_sessions s JOIN calendar_students st ON st.calendar_id = s.calendar_id WHERE s.id = ? ORDER BY st.user_id LIMIT 1").bind(session).first<Row>())?.id || 0);
    if (sid && !students.some((s) => Number(s.id) === sid)) return fail("That student isn't one of yours.", 403);
    if (!sid) return json({ student: null, students, sections: [] });
  } else {
    const u = await currentUser(request, env);
    if (!u || u.role !== "student") return fail("Please log in.", 401, "login_required");
    sid = u.id;
  }
  const who = await db.prepare("SELECT id, display_name AS name FROM users WHERE id = ?").bind(sid).first<Row>();
  if (!who) return fail("Student not found.", 404);

  // Teachers who aren't the admin see only the classes they teach for this student.
  const mine = t && !t.isAdmin ? ` AND ${TEACHES.replace(/\?1/g, "?2")}` : "";
  const rows = (await db.prepare(`SELECT s.id, s.title, s.start_at AS startAt, cs.name AS cal, l.kind, l.topics, l.skill_ids AS skills, l.homework,
      (SELECT COUNT(*) FROM calendar_students x WHERE x.calendar_id = s.calendar_id) AS n
    , (SELECT 1 FROM class_boards b WHERE b.session_id = s.id) AS board, l.notes_name AS notesName, (l.notes_key <> '') AS notes
    FROM class_sessions s JOIN calendar_sources cs ON cs.calendar_id = s.calendar_id
    JOIN calendar_students st ON st.calendar_id = s.calendar_id AND st.user_id = ?1 LEFT JOIN class_logs l ON l.session_id = s.id
    WHERE s.start_at <= datetime('now', '+1 day') AND s.gcal_status <> 'removed'${mine}
      AND (EXISTS (SELECT 1 FROM class_boards b WHERE b.session_id = s.id) OR COALESCE(l.notes_key, '') <> '') ORDER BY s.start_at DESC LIMIT 400`)
    .bind(...(mine ? [sid, t!.id] : [sid])).all<Row>()).results; // D1 refuses a value the query doesn't use

  // Topics ticked in each class log → their unit and course.
  const first = new Map<number, number>(); const allSkills = new Set<number>();
  for (const r of rows) { let ids: number[] = []; try { ids = (JSON.parse(String(r.skills || "[]")) as unknown[]).map(Number).filter(Boolean); } catch { /* none */ }
    if (ids.length) { first.set(Number(r.id), ids[0]); ids.slice(0, 20).forEach((i) => allSkills.add(i)); } }
  const sk = new Map<number, Row>();
  const skList = [...allSkills].slice(0, 300);
  for (let i = 0; i < skList.length; i += 90) { const part = skList.slice(i, i + 90);
    (await db.prepare(`SELECT id, title, unit_id AS unit, course_id AS course FROM bank_skills WHERE id IN (${part.map(() => "?").join(",")})`).bind(...part).all<Row>()).results.forEach((r) => sk.set(Number(r.id), r)); }

  // Units to show: the student's Learning Plan units, plus any unit a class was filed under.
  const plans = (await db.prepare("SELECT course_id AS course, units FROM student_plans WHERE user_id = ?").bind(sid).all<Row>().catch(() => ({ results: [] as Row[] }))).results;
  const own = t ? await teacherCourses(env, t) : null, may = (c: unknown) => !own || !!own.get(sid)?.has(Number(c)); // a teacher sees only their own course's units and notes
  const unitIds = new Set<number>();
  for (const p of plans) { if (!may(p.course)) continue; try { (JSON.parse(String(p.units || "[]")) as Row[]).forEach((u) => { if (u.include !== false && Number(u.unitId)) unitIds.add(Number(u.unitId)); }); } catch { /* bad plan */ } }
  for (const s of sk.values()) if (Number(s.unit)) unitIds.add(Number(s.unit));
  const files = (await db.prepare(`SELECT f.id, f.unit_id AS unit, f.title, f.created_at AS at, f.teacher_id AS teacher, u.course_id AS course FROM notebook_files f LEFT JOIN course_units u ON u.id = f.unit_id
    WHERE f.user_id = ? ORDER BY f.created_at DESC LIMIT 500`).bind(sid).all<Row>()
    .catch(() => ({ results: [] as Row[] }))).results.filter((f) => !own || Number(f.teacher) === t!.id || (f.course != null && may(f.course)));
  for (const f of files) if (Number(f.unit)) unitIds.add(Number(f.unit));
  const units = new Map<number, Row>(); const uList = [...unitIds].slice(0, 300);
  for (let i = 0; i < uList.length; i += 90) { const part = uList.slice(i, i + 90);
    (await db.prepare(`SELECT u.id, u.title, u.position, u.course_id AS course, c.title AS courseTitle FROM course_units u JOIN courses c ON c.id = u.course_id WHERE u.id IN (${part.map(() => "?").join(",")})`)
      .bind(...part).all<Row>()).results.forEach((r) => units.set(Number(r.id), r)); }

  const sections = new Map<string, Row & { pages: Row[] }>();
  [...units.values()].sort((a, b) => String(a.courseTitle).localeCompare(String(b.courseTitle)) || Number(a.position) - Number(b.position))
    .forEach((u) => sections.set("u" + u.id, { key: "u" + u.id, course: u.courseTitle, unit: u.title, no: Number(u.position) + 1, pages: [] }));
  for (const r of rows) {
    const s = sk.get(first.get(Number(r.id)) || 0), unit = s && Number(s.unit) ? units.get(Number(s.unit)) : null;
    const key = unit ? "u" + unit.id : "none";
    if (!sections.has(key)) sections.set(key, { key, course: "", unit: "Unsorted", no: 0, pages: [] });
    let ids: number[] = []; try { ids = JSON.parse(String(r.skills || "[]")); } catch { /* none */ }
    const named = ids.slice(0, 3).map((i) => sk.get(Number(i))?.title).filter(Boolean).join(", ");
    const kind = String(r.kind || "");
    sections.get(key)!.pages.push({ id: r.id, s: Number(r.n) > 1 ? sid : undefined, date: r.startAt, title: String(r.topics || named || r.title || r.cal || "Class").slice(0, 140),
      board: !!r.board, notes: !!r.notes, notesName: r.notesName || "",
      tag: kind === "test" ? "TEST" : kind === "ptm" ? "PTM" : kind === "homework" ? "HOMEWORK" : kind === "doubts" ? "DOUBTS" : "CLASS", homework: String(r.homework || "").slice(0, 200), logged: !!kind });
  }
  for (const f of files) {
    const unit = Number(f.unit) ? units.get(Number(f.unit)) : null, key = unit ? "u" + unit.id : "none";
    if (!sections.has(key)) sections.set(key, { key, course: "", unit: "Unsorted", no: 0, pages: [] });
    sections.get(key)!.pages.push({ file: f.id, date: f.at, title: f.title, tag: "PDF", homework: "", logged: true });
  }
  for (const sec of sections.values()) sec.pages.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const out = [...sections.values()].sort((a, b) => (a.key === "none" ? 1 : 0) - (b.key === "none" ? 1 : 0));
  return json({ student: { id: who.id, name: who.name }, students, staff: !!t, sections: out });
}

// Uploaded notebook PDFs.
//   POST /api/notebook/upload  form: student, unit (0 = Unsorted), title?, file (PDF)   teacher/admin of that student
//   GET  /api/notebook/file/<id>                                                       that teacher/admin, or the student
//   POST /api/notebook/file/<id>/delete                                                teacher/admin of that student
async function teachesStudent(env: Env, t: { id: number; isAdmin: boolean }, sid: number) {
  if (t.isAdmin) return true;
  return !!(await env.DB.prepare(`SELECT 1 FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id WHERE st.user_id = ?2 AND ${TEACHES} LIMIT 1`).bind(t.id, sid).first());
}
async function notebookFiles(request: Request, env: Env, url: URL): Promise<Response> {
  const p = url.pathname, db = env.DB, t = await currentTeacher(request, env);
  if (request.method === "POST") { const o = request.headers.get("Origin"); if (o && o !== url.origin) return fail("Origin not allowed.", 403); }
  if (p === "/api/notebook/upload" && request.method === "POST") {
    if (!t) return fail("Only teachers can add notes.", 403);
    const form = await request.formData(), file = form.get("file"), sid = Number(form.get("student")) || 0, unit = Number(form.get("unit")) || null;
    if (!(file instanceof File)) return fail("Choose a PDF.");
    if (!/\.pdf$/i.test(file.name)) return fail("Only PDF files can be added to the notebook.");
    if (!sid || !(await teachesStudent(env, t, sid))) return fail("That student isn't one of yours.", 403);
    if (unit && !(await db.prepare("SELECT 1 FROM course_units WHERE id = ?").bind(unit).first())) return fail("That unit no longer exists.");
    const st = await storeUpload(env, file); if (typeof st === "string") return fail(st);
    const title = text(form.get("title"), 140) || file.name.replace(/\.pdf$/i, "").slice(0, 140);
    const r = await db.prepare("INSERT INTO notebook_files (user_id, unit_id, title, file_key, size, teacher_id) VALUES (?, ?, ?, ?, ?, ?)").bind(sid, unit, title, st.key, file.size, t.id).run();
    return json({ ok: true, id: r.meta.last_row_id }, 201);
  }
  const m = p.match(/^\/api\/notebook\/file\/(\d+)(\/delete)?$/);
  if (!m) return fail("Not found.", 404);
  const row = await db.prepare("SELECT * FROM notebook_files WHERE id = ?").bind(Number(m[1])).first<Row>();
  if (!row) return fail("Not found.", 404);
  const sid = Number(row.user_id);
  let ok = !!t && (await teachesStudent(env, t, sid));
  if (ok && !t!.isAdmin && Number(row.teacher_id) !== t!.id) { // another person's notes: only those of the course this teacher teaches the student
    const c = row.unit_id ? (await db.prepare("SELECT course_id AS c FROM course_units WHERE id = ?").bind(row.unit_id).first<{ c: number }>())?.c : null;
    ok = c != null && !!(await teacherCourses(env, t!))?.get(sid)?.has(c);
  }
  if (!ok && !t && !m[2]) { const u = await currentUser(request, env); ok = !!u && u.id === sid; }
  if (!ok) return fail("Not found.", 404);
  if (m[2]) {
    if (request.method !== "POST" || !t) return fail("Not found.", 404);
    await db.prepare("DELETE FROM notebook_files WHERE id = ?").bind(row.id).run();
    await env.FILES.delete(String(row.file_key)).catch(() => undefined);
    return json({ ok: true });
  }
  const obj = await env.FILES.get(String(row.file_key));
  if (!obj) return fail("File not found.", 404);
  return new Response(obj.body, { headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${String(row.title).replace(/[^\w .-]/g, "_")}.pdf"`, "Cache-Control": "private, max-age=300", "X-Content-Type-Options": "nosniff" } });
}
