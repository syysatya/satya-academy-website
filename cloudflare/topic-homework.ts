// Homework made from a course topic's quiz. The student takes the normal topic quiz; finishing it hands the homework in and marks it.
//   GET  /api/teach/topic-homework                the teacher's students, courses with quizzes, and what was given so far
//   GET  /api/teach/topic-homework?course=<id>    that course's topics
//   POST /api/teach/topic-homework                { studentIds, lessonIds, dueDate }
//   POST /api/teach/topic-homework/<id>/delete    take back homework that is not done yet
//   GET  /api/student/topic-homework              the student's own
import type { Env } from "./worker";
import { currentUser, fail, json, readJson } from "./platform";
import { currentTeacher, TEACHES } from "./teachers";
import { notifyStudents } from "./notifications";

type Row = Record<string, unknown>;
const PRE = "/api/teach/topic-homework";
// Shown wherever homework is listed. The id starts with "t", so it is never mistaken for a normal homework.
// Before the migration is run there is no table: then there is simply none.
export async function topicHomeworkOf(db: D1Database, userId: number): Promise<Row[]> {
  return (await db.prepare(`SELECT 't' || h.id AS id, 'topic' AS kind, h.lesson_id AS lessonId, l.course_id AS courseId, 'Topic quiz: ' || l.title AS title, c.title AS course, h.due_date AS due, h.assigned_at AS assignedAt,
      h.done_at AS submittedAt, h.done_at AS gradedAt, h.score, 100 AS maxScore, h.teacher_id AS teacherId
    FROM topic_homework h JOIN lessons l ON l.id = h.lesson_id JOIN courses c ON c.id = l.course_id WHERE h.user_id = ? ORDER BY h.id DESC LIMIT 100`).bind(userId).all<Row>().catch(() => ({ results: [] as Row[] }))).results;
}
export async function hasTopicHomework(db: D1Database, userId: number, lessonId: number) {
  return !!(await db.prepare("SELECT 1 AS ok FROM topic_homework WHERE user_id = ? AND lesson_id = ?").bind(userId, lessonId).first().catch(() => null));
}
// Called for every finished topic quiz (course page or live class).
export async function finishTopicHomework(db: D1Database, userId: number, lessonId: number, score: number) {
  await db.prepare(`UPDATE topic_homework SET done_at = COALESCE(done_at, datetime('now')), score = MAX(COALESCE(score, 0), ?3)
    WHERE id = (SELECT MAX(id) FROM topic_homework WHERE user_id = ?1 AND lesson_id = ?2)`).bind(userId, lessonId, score).run().catch((e) => console.error("Topic homework not updated", e));
}

