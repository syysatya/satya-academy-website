// Course work: weighted grades, assessments, attendance standing and certificates for a course (page: public/course-work.html).
// Work is handed in and marked in the existing assignments and submissions tables; course_assessments says what each one counts for.
// Students see only themselves. A teacher sees the students whose class calendar has this course and this teacher. Certificates: admin only.
//   GET  /api/course-work/<courseId>                 student: own grade and work · staff: the class
//   GET  /api/course-work/<courseId>/students/<id>   staff: one student's grade and work
//   POST /api/course-work/<courseId>/mark            staff { userId, assignmentId, score, feedback }   (also exams and vivas without a hand-in)
//   POST /api/course-work/<courseId>/standing        staff { userId, attendance|null, participationOk, note }
//   POST /api/course-work/<courseId>/open            admin { assignmentId, open }
//   POST /api/course-work/<courseId>/certificate     admin { userId }   POST …/revoke  admin { userId, reason }
//   GET  /api/certificates/<code>                    public check: name, course, class, date. No score.
import type { Env } from "./worker";
import { currentUser, fail, int, json, readJson, text, type User } from "./platform";
import { currentTeacher, TEACHES, type Teacher } from "./teachers";
import { notifyStudents } from "./notifications";
import { gradeOf, type Facts, type Rules } from "./grade-rules";

type Row = Record<string, unknown>;
export type Who = { staff: Teacher; user?: undefined } | { staff?: undefined; user: User };

// A logged-in student always gets the student page, unless ?staff=1 asks for the teacher's side.
export async function whoIs(request: Request, env: Env): Promise<Who | Response> {
  const user = await currentUser(request, env), wantStaff = new URL(request.url).searchParams.get("staff") === "1";
  if (user?.role === "student" && !wantStaff) return user.must_change_password === 1 ? fail("Please set a new password first.", 403, "must_change_password") : { user };
  const staff = await currentTeacher(request, env);
  if (!staff) return fail("Please log in.", 401, "login_required");
  if (staff.must_change_password === 1 || (staff.isAdmin && user?.must_change_password === 1)) return fail("Please set a new password first.", 403, "must_change_password");
  return { staff };
}
export const badOrigin = (request: Request) => { const o = request.headers.get("Origin"); return !!o && o !== new URL(request.url).origin; };
// Students of this course that this teacher may see (?1 teacher, ?2 course, ?3 is admin).
export const MINE = (uid: string) => `(?3 = 1 OR EXISTS (SELECT 1 FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id AND cs.ignored = 0 WHERE st.user_id = ${uid} AND cs.course_id = ?2 AND ${TEACHES}))`;
export async function studentsOf(db: D1Database, t: Teacher, courseId: number): Promise<Row[]> {
  return (await db.prepare(`SELECT u.id, u.display_name AS name FROM enrollments e JOIN users u ON u.id = e.user_id AND u.active = 1 AND u.role = 'student'
    WHERE e.course_id = ?2 AND ${MINE("u.id")} ORDER BY u.display_name COLLATE NOCASE`).bind(t.id, courseId, t.isAdmin ? 1 : 0).all<Row>()).results;
}
export const enrolled = (db: D1Database, userId: number, courseId: number) =>
  db.prepare("SELECT c.id, c.title FROM courses c JOIN enrollments e ON e.course_id = c.id AND e.user_id = ? WHERE c.id = ? AND c.published = 1").bind(userId, courseId).first<Row>();
const list = (raw: unknown): unknown[] => { try { const v = JSON.parse(String(raw || "[]")); return Array.isArray(v) ? v : []; } catch { return []; } };

async function rulesOf(db: D1Database, courseId: number): Promise<Rules | null> {
  const r = await db.prepare("SELECT * FROM course_grading WHERE course_id = ?").bind(courseId).first<Row>().catch(() => null); // null also before migration 0083
  if (!r) return null;
  return { weights: JSON.parse(String(r.weights)), pass: Number(r.pass_score), merit: Number(r.merit_score), distinction: Number(r.distinction_score), minAttendance: Number(r.min_attendance) };
}

