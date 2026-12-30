// Homework worksheet generator and quick homework.
//   GET  /api/teach/hw-students[?ids=1,2]   the teacher's students with grade and courses (for homework and worksheets)
//   GET  /api/teach/worksheets               the teacher's saved worksheets (admin: all)
//   POST /api/teach/worksheets               save { id?, studentId?, meta, items: [{ q, a }] } -> { id, token }
//   GET  /api/worksheet/<token>              the printable worksheet; the answer key only for its teacher or the admin (?key=1)
// The questions come from ChatGPT: the teacher copies the prompt the site makes, then pastes ChatGPT's answer back and checks the key.
import type { Env } from "./worker";
import { fail, json, readJson, text } from "./platform";
import { currentTeacher, TEACHES } from "./teachers";

type Row = Record<string, unknown>;
const parse = (s: unknown, d: unknown) => { try { return s ? JSON.parse(String(s)) : d; } catch { return d; } };

export async function handleWorksheets(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  const pub = p.match(/^\/api\/worksheet\/([0-9a-f]{24})$/);
  if (!pub && p !== "/api/teach/hw-students" && !p.startsWith("/api/teach/worksheets")) return null;
  if (method !== "GET") { const o = request.headers.get("Origin"); if (o && o !== url.origin) return fail("Origin not allowed.", 403); }
  try {
    const db = env.DB, t = await currentTeacher(request, env);
    if (pub) {
      const w = await db.prepare("SELECT * FROM worksheets WHERE token = ?").bind(pub[1]).first<Row>();
      if (!w) return fail("Worksheet not found.", 404);
      const items = parse(w.items, []) as { q: string; a: string }[];
      const key = url.searchParams.get("key") === "1" && !!t && (t.isAdmin || t.id === Number(w.teacher_id));
      return json({ meta: parse(w.meta, {}), items: items.map((x) => (key ? x : { q: x.q })), key });
    }
    if (!t) return fail("Please log in.", 401, "login_required");
    if (p === "/api/teach/hw-students") {
      const ids = (url.searchParams.get("ids") || "").split(",").map(Number).filter((n) => n > 0).slice(0, 50);
      const studs = (await db.prepare(`SELECT DISTINCT u.id, u.display_name AS name FROM calendar_students st JOIN users u ON u.id = st.user_id
          JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id WHERE (${TEACHES} OR ?2 = 1) ORDER BY u.display_name COLLATE NOCASE`).bind(t.id, t.isAdmin ? 1 : 0).all<Row>()).results
        .filter((s) => !ids.length || ids.includes(Number(s.id)));
      if (!studs.length) return json({ students: [] });
      const q = studs.map(() => "?").join(","), sid = studs.map((s) => s.id);
      const [courses, grades] = await Promise.all([
        db.prepare(`SELECT e.user_id AS uid, c.id, c.title FROM enrollments e JOIN courses c ON c.id = e.course_id WHERE e.user_id IN (${q})
          ORDER BY (c.published = 1 AND EXISTS (SELECT 1 FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id WHERE st.user_id = e.user_id AND cs.course_id = c.id AND ${TEACHES.replaceAll("?1", String(Number(t.id)))})) DESC, c.published DESC, c.title`).bind(...sid).all<Row>(),
        db.prepare(`SELECT user_id AS uid, MAX(grade) AS grade FROM student_goals WHERE user_id IN (${q}) GROUP BY user_id`).bind(...sid).all<Row>().catch(() => ({ results: [] as Row[] })),
      ]);
      return json({ students: studs.map((s) => ({ ...s, grade: (grades.results.find((g) => g.uid === s.id) || {}).grade || "",
        courses: courses.results.filter((c) => c.uid === s.id).map((c) => ({ id: c.id, title: c.title })) })) });
    }
    if (p === "/api/teach/worksheets" && method === "GET") {
      const r = await db.prepare(`SELECT id, token, student_id AS studentId, meta, updated_at AS updatedAt, json_array_length(items) AS n FROM worksheets
        WHERE teacher_id = ? OR ? = 1 ORDER BY updated_at DESC LIMIT 100`).bind(t.id, t.isAdmin ? 1 : 0).all<Row>();
      return json({ worksheets: r.results.map((w) => ({ ...w, meta: parse(w.meta, {}) })) });
    }
    const one = p.match(/^\/api\/teach\/worksheets\/(\d+)$/);
    if (one && method === "GET") {
      const w = await db.prepare("SELECT * FROM worksheets WHERE id = ? AND (teacher_id = ? OR ? = 1)").bind(Number(one[1]), t.id, t.isAdmin ? 1 : 0).first<Row>();
      if (!w) return fail("Worksheet not found.", 404);
      return json({ id: w.id, token: w.token, studentId: w.student_id, meta: parse(w.meta, {}), items: parse(w.items, []) });
    }
    if (p === "/api/teach/worksheets" && method === "POST") {
      const b = await readJson(request), m = (b.meta || {}) as Row;
      const meta = { subject: text(m.subject, 120), unit: text(m.unit, 200), lesson: text(m.lesson, 200), difficulty: text(m.difficulty, 20), studentName: text(m.studentName, 80), grade: text(m.grade, 40) };
      const items = (Array.isArray(b.items) ? b.items : []).slice(0, 60).map((x: Row) => ({ q: text(x.q, 3000), a: text(x.a, 2000) })).filter((x: { q: string }) => x.q);
      if (!items.length) return fail("Paste the questions from ChatGPT first.");
      const studentId = Number(b.studentId) || null, id = Number(b.id) || 0;
      if (id) {
        const r = await db.prepare("UPDATE worksheets SET meta = ?, items = ?, student_id = ?, updated_at = datetime('now') WHERE id = ? AND (teacher_id = ? OR ? = 1)")
          .bind(JSON.stringify(meta), JSON.stringify(items), studentId, id, t.id, t.isAdmin ? 1 : 0).run();
        if (!r.meta.changes) return fail("Worksheet not found.", 404);
        const w = await db.prepare("SELECT token FROM worksheets WHERE id = ?").bind(id).first<{ token: string }>();
        return json({ ok: true, id, token: w!.token });
      }
      const token = [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, "0")).join("");
      const r = await db.prepare("INSERT INTO worksheets (token, teacher_id, student_id, meta, items) VALUES (?, ?, ?, ?, ?)").bind(token, t.id, studentId, JSON.stringify(meta), JSON.stringify(items)).run();
      return json({ ok: true, id: r.meta.last_row_id, token }, 201);
    }
    return fail("Not found.", 404);
  } catch (error) {
    console.error("Worksheets error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}