export async function handleTopicHomework(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method, db = env.DB;
  if (p === "/api/student/topic-homework" && method === "GET") {
    const user = await currentUser(request, env);
    if (!user) return fail("Please log in.", 401, "login_required");
    return json({ homework: await topicHomeworkOf(db, user.id) });
  }
  if (p !== PRE && !p.startsWith(PRE + "/")) return null;
  if (method !== "GET") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  }
  try {
    const t = await currentTeacher(request, env);
    if (!t) return fail("Please log in.", 401, "login_required");
    const mine = async () => (await db.prepare(`SELECT DISTINCT u.id, u.display_name AS name FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id
      JOIN users u ON u.id = st.user_id AND u.active = 1 WHERE ${TEACHES} ORDER BY u.display_name`).bind(t.id).all<{ id: number; name: string }>()).results;
    if (p === PRE && method === "GET") {
      const course = Number(url.searchParams.get("course")) || 0;
      if (course) return json({ topics: (await db.prepare(`SELECT l.id, l.title, l.unit_title AS unit, COUNT(q.id) AS count FROM lessons l JOIN lesson_questions q ON q.lesson_id = l.id
        WHERE l.course_id = ? AND l.published = 1 GROUP BY l.id ORDER BY l.position, l.id`).bind(course).all<Row>()).results });
      const students = await mine(), marks = students.map(() => "?").join(",");
      const [courses, enrolled, given] = await Promise.all([
        db.prepare(`SELECT c.id, c.title FROM courses c WHERE c.published = 1 AND COALESCE(c.archived_at, '') = '' AND EXISTS (SELECT 1 FROM lessons l JOIN lesson_questions q ON q.lesson_id = l.id WHERE l.course_id = c.id AND l.published = 1) ORDER BY c.title`).all<Row>(),
        students.length ? db.prepare(`SELECT user_id AS userId, course_id AS courseId FROM enrollments WHERE user_id IN (${marks})`).bind(...students.map((s) => s.id)).all<Row>() : { results: [] as Row[] },
        db.prepare(`SELECT h.id, u.display_name AS student, l.title, c.title AS course, h.due_date AS due, h.done_at AS doneAt, h.score FROM topic_homework h JOIN users u ON u.id = h.user_id JOIN lessons l ON l.id = h.lesson_id
          JOIN courses c ON c.id = l.course_id WHERE h.teacher_id = ? ORDER BY h.id DESC LIMIT 100`).bind(t.id).all<Row>(),
      ]);
      return json({ students: students.map((s) => ({ ...s, courses: enrolled.results.filter((e) => e.userId === s.id).map((e) => e.courseId) })), courses: courses.results, given: given.results });
    }
    if (method !== "POST") return fail("Not found.", 404);
    const del = p.match(/\/topic-homework\/(\d+)\/delete$/);
    if (del) {
      const r = await db.prepare("DELETE FROM topic_homework WHERE id = ?1 AND done_at IS NULL AND (teacher_id = ?2 OR ?3 = 1)").bind(Number(del[1]), t.id, t.isAdmin ? 1 : 0).run();
      return r.meta.changes ? json({ ok: true }) : fail("It is already done, or it is not yours to take back.", 409);
    }
    if (p !== PRE) return fail("Not found.", 404);
    const b = await readJson(request), nums = (v: unknown, max: number) => [...new Set((Array.isArray(v) ? v : []).map(Number).filter((n) => Number.isInteger(n) && n > 0))].slice(0, max);
    let users = nums(b.studentIds, 50); const lessons = nums(b.lessonIds, 10);
    if (users.length) { // the admin may give homework to any student
      const ok = new Set(t.isAdmin ? (await db.prepare(`SELECT id FROM users WHERE role = 'student' AND active = 1 AND id IN (${users.map(() => "?").join(",")})`).bind(...users).all<Row>()).results.map((r) => Number(r.id)) : (await mine()).map((s) => s.id));
      users = users.filter((u) => ok.has(u));
    }
    if (!users.length) return fail("Choose at least one of your students.");
    if (!lessons.length) return fail("Choose at least one topic.");
    const due = b.dueDate ? String(b.dueDate) : "";
    if (due && !/^\d{4}-\d{2}-\d{2}$/.test(due)) return fail("Check the due date.");
    const topics = (await db.prepare(`SELECT l.id, l.title FROM lessons l JOIN courses c ON c.id = l.course_id WHERE l.published = 1 AND c.published = 1 AND l.id IN (${lessons.map(() => "?").join(",")})
      AND EXISTS (SELECT 1 FROM lesson_questions q WHERE q.lesson_id = l.id) ORDER BY l.position, l.id`).bind(...lessons).all<{ id: number; title: string }>()).results;
    if (!topics.length) return fail("Those topics have no quiz students can open. The course may still be a draft.");
    // Given again while still open: only the due date changes.
    await db.batch(users.flatMap((u) => topics.map((l) => db.prepare(`INSERT INTO topic_homework (user_id, lesson_id, teacher_id, due_date) VALUES (?1, ?2, ?3, ?4)
      ON CONFLICT (user_id, lesson_id) WHERE done_at IS NULL DO UPDATE SET due_date = ?4, teacher_id = ?3`).bind(u, l.id, t.id, due))));
    // Homework opens even when the course is unlocked lesson by lesson.
    await db.batch(users.flatMap((u) => topics.map((l) => db.prepare("INSERT OR IGNORE INTO lesson_unlocks (user_id, lesson_id, teacher_id) VALUES (?, ?, ?)").bind(u, l.id, t.id)))).catch((e) => console.error("Homework topics not unlocked", e));
    await notifyStudents(db, users, "homework", topics.length === 1 ? "New homework: " + topics[0].title : `New homework: ${topics.length} topic quizzes`, `Topic quiz${due ? " · due " + due : ""}`, topics.length === 1 ? `/learn#/l/${topics[0].id}/hw` : "/portal#/homework");
    return json({ ok: true, students: users.length, topics: topics.length }, 201);
  } catch (error) {
    console.error("Topic homework error", error);
    return fail(/no such table/.test(String(error)) ? "This needs a database update first: run cloudflare/migrations/0074_topic_homework.sql." : "Something went wrong. Please try again.", 500);
  }
}
