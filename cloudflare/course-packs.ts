// Course packs: extra lesson text, tagged quiz questions and free-response questions kept in Git
// (content/<course>/packs/*.json, written with scripts/<course>/) and loaded with one button on the course page.
// Loading is safe to repeat: it only adds what is missing and never removes or overwrites a teacher's own edits.
// Routes (admin): GET and POST /api/course-packs/<courseId>
import type { Env } from "./worker";
import { currentUser, fail, json } from "./platform";
import apPrecalc1 from "../content/ap-precalculus/packs/unit-1.json" with { type: "json" };
import apPrecalc2 from "../content/ap-precalculus/packs/unit-2.json" with { type: "json" };
import apPrecalc3 from "../content/ap-precalculus/packs/unit-3.json" with { type: "json" };
import apPrecalc4 from "../content/ap-precalculus/packs/unit-4.json" with { type: "json" };

interface PackQ { difficulty: string; calculator: number; stem: string; choices: string[]; correctIndex: number; explanation: string }
interface PackF { kind: string; calculator: number; difficulty: string; stem: string; rubric: { points: number; criterion: string }[]; solution: string }
interface Topic { lesson: string; focus: string; existing: { stem: string; difficulty: string; calculator: number }[]; questions: PackQ[]; frqs: PackF[] }
export interface Pack { course: string; name: string; topics: Topic[] }
const PACKS: Pack[] = [apPrecalc1 as Pack, apPrecalc2 as Pack, apPrecalc3 as Pack, apPrecalc4 as Pack];
const FRQ_MINUTES = 17;

// "**Medium · Calculator** · " in front of a lesson question, like the Low/Medium/High labels of the Class 10 course.
const LABEL: Record<string, string> = { easy: "Low", medium: "Medium", hard: "High" };
export const quizStem = (q: { difficulty: string; calculator: number; stem: string }) =>
  `**${LABEL[q.difficulty] || "Medium"} · ${q.calculator ? "Calculator" : "No calculator"}** · ${q.stem}`;

const flat = (pack: Pack) => ({
  topics: pack.topics.map((t) => ({ lesson: t.lesson, focus: t.focus, heading: t.focus.split("\n")[0] })),
  old: pack.topics.flatMap((t) => t.existing.map((q) => ({ lesson: t.lesson, stem: q.stem, tagged: quizStem(q), d: q.difficulty, c: q.calculator }))),
  qs: pack.topics.flatMap((t) => t.questions.map((q, i) => ({ lesson: t.lesson, pos: 100 + i, stem: q.stem, tagged: quizStem(q), choices: JSON.stringify(q.choices), ok: q.correctIndex, ex: q.explanation, d: q.difficulty, c: q.calculator }))),
  frqs: pack.topics.flatMap((t) => t.frqs.map((q, i) => ({ lesson: t.lesson, pos: 200 + i, stem: q.stem, d: q.difficulty, c: q.calculator, rubric: JSON.stringify(q.rubric), pts: q.rubric.reduce((s, r) => s + r.points, 0), ex: q.solution, tags: q.kind }))),
});
const J = (k: string) => `json_extract(j.value,'$.${k}')`;
const LESSON = `JOIN lessons l ON l.course_id=?1 AND l.title=${J("lesson")}`;

async function status(db: D1Database, courseId: number, pack: Pack) {
  const f = flat(pack);
  const [ls, qs, fr] = await Promise.all([
    db.prepare(`SELECT COUNT(*) AS n FROM json_each(?2) j ${LESSON}`).bind(courseId, JSON.stringify(f.topics)).first<number>("n"),
    db.prepare(`SELECT COUNT(*) AS n FROM json_each(?2) j ${LESSON} WHERE NOT EXISTS (SELECT 1 FROM lesson_questions q WHERE q.lesson_id=l.id AND q.stem=${J("tagged")})`).bind(courseId, JSON.stringify(f.qs)).first<number>("n"),
    db.prepare(`SELECT COUNT(*) AS n FROM json_each(?2) j ${LESSON} WHERE NOT EXISTS (SELECT 1 FROM bank_questions b JOIN bank_skills s ON s.id=b.skill_id WHERE s.lesson_id=l.id AND b.type='frq' AND b.stem=${J("stem")})`).bind(courseId, JSON.stringify(f.frqs)).first<number>("n"),
  ]);
  return { name: pack.name, topics: pack.topics.length, found: ls ?? 0, newQuestions: qs ?? 0, newFrqs: fr ?? 0 };
}

