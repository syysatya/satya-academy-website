// Class logs ("glimpses"): after each class its teacher records what kind of class it was, the topics covered,
// a short summary, homework and class notes (PDF or image). Students and parents see all but the private note.
//   Teacher: GET  /api/teach/glimpse/<sessionId>   the class, its log and the student's course topics
//            POST /api/teach/glimpse/<sessionId>/ai   the AI summary of the class recording, made now if needed
//            POST /api/teach/glimpse/<sessionId>   save (multipart form; optional file "notes")
//   Anyone who may see the class: GET /api/classlog/<sessionId>/notes   the notes file
// Table: 0020_class_logs.sql.
import { currentParent } from "./billing";
import type { Env } from "./worker";
import { currentUser, fail, json, safeFileName, storeUpload, text } from "./platform";
import { allCourses, currentTeacher, teacherCourses, TEACHES, type Teacher } from "./teachers";
import { notifyStudents } from "./notifications";
import { createQuiz } from "./quiz";
import { finishClass, teacherAnalysis } from "./class-ai";

type Row = Record<string, unknown>;
export const LOG_KINDS = ["topic", "random", "homework", "doubts", "test", "ptm"] as const;
export const LOG_DUE_DAYS = 2;

async function teacherSession(env: Env, t: Teacher, id: number) {
  return env.DB.prepare(`SELECT s.id, s.title, s.start_at AS startAt, s.end_at AS endAt, s.calendar_id AS calendarId, cs.course_id AS courseId, cs.name AS calendar,
      (SELECT GROUP_CONCAT(u.display_name, ', ') FROM calendar_students st JOIN users u ON u.id = st.user_id WHERE st.calendar_id = s.calendar_id) AS students
    FROM calendar_sources cs CROSS JOIN class_sessions s ON s.calendar_id = cs.calendar_id
    WHERE s.id = ?2 AND ${TEACHES} AND s.hidden = 0 AND s.gcal_status = 'confirmed'`).bind(t.id, id).first<Row>();
}

