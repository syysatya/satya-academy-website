// Course packs: extra lesson text, tagged quiz questions and free-response questions kept in Git
// (content/<course>/packs/*.json, written with scripts/<course>/) and loaded with one button on the course page.
// Loading is safe to repeat: it only adds what is missing and never removes or overwrites a teacher's own edits.
// The AP Calculus packs also create the units and topics that a course does not have yet. AB and BC share one set of notes; topics marked bc go to BC only.
// Routes (admin): GET and POST /api/course-packs/<courseId>   (POST {pack: name} loads one unit)
import type { Env } from "./worker";
import { currentUser, fail, json } from "./platform";
import { scoredCount } from "./sheet-state";
import math8Sheets1 from "../content/math-8/worksheets/unit-1.json" with { type: "json" };
import apPrecalc1 from "../content/ap-precalculus/packs/unit-1.json" with { type: "json" };
import apPrecalc2 from "../content/ap-precalculus/packs/unit-2.json" with { type: "json" };
import apPrecalc3 from "../content/ap-precalculus/packs/unit-3.json" with { type: "json" };
import apPrecalc4 from "../content/ap-precalculus/packs/unit-4.json" with { type: "json" };
import { POWER_BI } from "./power-bi-packs";
import calc2_10 from "../content/calculus-2/packs/chapter-10.json" with { type: "json" };
import calc2_11 from "../content/calculus-2/packs/chapter-11.json" with { type: "json" };
import apCalc0 from "../content/ap-calculus/packs/unit-0.json" with { type: "json" };
import apCalc1 from "../content/ap-calculus/packs/unit-1.json" with { type: "json" };
import apCalc2 from "../content/ap-calculus/packs/unit-2.json" with { type: "json" };
import apCalc3 from "../content/ap-calculus/packs/unit-3.json" with { type: "json" };
import apCalc4 from "../content/ap-calculus/packs/unit-4.json" with { type: "json" };
import apCalc5 from "../content/ap-calculus/packs/unit-5.json" with { type: "json" };
import apCalc6 from "../content/ap-calculus/packs/unit-6.json" with { type: "json" };
import apCalc7 from "../content/ap-calculus/packs/unit-7.json" with { type: "json" };
import apCalc8 from "../content/ap-calculus/packs/unit-8.json" with { type: "json" };
import apCalc9 from "../content/ap-calculus/packs/unit-9.json" with { type: "json" };
import apCalc10 from "../content/ap-calculus/packs/unit-10.json" with { type: "json" };