// Everything the grade needs, for one student or for all of them in one go (uid null = whole course).
async function factsFor(db: D1Database, courseId: number, uid: number | null) {
  const only = (c: string) => (uid === null ? "?2 IS NULL" : `${c} = ?2`), all = async (sql: string) => (await db.prepare(sql).bind(courseId, uid).all<Row>()).results;
  const [lessons, quiz, items, subs, classes, standing] = await Promise.all([
    all("SELECT COUNT(*) AS n FROM lessons l WHERE ?2 IS ?2 AND l.course_id = ?1 AND l.published = 1 AND EXISTS (SELECT 1 FROM lesson_questions q WHERE q.lesson_id = l.id)"),
    all(`SELECT r.user_id AS uid, COUNT(*) AS taken, SUM(r.best_score) AS sum FROM lesson_quiz_results r JOIN lessons l ON l.id = r.lesson_id
      WHERE l.course_id = ?1 AND l.published = 1 AND ${only("r.user_id")} AND EXISTS (SELECT 1 FROM lesson_questions q WHERE q.lesson_id = l.id) GROUP BY r.user_id`),
    all(`SELECT a.id, a.title, a.instructions, a.max_score AS maxScore, a.due_date AS dueDate, x.component, x.unit_title AS unitTitle, x.required, x.is_open AS isOpen, x.rubric
      FROM course_assessments x JOIN assignments a ON a.id = x.assignment_id WHERE ?2 IS ?2 AND a.course_id = ?1 AND a.user_id IS NULL ORDER BY x.position, a.id`),
    all(`SELECT s.user_id AS uid, s.assignment_id AS aid, s.score, s.feedback, s.graded_at AS gradedAt, s.submitted_at AS submittedAt, s.text_answer AS answer, s.file_key AS fileKey, s.file_name AS fileName
      FROM submissions s JOIN course_assessments x ON x.assignment_id = s.assignment_id JOIN assignments a ON a.id = s.assignment_id WHERE a.course_id = ?1 AND ${only("s.user_id")}`),
    // Classes held in this course since the student joined it, and how many the student missed. Cancelled classes do not count.
    all(`SELECT st.user_id AS uid, COUNT(*) AS held, SUM(COALESCE(m.mark, '') = 'no_show') AS missed
      FROM calendar_sources cs JOIN calendar_students st ON st.calendar_id = cs.calendar_id JOIN enrollments e ON e.user_id = st.user_id AND e.course_id = cs.course_id
      JOIN class_sessions s ON s.calendar_id = cs.calendar_id AND s.gcal_status = 'confirmed' AND s.hidden = 0 AND s.end_at < strftime('%Y-%m-%dT%H:%M:%fZ','now') AND substr(s.start_at,1,10) >= substr(e.enrolled_at,1,10)
      LEFT JOIN class_attendance m ON m.session_id = s.id AND m.user_id = st.user_id
      WHERE cs.course_id = ?1 AND cs.ignored = 0 AND ${only("st.user_id")} AND COALESCE(m.mark, '') <> 'cancelled' GROUP BY st.user_id`),
    all(`SELECT user_id AS uid, attendance, participation_ok AS ok, note FROM course_standing WHERE course_id = ?1 AND ${only("user_id")}`),
  ]);
  const by = (rows: Row[], id: number) => rows.find((r) => Number(r.uid) === id);
  const subBy = new Map(subs.map((s) => [`${s.uid}:${s.aid}`, s]));
  const facts = (id: number): Facts & { held: number; missed: number; note: string; typed: number | null } => {
    const q = by(quiz, id), c = by(classes, id), s = by(standing, id), held = Number(c?.held) || 0, missed = Number(c?.missed) || 0;
    const typed = s && s.attendance !== null ? Number(s.attendance) : null;
    return { quizzes: { total: Number(lessons[0]?.n) || 0, taken: Number(q?.taken) || 0, sum: Number(q?.sum) || 0 },
      items: items.map((i) => { const h = subBy.get(`${id}:${i.id}`); return { component: String(i.component), required: i.required === 1, maxScore: Number(i.maxScore), score: h && h.gradedAt ? Number(h.score) : null, submitted: !!h }; }),
      attendance: typed ?? (held ? Math.floor((100 * (held - missed)) / held) : null), participationOk: s?.ok === 1, held, missed, typed, note: String(s?.note || "") };
  };
  return { items, subBy, facts };
}
const certFor = (db: D1Database, courseId: number, uid: number) => db.prepare("SELECT code, classification, issued_at AS issuedAt FROM course_certificates WHERE course_id = ? AND user_id = ? AND revoked_at = ''").bind(courseId, uid).first<Row>();

