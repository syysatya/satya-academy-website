// "Copy from another course" (admin → Courses → a course): copies units with their topics, lesson text, notes PDFs, quizzes and question-bank questions.
// Safe to repeat: it only adds what is missing and fills blank lesson text, video or notes. It never overwrites or removes anything in either course.
// PDFs are not stored twice: both topics point to the same file, and dropFiles (platform.ts) keeps a file while any topic or homework uses it.
// Routes (admin):
//   GET  /api/course-copy/<courseId>            the courses that can be copied from
//   GET  /api/course-copy/<courseId>?from=<id>  that course's units, each with a suggested unit in this course
//   POST /api/course-copy/<courseId>            {from, unit, to}: copies one unit (one at a time keeps each request small)
import type { Env } from "./worker";
import { currentUser, fail, int, json, readJson, text } from "./platform";
import { renumber } from "./builder";

// "Unit 1: Limits", "Unit 1 - Limits" and "Honors Extension - Limits" are all "limits".
const bare = (t: string) => t.toLowerCase().replace(/^\s*(unit|chapter)\s*\d+\s*[:.\-–—]?\s*/, "").replace(/^[^-–—:]*\bextension\b[^-–—:]*[-–—:]\s*/, "").replace(/[^a-z0-9]+/g, " ").trim();
const words = (t: string) => new Set(bare(t).split(" ").filter((w) => w.length > 4));
export function suggestUnit(title: string, units: string[]): string {
  const same = units.find((u) => bare(u) === bare(title));
  if (same) return same;
  const mine = words(title);
  const best = units.map((u) => ({ u, n: [...words(u)].filter((w) => mine.has(w)).length })).sort((a, b) => b.n - a.n)[0];
  return best && best.n >= 2 ? best.u : "";
}

export async function copyUnit(db: D1Database, to: number, from: number, unit: string, target: string): Promise<void> {
  const run = (sql: string) => { const n = Math.max(...[...sql.matchAll(/\?(\d)/g)].map((m) => Number(m[1]))); return db.prepare(sql).bind(...[to, from, unit, target].slice(0, n)); };
  // A topic is matched to its copy by title. MIN(id): a title used twice in one course counts once.
  const PAIR = `(SELECT s.id AS sid, (SELECT MIN(t.id) FROM lessons t WHERE t.course_id=?1 AND t.title=s.title) AS tid FROM lessons s WHERE s.course_id=?2 AND s.unit_title=?3)`;
  await db.batch([
    run(`INSERT OR IGNORE INTO course_units (course_id,position,title,description)
      SELECT ?1,(SELECT COALESCE(MAX(position),0)+1 FROM course_units WHERE course_id=?1),?4,description FROM course_units WHERE course_id=?2 AND title=?3`),
    run(`UPDATE lessons SET content=CASE WHEN TRIM(content)='' THEN p.content ELSE lessons.content END, objectives=CASE WHEN COALESCE(lessons.objectives,'')='' THEN p.objectives ELSE lessons.objectives END,
        video_url=CASE WHEN lessons.video_url='' THEN p.video_url ELSE lessons.video_url END,
        file_name=CASE WHEN lessons.file_key='' THEN p.file_name ELSE lessons.file_name END, file_key=CASE WHEN lessons.file_key='' THEN p.file_key ELSE lessons.file_key END
      FROM (SELECT x.tid, s.content, s.objectives, s.video_url, s.file_key, s.file_name FROM ${PAIR} x JOIN lessons s ON s.id=x.sid) p WHERE lessons.id=p.tid`.replace("TRIM(content)", "TRIM(lessons.content)")),
    run(`INSERT INTO lessons (course_id,position,title,unit_title,content,objectives,estimated_minutes,video_url,file_key,file_name,published)
      SELECT ?1,(SELECT COALESCE(MAX(position),0) FROM lessons WHERE course_id=?1)+ROW_NUMBER() OVER (ORDER BY s.position,s.id),s.title,?4,s.content,s.objectives,s.estimated_minutes,s.video_url,s.file_key,s.file_name,s.published
      FROM lessons s WHERE s.course_id=?2 AND s.unit_title=?3 AND NOT EXISTS (SELECT 1 FROM lessons t WHERE t.course_id=?1 AND t.title=s.title) ORDER BY s.position,s.id`),
    // Question-bank topics. One already here with the same name and no lesson is linked instead of added.
    run(`UPDATE bank_skills SET lesson_id=x.tid FROM (SELECT p.tid, k.title FROM ${PAIR} p JOIN bank_skills k ON k.lesson_id=p.sid) x
      WHERE bank_skills.course_id=?1 AND bank_skills.title=x.title AND bank_skills.lesson_id IS NULL AND NOT EXISTS (SELECT 1 FROM bank_skills b WHERE b.lesson_id=x.tid)`),
    run(`INSERT OR IGNORE INTO bank_skills (course_id,unit_id,subtopic,title,ap_topic,learning_objective,lesson_id,position)
      SELECT ?1,(SELECT u.id FROM course_units u JOIN lessons t ON t.course_id=u.course_id AND t.unit_title=u.title WHERE t.id=p.tid),k.subtopic,k.title,k.ap_topic,k.learning_objective,p.tid,k.position
      FROM ${PAIR} p JOIN bank_skills k ON k.lesson_id=p.sid WHERE NOT EXISTS (SELECT 1 FROM bank_skills b WHERE b.lesson_id=p.tid)`),
    run(`INSERT INTO lesson_questions (lesson_id,position,stem,choices,correct_index,explanation)
      SELECT p.tid,q.position,q.stem,q.choices,q.correct_index,q.explanation FROM ${PAIR} p JOIN lesson_questions q ON q.lesson_id=p.sid
      WHERE NOT EXISTS (SELECT 1 FROM lesson_questions t WHERE t.lesson_id=p.tid AND t.stem=q.stem) ORDER BY p.tid,q.position,q.id`),
    // Bank copies keep their difficulty, calculator and marking scheme, and stay tied to the copied lesson question.
    run(`INSERT OR IGNORE INTO bank_questions (skill_id,position,type,difficulty,calculator,stem,choices,correct_index,explanation,rubric,max_points,estimated_minutes,graph,image_key,tags,source,status,metadata_reviewed,author,teacher_notes,legacy_lesson_question_id)
      SELECT tk.id,b.position,b.type,b.difficulty,b.calculator,b.stem,b.choices,b.correct_index,b.explanation,b.rubric,b.max_points,b.estimated_minutes,b.graph,b.image_key,b.tags,b.source,b.status,b.metadata_reviewed,b.author,b.teacher_notes,
        (SELECT MIN(tq.id) FROM lesson_questions sq JOIN lesson_questions tq ON tq.lesson_id=p.tid AND tq.stem=sq.stem WHERE sq.id=b.legacy_lesson_question_id)
      FROM ${PAIR} p JOIN bank_skills k ON k.lesson_id=p.sid JOIN bank_questions b ON b.skill_id=k.id AND b.status<>'retired' JOIN bank_skills tk ON tk.lesson_id=p.tid
      WHERE NOT EXISTS (SELECT 1 FROM bank_questions t WHERE t.skill_id=tk.id AND t.type=b.type AND t.stem=b.stem) ORDER BY b.id`),
  ]);
  await renumber(db, to);
}

