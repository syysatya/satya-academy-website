// Whose homework is it? Work a student hands in goes to one teacher only: the one who gave it.
//   GET /api/teach/homework          all homework this teacher gave, with due date, status and mark
//   GET /api/teach/homework?all=1    admin only: homework from every teacher
// Kinds: file (worksheet or written homework), topic (course topic quiz), quiz (from the question bank), sheet (interactive worksheet).
import type { Env } from "./worker";
import { currentTeacher } from "./teachers";
import { fail, json } from "./platform";
import { notifyStudents } from "./notifications";
import { teacherAlert } from "./notify";
import { pushTo } from "./reminders";

type Row = Record<string, unknown>;
const ADMIN_TEACHER = "(SELECT x.id FROM teachers x WHERE x.user_id IS NOT NULL ORDER BY x.id LIMIT 1)";

// SQL: the id of the one teacher responsible for assignment `a` of student `uid`.
//   1. the teacher who gave it, while they still teach the student (the admin always counts);
//   2. otherwise the teacher of that course for this student, or the student's only teacher;
//   3. otherwise the admin.
export const ownerOf = (uid: string) => `COALESCE(
  (SELECT o.id FROM teachers o WHERE o.id = a.teacher_id AND o.active = 1 AND (o.user_id IS NOT NULL OR EXISTS (SELECT 1 FROM calendar_students os JOIN calendar_sources oc ON oc.calendar_id = os.calendar_id
    WHERE os.user_id = ${uid} AND oc.teacher_id = o.id AND oc.ignored = 0))),
  (SELECT COALESCE(oc.teacher_id, ${ADMIN_TEACHER}) FROM calendar_students os JOIN calendar_sources oc ON oc.calendar_id = os.calendar_id
    WHERE os.user_id = ${uid} AND oc.ignored = 0 ORDER BY (oc.course_id IS a.course_id) DESC, (oc.teacher_id IS NULL) DESC, oc.teacher_id LIMIT 1),
  ${ADMIN_TEACHER})`;

// A student handed in homework: tell its teacher (bell and phone). The admin gets the bell and email only for their own.
export async function homeworkHandedIn(env: Env, assignmentId: number, userId: number, student: string) {
  try {
    const a = await env.DB.prepare(`SELECT a.title, o.id AS tid, o.user_id AS adminUser FROM assignments a LEFT JOIN teachers o ON o.id = ${ownerOf("?2")} WHERE a.id = ?1`).bind(assignmentId, userId).first<Row>();
    const title = `Homework handed in: ${student}`, body = `"${a?.title || "homework"}" is ready to mark.`, link = "/teach#/tomark";
    if (a?.tid && !a.adminUser) {
      await env.DB.prepare("INSERT INTO teacher_notifications (teacher_id, title, body, link) VALUES (?, ?, ?, ?)").bind(a.tid, title.slice(0, 160), body.slice(0, 500), link).run();
      await pushTo(env, ["t:" + a.tid]);
      return;
    }
    if (a?.adminUser) await notifyStudents(env.DB, [Number(a.adminUser)], "homework", title, body, link);
    await teacherAlert(env, title, [`${student} handed in "${a?.title || "homework"}".`, "Mark it: https://satyaacademy.org/teach#/tomark"]);
  } catch (e) { console.error("Homework alert not sent", e); } // the homework itself is already saved
}

