// The master worksheet library: curriculum > grade > course > unit > lesson > worksheet. A teacher sees the courses they teach (sheet-rights.ts) and uses
// those worksheets with their own students. Saving worksheets is in learn-sheets.ts; what a student can open is in sheet-state.ts.
//   GET  /api/teach/wslib                     { me, courses, sheets, students, teachers? }   teachers (admin only): their courses, and who may add worksheets
//   GET  /api/teach/wslib/student/<id>        that student's worksheets with locks and scores
//   GET  /api/teach/wslib/class/<session>     the students of a class (for the class board's "Worksheet" button)
//   POST /api/teach/wslib/access              { sheetIds, userIds, open: true | false | null }   unlock, lock, or leave it to the learning plan
//   POST /api/teach/wslib/<sheet>/review      { approve, note }                admin: accept or send back a new worksheet or a change
//   POST /api/teach/wslib/teacher             { id, add }                      admin: let a teacher add worksheets, or stop it
//   POST /api/teach/wslib/course              { id, curriculum, grade }        admin: which shelf a course is on
//   GET  /api/student/worksheets              the signed-in student's worksheets
import type { Env } from "./worker";
import { currentUser, fail, json, readJson, text } from "./platform";
import { currentTeacher, TEACHES } from "./teachers";
import { sheetsOn, sheetsOpen } from "./learn-sheets";
import { mayUseCourse, mayUseSheet, sheetRights, usableSheets } from "./sheet-rights";
import { scoredCount, sheetStates } from "./sheet-state";

type Row = Record<string, unknown>;
const ids = (v: unknown) => (Array.isArray(v) ? [...new Set(v.map(Number).filter((x) => x > 0))].slice(0, 100) : []);