export async function handleCourseCopy(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), m = url.pathname.match(/^\/api\/course-copy\/(\d+)$/);
  if (!m) return null;
  const user = await currentUser(request, env);
  if (!user) return fail("Please log in.", 401, "login_required");
  if (user.role !== "admin") return fail("Not found.", 404);
  if (user.must_change_password === 1) return fail("Please set a new password first.", 403, "must_change_password");
  const db = env.DB, to = Number(m[1]);
  if (!(await db.prepare("SELECT 1 AS x FROM courses WHERE id=?").bind(to).first())) return fail("Course not found.", 404);
  if (request.method === "GET") {
    const from = int(url.searchParams.get("from"));
    if (!from) {
      const { results } = await db.prepare("SELECT c.id,c.title,COUNT(l.id) AS topics FROM courses c JOIN lessons l ON l.course_id=c.id WHERE c.id<>? AND c.archived_at='' GROUP BY c.id ORDER BY c.title COLLATE NOCASE").bind(to).all();
      return json({ courses: results });
    }
    const [src, mine] = await Promise.all([
      db.prepare(`SELECT l.unit_title AS title,COUNT(*) AS topics,SUM(l.file_key<>'') AS notes,SUM((SELECT COUNT(*) FROM lesson_questions q WHERE q.lesson_id=l.id)) AS questions
        FROM lessons l WHERE l.course_id=? AND l.unit_title<>'' GROUP BY l.unit_title ORDER BY MIN(l.position)`).bind(from).all<{ title: string }>(),
      db.prepare("SELECT title FROM course_units WHERE course_id=? ORDER BY position,id").bind(to).all<{ title: string }>(),
    ]);
    const units = mine.results.map((u) => u.title);
    return json({ units: src.results.map((u) => ({ ...u, to: suggestUnit(u.title, units) })), mine: units });
  }
  if (request.method !== "POST") return fail("Method not allowed.", 405);
  const origin = request.headers.get("Origin");
  if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  const b = await readJson(request), from = int(b.from), unit = text(b.unit, 200), target = text(b.to, 200);
  if (!from || !unit || !target) return fail("Choose a course and a unit.");
  if (from === to) return fail("Choose a different course to copy from.");
  if (!(await db.prepare("SELECT 1 AS x FROM lessons WHERE course_id=? AND unit_title=? LIMIT 1").bind(from, unit).first())) return fail("Unit not found.", 404);
  const count = () => db.prepare(`SELECT COUNT(*) AS topics,COALESCE(SUM(file_key<>''),0) AS notes,COALESCE(SUM((SELECT COUNT(*) FROM lesson_questions q WHERE q.lesson_id=lessons.id)),0) AS questions FROM lessons WHERE course_id=?`).bind(to).first<Record<string, number>>();
  const before = (await count())!;
  await copyUnit(db, to, from, unit, target);
  const after = (await count())!;
  return json({ topics: after.topics - before.topics, notes: after.notes - before.notes, questions: after.questions - before.questions });
}