import geometry9 from "../content/high-school-geometry/packs/unit-9.json" with { type: "json" };
import geometry10 from "../content/high-school-geometry/packs/unit-10.json" with { type: "json" };
import geometry8 from "../content/high-school-geometry/packs/unit-8.json" with { type: "json" };
import geometry7 from "../content/high-school-geometry/packs/unit-7.json" with { type: "json" };
import geometry6 from "../content/high-school-geometry/packs/unit-6.json" with { type: "json" };
import geometry5 from "../content/high-school-geometry/packs/unit-5.json" with { type: "json" };
import geometry4 from "../content/high-school-geometry/packs/unit-4.json" with { type: "json" };
import geometry3 from "../content/high-school-geometry/packs/unit-3.json" with { type: "json" };
import geometry2 from "../content/high-school-geometry/packs/unit-2.json" with { type: "json" };
import geometry1 from "../content/high-school-geometry/packs/unit-1.json" with { type: "json" };
import preCalc11_1 from "../content/pre-calculus-11/packs/unit-1.json" with { type: "json" };
import preCalc11_2 from "../content/pre-calculus-11/packs/unit-2.json" with { type: "json" };
import preCalc11_3 from "../content/pre-calculus-11/packs/unit-3.json" with { type: "json" };
import preCalc11_4 from "../content/pre-calculus-11/packs/unit-4.json" with { type: "json" };
import preCalc11_5 from "../content/pre-calculus-11/packs/unit-5.json" with { type: "json" };
import preCalc11_6 from "../content/pre-calculus-11/packs/unit-6.json" with { type: "json" };
import preCalc11_7 from "../content/pre-calculus-11/packs/unit-7.json" with { type: "json" };
import preCalc11_8 from "../content/pre-calculus-11/packs/unit-8.json" with { type: "json" };
import preCalc11_9 from "../content/pre-calculus-11/packs/unit-9.json" with { type: "json" };
import math8_1 from "../content/math-8/packs/unit-1.json" with { type: "json" };
import math8_2 from "../content/math-8/packs/unit-2.json" with { type: "json" };
import math8_3 from "../content/math-8/packs/unit-3.json" with { type: "json" };
import math8_4 from "../content/math-8/packs/unit-4.json" with { type: "json" };
import math8_5 from "../content/math-8/packs/unit-5.json" with { type: "json" };
import math8_6 from "../content/math-8/packs/unit-6.json" with { type: "json" };
import math8_7 from "../content/math-8/packs/unit-7.json" with { type: "json" };
import math8_8 from "../content/math-8/packs/unit-8.json" with { type: "json" };
import math8_9 from "../content/math-8/packs/unit-9.json" with { type: "json" };
import excel1 from "../content/excel/packs/unit-1.json" with { type: "json" };
import excel2 from "../content/excel/packs/unit-2.json" with { type: "json" };
import excel3 from "../content/excel/packs/unit-3.json" with { type: "json" };
import excel4 from "../content/excel/packs/unit-4.json" with { type: "json" };
import excel5 from "../content/excel/packs/unit-5.json" with { type: "json" };
import sat1 from "../content/digital-sat-math/packs/unit-1.json" with { type: "json" };
import sat2 from "../content/digital-sat-math/packs/unit-2.json" with { type: "json" };
import sat3 from "../content/digital-sat-math/packs/unit-3.json" with { type: "json" };
import sat4 from "../content/digital-sat-math/packs/unit-4.json" with { type: "json" };
import sat5 from "../content/digital-sat-math/packs/unit-5.json" with { type: "json" };
import sat6 from "../content/digital-sat-math/packs/unit-6.json" with { type: "json" };
import sat7 from "../content/digital-sat-math/packs/unit-7.json" with { type: "json" };
import sat8 from "../content/digital-sat-math/packs/unit-8.json" with { type: "json" };
import sat9 from "../content/digital-sat-math/packs/unit-9.json" with { type: "json" };
import sat10 from "../content/digital-sat-math/packs/unit-10.json" with { type: "json" };
import sat11 from "../content/digital-sat-math/packs/unit-11.json" with { type: "json" };
import satTests from "../content/digital-sat-math/packs/test-questions.json" with { type: "json" };
import excel6 from "../content/excel/packs/unit-6.json" with { type: "json" };