export async function handleHomework(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url);
  if (url.pathname !== "/api/teach/homework") return null;
  if (request.method !== "GET") return fail("Not found.", 404);
  try {
    const t = await currentTeacher(request, env), db = env.DB;
    if (!t) return fail("Please log in.", 401, "login_required");
    const all = t.isAdmin && url.searchParams.get("all") === "1" ? 1 : 0;
    const safe = (sql: string) => db.prepare(sql).bind(t.id, all).all<Row>().then((r) => r.results).catch((e) => { console.error("Homework list", e); return [] as Row[]; });
    const [files, topics, quizzes, sheets] = await Promise.all([
      db.prepare(`SELECT * FROM (SELECT 'file' AS kind, a.id, u.id AS userId, u.display_name AS student, a.title, c.title AS course, a.created_at AS assignedAt, a.due_date AS due, s.submitted_at AS submittedAt,
          s.score, a.max_score AS maxScore, s.graded_at AS gradedAt, s.feedback, a.file_key <> '' AS hasSheet, COALESCE(s.file_key, '') <> '' AS hasAnswer, ${ownerOf("u.id")} AS teacherId
        FROM assignments a JOIN users u ON u.id = a.user_id AND u.active = 1 JOIN courses c ON c.id = a.course_id LEFT JOIN submissions s ON s.assignment_id = a.id AND s.user_id = u.id)
        WHERE teacherId = ?1 OR ?2 = 1 ORDER BY id DESC LIMIT 300`).bind(t.id, all).all<Row>().then((r) => r.results),
      safe(`SELECT 'topic' AS kind, h.id, u.id AS userId, u.display_name AS student, l.title, c.title AS course, h.assigned_at AS assignedAt, h.due_date AS due, h.done_at AS submittedAt, h.score, 100 AS maxScore, h.teacher_id AS teacherId
        FROM topic_homework h JOIN users u ON u.id = h.user_id AND u.active = 1 JOIN lessons l ON l.id = h.lesson_id JOIN courses c ON c.id = l.course_id WHERE h.teacher_id = ?1 OR ?2 = 1 ORDER BY h.id DESC LIMIT 300`),
      safe(`SELECT 'quiz' AS kind, q.id, u.id AS userId, u.display_name AS student, q.title, c.title AS course, q.created_at AS assignedAt, q.due_date AS due, NULLIF(q.submitted_at, '') AS submittedAt,
          CASE WHEN q.status = 'submitted' THEN q.score END AS score, q.max_score AS maxScore, json_extract(q.settings, '$.assignedById') AS teacherId
        FROM bank_quizzes q JOIN users u ON u.id = q.user_id AND u.active = 1 JOIN courses c ON c.id = q.course_id
        WHERE json_extract(q.settings, '$.assignedById') IS NOT NULL AND (json_extract(q.settings, '$.assignedById') = ?1 OR ?2 = 1) ORDER BY q.id DESC LIMIT 300`),
      safe(`SELECT 'sheet' AS kind, w.id, u.id AS userId, u.display_name AS student, w.title, COALESCE(c.title, '') AS course, g.assigned_at AS assignedAt, g.due_date AS due,
          p.solved AS solved, p.at AS lastAt, w.scored AS maxScore, g.teacher_id AS teacherId
        FROM sheet_assignments g JOIN lesson_sheets w ON w.id = g.sheet_id JOIN users u ON u.id = g.user_id AND u.active = 1 LEFT JOIN lessons l ON l.id = w.lesson_id LEFT JOIN courses c ON c.id = l.course_id
        LEFT JOIN (SELECT sheet_id, user_id, SUM(solved) AS solved, MAX(updated_at) AS at FROM lesson_sheet_progress GROUP BY sheet_id, user_id) p ON p.sheet_id = g.sheet_id AND p.user_id = g.user_id
        WHERE g.teacher_id = ?1 OR ?2 = 1 ORDER BY g.assigned_at DESC LIMIT 300`),
    ]);
    for (const s of sheets) { // an interactive worksheet is done when every scored blank is right
      const n = Number(s.maxScore), solved = Number(s.solved) || 0;
      s.submittedAt = n > 0 && solved >= n ? s.lastAt : null; s.score = s.submittedAt ? n : null; s.progress = !s.submittedAt && solved ? (n > 0 ? `${solved}/${n}` : String(solved)) : "";
    }
    const names = new Map((await db.prepare("SELECT id, display_name AS name FROM teachers").all<Row>()).results.map((r) => [Number(r.id), r.name]));
    const rows = [...files, ...topics, ...quizzes, ...sheets].map((r) => {
      const status = !r.submittedAt ? "waiting" : r.kind === "file" && !r.gradedAt ? "tomark" : "done";
      return { ...r, hasSheet: r.hasSheet === 1, hasAnswer: r.hasAnswer === 1, status, teacher: names.get(Number(r.teacherId)) || "" };
    }).sort((a, b) => String((b as Row).assignedAt).localeCompare(String((a as Row).assignedAt)));
    return json({ homework: rows, isAdmin: t.isAdmin, all: all === 1 });
  } catch (error) {
    console.error("Homework error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}