async function studentView(db: D1Database, course: Row, rules: Rules, uid: number, staff: boolean) {
  const id = Number(course.id), f = await factsFor(db, id, uid), facts = f.facts(uid);
  const work = f.items.map((i) => {
    const h = f.subBy.get(`${uid}:${i.id}`), open = staff || i.isOpen === 1;
    return { id: i.id, title: i.title, component: i.component, unitTitle: i.unitTitle, required: i.required === 1, maxScore: i.maxScore, dueDate: i.dueDate, open: i.isOpen === 1,
      instructions: open ? i.instructions : "", rubric: open ? list(i.rubric) : [],
      mine: h ? { submittedAt: h.submittedAt, gradedAt: h.gradedAt, score: h.gradedAt ? h.score : null, feedback: h.gradedAt ? h.feedback : "", answer: h.answer, fileKey: h.fileKey, fileName: h.fileName } : null };
  });
  return { course: { id, title: course.title }, rules, grade: gradeOf(rules, facts), attendance: { percent: facts.attendance, held: facts.held, missed: facts.missed, typed: facts.typed, participationOk: facts.participationOk, ...(staff ? { note: facts.note } : {}) },
    work, certificate: await certFor(db, id, uid) };
}
// 12 letters and digits without 0/O/1/I: cannot be guessed, easy to type.
function newCode(): string {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = [...crypto.getRandomValues(new Uint8Array(12))].map((b) => abc[b % 32]).join("");
  return `SA-${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`;
}