interface PackQ { difficulty: string; calculator?: number; stem: string; choices: string[]; correctIndex: number; explanation: string }
interface PackB { type: "mcq" | "numeric"; difficulty: string; stem: string; choices?: string[]; correctIndex?: number; answers?: string[]; explanation: string; tags?: string } // question bank only: type-in questions and questions kept for practice tests
interface PackF { kind: string; calculator: number; difficulty: string; stem: string; rubric: { points: number; criterion: string }[]; solution: string }
interface Topic { lesson: string; focus: string; objectives?: string; bc?: boolean; was?: string; position?: number; existing?: { stem: string; difficulty: string; calculator: number }[]; questions: PackQ[]; frqs: PackF[]; bank?: PackB[] }
// Graded work, grading rules and practice labs of a course (tables from migration 0083). Loading again updates the text of labs; it never changes work a teacher edited.
interface Work { code: string; component: string; title: string; unit: string; instructions: string; maxScore: number; required: boolean; open: boolean; rubric: { points: number; criterion: string }[] }
interface Lab { lab: string; code: string; category: string; difficulty: string; title: string; problem: string; dataset: string; expected: string; checkpoint: string; answer: number; tolerance: number; hints: string[]; solution: string; explanation: string; criteria: string[]; version: string }
export interface Extras { course: string; name: string; topics: Topic[]; outline: { units: { pos: number; title: string; description: string }[]; lessons: { pos: number; lesson: string; unit: string; minutes: number; obj: string }[] }; grading: { weights: Record<string, number>; pass: number; merit: number; distinction: number; attendance: number }; work: Work[]; labs: Lab[] }
const isExtras = (p: Pack | Extras): p is Extras => "labs" in p;
export interface PackSheet { lesson: string; title: string; kind: string; source: string }
export interface Pack { course: string; name: string; create?: boolean; calculator?: number; topics: Topic[]; sheets?: PackSheet[] } // calculator: 1 when a calculator is allowed on every question (Digital SAT)
const CALC = [apCalc0, apCalc1, apCalc2, apCalc3, apCalc4, apCalc5, apCalc6, apCalc7, apCalc8, apCalc9, apCalc10] as { name: string; topics: Topic[] }[];
function calculus(course: string, bc: boolean): Pack[] {
  let position = 0; // Unit 0 comes first, so topic 1.1 is number 1, as in the AB course already on the site
  return CALC.map((u) => ({ course, name: u.name, create: true, topics: u.topics.filter((t) => bc || !t.bc).map((t) => ({ ...t, position: position++ })) })).filter((u) => u.topics.length);
}
const PACKS: (Pack | Extras)[] = [calc2_10 as Pack, calc2_11 as Pack, apPrecalc1 as Pack, apPrecalc2 as Pack, apPrecalc3 as Pack, apPrecalc4 as Pack, ...calculus("AP Calculus AB", false), ...calculus("AP Calculus BC", true), geometry1 as Pack, geometry2 as Pack, geometry3 as Pack, geometry4 as Pack, geometry5 as Pack, geometry6 as Pack, geometry7 as Pack, geometry8 as Pack, geometry9 as Pack, geometry10 as Pack,
  ...([preCalc11_1, preCalc11_2, preCalc11_3, preCalc11_4, preCalc11_5, preCalc11_6, preCalc11_7, preCalc11_8, preCalc11_9] as Pack[]), ...([{ ...math8_1, sheets: math8Sheets1 }, math8_2, math8_3, math8_4, math8_5, math8_6, math8_7, math8_8, math8_9] as unknown as Pack[]), excel1 as Pack, excel2 as Pack, excel3 as Pack, excel4 as Pack, excel5 as Pack, excel6 as Pack, sat1 as Pack, sat2 as Pack, sat3 as Pack, sat4 as Pack, sat5 as Pack, sat6 as Pack, sat7 as Pack, sat8 as Pack, sat9 as Pack, sat10 as Pack, sat11 as Pack, satTests as Pack, ...(POWER_BI as (Pack | Extras)[])];
const FRQ_MINUTES = 17;

// "**Medium · Calculator** · " in front of a lesson question, like the Low/Medium/High labels of the Class 10 course.
// Courses without a calculator section leave "calculator" out and get just "**Medium** · ".
const LABEL: Record<string, string> = { easy: "Low", medium: "Medium", hard: "High" };
export const quizStem = (q: { difficulty: string; calculator?: number; stem: string }) =>
  !q.difficulty ? q.stem : q.calculator === undefined ? `**${LABEL[q.difficulty] || "Medium"}** · ${q.stem}` : `**${LABEL[q.difficulty] || "Medium"} · ${q.calculator ? "Calculator" : "No calculator"}** · ${q.stem}`;

const flat = (pack: Pack) => ({
  topics: pack.topics.map((t) => ({ lesson: t.lesson, focus: t.focus, heading: t.focus.split("\n")[0], pos: t.position ?? 0, obj: t.objectives || "", was: t.was || "" })),
  old: pack.topics.flatMap((t) => (t.existing || []).map((q) => ({ lesson: t.lesson, stem: q.stem, tagged: quizStem(q), d: q.difficulty, c: q.calculator }))),
  qs: pack.topics.flatMap((t) => t.questions.map((q, i) => ({ lesson: t.lesson, pos: 100 + i, stem: q.stem, tagged: quizStem(q), choices: JSON.stringify(q.choices), ok: q.correctIndex, ex: q.explanation, d: q.difficulty || "medium", c: q.calculator ?? pack.calculator ?? 0 }))),
  extra: pack.topics.flatMap((t) => (t.bank || []).map((q, i) => ({ lesson: t.lesson, pos: 300 + i, type: q.type, stem: q.stem, d: q.difficulty, c: pack.calculator ?? 0, choices: JSON.stringify(q.type === "numeric" ? q.answers : q.choices), ok: q.correctIndex ?? null, ex: q.explanation, tags: q.tags || "" }))),
  frqs: pack.topics.flatMap((t) => t.frqs.map((q, i) => ({ lesson: t.lesson, pos: 200 + i, stem: q.stem, d: q.difficulty, c: q.calculator, rubric: JSON.stringify(q.rubric), pts: q.rubric.reduce((s, r) => s + r.points, 0), ex: q.solution, tags: q.kind }))),
});
const J = (k: string) => `json_extract(j.value,'$.${k}')`;
const LESSON = `JOIN lessons l ON l.course_id=?1 AND l.title=${J("lesson")}`;