export async function handleClassLog(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  const mt = p.match(/^\/api\/teach\/glimpse\/(\d+)(\/draft|\/absent|\/ai)?$/), mn = p.match(/^\/api\/classlog\/(\d+)\/notes$/);
  if (p === "/api/teach/assign") return await assignRoutes(request, env, method);
  if (!mt && !mn) return null;
  if (method !== "GET") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  }
  try {
    if (mn) return await notesFile(request, env, Number(mn[1]));
    const t = await currentTeacher(request, env);
    if (!t) return fail("Please log in.", 401, "login_required");
    const id = Number(mt![1]);
    const s = await teacherSession(env, t, id);
    if (!s) return fail("That class was not found among your classes.", 404);
    if (mt![2] === "/absent") return method === "POST" ? await markAbsent(request, env, s) : fail("Not found.", 404);
    if (mt![2] === "/ai") { // the AI summary of the class recording, made now if it isn't there yet
      if (method !== "POST") return fail("Not found.", 404);
      return json({ state: await finishClass(env, id, String(s.endAt)), ai: await teacherAnalysis(env, id) });
    }
    if (mt![2]) { if (!t.isAdmin) return fail("Transcript drafting is for the admin only.", 403); return method === "POST" ? await draftFromTranscript(request, env, s) : fail("Not found.", 404); }
    if (method === "GET") return await getLog(env, t, s);
    if (method === "POST") return await saveLog(request, env, t, s);
    return fail("Not found.", 404);
  } catch (error) {
    console.error("Class log error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

// The student did not come: mark every student of the class a no-show (no glimpse is then needed), or undo it.
// The admin can change a no-show to Cancelled in Admin -> Classes (for example after the parent's message).
async function markAbsent(request: Request, env: Env, s: Row) {
  if (Date.parse(String(s.startAt)) > Date.now()) return fail("You can mark the student absent once the class has started.");
  const b = await request.json<Row>().catch(() => ({} as Row)), undo = b.absent === false;
  const ids = (await env.DB.prepare("SELECT user_id AS id FROM calendar_students WHERE calendar_id = ?").bind(s.calendarId).all<{ id: number }>()).results.map((r) => r.id);
  if (!ids.length) return fail("No student is linked to this class.");
  for (const id of ids) {
    if (undo) await env.DB.prepare("DELETE FROM class_attendance WHERE session_id = ? AND user_id = ? AND mark = 'no_show'").bind(s.id, id).run();
    else await env.DB.prepare(`INSERT INTO class_attendance (session_id, user_id, mark, auto) VALUES (?1, ?2, 'no_show', 0)
      ON CONFLICT (session_id, user_id) DO UPDATE SET mark = 'no_show', auto = 0, marked_at = datetime('now')`).bind(s.id, id).run();
  }
  return json({ ok: true });
}

async function getLog(env: Env, t: Teacher, s: Row) {
  const db = env.DB;
  // A teacher ticks topics only from the course of this class. The admin's own classes may mix courses, but not one another teacher teaches the student.
  const only = t.isAdmin ? `(p.course_id = ?2 OR NOT EXISTS (SELECT 1 FROM calendar_students o JOIN calendar_sources oc ON oc.calendar_id = o.calendar_id AND oc.ignored = 0
      JOIN teachers ot ON ot.id = oc.teacher_id AND ot.user_id IS NULL WHERE o.user_id = st.user_id AND oc.course_id = p.course_id))` : "p.course_id = ?2";
  const [log, skills, quizzes] = await Promise.all([
    db.prepare("SELECT * FROM class_logs WHERE session_id = ?").bind(s.id).first<Row>(),
    // Only the topics of the units in the class's students' learning plans (units ticked "include"), in plan order.
    db.prepare(`SELECT c.id AS courseId, c.title AS course, k.id, k.title, k.subtopic, COALESCE(u.title, '') AS unit
      FROM calendar_students st JOIN student_plans p ON p.user_id = st.user_id
      JOIN json_each(p.units) j ON COALESCE(json_extract(j.value, '$.include'), 1) != 0
      JOIN course_units u ON u.id = json_extract(j.value, '$.unitId') AND u.course_id = p.course_id
      JOIN courses c ON c.id = p.course_id JOIN bank_skills k ON k.unit_id = u.id
      WHERE st.calendar_id = ?1 AND ${only} GROUP BY k.id ORDER BY c.title, MIN(j.key), k.position, k.id`).bind(s.calendarId, s.courseId ?? 0).all<Row>(),
    // Homework quizzes assigned from this glimpse, and how each student did.
    db.prepare(`SELECT q.id, u.display_name AS student, q.status, q.score, q.max_score AS maxScore, q.title FROM bank_quizzes q JOIN users u ON u.id = q.user_id
      WHERE json_extract(q.settings, '$.sessionId') = ? ORDER BY u.display_name`).bind(s.id).all<Row>(),
  ]);
  const courses: { id: number; title: string; skills: Row[] }[] = [];
  for (const r of skills.results) {
    let c = courses.find((x) => x.id === r.courseId);
    if (!c) courses.push((c = { id: Number(r.courseId), title: String(r.course), skills: [] }));
    c.skills.push({ id: r.id, title: r.title, unit: r.unit, subtopic: r.subtopic });
  }
  const { calendarId: _c, courseId: _k, ...session } = s;
  const absent = !!(await db.prepare("SELECT 1 AS x FROM class_attendance WHERE session_id = ? AND mark = 'no_show' LIMIT 1").bind(s.id).first());
  return json({ session: { ...session, absent }, log: log ? shapeLog(log, true) : null, courses, noCourse: !t.isAdmin && s.courseId == null, kinds: LOG_KINDS, quizzes: quizzes.results, ai: await teacherAnalysis(env, Number(s.id)) });
}

export function shapeLog(l: Row, teacher: boolean) {
  const out: Row = { kind: l.kind, skillIds: JSON.parse(String(l.skill_ids || "[]")), topics: l.topics, score: l.score, maxScore: l.max_score,
    summary: l.summary, homework: l.homework, notesName: l.notes_name, hasNotes: !!l.notes_key, updatedAt: l.updated_at };
  if (teacher) out.privateNote = l.private_note;
  return out;
}

// The private "General homework" course, made the first time it is needed; the student is put in it.
const HOMEWORK_COURSE = "General homework";
async function homeworkCourse(db: Env["DB"], userId: number): Promise<number> {
  const find = () => db.prepare("SELECT id FROM courses WHERE title = ? AND published = 1 AND visibility = 'private' ORDER BY id LIMIT 1").bind(HOMEWORK_COURSE).first<{ id: number }>();
  let c = await find();
  if (!c) {
    await db.prepare("INSERT INTO courses (title, description, published, visibility) VALUES (?, 'Worksheets from your classes', 1, 'private')").bind(HOMEWORK_COURSE).run();
    c = await find();
  }
  await db.prepare("INSERT OR IGNORE INTO enrollments (user_id, course_id) VALUES (?, ?)").bind(userId, c!.id).run();
  return c!.id;
}

async function saveLog(request: Request, env: Env, t: Teacher, s: Row) {
  if (Date.parse(String(s.startAt)) > Date.now()) return fail("You can write the glimpse once the class has started.");
  const form = await request.formData().catch(() => null);
  if (!form) return fail("Expected a form.");
  const kind = String(form.get("kind") || "");
  if (!(LOG_KINDS as readonly string[]).includes(kind)) return fail("Choose what kind of class it was.");
  let skillIds: number[] = [];
  try { skillIds = (JSON.parse(String(form.get("skillIds") || "[]")) as unknown[]).map(Number).filter(Number.isInteger).slice(0, 60); } catch { /* none */ }
  if (skillIds.length) {
    const ok = await env.DB.prepare(`SELECT k.id FROM bank_skills k WHERE k.id IN (${skillIds.map(() => "?").join(",")})${t.isAdmin ? "" : " AND k.course_id = ?"}`).bind(...skillIds, ...(t.isAdmin ? [] : [s.courseId ?? 0])).all<{ id: number }>();
    skillIds = ok.results.map((r) => r.id);
  }
  const summary = text(form.get("summary"), 3000), topics = text(form.get("topics"), 500), homework = text(form.get("homework"), 2000);
  const privateNote = text(form.get("privateNote"), 2000);
  const num = (v: FormDataEntryValue | null) => { const s2 = String(v ?? "").trim(); if (!s2) return null; const n = Number(s2); return Number.isFinite(n) && n >= 0 && n <= 10000 ? n : NaN; };
  const score = num(form.get("score")), maxScore = num(form.get("maxScore"));
  if (Number.isNaN(score) || Number.isNaN(maxScore)) return fail("Scores must be numbers.");
  if (kind === "test" && score !== null && maxScore !== null && score > maxScore) return fail("The score cannot be more than the total.");
  if (!summary) return fail("Write a short summary of the class.");
  if ((kind === "topic" || kind === "test") && !skillIds.length && !topics) return fail("Tick the topics covered, or type them.");

  const old = await env.DB.prepare("SELECT notes_key, notes_name FROM class_logs WHERE session_id = ?").bind(s.id).first<{ notes_key: string; notes_name: string }>();
  let notesKey = old?.notes_key || "", notesName = old?.notes_name || "";
  const file = form.get("notes");
  if (file && typeof file === "object" && (file as File).size > 0) {
    const up = await storeUpload(env, file as File);
    if (typeof up === "string") return fail(up);
    notesKey = up.key; notesName = up.name;
  } else if (form.get("removeNotes") === "1") { notesKey = ""; notesName = ""; }

  await env.DB.prepare(`INSERT INTO class_logs (session_id, teacher_id, kind, skill_ids, topics, score, max_score, summary, homework, private_note, notes_key, notes_name)
      VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)
      ON CONFLICT (session_id) DO UPDATE SET teacher_id = ?2, kind = ?3, skill_ids = ?4, topics = ?5, score = ?6, max_score = ?7, summary = ?8, homework = ?9,
        private_note = ?10, notes_key = ?11, notes_name = ?12, updated_at = datetime('now')`)
    .bind(s.id, t.id, kind, JSON.stringify(skillIds), topics, kind === "test" ? score : null, kind === "test" ? maxScore : null, summary, homework, privateNote, notesKey, notesName).run();
  // A notes file that is also given as homework stays.
  if (old?.notes_key && old.notes_key !== notesKey && !(await env.DB.prepare("SELECT 1 AS x FROM assignments WHERE file_key = ? LIMIT 1").bind(old.notes_key).first())) await env.FILES.delete(old.notes_key).catch(() => undefined);
  const quizNote = await assignQuiz(env, t, s, form, skillIds);
  // A worksheet attached here becomes homework for each of the class's students, in their course (the one of the ticked topics, else of this class, if they take it).
  let sheetNote = "";
  const sheet = form.get("worksheet");
  if (sheet && typeof sheet === "object" && (sheet as File).size > 0) {
    const up = await storeUpload(env, sheet as File);
    if (typeof up === "string") return fail(up);
    const dueIn = text(form.get("worksheetDue"), 10), due = /^\d{4}-\d{2}-\d{2}$/.test(dueIn) ? dueIn : "";
    const topicCourse = skillIds.length ? (await env.DB.prepare("SELECT course_id FROM bank_skills WHERE id = ?").bind(skillIds[0]).first<{ course_id: number }>())?.course_id : undefined;
    const studs = (await env.DB.prepare(`SELECT st.user_id AS id, (SELECT e.course_id FROM enrollments e JOIN courses c ON c.id = e.course_id AND c.published = 1 WHERE e.user_id = st.user_id ORDER BY (e.course_id = ?2) DESC, e.id LIMIT 1) AS courseId
      FROM calendar_students st WHERE st.calendar_id = ?1`).bind(s.calendarId, topicCourse ?? s.courseId ?? 0).all<{ id: number; courseId: number | null }>()).results;
    const title = (homework.split("\n")[0] || "").slice(0, 140) || `Homework (${String(s.startAt).slice(0, 10)})`;
    for (const st of studs) {
      // Students see homework only inside a live course they are in, so one without any gets the shared private homework course.
      if (!st.courseId) st.courseId = await homeworkCourse(env.DB, st.id);
      await env.DB.prepare("INSERT INTO assignments (course_id, user_id, title, instructions, file_key, file_name, due_date, max_score) VALUES (?, ?, ?, ?, ?, ?, ?, 10)")
        .bind(st.courseId, st.id, title, homework, up.key, up.name, due).run();
      await notifyStudents(env.DB, [st.id], "homework", "New homework: " + title, due ? "Due " + due : "", "/portal#/homework");
    }
    if (!studs.length) sheetNote = "Glimpse saved, but no student is linked to this class calendar, so the worksheet was not given. Please tell the admin.";
  }
  // The class recording's AI analysis counts as approved once the teacher has checked it and saved the glimpse.
  await env.DB.prepare("UPDATE class_analysis SET status = 'approved', approved_at = datetime('now') WHERE session_id = ? AND status = 'pending' AND analysis <> '{}'").bind(s.id).run().catch(() => {});
  if (!old) { // the first time: tell the class's students (and so their parents)
    const ids = (await env.DB.prepare("SELECT user_id FROM calendar_students WHERE calendar_id = ?").bind(s.calendarId).all<{ user_id: number }>()).results.map((r) => r.user_id);
    await notifyStudents(env.DB, ids, homework ? "homework" : "summary", `Class summary is ready (${String(s.startAt).slice(0, 10)})`, homework ? "Homework: " + homework : summary.slice(0, 200), "/portal#/classes");
  }
  if (quizNote) return fail(quizNote, 400);
  if (sheetNote) return fail(sheetNote, 400);
  return json({ ok: true });
}

// The class notes file: the class's teacher, the admin, or a student of that class.
async function notesFile(request: Request, env: Env, id: number) {
  const log = await env.DB.prepare(`SELECT l.notes_key, l.notes_name, s.calendar_id FROM class_logs l JOIN class_sessions s ON s.id = l.session_id WHERE l.session_id = ?`)
    .bind(id).first<{ notes_key: string; notes_name: string; calendar_id: string }>();
  if (!log?.notes_key) return fail("No notes for this class.", 404);
  let allowed = false;
  const user = await currentUser(request, env);
  if (user) allowed = user.role === "admin" || !!(await env.DB.prepare("SELECT 1 AS ok FROM calendar_students WHERE calendar_id = ? AND user_id = ?").bind(log.calendar_id, user.id).first());
  if (!allowed) {
    const t = await currentTeacher(request, env);
    if (t) allowed = !!(await env.DB.prepare(`SELECT 1 AS ok FROM calendar_sources cs WHERE cs.calendar_id = ?2 AND ${TEACHES}`).bind(t.id, log.calendar_id).first());
  }
  if (!allowed) { // a parent of a student in the class
    const par = await currentParent(request, env);
    if (par) allowed = !!(await env.DB.prepare("SELECT 1 AS ok FROM parent_students ps JOIN calendar_students st ON st.user_id = ps.user_id WHERE ps.parent_id = ? AND st.calendar_id = ?").bind(par.id, log.calendar_id).first());
  }
  if (!allowed) return fail("File not found.", 404);
  const obj = await env.FILES.get(log.notes_key);
  if (!obj) return fail("File not found.", 404);
  return new Response(obj.body, { headers: {
    "Content-Type": obj.httpMetadata?.contentType || "application/octet-stream",
    "Content-Disposition": `inline; filename="${safeFileName(log.notes_name || "class-notes")}"`,
    "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store",
  } });
}

// "Homework quiz": one practice quiz per student on the ticked topics (multiple choice), once per class.
// Returns an error message only when nothing could be made; the glimpse itself is already saved.
async function assignQuiz(env: Env, t: Teacher, s: Row, form: FormData, skillIds: number[]): Promise<string> {
  if (form.get("quiz") !== "1") return "";
  if (!skillIds.length) return "The glimpse is saved, but tick topics from the list to make a homework quiz.";
  const done = await env.DB.prepare("SELECT 1 AS ok FROM bank_quizzes WHERE json_extract(settings, '$.sessionId') = ? LIMIT 1").bind(s.id).first();
  if (done) return "";
  const n = Math.max(1, Math.min(20, Number(form.get("quizCount")) || 10));
  const diff = ["easy", "medium", "hard"].includes(String(form.get("quizDifficulty"))) ? String(form.get("quizDifficulty")) : "any";
  const first = await env.DB.prepare("SELECT k.course_id AS id, c.title FROM bank_skills k JOIN courses c ON c.id = k.course_id WHERE k.id = ?").bind(skillIds[0]).first<{ id: number; title: string }>();
  if (!first) return "";
  const same = (await env.DB.prepare(`SELECT id FROM bank_skills WHERE course_id = ? AND id IN (${skillIds.map(() => "?").join(",")})`).bind(first.id, ...skillIds).all<{ id: number }>()).results.map((r) => r.id);
  const students = (await env.DB.prepare("SELECT user_id FROM calendar_students WHERE calendar_id = ?").bind(s.calendarId).all<{ user_id: number }>()).results;
  let made = 0;
  for (const st of students) {
    const r = await createQuiz(env.DB, { userId: st.user_id, courseId: first.id, courseTitle: first.title, skillIds: same, mcq: n, frq: 0, difficulty: diff, calculator: "any",
      mode: "practice", minutes: 0, title: `Homework quiz · ${String(s.startAt).slice(0, 10)}`, createdBy: null, extra: { sessionId: s.id, assignedBy: t.display_name } });
    if ("error" in r) continue;
    made++;
    await notifyStudents(env.DB, [st.user_id], "homework", "New homework quiz from " + t.display_name, `${r.count} questions on today's topics`, "/quiz#/q/" + r.id);
  }
  return made ? "" : "The glimpse is saved, but there are no quiz questions for these topics yet. Try other topics or Any difficulty.";
}

// Assignments: a teacher builds a quiz from the question bank for chosen students, with a due date.
//   GET  /api/teach/assign   the teacher's students with their courses and topics, and quizzes assigned so far
//   POST /api/teach/assign   { studentIds, courseId, skillIds, count, difficulty, dueDate, title }
async function assignRoutes(request: Request, env: Env, method: string) {
  if (method !== "GET") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== new URL(request.url).origin) return fail("Origin not allowed.", 403);
  }
  const t = await currentTeacher(request, env);
  if (!t) return fail("Please log in.", 401, "login_required");
  const db = env.DB;
  const students = (await db.prepare(`SELECT DISTINCT u.id, u.display_name AS name FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id
    JOIN users u ON u.id = st.user_id AND u.active = 1 WHERE ${TEACHES} ORDER BY u.display_name`).bind(t.id).all<{ id: number; name: string }>()).results;
  const ids = students.map((s) => s.id);
  const mine = await teacherCourses(env, t), teaches = (u: number, c: number) => !mine || !!mine.get(u)?.has(c);
  if (method === "GET") {
    if (!ids.length) return json({ students: [], courses: [], assigned: [] });
    const marks = ids.map(() => "?").join(",");
    const [enrol, skills, assigned] = await Promise.all([
      // Only the students' learning plans: their courses, and the topics of the units included in a plan.
      db.prepare(`SELECT user_id AS userId, course_id AS courseId FROM student_plans WHERE user_id IN (${marks})`).bind(...ids).all<Row>(),
      db.prepare(`SELECT c.id AS courseId, c.title AS course, k.id, k.title, COALESCE(u.title, '') AS unit FROM courses c
        JOIN bank_skills k ON k.course_id = c.id LEFT JOIN course_units u ON u.id = k.unit_id
        WHERE k.unit_id IN (SELECT json_extract(j.value, '$.unitId') FROM student_plans p, json_each(p.units) j
          WHERE p.user_id IN (${marks}) AND COALESCE(json_extract(j.value, '$.include'), 1) != 0)
          AND EXISTS (SELECT 1 FROM bank_questions q WHERE q.skill_id = k.id AND q.status = 'live' AND q.type = 'mcq')
        ORDER BY c.title, COALESCE(u.position, 9999), k.position, k.id`).bind(...ids).all<Row>(),
      db.prepare(`SELECT q.id, u.display_name AS student, q.title, q.status, q.score, q.max_score AS maxScore, q.due_date AS dueDate, q.created_at AS createdAt
        FROM bank_quizzes q JOIN users u ON u.id = q.user_id WHERE json_extract(q.settings, '$.assignedById') = ? ORDER BY q.id DESC LIMIT 100`).bind(t.id).all<Row>(),
    ]);
    const courses: { id: number; title: string; skills: Row[] }[] = [], ok = mine && allCourses(mine);
    for (const r of skills.results) {
      if (ok && !ok.has(Number(r.courseId))) continue; // another teacher's course
      let c = courses.find((x) => x.id === r.courseId);
      if (!c) courses.push((c = { id: Number(r.courseId), title: String(r.course), skills: [] }));
      c.skills.push({ id: r.id, title: r.title, unit: r.unit });
    }
    return json({ students: students.map((s) => ({ ...s, courses: enrol.results.filter((e) => e.userId === s.id && teaches(s.id, Number(e.courseId))).map((e) => e.courseId) })), courses, assigned: assigned.results });
  }
  if (method !== "POST") return fail("Not found.", 404);
  const b = await request.json<Row>().catch(() => ({} as Row));
  const chosen = (Array.isArray(b.studentIds) ? b.studentIds : []).map(Number).filter((id) => ids.includes(id));
  if (!chosen.length) return fail("Choose at least one of your students.");
  const course = await db.prepare("SELECT id, title FROM courses WHERE id = ?").bind(Number(b.courseId)).first<{ id: number; title: string }>();
  if (!course) return fail("Choose a course.");
  if (chosen.some((u) => !teaches(u, course.id))) return fail("Choose the course you teach these students.", 403);
  const skillIds = (Array.isArray(b.skillIds) ? b.skillIds : []).map(Number).filter(Number.isInteger).slice(0, 100);
  if (!skillIds.length) return fail("Tick at least one topic.");
  const due = typeof b.dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(b.dueDate) ? b.dueDate : "";
  const n = Math.max(1, Math.min(40, Number(b.count) || 10));
  const diff = ["easy", "medium", "hard"].includes(String(b.difficulty)) ? String(b.difficulty) : "any";
  // Quiz, unit test or mid-term: tests can be timed; a mid-term uses the mid-term mode of the quiz builder.
  const kind = ["unit_test", "midterm"].includes(String(b.kind)) ? String(b.kind) : "quiz";
  const minutes = kind === "quiz" ? 0 : Math.max(0, Math.min(240, Math.round(Number(b.minutes) || 0)));
  const title = text(b.title, 80) || `${kind === "unit_test" ? "Unit test" : kind === "midterm" ? "Mid-term test" : "Assignment"}: ${course.title}`;
  let made = 0, fewest = Infinity;
  for (const uid of chosen) {
    const r = await createQuiz(db, { userId: uid, courseId: course.id, courseTitle: course.title, skillIds, mcq: n, frq: 0, difficulty: diff, calculator: "any",
      mode: kind === "midterm" ? "midterm" : "practice", minutes, title, createdBy: null, extra: { assignedBy: t.display_name, assignedById: t.id, testKind: kind } });
    if ("error" in r) continue;
    made++; fewest = Math.min(fewest, r.count);
    if (due) await db.prepare("UPDATE bank_quizzes SET due_date = ? WHERE id = ?").bind(due, r.id).run();
    await notifyStudents(db, [uid], "homework", "New assignment: " + title, `${r.count} questions${due ? " · due " + due : ""}`, "/quiz#/q/" + r.id);
  }
  if (!made) return fail("No quiz questions match those topics yet. Try other topics or Any difficulty.", 404);
  return json({ ok: true, made, fewest: fewest === Infinity ? 0 : fewest }, 201);
}