export async function handleCourseWork(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method, db = env.DB;
  let m: RegExpMatchArray | null;
  if ((m = p.match(/^\/api\/certificates\/([A-Za-z0-9-]{4,24})$/))) {
    if (method !== "GET") return fail("Method not allowed.", 405);
    const c = await db.prepare("SELECT code, student_name AS name, course_title AS course, classification, issued_at AS issuedAt, revoked_at AS revokedAt FROM course_certificates WHERE code = ?").bind(m[1].toUpperCase()).first<Row>();
    if (!c) return fail("No certificate has this number.", 404);
    return json(c.revokedAt ? { code: c.code, valid: false } : { ...c, revokedAt: undefined, valid: true });
  }
  m = p.match(/^\/api\/course-work\/(\d+)(?:\/([a-z]+)(?:\/(\d+))?)?$/);
  if (!m) return null;
  if (method !== "GET" && method !== "POST") return fail("Method not allowed.", 405);
  if (method === "POST" && badOrigin(request)) return fail("Origin not allowed.", 403);
  try {
    const who = await whoIs(request, env); if (who instanceof Response) return who;
    const courseId = Number(m[1]), action = m[2] || "", rules = await rulesOf(db, courseId);
    if (who.user) {
      if (action || method !== "GET") return fail("Not found.", 404);
      const course = await enrolled(db, who.user.id, courseId);
      if (!course || !rules) return fail("Course not found.", 404);
      return json({ role: "student", ...(await studentView(db, course, rules, who.user.id, false)) });
    }
    const t = who.staff!, course = await db.prepare("SELECT id, title, published FROM courses WHERE id = ?").bind(courseId).first<Row>();
    const teaches = t.isAdmin || !!(await db.prepare(`SELECT 1 AS x FROM calendar_sources cs WHERE cs.course_id = ?2 AND cs.ignored = 0 AND ${TEACHES} LIMIT 1`).bind(t.id, courseId).first());
    if (!course || !rules || !teaches) return fail("Course not found.", 404);
    const students = await studentsOf(db, t, courseId), mine = (id: unknown) => students.find((s) => s.id === id);

    if (method === "GET" && !action) {
      const f = await factsFor(db, courseId, null), certs = (await db.prepare("SELECT user_id AS uid, code, classification FROM course_certificates WHERE course_id = ? AND revoked_at = ''").bind(courseId).all<Row>()).results;
      return json({ role: t.isAdmin ? "admin" : "teacher", course: { id: courseId, title: course.title, published: course.published === 1 }, rules,
        work: f.items.map((i) => ({ id: i.id, title: i.title, component: i.component, maxScore: i.maxScore, required: i.required === 1, open: i.isOpen === 1, toMark: students.filter((s) => { const h = f.subBy.get(`${s.id}:${i.id}`); return h && !h.gradedAt; }).length })),
        students: students.map((s) => { const x = f.facts(Number(s.id)), g = gradeOf(rules, x);
          return { ...s, soFar: g.soFar, score: g.score, attendance: x.attendance, eligible: g.eligible, missing: g.checks.filter((c) => !c.ok).length, toMark: f.items.filter((i) => { const h = f.subBy.get(`${s.id}:${i.id}`); return h && !h.gradedAt; }).length, certificate: certs.find((c) => c.uid === s.id) || null }; }) });
    }
    if (method === "GET" && action === "students" && m[3]) {
      const s = mine(Number(m[3])); if (!s) return fail("Student not found.", 404);
      return json({ role: t.isAdmin ? "admin" : "teacher", student: s, ...(await studentView(db, course, rules, Number(s.id), true)) });
    }
    if (method !== "POST" || m[3]) return fail("Not found.", 404);
    const b = await readJson(request);
    if (action === "open") {
      if (!t.isAdmin) return fail("Only the admin can open or close an assessment.", 403);
      const r = await db.prepare("UPDATE course_assessments SET is_open = ? WHERE assignment_id = ? AND assignment_id IN (SELECT id FROM assignments WHERE course_id = ?)").bind(b.open === true ? 1 : 0, int(b.assignmentId), courseId).run();
      return r.meta.changes ? json({ ok: true }) : fail("Assessment not found.", 404);
    }
    const s = mine(int(b.userId)); if (!s) return fail("Student not found.", 404);
    const uid = Number(s.id), link = `/course-work?c=${courseId}`;
    if (action === "mark") {
      const a = await db.prepare("SELECT a.id, a.title, a.max_score AS max FROM assignments a JOIN course_assessments x ON x.assignment_id = a.id WHERE a.id = ? AND a.course_id = ? AND a.user_id IS NULL").bind(int(b.assignmentId), courseId).first<Row>();
      if (!a) return fail("Assessment not found.", 404);
      const score = b.score === "" || b.score === null || b.score === undefined ? null : int(b.score);
      if (score === null || score < 0 || score > Number(a.max)) return fail(`Score must be a whole number from 0 to ${a.max}.`);
      await db.prepare(`INSERT INTO submissions (assignment_id, user_id, score, feedback, graded_at) VALUES (?1, ?2, ?3, ?4, datetime('now'))
        ON CONFLICT (assignment_id, user_id) DO UPDATE SET score = ?3, feedback = ?4, graded_at = datetime('now')`).bind(a.id, uid, score, text(b.feedback, 3000)).run();
      await notifyStudents(db, [uid], "homework", `Marked: ${a.title}`, `${score}/${a.max}`, link);
      return json({ ok: true });
    }
    if (action === "standing") {
      const raw = b.attendance, att = raw === null || raw === "" || raw === undefined ? null : int(raw);
      if (raw !== null && raw !== "" && raw !== undefined && (att === null || att < 0 || att > 100)) return fail("Attendance must be a whole number from 0 to 100, or empty.");
      const note = text(b.note, 500);
      if ((b.participationOk === true || att !== null) && !note) return fail("Write a short reason, so the decision can be checked later.");
      await db.prepare(`INSERT INTO course_standing (course_id, user_id, attendance, participation_ok, note, updated_by) VALUES (?1, ?2, ?3, ?4, ?5, ?6)
        ON CONFLICT (course_id, user_id) DO UPDATE SET attendance = ?3, participation_ok = ?4, note = ?5, updated_by = ?6, updated_at = datetime('now')`).bind(courseId, uid, att, b.participationOk === true ? 1 : 0, note, t.display_name).run();
      return json({ ok: true });
    }
    if (action === "certificate" || action === "revoke") {
      if (!t.isAdmin) return fail("Only the admin can issue or withdraw certificates.", 403);
      const has = await certFor(db, courseId, uid);
      if (action === "revoke") {
        const reason = text(b.reason, 300); if (!has) return fail("This student has no certificate.", 404);
        if (!reason) return fail("Write a reason.");
        await db.prepare("UPDATE course_certificates SET revoked_at = datetime('now'), revoke_reason = ? WHERE code = ?").bind(reason, has.code).run();
        return json({ ok: true });
      }
      if (has) return json({ ok: true, code: has.code });
      const g = gradeOf(rules, (await factsFor(db, courseId, uid)).facts(uid)); // always worked out here, never taken from the page
      if (!g.eligible) return fail(`Not ready for a certificate yet: ${g.checks.filter((c) => !c.ok).map((c) => c.text).join("; ")}.`, 409);
      const code = newCode();
      await db.prepare("INSERT INTO course_certificates (code, course_id, user_id, student_name, course_title, classification, score, issued_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
        .bind(code, courseId, uid, s.name, course.title, g.classification, g.score, t.display_name).run();
      await notifyStudents(db, [uid], "homework", `Your certificate is ready: ${course.title}`, g.classification, `/certificate?no=${code}`);
      return json({ ok: true, code }, 201);
    }
    return fail("Not found.", 404);
  } catch (error) { console.error("Course work error", error); return fail("Something went wrong. Please try again.", 500); }
}