// The pack's rows as a small table r (lid = the topic's id), so each JSON value is read once. Reading it again for every
// question it was compared with once used up the database's 10-second allowance ("D1 DB is overloaded").
const rows = (...k: string[]) => `WITH j AS MATERIALIZED (SELECT ${["lesson", ...k].map((x) => `${J(x)} AS ${x}`).join(",")} FROM json_each(?2) j),
  r AS MATERIALIZED (SELECT l.id AS lid,j.* FROM lessons l JOIN j ON j.lesson=l.title WHERE l.course_id=?1)`;

async function extrasStatus(db: D1Database, courseId: number, pack: Extras) {
  const r = await db.prepare(`SELECT (SELECT COUNT(*) FROM json_each(?2) j WHERE NOT EXISTS (SELECT 1 FROM lab_challenges c WHERE c.course_id=?1 AND c.code=${J("code")} AND c.version=${J("version")})) AS labs,
      (SELECT COUNT(*) FROM json_each(?3) j WHERE NOT EXISTS (SELECT 1 FROM course_assessments x JOIN assignments a ON a.id=x.assignment_id WHERE a.course_id=?1 AND x.code=j.value)) AS work,
      (SELECT COUNT(*) FROM json_each(?4) j WHERE NOT EXISTS (SELECT 1 FROM lessons l WHERE l.course_id=?1 AND l.title=j.value)) AS lessons`)
    .bind(courseId, JSON.stringify(pack.labs.map((l) => ({ code: l.code, version: l.version }))), JSON.stringify(pack.work.map((w) => w.code)), JSON.stringify(pack.outline.lessons.map((l) => l.lesson))).first<{ labs: number; work: number; lessons: number }>().catch(() => null); // null: migration 0083 is missing
  return { name: pack.name, topics: 0, found: 0, newQuestions: 0, newFrqs: 0, newLabs: r?.labs ?? 0, newWork: r?.work ?? 0, newLessons: r?.lessons ?? 0 };
}
export async function loadExtras(db: D1Database, courseId: number, pack: Extras) {
  const g = pack.grading, col = ["lab", "code", "category", "difficulty", "title", "problem", "dataset", "expected", "checkpoint", "answer", "tolerance", "hints", "solution", "explanation", "criteria", "version"];
  const units = JSON.stringify(pack.outline.units), lessons = JSON.stringify(pack.outline.lessons);
  await db.batch([
    // The whole outline first: units and lessons that are not written yet show as "Coming soon".
    db.prepare(`INSERT OR IGNORE INTO course_units (course_id,position,title,description) SELECT ?1,${J("pos")},${J("title")},${J("description")} FROM json_each(?2) j`).bind(courseId, units),
    db.prepare(`UPDATE course_units SET description=(SELECT ${J("description")} FROM json_each(?2) j WHERE ${J("title")}=course_units.title) WHERE course_id=?1 AND description='' AND title IN (SELECT ${J("title")} FROM json_each(?2) j)`).bind(courseId, units),
    db.prepare(`INSERT INTO lessons (course_id,position,title,unit_title,estimated_minutes,objectives,published) SELECT ?1,${J("pos")},${J("lesson")},${J("unit")},${J("minutes")},${J("obj")},1 FROM json_each(?2) j
      WHERE NOT EXISTS (SELECT 1 FROM lessons l WHERE l.course_id=?1 AND l.title=${J("lesson")})`).bind(courseId, lessons),
    db.prepare("INSERT OR IGNORE INTO course_grading (course_id,weights,pass_score,merit_score,distinction_score,min_attendance) VALUES (?,?,?,?,?,?)").bind(courseId, JSON.stringify(g.weights), g.pass, g.merit, g.distinction, g.attendance),
    ...pack.work.flatMap((w, i) => {
      const missing = "NOT EXISTS (SELECT 1 FROM course_assessments x JOIN assignments b ON b.id=x.assignment_id WHERE b.course_id=?1 AND x.code=?2)";
      return [
        db.prepare(`INSERT INTO assignments (course_id,title,instructions,max_score) SELECT ?1,?3,?4,?5 WHERE ${missing}`).bind(courseId, w.code, w.title, w.instructions, w.maxScore),
        db.prepare(`INSERT INTO course_assessments (assignment_id,component,code,unit_title,position,required,is_open,rubric)
          SELECT MAX(a.id),?4,?2,?5,?6,?7,?8,?9 FROM assignments a WHERE a.course_id=?1 AND a.title=?3 AND a.user_id IS NULL AND ${missing} HAVING MAX(a.id) IS NOT NULL`)
          .bind(courseId, w.code, w.title, w.component, w.unit, i + 1, w.required ? 1 : 0, w.open ? 1 : 0, JSON.stringify(w.rubric)),
      ];
    }),
    db.prepare(`INSERT INTO lab_challenges (course_id,position,${col.join(",")}) SELECT ?1,j.key+1,${col.map(J).join(",")} FROM json_each(?2) j WHERE 1
      ON CONFLICT(course_id,code) DO UPDATE SET position=excluded.position,${col.filter((c) => c !== "code").map((c) => `${c}=excluded.${c}`).join(",")}`).bind(courseId, JSON.stringify(pack.labs)),
  ]);
}

