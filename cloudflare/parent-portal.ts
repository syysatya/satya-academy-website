// The parent's page: for each of their children, classes (with the teacher's class summary, never the private note),
// homework with marks, quizzes and tests, the lesson plan, PTM reports, the goal when the teacher shares it,
// and class change requests (made on the child's behalf, through the same rules as the student's).
//   GET  /api/parent/children
//   GET  /api/parent/child/<uid>/overview | classes | plan
//   GET  /api/parent/child/<uid>/reschedule              POST .../reschedule/<rid>/withdraw
//   GET  /api/parent/child/<uid>/classes/<sid>/slots     POST .../classes/<sid>/reschedule, .../cancel
import { topicHomeworkOf } from "./topic-homework";
import { satInsights } from "./sat-mock";
import type { Env } from "./worker";
import { fail, json, type User } from "./platform";
import { currentParent } from "./billing";
import { studentClasses } from "./classes";
import { studentPlan } from "./plan-templates";
import { studentRoutes } from "./reschedule";
import { studentRoutes as bookingRoutes } from "./bookings";

type Row = Record<string, unknown>;

export async function handleParentPortal(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  if (p !== "/api/parent/children" && !p.startsWith("/api/parent/child/")) return null;
  if (method !== "GET") { const o = request.headers.get("Origin"); if (o && o !== url.origin) return fail("Origin not allowed.", 403); }
  try {
    const parent = await currentParent(request, env);
    if (!parent) return fail("Please log in.", 401, "login_required");
    const db = env.DB;
    if (p === "/api/parent/children") {
      const kids = (await db.prepare(`SELECT u.id, u.display_name AS name FROM parent_students ps JOIN users u ON u.id = ps.user_id WHERE ps.parent_id = ? AND u.active = 1 ORDER BY u.display_name`).bind(parent.id).all<Row>()).results;
      const g = await db.prepare("SELECT gender FROM parents WHERE id = ?").bind(parent.id).first<{ gender: string }>().catch(() => null); // Sir / Mam
      return json({ parent: { name: parent.display_name, gender: g?.gender || "" }, children: kids });
    }
    const m = p.match(/^\/api\/parent\/child\/(\d+)\/(.+)$/);
    if (!m) return fail("Not found.", 404);
    const uid = Number(m[1]), rest = m[2];
    const kid = await db.prepare(`SELECT u.id, u.display_name, u.username FROM parent_students ps JOIN users u ON u.id = ps.user_id WHERE ps.parent_id = ? AND u.id = ? AND u.active = 1`).bind(parent.id, uid).first<Row>();
    if (!kid) return fail("Not found.", 404);
    if (rest === "classes" && method === "GET") return await studentClasses(env, uid);
    if (rest === "plan" && method === "GET") return await studentPlan(env, uid);
    if (rest === "overview" && method === "GET") {
      const [hw, quizzes, reports, goal] = await Promise.all([
        db.prepare(`SELECT a.id, a.title, a.due_date AS due, a.max_score AS maxScore, c.title AS course, s.submitted_at AS submittedAt, s.score, s.feedback
          FROM enrollments e JOIN assignments a ON a.course_id = e.course_id JOIN courses c ON c.id = a.course_id
          LEFT JOIN submissions s ON s.assignment_id = a.id AND s.user_id = e.user_id
          WHERE e.user_id = ?1 AND a.user_id = ?1 ORDER BY COALESCE(NULLIF(a.due_date, ''), a.created_at) DESC LIMIT 60`).bind(uid).all<Row>(),
        db.prepare(`SELECT q.title, q.mode, COALESCE(json_extract(q.settings, '$.testKind'), '') AS testKind, q.score, q.max_score AS maxScore, q.submitted_at AS submittedAt, c.title AS course
          FROM bank_quizzes q JOIN courses c ON c.id = q.course_id WHERE q.user_id = ? AND q.status = 'submitted' ORDER BY q.submitted_at DESC LIMIT 40`).bind(uid).all<Row>(),
        db.prepare("SELECT token, period_from AS fromDate, period_to AS toDate, created_at AS createdAt FROM ptm_reports WHERE user_id = ? ORDER BY id DESC LIMIT 20").bind(uid).all<Row>().catch(() => ({ results: [] as Row[] })),
        db.prepare("SELECT goal_type AS goalType, target, target_date AS targetDate, course_name AS courseName, status FROM student_goals WHERE user_id = ? AND share_parents = 1").bind(uid).first<Row>().catch(() => null),
      ]);
      return json({ child: { id: uid, name: kid.display_name }, homework: [...hw.results, ...(await topicHomeworkOf(db, uid))].sort((a, b) => String(b.due || b.assignedAt || "").localeCompare(String(a.due || a.assignedAt || ""))), quizzes: quizzes.results, reports: reports.results, goal, sat: await satInsights(db, uid).catch(() => null) });
    }
    // Class changes: the child's own request routes, asked by the parent.
    const r = rest.match(/^(reschedule(?:\/\d+\/withdraw)?|classes\/\d+\/(?:slots|reschedule|cancel))$/);
    if (r) {
      const asChild = { id: uid, role: "student", display_name: String(kid.display_name), username: String(kid.username), must_change_password: 0 } as unknown as User;
      return await studentRoutes(request, env, asChild, "/api/student/" + r[1], method);
    }
    // Make-up for a cancelled class: the child's booking routes (teacher approves).
    const bk = rest.match(/^bookings\/(slots|new)$/);
    if (bk) {
      const asChild = { id: uid, role: "student", display_name: String(kid.display_name), username: String(kid.username), must_change_password: 0 } as unknown as User;
      return await bookingRoutes(request, env, asChild, "/api/student/bookings/" + bk[1], method);
    }
    return fail("Not found.", 404);
  } catch (error) {
    console.error("Parent portal error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}
