// Learning plans (templates) and the student's own "My Learning Plan" page.
//   GET  /api/teach/plans               { courses: [{ id, title, units: [{ id, title }] }], plans: [...] }
//   POST /api/teach/plans               { id?, courseId, name, units: [{ unitId, weeks }], extras: [{ title, weeks }] }
//   POST /api/teach/plans/<id>/delete   { reason? } admin: deletes. Author: deletes a plan no student uses; a plan in use
//                                       gets a delete request for the admin instead (email to the admin)
//   POST /api/teach/plans/<id>/keep     admin rejects a delete request, or the author withdraws it
//   POST /api/teach/plans/import        { courseId | newCourse: { title, grade }, name, units: [{ title, weeks, topics: [title] }], dryRun? }
//                                       admin: adds missing units and topics to the course, then saves the plan (dryRun: counts only)
//                                       teacher: only reuses the course's units and topics; new units become the plan's own topics,
//                                       new topic names are left out (the course is shared, so only the admin may grow it)
//   POST /api/teach/plans/<id>/share    make (or return) the plan's share link token
//   GET  /api/plan/<token>              anyone with the link: the plan page (/plan?t=<token>)
//   GET  /api/student/plan              the student's plans with topics covered and how well each topic is known
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, text } from "./platform";
import { allCourses, currentTeacher, teacherCourses } from "./teachers";
import { teacherAlert } from "./notify";

type Row = Record<string, unknown>;