async function status(db: D1Database, courseId: number, pack: Pack | Extras) {
  if (isExtras(pack)) return extrasStatus(db, courseId, pack);
  const f = flat(pack);
  // A pack that creates its topics counts them all as waiting; the others only fill topics that are already in the course.
  const has = pack.create ? "1" : `EXISTS (SELECT 1 FROM lessons l WHERE l.course_id=?1 AND l.title=${J("lesson")})`;
  const r = await db.prepare(`SELECT (SELECT COUNT(*) FROM json_each(?2) j ${LESSON}) AS ls,
      (SELECT COUNT(*) FROM json_each(?3) j WHERE ${has} AND NOT EXISTS (SELECT 1 FROM lesson_questions q JOIN lessons l ON l.id=q.lesson_id WHERE l.course_id=?1 AND l.title=${J("lesson")} AND q.stem=${J("tagged")})) AS qs,
      (SELECT COUNT(*) FROM json_each(?4) j WHERE ${has} AND NOT EXISTS (SELECT 1 FROM bank_questions b JOIN bank_skills s ON s.id=b.skill_id JOIN lessons l ON l.id=s.lesson_id WHERE l.course_id=?1 AND l.title=${J("lesson")} AND b.type='frq' AND b.stem=${J("stem")})) AS fr,
      (SELECT COUNT(*) FROM json_each(?5) j WHERE ${has} AND NOT EXISTS (SELECT 1 FROM bank_questions b JOIN bank_skills s ON s.id=b.skill_id JOIN lessons l ON l.id=s.lesson_id WHERE l.course_id=?1 AND l.title=${J("lesson")} AND b.type=${J("type")} AND b.stem=${J("stem")})) AS ex`)
    .bind(courseId, JSON.stringify(f.topics.map((t) => ({ lesson: t.lesson }))), JSON.stringify(f.qs.map((q) => ({ lesson: q.lesson, tagged: q.tagged }))), JSON.stringify(f.frqs.map((q) => ({ lesson: q.lesson, stem: q.stem }))), JSON.stringify(f.extra.map((q) => ({ lesson: q.lesson, type: q.type, stem: q.stem })))).first<{ ls: number; qs: number; fr: number; ex: number }>();
  const ls = pack.create ? pack.topics.length : r?.ls, qs = (r?.qs ?? 0) + (r?.ex ?? 0), fr = r?.fr;
  return { name: pack.name, topics: pack.topics.length, found: ls ?? 0, newQuestions: qs ?? 0, newFrqs: fr ?? 0, newLessons: pack.create ? pack.topics.length - (r?.ls ?? 0) : 0, newSheets: await newSheets(db, courseId, pack) };
}

