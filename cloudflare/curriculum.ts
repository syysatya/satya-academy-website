// Curriculum planning and student progress API. Reuses the existing courses, lessons, enrolments and sessions.
import type { Env } from "./worker";
import { currentUser, fail, int, json, readJson, text } from "./platform";

export async function handleCurriculum(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), p = url.pathname, method = request.method;
  if (!p.startsWith("/api/curriculum/")) return null;
  if (method !== "GET" && method !== "POST") return fail("Method not allowed.", 405);
  if (method !== "GET") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  }
  const user = await currentUser(request, env);
  if (!user) return fail("Please log in.", 401, "login_required");
  if (user.must_change_password === 1) return fail("Please set a new password first.", 403, "must_change_password");
  const db = env.DB;
  let m: RegExpMatchArray | null;

  if (user.role === "admin") {
    if (method === "GET" && p === "/api/curriculum/admin/courses") {
      const { results } = await db.prepare(
        "SELECT c.id,c.title,c.grade,c.description,c.published,(SELECT COUNT(*) FROM lessons l WHERE l.course_id=c.id) AS lessonCount,(SELECT COUNT(*) FROM enrollments e WHERE e.course_id=c.id) AS studentCount FROM courses c ORDER BY c.title COLLATE NOCASE"
      ).all();
      return json({ courses: results });
    }
    if (method === "GET" && (m = p.match(/^\/api\/curriculum\/admin\/courses\/(\d+)$/))) {
      const id = Number(m[1]);
      const course = await db.prepare("SELECT id,title,grade,description,published FROM courses WHERE id=?").bind(id).first();
      if (!course) return fail("Course not found.",404);
      const [lessons, students] = await Promise.all([
        db.prepare("SELECT id,position,title,published,unit_title AS unitTitle,objectives,estimated_minutes AS estimatedMinutes,(SELECT COUNT(*) FROM lesson_questions q WHERE q.lesson_id=lessons.id) AS questionCount,LENGTH(content) AS contentLength FROM lessons WHERE course_id=? ORDER BY position,id").bind(id).all(),
        db.prepare("SELECT u.id,u.display_name AS displayName,u.username FROM enrollments e JOIN users u ON u.id=e.user_id WHERE e.course_id=? ORDER BY u.display_name COLLATE NOCASE").bind(id).all()
      ]);
      return json({ course, lessons: lessons.results, students: students.results });
    }
    if (method === "POST" && (m = p.match(/^\/api\/curriculum\/admin\/lessons\/(\d+)$/))) {
      const b = await readJson(request), id = Number(m[1]);
      const title = text(b.unitTitle,100), objectives = text(b.objectives,2000), minutes = int(b.estimatedMinutes) ?? 0;
      if (minutes < 0 || minutes > 600) return fail("Estimated time must be between 0 and 600 minutes.");
      const result = await db.prepare("UPDATE lessons SET unit_title=?,objectives=?,estimated_minutes=? WHERE id=?")
        .bind(title,objectives,minutes,id).run();
      if (!result.meta.changes) return fail("Lesson not found.",404);
      return json({ ok:true });
    }
    if (method === "GET" && (m = p.match(/^\/api\/curriculum\/admin\/courses\/(\d+)\/progress$/))) {
      const id = Number(m[1]);
      const course = await db.prepare("SELECT id,title FROM courses WHERE id=?").bind(id).first();
      if (!course) return fail("Course not found.",404);
      const { results } = await db.prepare(
        "SELECT u.id AS studentId,u.display_name AS studentName,l.id AS lessonId,l.title AS lessonTitle,l.unit_title AS unitTitle,COALESCE(r.mastery_level,'starting') AS masteryLevel,COALESCE(r.student_note,'') AS studentNote,COALESCE(r.teacher_note,'') AS teacherNote,CASE WHEN lp.user_id IS NULL THEN 0 ELSE 1 END AS completed,COALESCE(qr.mastery,'') AS quizMastery,COALESCE(qr.best_score,0) AS quizBest,COALESCE(qr.attempts,0) AS quizAttempts FROM enrollments e JOIN users u ON u.id=e.user_id JOIN lessons l ON l.course_id=e.course_id AND l.published=1 LEFT JOIN lesson_reflections r ON r.user_id=u.id AND r.lesson_id=l.id LEFT JOIN lesson_progress lp ON lp.user_id=u.id AND lp.lesson_id=l.id LEFT JOIN lesson_quiz_results qr ON qr.user_id=u.id AND qr.lesson_id=l.id WHERE e.course_id=? ORDER BY u.display_name COLLATE NOCASE,l.position,l.id"
      ).bind(id).all();
      return json({ course, progress:results });
    }
    if (method === "POST" && (m = p.match(/^\/api\/curriculum\/admin\/lessons\/(\d+)\/feedback$/))) {
      const b = await readJson(request), lessonId = Number(m[1]), studentId = int(b.studentId);
      if (studentId === null) return fail("Choose a student.");
      const allowed = await db.prepare("SELECT 1 AS ok FROM lessons l JOIN enrollments e ON e.course_id=l.course_id AND e.user_id=? WHERE l.id=?").bind(studentId,lessonId).first();
      if (!allowed) return fail("Student or lesson not found.",404);
      await db.prepare("INSERT INTO lesson_reflections(user_id,lesson_id,mastery_level,teacher_note) VALUES(?,?,'starting',?) ON CONFLICT(user_id,lesson_id) DO UPDATE SET teacher_note=excluded.teacher_note,updated_at=datetime('now')")
        .bind(studentId,lessonId,text(b.teacherNote,1000)).run();
      return json({ ok:true });
    }
    return fail("Not found.",404);
  }

  if (method === "GET" && (m = p.match(/^\/api\/curriculum\/student\/courses\/(\d+)$/))) {
    const id = Number(m[1]);
    const course = await db.prepare("SELECT c.id,c.title,c.description,c.grade FROM courses c JOIN enrollments e ON e.course_id=c.id AND e.user_id=? WHERE c.id=? AND c.published=1").bind(user.id,id).first();
    if (!course) return fail("Course not found.",404);
    const { results } = await db.prepare(
      "SELECT l.id,l.position,l.title,l.content,l.unit_title AS unitTitle,l.objectives,l.estimated_minutes AS estimatedMinutes,l.video_url AS videoUrl,l.file_key AS fileKey,l.file_name AS fileName,CASE WHEN lp.user_id IS NULL THEN 0 ELSE 1 END AS completed,COALESCE(r.mastery_level,'starting') AS masteryLevel,COALESCE(r.student_note,'') AS studentNote,COALESCE(r.teacher_note,'') AS teacherNote,COALESCE(qr.mastery,'') AS quizMastery,COALESCE(qr.best_score,0) AS quizBest,(SELECT COUNT(*) FROM lesson_questions q WHERE q.lesson_id=l.id) AS questionCount FROM lessons l LEFT JOIN lesson_progress lp ON lp.lesson_id=l.id AND lp.user_id=? LEFT JOIN lesson_reflections r ON r.lesson_id=l.id AND r.user_id=? LEFT JOIN lesson_quiz_results qr ON qr.lesson_id=l.id AND qr.user_id=? WHERE l.course_id=? AND l.published=1 ORDER BY l.position,l.id"
    ).bind(user.id,user.id,user.id,id).all();
    return json({ course, lessons:results });
  }
  if (method === "POST" && (m = p.match(/^\/api\/curriculum\/student\/lessons\/(\d+)\/reflection$/))) {
    const b = await readJson(request), lessonId = Number(m[1]);
    const allowed = await db.prepare("SELECT 1 AS ok FROM lessons l JOIN enrollments e ON e.course_id=l.course_id AND e.user_id=? JOIN courses c ON c.id=l.course_id AND c.published=1 WHERE l.id=? AND l.published=1").bind(user.id,lessonId).first();
    if (!allowed) return fail("Lesson not found.",404);
    const mastery = ["starting","developing","confident","mastered"].includes(text(b.masteryLevel,20)) ? text(b.masteryLevel,20) : "developing";
    await db.prepare("INSERT INTO lesson_reflections(user_id,lesson_id,mastery_level,student_note) VALUES(?,?,?,?) ON CONFLICT(user_id,lesson_id) DO UPDATE SET mastery_level=excluded.mastery_level,student_note=excluded.student_note,updated_at=datetime('now')")
      .bind(user.id,lessonId,mastery,text(b.studentNote,1000)).run();
    return json({ ok:true });
  }
  return fail("Not found.",404);
}
