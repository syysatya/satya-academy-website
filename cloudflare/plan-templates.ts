// Course plans (templates) and the student's own "My course plan" page.
//   GET  /api/teach/plans               { courses: [{ id, title, units: [{ id, title }] }], plans: [...] }
//   POST /api/teach/plans               { id?, courseId, name, units: [{ unitId, weeks }], extras: [{ title, weeks }] }
//   POST /api/teach/plans/<id>/delete   (the author or the admin)
//   GET  /api/student/plan              the student's plans with topics covered and how well each topic is known
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, text } from "./platform";
import { currentTeacher } from "./teachers";

type Row = Record<string, unknown>;

export async function handlePlanTemplates(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  const mt = p.match(/^\/api\/teach\/plans(?:\/(\d+)\/delete)?$/);
  if (!mt && p !== "/api/student/plan") return null;
  if (method !== "GET") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  }
  try {
    if (p === "/api/student/plan") {
      const user = await currentUser(request, env);
      if (!user) return fail("Please log in.", 401, "login_required");
      return await studentPlan(env, user.id);
    }
    const t = await currentTeacher(request, env);
    if (!t) return fail("Please log in.", 401, "login_required");
    const db = env.DB;
    if (mt![1]) {
      if (method !== "POST") return fail("Not found.", 404);
      const row = await db.prepare("SELECT created_by FROM course_plan_templates WHERE id = ?").bind(Number(mt![1])).first<{ created_by: number | null }>();
      if (!row) return fail("Plan not found.", 404);
      if (!t.isAdmin && row.created_by !== t.id) return fail("Only the plan's author or the admin can delete it.", 403);
      await db.prepare("DELETE FROM course_plan_templates WHERE id = ?").bind(Number(mt![1])).run();
      return json({ ok: true });
    }
    if (method === "GET") {
      const [courses, units, plans] = await Promise.all([
        db.prepare("SELECT id, title FROM courses ORDER BY title").all<Row>(),
        db.prepare("SELECT id, course_id AS courseId, title FROM course_units ORDER BY course_id, position, id").all<Row>(),
        db.prepare(`SELECT p.id, p.course_id AS courseId, p.name, p.units, p.extras, p.created_by AS createdBy, COALESCE(t.display_name, '') AS author, p.updated_at AS updatedAt
          FROM course_plan_templates p LEFT JOIN teachers t ON t.id = p.created_by ORDER BY p.name`).all<Row>(),
      ]);
      return json({
        me: t.id, isAdmin: t.isAdmin,
        courses: courses.results.map((c) => ({ ...c, units: units.results.filter((u) => u.courseId === c.id).map((u) => ({ id: u.id, title: u.title })) })),
        plans: plans.results.map((x) => ({ ...x, units: JSON.parse(String(x.units)), extras: JSON.parse(String(x.extras)), canEdit: t.isAdmin || x.createdBy === t.id })),
      });
    }
    if (method !== "POST") return fail("Not found.", 404);
    const b = await readJson(request), id = Number(b.id) || 0, name = text(b.name, 120), courseId = Number(b.courseId);
    if (!name) return fail("Give the plan a name.");
    if (!(await db.prepare("SELECT 1 FROM courses WHERE id = ?").bind(courseId).first())) return fail("Choose a course.");
    const wk = (v: unknown) => Math.max(1, Math.min(52, Math.round(Number(v) || 4)));
    const units = (Array.isArray(b.units) ? b.units : []).slice(0, 200).map((u: Row) => ({ unitId: Number(u.unitId) || 0, weeks: wk(u.weeks) })).filter((u: Row) => u.unitId);
    const extras = (Array.isArray(b.extras) ? b.extras : []).slice(0, 100).map((x: Row) => ({ title: text(x.title, 200), weeks: wk(x.weeks) })).filter((x: Row) => x.title);
    if (!units.length && !extras.length) return fail("Add at least one unit or topic.");
    if (id) {
      const row = await db.prepare("SELECT created_by FROM course_plan_templates WHERE id = ?").bind(id).first<{ created_by: number | null }>();
      if (!row) return fail("Plan not found.", 404);
      if (!t.isAdmin && row.created_by !== t.id) return fail("Only the plan's author or the admin can change it.", 403);
      await db.prepare("UPDATE course_plan_templates SET course_id = ?, name = ?, units = ?, extras = ?, updated_at = datetime('now') WHERE id = ?")
        .bind(courseId, name, JSON.stringify(units), JSON.stringify(extras), id).run();
      return json({ ok: true, id });
    }
    const r = await db.prepare("INSERT INTO course_plan_templates (course_id, name, units, extras, created_by) VALUES (?, ?, ?, ?, ?)")
      .bind(courseId, name, JSON.stringify(units), JSON.stringify(extras), t.id).run();
    return json({ ok: true, id: r.meta.last_row_id }, 201);
  } catch (error) {
    console.error("Course plans error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

// My course plan: units in order with target months, topics done in class, and how well each topic is known
// (quiz answers in the last 180 days: Mastered 80%+, Needs improvement 50–79%, Weak under 50%, at least 3 answers).
export async function studentPlan(env: Env, userId: number) {
  const db = env.DB;
  const [plans, skills, covered, stats, unitRows] = await Promise.all([
    db.prepare(`SELECT p.course_id AS courseId, c.title AS course, p.units, p.extras FROM student_plans p JOIN courses c ON c.id = p.course_id WHERE p.user_id = ? ORDER BY c.title`).bind(userId).all<Row>(),
    db.prepare(`SELECT k.id, k.title, k.unit_id AS unitId, k.lesson_id AS lessonId, u.title AS unit FROM bank_skills k JOIN course_units u ON u.id = k.unit_id
      WHERE k.course_id IN (SELECT course_id FROM student_plans WHERE user_id = ?) ORDER BY u.position, k.position, k.id`).bind(userId).all<Row>(),
    db.prepare(`SELECT l.skill_ids, s.start_at AS at FROM class_logs l JOIN class_sessions s ON s.id = l.session_id JOIN calendar_students st ON st.calendar_id = s.calendar_id AND st.user_id = ?`).bind(userId).all<Row>(),
    db.prepare(`SELECT q.skill_id AS id, COUNT(*) AS n, SUM(a.is_correct) AS right FROM bank_answers a JOIN bank_questions q ON q.id = a.question_id
      WHERE a.user_id = ? AND a.created_at >= datetime('now', '-180 days') GROUP BY q.skill_id`).bind(userId).all<Row>(),
    db.prepare("SELECT id, title FROM course_units WHERE course_id IN (SELECT course_id FROM student_plans WHERE user_id = ?)").bind(userId).all<Row>(),
  ]);
  const unitTitle = new Map(unitRows.results.map((u) => [Number(u.id), String(u.title)]));
  const doneAt = new Map<number, string>();
  for (const r of covered.results) for (const id of JSON.parse(String(r.skill_ids || "[]")) as number[]) if (!doneAt.has(id) || String(r.at) < doneAt.get(id)!) doneAt.set(id, String(r.at));
  const level = new Map(stats.results.map((s) => [Number(s.id), { n: Number(s.n), right: Number(s.right) }]));
  return json({
    plans: plans.results.map((p) => ({
      courseId: p.courseId, course: p.course, extras: JSON.parse(String(p.extras)),
      units: (JSON.parse(String(p.units)) as Row[]).filter((u) => u.include).map((u) => ({
        unitId: u.unitId, month: u.month, done: u.done,
        title: unitTitle.get(Number(u.unitId)) || "",
        topics: skills.results.filter((k) => k.unitId === u.unitId).map((k) => ({ id: k.id, title: k.title, lessonId: k.lessonId || null, doneAt: doneAt.get(Number(k.id)) || "", ...(level.get(Number(k.id)) || {}) })),
      })),
    })),
  });
}