// Interactive worksheets that come with a pack (content/<course>/worksheets), for lessons of this course. One that is already there, by lesson, title and type, is left as it is:
// students may have answered it, and the teacher may have edited it.
const NEW_SHEETS = (j: string) => `FROM json_each(${j}) j JOIN lessons l ON l.id=(SELECT MIN(x.id) FROM lessons x WHERE x.course_id=?1 AND x.title=json_extract(j.value,'$.lesson'))
  WHERE NOT EXISTS (SELECT 1 FROM lesson_sheets s WHERE s.lesson_id=l.id AND s.title=json_extract(j.value,'$.title') AND s.kind=json_extract(j.value,'$.kind'))`;
async function newSheets(db: D1Database, courseId: number, pack: Pack): Promise<number> {
  if (!pack.sheets?.length) return 0;
  const heads = pack.sheets.map(({ lesson, title, kind }) => ({ lesson, title, kind })), missing = await db.prepare(`SELECT COUNT(*) AS n ${NEW_SHEETS("?2")}`).bind(courseId, JSON.stringify(heads)).first<number>("n");
  const lessons = await db.prepare("SELECT COUNT(*) AS n FROM json_each(?2) j WHERE EXISTS (SELECT 1 FROM lessons x WHERE x.course_id=?1 AND x.title=json_extract(j.value,'$.lesson'))").bind(courseId, JSON.stringify(heads)).first<number>("n");
  return (missing ?? 0) + (pack.create ? heads.length - (lessons ?? 0) : 0); // lessons that are not loaded yet will bring theirs
}
async function loadSheets(db: D1Database, courseId: number, pack: Pack, teacherId: number) {
  if (!pack.sheets?.length || !teacherId) return;
  await db.prepare(`INSERT INTO lesson_sheets (token,teacher_id,title,source,kind,lesson_id,status,scored)
    SELECT lower(hex(randomblob(12))),?3,json_extract(j.value,'$.title'),json_extract(j.value,'$.source'),json_extract(j.value,'$.kind'),l.id,'live',json_extract(j.value,'$.scored') ${NEW_SHEETS("?2")} ORDER BY j.key`)
    .bind(courseId, JSON.stringify(pack.sheets.map((s) => ({ ...s, scored: scoredCount(s.source) }))), teacherId).run();
}