export async function loadPack(db: D1Database, courseId: number, pack: Pack) {
  const f = flat(pack);
  await db.batch([
    // Lesson text: add the exam-focus section once, below whatever is there.
    db.prepare(`UPDATE lessons SET content=RTRIM(content, char(10)||' ')||char(10)||char(10)||(SELECT ${J("focus")} FROM json_each(?2) j WHERE ${J("lesson")}=lessons.title)
      WHERE course_id=?1 AND EXISTS (SELECT 1 FROM json_each(?2) j WHERE ${J("lesson")}=lessons.title AND INSTR(lessons.content, ${J("heading")})=0)`).bind(courseId, JSON.stringify(f.topics)),
    // Every topic needs its question-bank skill.
    db.prepare(`INSERT OR IGNORE INTO bank_skills (course_id,unit_id,title,ap_topic,lesson_id,position)
      SELECT l.course_id,(SELECT cu.id FROM course_units cu WHERE cu.course_id=l.course_id AND cu.title=l.unit_title),l.title,substr(l.title,1,instr(l.title,' ')-1),l.id,l.position
      FROM json_each(?2) j ${LESSON} WHERE NOT EXISTS (SELECT 1 FROM bank_skills s WHERE s.lesson_id=l.id)`).bind(courseId, JSON.stringify(f.topics)),
    // Questions already in the course: tag their bank copy (unless the teacher reviewed it), then label the lesson question.
    db.prepare(`UPDATE bank_questions SET difficulty=(SELECT ${J("d")} FROM json_each(?2) j WHERE ${J("stem")}=bank_questions.stem), calculator=(SELECT ${J("c")} FROM json_each(?2) j WHERE ${J("stem")}=bank_questions.stem)
      WHERE metadata_reviewed=0 AND skill_id IN (SELECT id FROM bank_skills WHERE course_id=?1) AND stem IN (SELECT ${J("stem")} FROM json_each(?2) j)`).bind(courseId, JSON.stringify(f.old)),
    db.prepare(`UPDATE lesson_questions SET stem=(SELECT ${J("tagged")} FROM json_each(?2) j WHERE ${J("stem")}=lesson_questions.stem)
      WHERE lesson_id IN (SELECT id FROM lessons WHERE course_id=?1) AND stem IN (SELECT ${J("stem")} FROM json_each(?2) j)`).bind(courseId, JSON.stringify(f.old)),
    // New quiz questions, and their copies in the question bank for the quiz builder.
    db.prepare(`INSERT INTO lesson_questions (lesson_id,position,stem,choices,correct_index,explanation)
      SELECT l.id,${J("pos")},${J("tagged")},${J("choices")},${J("ok")},${J("ex")} FROM json_each(?2) j ${LESSON}
      WHERE NOT EXISTS (SELECT 1 FROM lesson_questions q WHERE q.lesson_id=l.id AND q.stem=${J("tagged")})`).bind(courseId, JSON.stringify(f.qs)),
    db.prepare(`INSERT OR IGNORE INTO bank_questions (skill_id,position,type,difficulty,calculator,stem,choices,correct_index,explanation,max_points,estimated_minutes,source,status,legacy_lesson_question_id)
      SELECT s.id,${J("pos")},'mcq',${J("d")},${J("c")},${J("stem")},q.choices,q.correct_index,q.explanation,1,CASE ${J("c")} WHEN 1 THEN 3 ELSE 2 END,'claude-draft','live',q.id
      FROM json_each(?2) j ${LESSON} JOIN bank_skills s ON s.lesson_id=l.id JOIN lesson_questions q ON q.lesson_id=l.id AND q.stem=${J("tagged")}`).bind(courseId, JSON.stringify(f.qs)),
    // Free-response questions live in the question bank only.
    db.prepare(`INSERT INTO bank_questions (skill_id,position,type,difficulty,calculator,stem,explanation,rubric,max_points,estimated_minutes,tags,source,status)
      SELECT s.id,${J("pos")},'frq',${J("d")},${J("c")},${J("stem")},${J("ex")},${J("rubric")},${J("pts")},${FRQ_MINUTES},${J("tags")},'claude-draft','live'
      FROM json_each(?2) j ${LESSON} JOIN bank_skills s ON s.lesson_id=l.id
      WHERE NOT EXISTS (SELECT 1 FROM bank_questions b WHERE b.skill_id=s.id AND b.type='frq' AND b.stem=${J("stem")})`).bind(courseId, JSON.stringify(f.frqs)),
  ]);
}

export async function handleCoursePacks(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url), m = url.pathname.match(/^\/api\/course-packs\/(\d+)$/);
  if (!m) return null;
  const user = await currentUser(request, env);
  if (!user) return fail("Please log in.", 401, "login_required");
  if (user.role !== "admin") return fail("Not found.", 404);
  if (user.must_change_password === 1) return fail("Please set a new password first.", 403, "must_change_password");
  const courseId = Number(m[1]);
  const course = await env.DB.prepare("SELECT title FROM courses WHERE id=?").bind(courseId).first<{ title: string }>();
  if (!course) return fail("Course not found.", 404);
  const packs = PACKS.filter((p) => p.course === course.title);
  if (request.method === "POST") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
    for (const p of packs) await loadPack(env.DB, courseId, p);
  } else if (request.method !== "GET") return fail("Method not allowed.", 405);
  return json({ packs: await Promise.all(packs.map((p) => status(env.DB, courseId, p))) });
}