// ARCHIVED 2026-12-23 (the paste box is hidden in teach.html: PASTE_TRANSCRIPT): the class recording now makes the summary by itself.
// Glimpse helper: the teacher pastes the class transcript (Google Meet, Tactiq…) and Workers AI drafts the glimpse.
// Nothing is saved here; the teacher checks and edits the drafts, then saves the glimpse as usual.
const DRAFT_MODEL = "@cf/meta/llama-3.3-70b-instruct-fp8-fast";
async function draftFromTranscript(request: Request, env: Env, s: Row) {
  if (!env.AI) return fail("AI drafting is not switched on yet.", 503);
  const b = await request.json<Row>().catch(() => ({} as Row));
  let tr = typeof b.transcript === "string" ? b.transcript.trim() : "";
  if (tr.length < 200) return fail("Paste the class transcript first (at least a few lines).");
  if (tr.length > 45000) tr = tr.slice(0, 22000) + "\n…\n" + tr.slice(-22000); // very long classes: the start and the end
  const names = (await env.DB.prepare("SELECT u.display_name AS n FROM calendar_students st JOIN users u ON u.id = st.user_id WHERE st.calendar_id = ?").bind(s.calendarId).all<{ n: string }>()).results.map((r) => r.n);
  const system = `You help a maths tutor write a short record of one online class from its transcript. Student(s): ${names.join(", ") || "the student"}.
Reply with JSON only, no other text, with these keys:
"summary": 3-5 warm, plain sentences for the student and the parents: what was learned, how the student did, one thing to practise. Use the student's first name. No jargon.
"teacherNote": 2-4 short sentences for the teacher only: difficulties, misconceptions, what to do next class.
"topics": the maths topics covered, comma-separated, short.
"homework": homework the teacher gave, or "" if none was mentioned.
Base everything only on the transcript. Do not invent scores or facts.`;
  try {
    const r = await env.AI.run(DRAFT_MODEL, { messages: [{ role: "system", content: system }, { role: "user", content: "Transcript:\n" + tr }], max_tokens: 700 }) as { response?: unknown };
    const raw = typeof r.response === "string" ? r.response : JSON.stringify(r.response || {});
    const m = raw.match(/\{[\s\S]*\}/);
    let o: Row = {};
    try { o = m ? JSON.parse(m[0]) : {}; } catch { o = { summary: raw }; }
    const str = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");
    if (!str(o.summary, 3000)) return fail("The AI could not draft a summary from that text. Try again, or write it yourself.", 502);
    return json({ summary: str(o.summary, 3000), teacherNote: str(o.teacherNote, 2000), topics: str(o.topics, 500), homework: str(o.homework, 2000) });
  } catch (e) {
    console.error("Transcript draft failed", e);
    return fail("The AI is busy or over today's free limit. Try again later, or write the glimpse yourself.", 502);
  }
}