export async function handleWorksheetLibrary(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  if (p !== "/api/student/worksheets" && p !== "/api/teach/wslib" && !p.startsWith("/api/teach/wslib/")) return null;
  if (!sheetsOn(env)) return p === "/api/student/worksheets" && (await currentUser(request, env)) ? json({ off: true, plans: [], items: [] }) : fail("Interactive sheets are not switched on yet.", 404, "sheets_off");
  if (method !== "GET") { const o = request.headers.get("Origin"); if (o && o !== url.origin) return fail("Origin not allowed.", 403); }
  const db = env.DB;
  try {
    if (p === "/api/student/worksheets") {
      const user = await currentUser(request, env);
      if (!user) return fail("Please log in.", 401, "login_required");
      const st = await sheetStates(db, user.id), all = sheetsOpen(env);
      // A locked worksheet's link stays on the server.
      return json({ plans: st.plans, items: st.items.map(({ choice: _c, token, ...x }) => { const access = all ? "open" : x.access; return { ...x, access, token: access === "open" || x.saved ? token : "" }; }) });
    }
    const t = await currentTeacher(request, env);
    if (!t) return fail("Please log in.", 401, "login_required");
    const rights = await sheetRights(db, t);
    const mayTeach = async (u: number) => t.isAdmin || !!(await db.prepare(`SELECT 1 AS ok FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id WHERE st.user_id = ?2 AND ${TEACHES} LIMIT 1`).bind(t.id, u).first());
    if (p === "/api/teach/wslib" && method === "GET") {
      const [courses, sheets, students, teachers] = await Promise.all([
        db.prepare("SELECT c.id, c.title, c.grade, c.curriculum, c.published, (SELECT COUNT(*) FROM lessons l WHERE l.course_id = c.id) AS lessons FROM courses c WHERE c.archived_at = '' ORDER BY c.title COLLATE NOCASE").all<Row>(),
        db.prepare(`SELECT s.id, s.token, s.title, s.kind, s.status, s.review_note AS note, s.draft <> '' AS changed, s.teacher_id = ?1 AS mine, s.teacher_id AS teacherId, te.display_name AS author, s.lesson_id AS lessonId, l.title AS lesson, l.unit_title AS unit, l.position, l.course_id AS courseId, s.updated_at AS updatedAt
          FROM lesson_sheets s LEFT JOIN lessons l ON l.id = s.lesson_id LEFT JOIN teachers te ON te.id = s.teacher_id WHERE s.status = 'live' OR s.teacher_id = ?1 OR ?2 = 1
          ORDER BY l.position, l.id, CASE s.kind WHEN 'notes' THEN 0 WHEN 'practice' THEN 1 ELSE 2 END, s.id LIMIT 5000`).bind(t.id, t.isAdmin ? 1 : 0).all<Row>(),
        t.isAdmin ? db.prepare("SELECT u.id, u.display_name AS name FROM users u WHERE u.role = 'student' AND u.web = 0 AND u.active = 1 ORDER BY u.display_name COLLATE NOCASE LIMIT 1000").all<Row>()
          : db.prepare(`SELECT DISTINCT u.id, u.display_name AS name FROM calendar_students st JOIN users u ON u.id = st.user_id AND u.active = 1 JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id WHERE ${TEACHES} ORDER BY u.display_name COLLATE NOCASE LIMIT 300`).bind(t.id).all<Row>(),
        t.isAdmin ? db.prepare(`SELECT t.id, t.display_name AS name, t.add_sheets AS canAdd, (SELECT GROUP_CONCAT(DISTINCT c.title) FROM calendar_sources cs JOIN courses c ON c.id = cs.course_id WHERE cs.teacher_id = t.id AND cs.ignored = 0) AS courses
          FROM teachers t WHERE t.user_id IS NULL AND t.active = 1 ORDER BY t.display_name COLLATE NOCASE`).all<Row>().catch(() => null) : null,
      ]);
      return json({ me: { id: t.id, isAdmin: t.isAdmin, canAdd: rights.canAdd }, courses: courses.results.filter((c) => mayUseCourse(rights, c.id)), students: students.results,
        ...(teachers ? { teachers: teachers.results.map((x) => ({ id: x.id, name: x.name, courses: x.courses || "", canAdd: !!x.canAdd })) } : {}),
        sheets: sheets.results.filter((s) => mayUseSheet(rights, { status: s.status, teacherId: s.teacherId, courseId: s.courseId })).map(({ teacherId: _t, ...s }): Row => ({ ...s, changed: !!s.changed && (t.isAdmin || !!s.mine), note: t.isAdmin || s.mine ? s.note : "", mine: !!s.mine })) });
    }
    const st = p.match(/^\/api\/teach\/wslib\/student\/(\d+)$/);
    if (st && method === "GET") {
      const id = Number(st[1]); if (!(await mayTeach(id))) return fail("That is not your student.", 403);
      const u = await db.prepare("SELECT u.id, u.display_name AS name, g.target, g.course_name AS courseName, g.target_date AS targetDate FROM users u LEFT JOIN student_goals g ON g.user_id = u.id WHERE u.id = ? AND u.role = 'student'").bind(id).first<Row>();
      if (!u) return fail("Student not found.", 404);
      const states = await sheetStates(db, id), use = await usableSheets(db, rights, states.items.map((x) => x.id)); // a course teacher sees only that course
      return json({ student: { id: u.id, name: u.name }, goal: u.target || u.courseName ? { target: u.target || u.courseName, date: u.targetDate || "" } : null, plans: states.plans.filter((x) => mayUseCourse(rights, x.id)), items: states.items.filter((x) => use.has(x.id)) });
    }
    const cl = p.match(/^\/api\/teach\/wslib\/class\/(\d+)$/);
    if (cl && method === "GET") {
      const r = await db.prepare("SELECT u.id, u.display_name AS name FROM class_sessions s JOIN calendar_students st ON st.calendar_id = s.calendar_id JOIN users u ON u.id = st.user_id AND u.active = 1 WHERE s.id = ? ORDER BY u.display_name COLLATE NOCASE").bind(Number(cl[1])).all<Row>();
      const own: Row[] = []; for (const x of r.results) if (await mayTeach(Number(x.id))) own.push(x);
      return json({ students: own });
    }
    if (method !== "POST") return fail("Not found.", 404);
    const b = await readJson(request);
    if (p === "/api/teach/wslib/access") {
      const sheets = ids(b.sheetIds), users = ids(b.userIds); if (!sheets.length || !users.length) return fail("Choose a worksheet and a student.");
      for (const u of users) if (!(await mayTeach(u))) return fail("That is not your student.", 403);
      const use = await usableSheets(db, rights, sheets);
      if (sheets.some((s) => !use.has(s))) return fail("That worksheet is not approved yet, or belongs to a course you don't teach.", 403);
      await db.batch(users.flatMap((u) => sheets.map((s) => b.open === true || b.open === false
        ? db.prepare("INSERT OR REPLACE INTO sheet_access (user_id, sheet_id, open, teacher_id) VALUES (?, ?, ?, ?)").bind(u, s, b.open ? 1 : 0, t.id)
        : db.prepare("DELETE FROM sheet_access WHERE user_id = ? AND sheet_id = ?").bind(u, s))));
      return json({ ok: true });
    }
    if (!t.isAdmin) return fail("Only the admin can do this.", 403);
    if (p === "/api/teach/wslib/teacher") {
      const r = await db.prepare("UPDATE teachers SET add_sheets = ? WHERE id = ? AND user_id IS NULL").bind(b.add === true ? 1 : 0, Number(b.id) || 0).run();
      return r.meta.changes ? json({ ok: true }) : fail("Teacher not found.", 404);
    }
    if (p === "/api/teach/wslib/course") {
      const r = await db.prepare("UPDATE courses SET curriculum = ?, grade = ? WHERE id = ?").bind(text(b.curriculum, 60), text(b.grade, 80), Number(b.id) || 0).run();
      return r.meta.changes ? json({ ok: true }) : fail("Course not found.", 404);
    }
    const rv = p.match(/^\/api\/teach\/wslib\/(\d+)\/review$/);
    if (rv) {
      const w = await db.prepare("SELECT id, status, draft FROM lesson_sheets WHERE id = ?").bind(Number(rv[1])).first<Row>();
      if (!w || (w.status === "live" && !w.draft)) return fail("Nothing is waiting for approval there.", 404);
      const note = text(b.note, 300);
      if (b.approve !== true) { // sent back: a live worksheet keeps its old text for students
        await (w.status === "live" ? db.prepare("UPDATE lesson_sheets SET review_note = ? WHERE id = ?").bind(note || "Please check this change.", w.id) : db.prepare("UPDATE lesson_sheets SET status = 'changes', review_note = ? WHERE id = ?").bind(note || "Please check this worksheet.", w.id)).run();
        return json({ ok: true });
      }
      if (w.draft) { const d = JSON.parse(String(w.draft)) as { title: string; source: string; kind: string; lessonId: number };
        await db.prepare("UPDATE lesson_sheets SET title = ?, source = ?, kind = ?, lesson_id = ?, scored = ?, status = 'live', draft = '', review_note = '', updated_at = datetime('now') WHERE id = ?").bind(d.title, d.source, d.kind, d.lessonId || null, scoredCount(d.source), w.id).run();
      } else await db.prepare("UPDATE lesson_sheets SET status = 'live', review_note = '' WHERE id = ?").bind(w.id).run();
      return json({ ok: true });
    }
    return fail("Not found.", 404);
  } catch (error) {
    console.error("Worksheet library error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}