export async function loadPack(db: D1Database, courseId: number, pack: Pack) {
  const f = flat(pack);
  const topics = JSON.stringify(f.topics);
  // A course that already has this unit keeps its own spelling of the name ("Unit 1 - X" or "Unit 1 – X"), so students' learning plans still point at it.
  const unit = (pack.create && (await db.prepare("SELECT title FROM course_units WHERE course_id=?1 AND REPLACE(title,'–','-')=REPLACE(?2,'–','-') ORDER BY position,id LIMIT 1").bind(courseId, pack.name).first<string>("title"))) || pack.name;
  await db.batch([
    ...(pack.create ? [
      db.prepare("INSERT OR IGNORE INTO course_units (course_id,position,title) VALUES (?,?,?)").bind(courseId, f.topics[0].pos, unit),
      db.prepare(`INSERT INTO lessons (course_id,position,title,unit_title,content,objectives,published) SELECT ?1,${J("pos")},${J("lesson")},?3,${J("focus")},${J("obj")},1 FROM json_each(?2) j
        WHERE NOT EXISTS (SELECT 1 FROM lessons l WHERE l.course_id=?1 AND l.title=${J("lesson")})`).bind(courseId, topics, unit),
      db.prepare(`UPDATE lessons SET objectives=(SELECT ${J("obj")} FROM json_each(?2) j WHERE ${J("lesson")}=lessons.title) WHERE course_id=?1 AND COALESCE(objectives,'')='' AND title IN (SELECT ${J("lesson")} FROM json_each(?2) j)`).bind(courseId, topics),
      // Worksheets imported before these lessons were here have no lesson yet: file each under the lesson its title starts with ("1.1 Moving in the Plane: Class Notes").
      // (substr, not LIKE: Cloudflare D1 refuses LIKE patterns over 50 bytes, which the local tests do not show.)
      // Only when no other course has a lesson of that name, and the lesson does not have this worksheet already.
      db.prepare(`UPDATE lesson_sheets SET lesson_id=(SELECT MIN(l.id) FROM lessons l WHERE l.course_id=?1 AND substr(lesson_sheets.title,1,length(l.title)+2)=l.title||': ' AND l.title IN (SELECT ${J("lesson")} FROM json_each(?2) j))
        WHERE lesson_id IS NULL AND EXISTS (SELECT 1 FROM lessons l WHERE l.course_id=?1 AND substr(lesson_sheets.title,1,length(l.title)+2)=l.title||': ' AND l.title IN (SELECT ${J("lesson")} FROM json_each(?2) j)
          AND NOT EXISTS (SELECT 1 FROM lessons o WHERE o.course_id<>?1 AND o.title=l.title) AND NOT EXISTS (SELECT 1 FROM lesson_sheets s WHERE s.lesson_id=l.id AND s.title=lesson_sheets.title AND s.kind=lesson_sheets.kind))`).bind(courseId, topics),
    ] : []),
    // Lesson text: add the exam-focus section once, below whatever is there.
    db.prepare(`UPDATE lessons SET content=CASE WHEN TRIM(content, char(10)||' ')='' THEN '' ELSE RTRIM(content, char(10)||' ')||char(10)||char(10) END||(SELECT ${J("focus")} FROM json_each(?2) j WHERE ${J("lesson")}=lessons.title)
      WHERE course_id=?1 AND EXISTS (SELECT 1 FROM json_each(?2) j WHERE ${J("lesson")}=lessons.title AND INSTR(lessons.content, ${J("heading")})=0)`).bind(courseId, JSON.stringify(f.topics)),
    // A topic from the course outline under an older name becomes this lesson's topic (its id stays, so class logs and plans keep it).
    db.prepare(`UPDATE OR IGNORE bank_skills SET title=(SELECT ${J("lesson")} FROM json_each(?2) j WHERE ${J("was")}=bank_skills.title)
      WHERE course_id=?1 AND lesson_id IS NULL AND title IN (SELECT ${J("was")} FROM json_each(?2) j WHERE ${J("was")}<>'')`).bind(courseId, topics),
    // Every topic needs its question-bank skill. A skill made earlier with the same title (course outline, CSV import) is linked to the topic first:
    // titles are unique per course, so the INSERT below would skip it and the topic's questions would never load.
    db.prepare(`UPDATE bank_skills SET lesson_id=(SELECT MIN(l.id) FROM lessons l WHERE l.course_id=?1 AND l.title=bank_skills.title),
        unit_id=COALESCE(unit_id,(SELECT cu.id FROM lessons l JOIN course_units cu ON cu.course_id=l.course_id AND cu.title=l.unit_title WHERE l.course_id=?1 AND l.title=bank_skills.title ORDER BY l.id LIMIT 1))
      WHERE course_id=?1 AND lesson_id IS NULL AND title IN (SELECT ${J("lesson")} FROM json_each(?2) j)
        AND NOT EXISTS (SELECT 1 FROM bank_skills s JOIN lessons l ON l.id=s.lesson_id WHERE l.course_id=?1 AND l.title=bank_skills.title)`).bind(courseId, topics),
    db.prepare(`INSERT OR IGNORE INTO bank_skills (course_id,unit_id,title,ap_topic,lesson_id,position)
      SELECT l.course_id,(SELECT cu.id FROM course_units cu WHERE cu.course_id=l.course_id AND cu.title=l.unit_title),l.title,substr(l.title,1,instr(l.title,' ')-1),l.id,l.position
      FROM json_each(?2) j ${LESSON} WHERE NOT EXISTS (SELECT 1 FROM bank_skills s WHERE s.lesson_id=l.id)`).bind(courseId, JSON.stringify(f.topics)),
    // Questions already in the course: tag their bank copy (unless the teacher reviewed it), then label the lesson question.
    db.prepare(`UPDATE bank_questions SET difficulty=(SELECT ${J("d")} FROM json_each(?2) j WHERE ${J("stem")}=bank_questions.stem), calculator=(SELECT ${J("c")} FROM json_each(?2) j WHERE ${J("stem")}=bank_questions.stem)
      WHERE metadata_reviewed=0 AND skill_id IN (SELECT id FROM bank_skills WHERE course_id=?1) AND stem IN (SELECT ${J("stem")} FROM json_each(?2) j)`).bind(courseId, JSON.stringify(f.old)),
    db.prepare(`UPDATE lesson_questions SET stem=(SELECT ${J("tagged")} FROM json_each(?2) j WHERE ${J("stem")}=lesson_questions.stem)
      WHERE lesson_id IN (SELECT id FROM lessons WHERE course_id=?1) AND stem IN (SELECT ${J("stem")} FROM json_each(?2) j)`).bind(courseId, JSON.stringify(f.old)),
    // New quiz questions, and their copies in the question bank for the quiz builder.
    db.prepare(`${rows("pos", "tagged", "choices", "ok", "ex")} INSERT INTO lesson_questions (lesson_id,position,stem,choices,correct_index,explanation)
      SELECT r.lid,r.pos,r.tagged,r.choices,r.ok,r.ex FROM r
      WHERE NOT EXISTS (SELECT 1 FROM lesson_questions q WHERE q.lesson_id=r.lid AND q.stem=r.tagged)`).bind(courseId, JSON.stringify(f.qs)),
    db.prepare(`${rows("pos", "tagged", "stem", "d", "c")} INSERT OR IGNORE INTO bank_questions (skill_id,position,type,difficulty,calculator,stem,choices,correct_index,explanation,max_points,estimated_minutes,source,status,legacy_lesson_question_id)
      SELECT s.id,r.pos,'mcq',r.d,r.c,r.stem,q.choices,q.correct_index,q.explanation,1,CASE r.c WHEN 1 THEN 3 ELSE 2 END,'claude-draft','live',q.id
      FROM r CROSS JOIN lesson_questions q ON q.lesson_id=r.lid AND q.stem=r.tagged JOIN bank_skills s ON s.lesson_id=r.lid
      WHERE NOT EXISTS (SELECT 1 FROM bank_questions b WHERE b.legacy_lesson_question_id=q.id)`).bind(courseId, JSON.stringify(f.qs)),
    // Type-in questions and test questions live in the question bank only.
    db.prepare(`INSERT INTO bank_questions (skill_id,position,type,difficulty,calculator,stem,choices,correct_index,explanation,max_points,estimated_minutes,tags,source,status)
      SELECT s.id,${J("pos")},${J("type")},${J("d")},${J("c")},${J("stem")},${J("choices")},${J("ok")},${J("ex")},1,2,${J("tags")},'claude-draft','live'
      FROM json_each(?2) j ${LESSON} JOIN bank_skills s ON s.lesson_id=l.id
      WHERE NOT EXISTS (SELECT 1 FROM bank_questions b WHERE b.skill_id=s.id AND b.type=${J("type")} AND b.stem=${J("stem")})`).bind(courseId, JSON.stringify(f.extra)),
    // Free-response questions live in the question bank only.
    db.prepare(`INSERT INTO bank_questions (skill_id,position,type,difficulty,calculator,stem,explanation,rubric,max_points,estimated_minutes,tags,source,status)
      SELECT s.id,${J("pos")},'frq',${J("d")},${J("c")},${J("stem")},${J("ex")},${J("rubric")},${J("pts")},CASE ${J("pts")} WHEN 9 THEN 15 WHEN 4 THEN 7 ELSE ${FRQ_MINUTES} END,${J("tags")},'claude-draft','live'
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
  let packs = PACKS.filter((p) => p.course === course.title);
  if (request.method === "POST") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
    const body = (await request.json().catch(() => ({}))) as { pack?: string }; // one unit at a time keeps each request small
    if (body && body.pack) packs = packs.filter((p) => p.name === body.pack);
    try { for (const p of packs) await (isExtras(p) ? loadExtras(env.DB, courseId, p) : loadPack(env.DB, courseId, p).then(() => loadSheets(env.DB, courseId, p, user.id))); return json({ packs: await Promise.all(packs.map((p) => status(env.DB, courseId, p))) }); }
    catch (e) { // busy: the page waits a little and asks again (loading is safe to repeat)
      if (!/overloaded|reset|timeout|exceeded|Network connection lost/i.test(String(e))) throw e;
      console.warn("Course pack: database busy", String(e)); return fail("The database is busy. Please try again in a minute.", 503, "busy");
    }
  } else if (request.method !== "GET") return fail("Method not allowed.", 405);
  return json({ packs: await Promise.all(packs.map((p) => status(env.DB, courseId, p))) });
}
