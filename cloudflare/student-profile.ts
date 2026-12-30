// The teacher's page for one student: goal, classes with glimpses, homework, quizzes and tests.
//   GET  /api/teach/students/<userId>        everything for the page
//   POST /api/teach/students/<userId>/goal   save the primary goal (JSON)
//   POST /api/teach/students/<userId>/mark       { assignmentId, score, feedback }
//   GET  /api/teach/students/<userId>/file/<assignmentId>?f=answer|sheet   the student's answer file or the worksheet
//   POST /api/teach/students/<userId>/plan       { courseId, units: [{ unitId, include, month, done }], extras: [{ title, month, done }] }
//   POST /api/teach/students/<userId>/homework   homework for this student only (form: courseId, title, instructions, dueDate, maxScore, file)
import { satInsights } from "./sat-mock";
import { topicHomeworkOf } from "./topic-homework";
import type { Env } from "./worker";
import { shapeLog } from "./classlog";
import { fail, json, readJson, EXCEL_TYPES, storeUpload, text } from "./platform";
import { notifyStudents } from "./notifications";
import { ownerOf } from "./homework";
import { TEACHES, type Teacher } from "./teachers";

type Row = Record<string, unknown>;
const STATUSES = ["on_track", "at_risk", "achieved"];

export async function studentProfile(request: Request, env: Env, t: Teacher, userId: number, action: string, method: string, extra = 0): Promise<Response> {
  const mine = await env.DB.prepare(`SELECT 1 FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id
    WHERE st.user_id = ?2 AND ${TEACHES} LIMIT 1`).bind(t.id, userId).first();
  if (!mine && !t.isAdmin) return fail("Not found.", 404); // the admin can open every student
  // The courses this teacher teaches this student (the course set on each class calendar). The admin sees every course.
  const myCourses = t.isAdmin ? null : new Set((await env.DB.prepare(`SELECT DISTINCT cs.course_id AS c FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id
    WHERE st.user_id = ?2 AND cs.course_id IS NOT NULL AND ${TEACHES}`).bind(t.id, userId).all<Row>().catch(() => ({ results: [] as Row[] }))).results.map((r) => Number(r.c)));
  const mayCourse = (cid: number) => !myCourses || myCourses.has(cid);
  // Homework of this student: whole-course homework in their courses, or their own. A teacher opens and marks only what they gave; the admin all.
  const hwRow = (aid: number) => env.DB.prepare(`SELECT a.max_score AS maxScore, a.title, a.file_key AS sheetKey, a.file_name AS sheetName, s.id AS subId, s.file_key AS answerKey, s.file_name AS answerName
    FROM assignments a JOIN enrollments e ON e.course_id = a.course_id AND e.user_id = ?1 LEFT JOIN submissions s ON s.assignment_id = a.id AND s.user_id = ?1
    WHERE a.id = ?2 AND (a.user_id IS NULL OR a.user_id = ?1) AND (?4 = 1 OR ${ownerOf("?1")} = ?3)`).bind(userId, aid, t.id, t.isAdmin ? 1 : 0).first<Row>();
  if (action === "file") {
    const r = await hwRow(extra), which = new URL(request.url).searchParams.get("f") === "sheet" ? "sheet" : "answer";
    const key = r ? String(r[which + "Key"] || "") : "";
    if (!key) return fail("File not found.", 404);
    const obj = await env.FILES.get(key);
    if (!obj) return fail("File not found.", 404);
    return new Response(obj.body, { headers: { "Content-Type": obj.httpMetadata?.contentType || "application/octet-stream", "Content-Disposition": `inline; filename="${String(r![which + "Name"] || "file").replace(/["\\\r\n]/g, "")}"`, "Cache-Control": "private, no-store" } });
  }
  if (action === "mark") {
    if (method !== "POST") return fail("Not found.", 404);
    const b = await readJson(request), r = await hwRow(Number(b.assignmentId));
    if (!r || !r.subId) return fail("The student has not handed this in yet.", 404);
    const score = Number(b.score), max = Number(r.maxScore);
    if (!Number.isInteger(score) || score < 0 || score > max) return fail(`Score must be a whole number from 0 to ${max}.`);
    await env.DB.prepare("UPDATE submissions SET score = ?, feedback = ?, graded_at = datetime('now') WHERE id = ?").bind(score, text(b.feedback, 3000), r.subId).run();
    await notifyStudents(env.DB, [userId], "homework", `Homework marked: ${r.title}`, `${score}/${max}`, "/portal#/homework");
    return json({ ok: true });
  }
  if (action === "report") { // a PTM progress report: the page sends the snapshot it shows; we keep it behind a long random link
    if (method !== "POST") return fail("Not found.", 404);
    const b = await readJson(request), from = text(b.from, 10), to = text(b.to, 10), data = b.data;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || from > to) return fail("Choose the report period.");
    const raw = JSON.stringify(data || {});
    if (raw.length > 60000) return fail("The report is too long.");
    const bytes = crypto.getRandomValues(new Uint8Array(18)), token = [...bytes].map((x) => x.toString(16).padStart(2, "0")).join("");
    await env.DB.prepare("INSERT INTO ptm_reports (token, user_id, teacher_id, period_from, period_to, data) VALUES (?, ?, ?, ?, ?, ?)").bind(token, userId, t.id, from, to, raw).run();
    return json({ ok: true, token }, 201);
  }
  if (action === "plan") {
    if (method === "DELETE") { // the student's teacher (or the admin) takes a learning plan off the student so a fresh one can be assigned
      const courseId = Number(new URL(request.url).searchParams.get("courseId")) || 0;
      if (!mayCourse(courseId)) return fail("You can change only the plan of the course you teach this student.", 403);
      const r = await env.DB.prepare("DELETE FROM student_plans WHERE user_id = ? AND course_id = ?").bind(userId, courseId).run();
      // Unlink the goal too, or saving the goal would quietly rebuild the removed plan.
      await env.DB.prepare("UPDATE student_goals SET plan_id = NULL WHERE user_id = ? AND course_id = ?").bind(userId, courseId).run().catch(() => null);
      return r.meta.changes ? json({ ok: true }) : fail("That learning plan was not found.", 404);
    }
    if (method !== "POST") return fail("Not found.", 404);
    const b = await readJson(request), courseId = Number(b.courseId), mon = (v: unknown) => (typeof v === "string" && /^\d{4}-\d{2}$/.test(v) ? v : "");
    if (!(await env.DB.prepare("SELECT 1 FROM enrollments WHERE user_id = ? AND course_id = ?").bind(userId, courseId).first())) return fail("Choose one of the student's courses.");
    if (!mayCourse(courseId)) return fail("You can change only the plan of the course you teach this student.", 403);
    const units = (Array.isArray(b.units) ? b.units : []).slice(0, 200).map((u: Row) => ({ unitId: Number(u.unitId) || 0, include: u.include !== false, month: mon(u.month), done: u.done === true }));
    const extras = (Array.isArray(b.extras) ? b.extras : []).slice(0, 100).map((x: Row) => ({ title: text(x.title, 200), month: mon(x.month), done: x.done === true })).filter((x: Row) => x.title);
    // The learning plan this student plan was started from (so a plan in use needs the admin's approval to delete).
    const tid = Number(b.templateId) || 0;
    const templateId = tid && (await env.DB.prepare("SELECT 1 FROM course_plan_templates WHERE id = ? AND course_id = ?").bind(tid, courseId).first()) ? tid : null;
    await env.DB.prepare(`INSERT INTO student_plans (user_id, course_id, units, extras, updated_by, updated_at, template_id) VALUES (?1, ?2, ?3, ?4, ?5, datetime('now'), ?6)
      ON CONFLICT (user_id, course_id) DO UPDATE SET units = ?3, extras = ?4, updated_by = ?5, updated_at = datetime('now'), template_id = COALESCE(?6, template_id)`)
      .bind(userId, courseId, JSON.stringify(units), JSON.stringify(extras), t.id, templateId).run();
    return json({ ok: true });
  }
  if (action === "homework") {
    if (method !== "POST") return fail("Not found.", 404);
    const form = await request.formData().catch(() => null);
    if (!form) return fail("Expected a form.");
    const f = (k: string, n: number) => text(form.get(k), n);
    const courseId = Number(form.get("courseId")), title = f("title", 140), due = f("dueDate", 10), maxScore = Math.round(Number(form.get("maxScore")) || 10);
    if (!title) return fail("Enter a homework title.");
    if (due && !/^\d{4}-\d{2}-\d{2}$/.test(due)) return fail("Use a valid due date.");
    if (maxScore < 1 || maxScore > 1000) return fail("Maximum score must be between 1 and 1000.");
    const enrolled = await env.DB.prepare("SELECT 1 FROM enrollments WHERE user_id = ? AND course_id = ?").bind(userId, courseId).first();
    if (!enrolled) return fail("Choose one of the student's courses.");
    let key = "", name = "";
    const file = form.get("file");
    if (file && typeof file !== "string" && file.size) {
      const up = await storeUpload(env, file, EXCEL_TYPES);
      if (typeof up === "string") return fail(up);
      key = up.key; name = up.name;
    }
    await env.DB.prepare("INSERT INTO assignments (course_id, user_id, title, instructions, file_key, file_name, due_date, max_score, teacher_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(courseId, userId, title, f("instructions", 10000), key, name, due, maxScore, t.id).run();
    await notifyStudents(env.DB, [userId], "homework", "New homework: " + title, due ? "Due " + due : "", "/portal#/homework");
    return json({ ok: true }, 201);
  }
  if (action === "goal") {
    if (method !== "POST") return fail("Not found.", 404);
    // The goal is one learning plan. A new plan (all units of the course) is saved to the shared plans once, by name;
    // the student is enrolled in the course and gets their own copy of the plan, timed up to the target date.
    const b = await readJson(request), g = (k: string, n: number) => text(b[k], n), db = env.DB;
    const status = g("status", 20) || "on_track", date = g("targetDate", 10), courseId = Number(b.courseId) || 0;
    if (!STATUSES.includes(status)) return fail("Choose a status.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return fail("Choose the target date to finish the plan.");
    const course = await db.prepare("SELECT id, title FROM courses WHERE id = ?").bind(courseId).first<Row>();
    if (!course) return fail("Choose a learning plan.");
    if (!mayCourse(courseId)) return fail("Choose the course you teach this student.", 403);
    if (myCourses) { const og = await db.prepare("SELECT course_id AS c FROM student_goals WHERE user_id = ?").bind(userId).first<Row>().catch(() => null);
      if (og && og.c != null && !myCourses.has(Number(og.c))) return fail("This student's main goal is set for another teacher's course. Ask the admin.", 403); }
    const units = (await db.prepare("SELECT id FROM course_units WHERE course_id = ? ORDER BY position, id").bind(courseId).all<Row>()).results.map((u) => Number(u.id));
    const month = (d: Date) => d.toISOString().slice(0, 7), today = new Date(), end = new Date(date + "T00:00:00Z");
    const weeksLeft = Math.max(1, Math.round((end.getTime() - today.getTime()) / (7 * 86400000)));
    let planId = Number(b.planId) || 0, tpl: Row | null = null;
    if (planId) tpl = await db.prepare("SELECT id, name, units, extras FROM course_plan_templates WHERE id = ? AND course_id = ?").bind(planId, courseId).first<Row>();
    else {
      const name = g("newPlanName", 160) || `${course.title} – All units`;
      tpl = await db.prepare("SELECT id, name, units, extras FROM course_plan_templates WHERE course_id = ? AND lower(name) = lower(?)").bind(courseId, name).first<Row>();
      if (!tpl) {
        const w = Math.max(1, Math.floor(weeksLeft / Math.max(1, units.length)));
        const r = await db.prepare("INSERT INTO course_plan_templates (course_id, name, units, extras, created_by) VALUES (?, ?, ?, '[]', ?)")
          .bind(courseId, name, JSON.stringify(units.map((unitId) => ({ unitId, weeks: w }))), t.id).run();
        tpl = { id: r.meta.last_row_id, name, units: JSON.stringify(units.map((unitId) => ({ unitId, weeks: w }))), extras: "[]" };
      }
    }
    if (!tpl) return fail("That learning plan was not found.");
    planId = Number(tpl.id);
    await db.prepare("INSERT OR IGNORE INTO enrollments (user_id, course_id) VALUES (?, ?)").bind(userId, courseId).run();
    // A different plan chosen in the goal replaces the student's copy; the same plan keeps their progress.
    const was = await db.prepare("SELECT plan_id AS p, course_id AS c FROM student_goals WHERE user_id = ?").bind(userId).first<Row>().catch(() => null);
    if (was && Number(was.c) === courseId && Number(was.p || 0) !== planId)
      await db.prepare("DELETE FROM student_plans WHERE user_id = ? AND course_id = ?").bind(userId, courseId).run();
    if (!(await db.prepare("SELECT 1 FROM student_plans WHERE user_id = ? AND course_id = ?").bind(userId, courseId).first())) {
      // Spread the plan's weeks evenly from this month to the target date.
      const tu = JSON.parse(String(tpl.units || "[]")) as { unitId: number; weeks: number }[], tx = JSON.parse(String(tpl.extras || "[]")) as { title: string; weeks: number }[];
      const total = tu.concat(tx as never[]).reduce((a, x) => a + (Number(x.weeks) || 1), 0) || 1, scale = weeksLeft / total;
      let wk = 0; const at = () => { const d = new Date(today.getTime() + wk * scale * 7 * 86400000); return month(d > end ? end : d); };
      const pu = tu.map((u) => { const m = at(); wk += Number(u.weeks) || 1; return { unitId: u.unitId, include: true, month: m, done: false }; })
        .concat(units.filter((id) => !tu.some((u) => u.unitId === id)).map((unitId) => ({ unitId, include: false, month: "", done: false })));
      const px = tx.map((x) => { const m = at(); wk += Number(x.weeks) || 1; return { title: x.title, month: m, done: false }; });
      await db.prepare("INSERT INTO student_plans (user_id, course_id, units, extras, updated_by, updated_at) VALUES (?, ?, ?, ?, ?, datetime('now'))")
        .bind(userId, courseId, JSON.stringify(pu), JSON.stringify(px), t.id).run();
    }
    const title = String(course.title), type = /\bSAT\b/i.test(title) ? "sat" : /\bAP\b/.test(title) ? "ap" : "school";
    const confirmed = b.parentsConfirmed === true || b.parentsConfirmed === "on";
    const prev = await db.prepare("SELECT parents_confirmed_at AS at FROM student_goals WHERE user_id = ?").bind(userId).first<Row>().catch(() => null);
    const confAt = confirmed ? String((prev && prev.at) || "") || new Date().toISOString().slice(0, 16).replace("T", " ") : "";
    await db.prepare(`INSERT INTO student_goals (user_id, goal_type, course_name, curriculum, target, target_date, status, parent_note, updated_by, updated_at, share_parents,
        course_id, plan_id, grade, school, parents_confirmed_at, parents_confirmed_by)
      VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, datetime('now'), ?10, ?11, ?12, ?13, ?14, ?15, ?16) ON CONFLICT (user_id) DO UPDATE SET goal_type = ?2, course_name = ?3, curriculum = ?4,
      target = ?5, target_date = ?6, status = ?7, parent_note = ?8, updated_by = ?9, updated_at = datetime('now'), share_parents = ?10,
      course_id = ?11, plan_id = ?12, grade = ?13, school = ?14, parents_confirmed_at = ?15, parents_confirmed_by = ?16`)
      .bind(userId, type, title, g("curriculum", 200) || "Common Core (US)", String(tpl.name), date, status, g("parentNote", 2000), t.id,
        b.shareParents === true || b.shareParents === "on" ? 1 : 0, courseId, planId, g("grade", 40), g("school", 200), confAt, confirmed ? g("confirmedBy", 200) : "").run();
    return json({ ok: true });
  }
  if (method !== "GET") return fail("Not found.", 404);
  const now = new Date().toISOString(), from = new Date(Date.now() - 365 * 86400000).toISOString();
  const graded = new Set((await env.DB.prepare("SELECT course_id AS id FROM course_grading").all<Row>().catch(() => ({ results: [] as Row[] }))).results.map((r) => Number(r.id))); // courses with grades and labs (course-work.ts)
  let [student, cals, goalRow, classes, homework, quizzes, courses, enrolled] = await Promise.all([
    env.DB.prepare("SELECT id, display_name AS name, username, time_zone AS timeZone FROM users WHERE id = ?").bind(userId).first<Row>(),
    env.DB.prepare(`SELECT cs.name FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id WHERE st.user_id = ?2 AND ${TEACHES}`).bind(t.id, userId).all<Row>(),
    env.DB.prepare("SELECT * FROM student_goals WHERE user_id = ?").bind(userId).first<Row>().catch(() => null),
    env.DB.prepare(`SELECT s.id, s.title, s.start_at AS startAt, s.gcal_status AS gcal, cs.name AS calendar, a.mark,
        EXISTS (SELECT 1 FROM class_boards b WHERE b.session_id = s.id) AS hasBoard, l.*
      FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id AND cs.ignored = 0
      JOIN class_sessions s ON s.calendar_id = st.calendar_id AND s.hidden = 0 AND s.gcal_status IN ('confirmed', 'cancelled') AND s.start_at >= ?3 AND s.end_at <= ?4
      LEFT JOIN class_attendance a ON a.session_id = s.id AND a.user_id = st.user_id
      LEFT JOIN class_logs l ON l.session_id = s.id
      WHERE st.user_id = ?2 AND ${TEACHES} ORDER BY s.start_at DESC LIMIT 300`).bind(t.id, userId, from, now).all<Row>(),
    env.DB.prepare(`SELECT a.id, a.course_id AS courseId, a.title, a.due_date AS due, a.max_score AS maxScore, c.title AS course, a.file_key <> '' AS hasSheet, s.submitted_at AS submittedAt, s.score, s.graded_at AS gradedAt,
        s.text_answer AS answer, s.file_key <> '' AS hasAnswer, s.feedback, ${ownerOf("e.user_id")} AS teacherId
      FROM enrollments e JOIN assignments a ON a.course_id = e.course_id JOIN courses c ON c.id = a.course_id
      LEFT JOIN submissions s ON s.assignment_id = a.id AND s.user_id = e.user_id WHERE e.user_id = ?1 AND a.user_id = ?1 ORDER BY COALESCE(NULLIF(a.due_date, ''), a.created_at) DESC LIMIT 100`).bind(userId).all<Row>(),
    env.DB.prepare(`SELECT q.id, q.course_id AS courseId, q.title, q.mode, COALESCE(json_extract(q.settings, '$.testKind'), '') AS testKind, q.status, q.score, q.max_score AS maxScore, q.submitted_at AS submittedAt, q.created_at AS createdAt, c.title AS course,
        (q.created_by IS NOT NULL AND q.created_by <> q.user_id) AS assigned
      FROM bank_quizzes q JOIN courses c ON c.id = q.course_id WHERE q.user_id = ? ORDER BY q.created_at DESC LIMIT 100`).bind(userId).all<Row>(),
    env.DB.prepare("SELECT title FROM courses ORDER BY title").all<Row>(),
    env.DB.prepare("SELECT c.id, c.title FROM enrollments e JOIN courses c ON c.id = e.course_id WHERE e.user_id = ? ORDER BY c.title").bind(userId).all<Row>(),
  ]);
  const reports = (await env.DB.prepare("SELECT token, period_from AS fromDate, period_to AS toDate, created_at AS createdAt FROM ptm_reports WHERE user_id = ? ORDER BY id DESC LIMIT 20").bind(userId).all<Row>().catch(() => ({ results: [] as Row[] }))).results;
  // Learning plans: the units and topics of each of the student's courses (the course's own plan), and this student's version.
  const [units, plans, focus] = await Promise.all([
    env.DB.prepare(`SELECT u.course_id AS courseId, u.id, u.title, (SELECT json_group_array(k.id) FROM bank_skills k WHERE k.unit_id = u.id) AS skills, (SELECT json_group_array(json_object('id', k.id, 'title', k.title)) FROM (SELECT id, title FROM bank_skills WHERE unit_id = u.id ORDER BY position, id) k) AS topics
      FROM course_units u WHERE u.course_id IN (SELECT course_id FROM enrollments WHERE user_id = ?) ORDER BY u.course_id, u.position, u.id`).bind(userId).all<Row>(),
    env.DB.prepare("SELECT course_id AS courseId, units, extras, updated_at AS updatedAt FROM student_plans WHERE user_id = ?").bind(userId).all<Row>().catch(() => ({ results: [] as Row[] })),
    // Areas to focus: topics answered correctly less than 70% of the time (at least 3 answers in the last 120 days).
    env.DB.prepare(`SELECT k.id, k.course_id AS courseId, k.title, c.title AS course, COUNT(*) AS n, SUM(a.is_correct) AS right FROM bank_answers a JOIN bank_questions q ON q.id = a.question_id
      JOIN bank_skills k ON k.id = q.skill_id JOIN courses c ON c.id = k.course_id WHERE a.user_id = ? AND a.created_at >= datetime('now', '-120 days')
      GROUP BY k.id HAVING COUNT(*) >= 3 AND SUM(a.is_correct) * 1.0 / COUNT(*) < 0.7 ORDER BY SUM(a.is_correct) * 1.0 / COUNT(*), COUNT(*) DESC LIMIT 10`).bind(userId).all<Row>(),
  ]);
  if (!student) return fail("Not found.", 404);
  // Topic names for the glimpses.
  const logs = classes.results.map((r) => (r.session_id ? shapeLog(r, true) : null));
  const ids = [...new Set(logs.flatMap((l) => (l ? (l.skillIds as number[]) : [])))], names = new Map<number, string>();
  for (let i = 0; i < ids.length; i += 90) {
    const part = ids.slice(i, i + 90);
    (await env.DB.prepare(`SELECT id, title FROM bank_skills WHERE id IN (${part.map(() => "?").join(",")})`).bind(...part).all<{ id: number; title: string }>()).results.forEach((k) => names.set(k.id, k.title));
  }
  // Other teachers see only their own course's plan, homework, quizzes and areas to focus.
  const own = (r: Row) => mayCourse(Number(r.courseId));
  const ownHw = (r: Row) => t.isAdmin || Number(r.teacherId) === t.id || (r.kind === "topic" && own(r)); // homework: the teacher who gave it, whatever course it is filed under
  const goalOther = !!(myCourses && goalRow && goalRow.course_id != null && !myCourses.has(Number(goalRow.course_id)));
  if (goalOther) goalRow = null;
  // Digital SAT Math: progress by domain, for teachers of that course (and the admin).
  const satRow = await satInsights(env.DB, userId).catch(() => null), sat = satRow && mayCourse(satRow.courseId) ? satRow : null;
  return json({
    sat, student, calendars: cals.results.map((c) => c.name), courses: courses.results.map((c) => c.title), enrolled: enrolled.results.filter((c) => mayCourse(Number(c.id))).map((c) => ({ ...c, courseWork: graded.has(Number(c.id)) })),
    goalOther, noCourse: !!myCourses && !myCourses.size,
    units: units.results.filter(own).map((u) => ({ ...u, skills: JSON.parse(String(u.skills || "[]")), topics: JSON.parse(String(u.topics || "[]")) })),
    plans: plans.results.filter(own).map((p) => ({ courseId: p.courseId, units: JSON.parse(String(p.units)), extras: JSON.parse(String(p.extras)), updatedAt: p.updatedAt })),
    focus: focus.results.filter(own).map((f) => ({ ...f, n: Number(f.n), right: Number(f.right) })), reports,
    goal: goalRow ? { goalType: goalRow.goal_type, courseName: goalRow.course_name, curriculum: goalRow.curriculum, target: goalRow.target, targetDate: goalRow.target_date,
      status: goalRow.status, parentNote: goalRow.parent_note, shareParents: goalRow.share_parents === 1, updatedAt: goalRow.updated_at,
      courseId: goalRow.course_id ?? null, planId: goalRow.plan_id ?? null, grade: goalRow.grade || "", school: goalRow.school || "",
      parentsConfirmedAt: goalRow.parents_confirmed_at || "", parentsConfirmedBy: goalRow.parents_confirmed_by || "" } : null,
    classes: classes.results.map((r, i) => {
      const l = logs[i];
      return { id: r.id, title: r.title, startAt: r.startAt, calendar: r.calendar, status: r.gcal === "cancelled" ? "cancelled" : r.mark === "no_show" ? "no_show" : "completed",
        hasBoard: r.hasBoard === 1, log: l ? { ...l, skills: (l.skillIds as number[]).map((k) => names.get(k)).filter(Boolean) } : null };
    }),
    homework: [...homework.results, ...(await topicHomeworkOf(env.DB, userId))].filter(ownHw).sort((a, b) => String(b.due || b.assignedAt || "").localeCompare(String(a.due || a.assignedAt || ""))), quizzes: quizzes.results.filter(own).map((q) => ({ ...q, assigned: q.assigned === 1 })),
  });
}

// Anyone with the link: GET /api/report/<token>  the saved report (for /report?t=<token>).
export async function handleReport(request: Request, env: Env): Promise<Response | null> {
  const m = new URL(request.url).pathname.match(/^\/api\/report\/([a-f0-9]{36})$/);
  if (!m) return null;
  if (request.method !== "GET") return fail("Not found.", 404);
  const r = await env.DB.prepare(`SELECT r.period_from AS fromDate, r.period_to AS toDate, r.data, r.created_at AS createdAt, COALESCE(t.display_name, '') AS teacher
    FROM ptm_reports r LEFT JOIN teachers t ON t.id = r.teacher_id WHERE r.token = ?`).bind(m[1]).first<Row>();
  if (!r) return fail("This report was not found.", 404);
  return new Response(JSON.stringify({ ...r, data: JSON.parse(String(r.data)) }), { headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" } });
}