export async function handlePlanTemplates(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  const mt = p.match(/^\/api\/teach\/plans(?:\/(\d+)\/(delete|keep)|\/(import))?$/), ms = p.match(/^\/api\/teach\/plans\/(\d+)\/share$/), mp = p.match(/^\/api\/plan\/([A-Za-z0-9_-]{16,64})$/);
  if (mp) return method === "GET" ? await publicPlan(env.DB, mp[1]) : fail("Not found.", 404);
  if (!mt && !ms && p !== "/api/student/plan" && p !== "/api/teach/plans/topics") return null;
  if (method !== "GET") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  }
  if (p === "/api/teach/plans/topics") { // topics of every unit in one course, for viewing a plan in full
    if (!(await currentTeacher(request, env))) return fail("Please log in.", 401);
    const rows = (await env.DB.prepare("SELECT id, unit_id AS unitId, title FROM bank_skills WHERE course_id = ? ORDER BY position, id").bind(Number(url.searchParams.get("course")) || 0).all<Row>()).results;
    return json({ topics: rows });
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
    if (ms) {
      if (method !== "POST") return fail("Not found.", 404);
      const row = await db.prepare("SELECT share_token FROM course_plan_templates WHERE id = ?").bind(Number(ms[1])).first<{ share_token: string }>();
      if (!row) return fail("Plan not found.", 404);
      let tok = row.share_token;
      if (!tok) { tok = [...crypto.getRandomValues(new Uint8Array(18))].map((x) => x.toString(16).padStart(2, "0")).join(""); await db.prepare("UPDATE course_plan_templates SET share_token = ? WHERE id = ?").bind(tok, Number(ms[1])).run(); }
      return json({ token: tok });
    }
    if (mt![3]) {
      if (method !== "POST") return fail("Not found.", 404);
      // Importing a file is the admin's; a teacher may only build their own new course by hand (b.manual + b.newCourse).
      const body = await readJson(request);
      if (!t.isAdmin && !(body.manual === true && body.newCourse)) return fail("Importing plans is for the admin only.", 403);
      return await importPlan(db, t, body);
    }
    if (mt![1]) {
      if (method !== "POST") return fail("Not found.", 404);
      const pid = Number(mt![1]);
      const row = await db.prepare("SELECT p.name, p.created_by, p.delete_requested_at, c.title AS course FROM course_plan_templates p JOIN courses c ON c.id = p.course_id WHERE p.id = ?")
        .bind(pid).first<{ name: string; created_by: number | null; delete_requested_at: string; course: string }>();
      if (!row) return fail("Plan not found.", 404);
      const own = row.created_by === t.id;
      if (mt![2] === "keep") { // reject or withdraw a delete request
        if (!t.isAdmin && !own) return fail("Only the plan's author or the admin can do this.", 403);
        await db.prepare("UPDATE course_plan_templates SET delete_requested_by = NULL, delete_requested_at = '', delete_reason = '' WHERE id = ?").bind(pid).run();
        return json({ ok: true });
      }
      if (!t.isAdmin && !own) return fail("Only the plan's author or the admin can delete it.", 403);
      const used = Number((await db.prepare("SELECT COUNT(*) AS n FROM student_plans WHERE template_id = ?").bind(pid).first<{ n: number }>())?.n || 0);
      if (t.isAdmin || !used) {
        await db.batch([
          db.prepare("UPDATE student_plans SET template_id = NULL WHERE template_id = ?").bind(pid),
          db.prepare("DELETE FROM course_plan_templates WHERE id = ?").bind(pid),
        ]);
        return json({ ok: true, deleted: true });
      }
      // In use: the author asks the admin. Students' own plans never change either way.
      if (row.delete_requested_at) return json({ ok: true, requested: true });
      const reason = text((await readJson(request)).reason, 300);
      await db.prepare("UPDATE course_plan_templates SET delete_requested_by = ?, delete_requested_at = datetime('now'), delete_reason = ? WHERE id = ?").bind(t.id, reason, pid).run();
      await teacherAlert(env, `Learning plan delete request: ${row.name}`, [
        `${t.display_name} asked to delete the learning plan "${row.name}" (${row.course}).`,
        `${used} student plan(s) were started from it; they will not change.`,
        reason ? `Reason: ${reason}` : "",
        "Approve or keep it in Admin → Learning plans: https://satyaacademy.org/teacher",
      ]);
      return json({ ok: true, requested: true });
    }
    if (method === "GET") {
      const [courses, units, plans, usage] = await Promise.all([
        db.prepare("SELECT id, title FROM courses ORDER BY title").all<Row>(),
        db.prepare("SELECT id, course_id AS courseId, title FROM course_units ORDER BY course_id, position, id").all<Row>(),
        db.prepare(`SELECT p.id, p.course_id AS courseId, p.name, p.units, p.extras, p.created_by AS createdBy, p.share_token AS shareToken, COALESCE(t.display_name, '') AS author, p.updated_at AS updatedAt,
          p.delete_requested_at AS deleteRequestedAt, p.delete_reason AS deleteReason, COALESCE(r.display_name, '') AS deleteRequestedBy
          FROM course_plan_templates p LEFT JOIN teachers t ON t.id = p.created_by LEFT JOIN teachers r ON r.id = p.delete_requested_by ORDER BY p.name`).all<Row>(),
        db.prepare("SELECT template_id AS id, COUNT(*) AS n FROM student_plans WHERE template_id IS NOT NULL GROUP BY template_id").all<Row>(),
      ]);
      // A teacher sees only the courses they teach, and any course they made a plan for. The admin sees all.
      const mine = await teacherCourses(env, t), ok = mine && allCourses(mine);
      if (ok) {
        for (const x of plans.results) if (x.createdBy === t.id) ok.add(Number(x.courseId));
        courses.results = courses.results.filter((c) => ok.has(Number(c.id)));
        plans.results = plans.results.filter((x) => ok.has(Number(x.courseId)));
      }
      const usedBy = new Map(usage.results.map((u) => [Number(u.id), Number(u.n)]));
      return json({
        me: t.id, isAdmin: t.isAdmin,
        courses: courses.results.map((c) => ({ ...c, units: units.results.filter((u) => u.courseId === c.id).map((u) => ({ id: u.id, title: u.title })) })),
        plans: plans.results.map((x) => ({ ...x, units: JSON.parse(String(x.units)), extras: JSON.parse(String(x.extras)), canEdit: t.isAdmin || x.createdBy === t.id,
          usedBy: usedBy.get(Number(x.id)) || 0, deleteNeedsApproval: !t.isAdmin && (usedBy.get(Number(x.id)) || 0) > 0 })),
      });
    }
    if (method !== "POST") return fail("Not found.", 404);
    const b = await readJson(request), id = Number(b.id) || 0, name = text(b.name, 120), courseId = Number(b.courseId);
    if (!name) return fail("Give the plan a name.");
    if (!(await db.prepare("SELECT 1 FROM courses WHERE id = ?").bind(courseId).first())) return fail("Choose a course.");
    const wk = (v: unknown) => Math.max(1, Math.min(52, Math.round(Number(v) || 4)));
    const units = (Array.isArray(b.units) ? b.units : []).slice(0, 200).map((u: Row) => ({ unitId: Number(u.unitId) || 0, weeks: wk(u.weeks),
      ...(Number(u.classes) > 0 ? { classes: Math.min(500, Math.round(Number(u.classes))) } : {}),
      ...(Array.isArray(u.lessons) ? { lessons: (u.lessons as Row[]).slice(0, 150).map((x) => ({ title: text(x.title, 200), classes: Math.max(0, Math.min(200, Math.round(Number(x.classes) || 0))) })) } : {}) })).filter((u: Row) => u.unitId);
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
    console.error("Learning plans error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

// Import a plan made outside the site (e.g. a ChatGPT CSV). Units and topics are matched by name (case ignored);
// missing ones are added to the course so the plan, quiz builder and mastery all use them.
async function importPlan(db: Env["DB"], t: { id: number; isAdmin: boolean }, b: Row): Promise<Response> {
  const key = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
  const wk = (v: unknown) => Math.max(1, Math.min(52, Math.round(Number(v) || 4)));
  const name = text(b.name, 120), dryRun = b.dryRun === true;
  if (!name && !dryRun) return fail("Give the plan a name.");
  const seenU = new Set<string>();
  const units = (Array.isArray(b.units) ? b.units : []).slice(0, 200).map((u: Row) => {
    const seenT = new Set<string>();
    // Topics are titles, or { title, classes } when the teacher builds a course by hand (estimated classes per lesson).
    const cls = (v: unknown) => { const n = Math.round(Number(v) || 0); return n > 0 && n <= 200 ? n : 0; };
    const raw = (Array.isArray(u.topics) ? u.topics : []).map((x: unknown) => typeof x === "object" && x ? { title: text((x as Row).title, 200), classes: cls((x as Row).classes) } : { title: text(x, 200), classes: 0 });
    const kept = raw.filter((x: { title: string }) => x.title && !seenT.has(key(x.title)) && seenT.add(key(x.title))).slice(0, 150);
    const lessonClasses = kept.map((x: { classes: number }) => x.classes);
    const classes = cls(u.classes) || lessonClasses.reduce((a: number, n: number) => a + n, 0);
    return { title: text(u.title, 200), weeks: wk(u.weeks), tag: text(u.tag, 30), topics: kept.map((x: { title: string }) => x.title), classes, lessonClasses: lessonClasses.some(Boolean) ? lessonClasses : null };
  }).filter((u: { title: string }) => u.title && !seenU.has(key(u.title)) && seenU.add(key(u.title)));
  if (!units.length) return fail("The file has no units.");
  if (units.reduce((a: number, u: { topics: string[] }) => a + u.topics.length, 0) > 3000) return fail("Too many topics (3000 at most per plan).");
  // Course: an existing one, or (admin only) a new one by title.
  let courseId = Number(b.courseId) || 0, newCourse = "";
  const nc = (b.newCourse && typeof b.newCourse === "object" ? b.newCourse : null) as Row | null;
  if (nc) {
    const title = text(nc.title, 120); if (!title) return fail("Give the new course a title.");
    const found = await db.prepare("SELECT id FROM courses WHERE lower(title) = lower(?)").bind(title).first<{ id: number }>();
    if (found && !t.isAdmin) return fail(`A course called "${title}" already exists. Use "New plan" and choose it, or give your course another name.`, 409);
    if (found) courseId = found.id; else newCourse = title;
    if (!found && !dryRun) courseId = Number((await db.prepare("INSERT INTO courses (title, grade, published) VALUES (?, ?, 0)").bind(title, text(nc.grade, 40)).run()).meta.last_row_id);
  } else if (!(await db.prepare("SELECT 1 FROM courses WHERE id = ?").bind(courseId).first())) return fail("Choose a course.");
  const [uRows, kRows] = courseId ? await Promise.all([
    db.prepare("SELECT id, title, position FROM course_units WHERE course_id = ?").bind(courseId).all<Row>(),
    db.prepare("SELECT id, title, unit_id AS unitId FROM bank_skills WHERE course_id = ?").bind(courseId).all<Row>(),
  ]) : [{ results: [] as Row[] }, { results: [] as Row[] }];
  const uByKey = new Map(uRows.results.map((u) => [key(String(u.title)), Number(u.id)]));
  const kByKey = new Map(kRows.results.map((k) => [key(String(k.title)), k]));
  const newUnits = units.filter((u: { title: string }) => !uByKey.has(key(u.title))).length;
  const newTopics = units.reduce((a: number, u: { topics: string[] }) => a + u.topics.filter((x) => !kByKey.has(key(x))).length, 0);
  const grow = t.isAdmin || !!newCourse; // only the admin may add units and topics to a shared course; a teacher fills their own new course
  const summary = { units: units.length, topics: units.reduce((a: number, u: { topics: string[] }) => a + u.topics.length, 0), newUnits, newTopics, newCourse, adminOnly: !grow };
  if (dryRun) return json({ ok: true, ...summary });
  let uPos = uRows.results.reduce((m, u) => Math.max(m, Number(u.position) || 0), 0);
  const planUnits: Row[] = [], extras: { title: string; weeks: number; tag?: string; topics?: string[] }[] = [];
  for (const u of units) {
    let uid = uByKey.get(key(u.title));
    if (!uid && !grow) { extras.push({ title: u.title, weeks: u.weeks, tag: u.tag, topics: u.topics.slice(0, 40) }); continue; }
    if (!uid) {
      uid = Number((await db.prepare("INSERT INTO course_units (course_id, position, title) VALUES (?, ?, ?)").bind(courseId, ++uPos, u.title).run()).meta.last_row_id);
      uByKey.set(key(u.title), uid);
    }
    planUnits.push({ unitId: uid, weeks: u.weeks, tag: u.tag, ...(u.classes ? { classes: u.classes } : {}), ...(u.lessonClasses ? { lessons: u.topics.map((x: string, i: number) => ({ title: x, classes: u.lessonClasses![i] || 0 })) } : {}) });
    const stmts = u.topics.map((x: string, i: number) => {
      const k = kByKey.get(key(x));
      if (!k && !grow) return null;
      if (!k) { kByKey.set(key(x), { unitId: uid }); return db.prepare("INSERT INTO bank_skills (course_id, unit_id, title, position) VALUES (?, ?, ?, ?)").bind(courseId, uid, x, i + 1); }
      return k.unitId == null && grow ? db.prepare("UPDATE bank_skills SET unit_id = ? WHERE id = ?").bind(uid, Number(k.id)) : null; // place loose topics in this unit
    }).filter(Boolean);
    if (stmts.length) await db.batch(stmts as D1PreparedStatement[]);
  }
  if (!planUnits.length && !extras.length) return fail("Nothing to save.");
  const r = await db.prepare("INSERT INTO course_plan_templates (course_id, name, units, extras, created_by, details) VALUES (?, ?, ?, ?, ?, ?)")
    .bind(courseId, name, JSON.stringify(planUnits), JSON.stringify(extras.slice(0, 100)), t.id, JSON.stringify(cleanDetails(b.details))).run();
  return json({ ok: true, id: r.meta.last_row_id, courseId, ...summary }, 201);
}

// My Learning Plan: units in order with target months, topics done in class, and how well each topic is known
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

// Plan details from the CSV's "@" rows: header facts, key concepts, resources and notes.
const INFO_KEYS = ["Subtitle", "Target students", "Duration", "Course type", "Prerequisites", "Alignment", "About"];
function cleanDetails(v: unknown) {
  const d = (v && typeof v === "object" ? v : {}) as Row, info: Record<string, string> = {};
  const src = (d.info && typeof d.info === "object" ? d.info : {}) as Row;
  for (const k of INFO_KEYS) { const x = text(src[k], k === "About" ? 1500 : 200); if (x) info[k] = x; }
  const list = (a: unknown, n: number) => (Array.isArray(a) ? a : []).slice(0, n);
  return {
    info,
    concepts: list(d.concepts, 30).map((c: Row) => ({ title: text(c.title, 150), formula: text(c.formula, 400), text: text(c.text, 600) })).filter((c) => c.title || c.formula),
    resources: list(d.resources, 20).map((r: Row) => ({ title: text(r.title, 150), url: /^https:\/\/[^\s"<>]+$/.test(String(r.url || "")) && !/images\.openai\.com/.test(String(r.url)) ? String(r.url).slice(0, 500) : "", note: text(r.note, 300) })).filter((r) => r.title),
    notes: list(d.notes, 20).map((x: unknown) => text(x, 600)).filter(Boolean),
  };
}
async function publicPlan(db: Env["DB"], token: string): Promise<Response> {
  const p = await db.prepare("SELECT p.name, p.units, p.extras, p.details, p.course_id AS courseId, c.title AS course FROM course_plan_templates p JOIN courses c ON c.id = p.course_id WHERE p.share_token = ?").bind(token).first<Row>();
  if (!p) return fail("This plan link is not valid.", 404);
  const [units, skills] = await Promise.all([
    db.prepare("SELECT id, title FROM course_units WHERE course_id = ?").bind(p.courseId).all<Row>(),
    db.prepare("SELECT unit_id AS unitId, title FROM bank_skills WHERE course_id = ? ORDER BY position, id").bind(p.courseId).all<Row>(),
  ]);
  const pu = JSON.parse(String(p.units)) as { unitId: number; weeks: number; tag?: string }[], px = JSON.parse(String(p.extras)) as { title: string; weeks: number; tag?: string; topics?: string[] }[];
  const out = pu.map((u) => ({ title: String((units.results.find((x) => x.id === u.unitId) || {}).title || ""), weeks: u.weeks, tag: u.tag || "", topics: skills.results.filter((k) => k.unitId === u.unitId).map((k) => String(k.title)) }))
    .concat(px.map((x) => ({ title: x.title, weeks: x.weeks, tag: x.tag || "", topics: x.topics || [] }))).filter((u) => u.title);
  return json({ name: p.name, course: p.course, units: out, details: JSON.parse(String(p.details || "{}")) }, 200);
}
