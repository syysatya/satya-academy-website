// Digital SAT Math practice tests and progress insights.
// A PRACTICE SIMULATION by Satya Academy, not an official College Board test or scoring engine. The real routing rule is not public,
// so the switch point below is our own choice.
//   Format: two modules of 22 questions, 35 minutes each. Module 1 mixes levels; Module 2 is the easier or the harder set, by the Module 1 result.
//   A test is a normal bank_quizzes row (mode 'midterm'), so autosave, history, the teacher page and the parent page work as for other tests.
//   What makes it adaptive is kept in settings.sat (Sat below). Taking it: cloudflare/quiz.ts and public/quiz.html.
// Questions: live questions tagged "mock". The quiz builder and homework never use them, so students meet them first in a test.
// Skills carry their SAT domain in bank_skills.subtopic.
// Routes: cloudflare/sat-api.ts. This file imports no other server file, so quiz.ts, parent-portal.ts and student-profile.ts can all use it.
// Change the switch point or the minutes without a deployment: app_settings key 'sat_mock', value {"higherFrom":14,"minutes":35}.

type Row = Record<string, unknown>;
export const SAT_COURSE = "Digital SAT Math Mastery";
export const DOMAINS = ["Algebra", "Advanced Math", "Problem Solving and Data Analysis", "Geometry and Trigonometry"];
export const MODULE = 22;
export interface Sat { stage: "m1" | "break" | "m2"; m1: number[]; m2: number[]; minutes: number; higherFrom: number; route: "" | "lower" | "higher"; m1Right: number | null; m2Start: number }
export interface Cand { id: number; domain: string; difficulty: string; seen: number }
type Mix = Record<string, [number, number, number]>; // easy, medium, hard
export const BLUEPRINT: Record<"m1" | "lower" | "higher", Mix> = {
  m1: { "Algebra": [3, 3, 2], "Advanced Math": [2, 3, 2], "Problem Solving and Data Analysis": [1, 2, 1], "Geometry and Trigonometry": [1, 1, 1] },
  lower: { "Algebra": [4, 2, 1], "Advanced Math": [3, 4, 1], "Problem Solving and Data Analysis": [2, 1, 0], "Geometry and Trigonometry": [2, 1, 1] },
  higher: { "Algebra": [0, 2, 5], "Advanced Math": [1, 2, 5], "Problem Solving and Data Analysis": [0, 1, 2], "Geometry and Trigonometry": [0, 1, 3] },
};
const LEVELS = ["easy", "medium", "hard"];

// One module: fills each domain and level, least-seen questions first. A level that runs out borrows from the nearest level of the same domain.
// Questions come out easier first, domains mixed. Returns fewer than 22 ids when the bank is too small.
export function pickModule(cands: Cand[], mix: Mix, skip: number[] = []): number[] {
  const used = new Set(skip), out: { id: number; level: number; r: number }[] = [];
  const pool = cands.map((q) => ({ ...q, level: LEVELS.indexOf(q.difficulty), r: Math.random() })).sort((a, b) => a.seen - b.seen || a.r - b.r);
  for (const [domain, want] of Object.entries(mix)) {
    const left = [...want];
    for (const step of [0, 1, 2]) for (let level = 0; level < 3; level++) while (left[level]) {
      const q = pool.find((x) => !used.has(x.id) && x.domain === domain && Math.abs(x.level - level) <= step);
      if (!q) break;
      used.add(q.id); out.push(q); left[level]--;
    }
  }
  return out.map((x) => ({ ...x, r: Math.random() })).sort((a, b) => a.level - b.level || a.r - b.r).map((x) => x.id);
}
export async function candidates(db: D1Database, userId: number, courseId: number): Promise<Cand[]> {
  // seen counts tests the question was in, answered or not.
  return (await db.prepare(`SELECT q.id, s.subtopic AS domain, q.difficulty, (SELECT COUNT(*) FROM bank_quizzes z, json_each(z.question_ids) j WHERE z.user_id = ?1 AND z.course_id = ?2 AND j.value = q.id) AS seen
    FROM bank_questions q JOIN bank_skills s ON s.id = q.skill_id WHERE s.course_id = ?2 AND q.status = 'live' AND q.type IN ('mcq','numeric') AND q.tags LIKE '%mock%'`).bind(userId, courseId).all<Cand>()).results;
}
export async function config(db: D1Database) {
  let v: Row = {};
  try { v = JSON.parse((await db.prepare("SELECT value FROM app_settings WHERE key = 'sat_mock'").first<{ value: string }>())?.value || "{}"); } catch { /* use the defaults */ }
  const between = (x: unknown, lo: number, hi: number, or: number) => (Number.isInteger(x) && Number(x) >= lo && Number(x) <= hi ? Number(x) : or);
  return { minutes: between(v.minutes, 5, 120, 35), higherFrom: between(v.higherFrom, 1, MODULE, 14) };
}

// Everything about one student's SAT preparation, from marked answers only. Used by the course page, the teacher's student page and the parent page.
export async function satInsights(db: D1Database, userId: number, courseId?: number) {
  const course = courseId ? { id: courseId } : await db.prepare("SELECT c.id FROM courses c JOIN enrollments e ON e.course_id = c.id AND e.user_id = ? WHERE c.title = ?").bind(userId, SAT_COURSE).first<{ id: number }>();
  if (!course) return null;
  const id = course.id;
  const [skills, answers, tests] = await Promise.all([
    db.prepare(`SELECT s.id, s.title, s.subtopic AS domain, l.id AS lessonId, l.unit_title AS unit, (l.content <> '' OR l.video_url <> '' OR l.file_key <> '') AS ready,
        COALESCE(r.mastery, '') AS mastery, r.best_score AS best, r.last_score AS last, (p.user_id IS NOT NULL) AS done, (SELECT COUNT(*) FROM lesson_questions q WHERE q.lesson_id = l.id) AS quiz
      FROM bank_skills s JOIN lessons l ON l.id = s.lesson_id AND l.published = 1 LEFT JOIN lesson_quiz_results r ON r.lesson_id = l.id AND r.user_id = ?1
      LEFT JOIN lesson_progress p ON p.lesson_id = l.id AND p.user_id = ?1 WHERE s.course_id = ?2 ORDER BY l.position, l.id`).bind(userId, id).all<Row>(),
    db.prepare(`SELECT q.skill_id AS skillId, COUNT(*) AS n, SUM(a.is_correct) AS right, SUM(a.seconds) AS sec, SUM(a.seconds > 0) AS timed FROM bank_answers a JOIN bank_questions q ON q.id = a.question_id
      JOIN bank_skills s ON s.id = q.skill_id WHERE a.user_id = ? AND s.course_id = ? AND q.type <> 'frq' GROUP BY q.skill_id`).bind(userId, id).all<Row>(),
    db.prepare(`SELECT id, title, status, score, max_score AS maxScore, submitted_at AS submittedAt, json_extract(settings, '$.sat.route') AS route FROM bank_quizzes
      WHERE user_id = ? AND course_id = ? AND json_extract(settings, '$.sat.stage') IS NOT NULL ORDER BY id DESC LIMIT 20`).bind(userId, id).all<Row>(),
  ]);
  const by = new Map(answers.results.map((a) => [Number(a.skillId), a])), n = (v: unknown) => Number(v) || 0;
  const domains = DOMAINS.map((name) => {
    const t = { name, answered: 0, right: 0, sec: 0, timed: 0, skills: 0, mastered: 0 };
    for (const s of skills.results) if (s.domain === name) {
      const a = by.get(Number(s.id)); t.skills++; if (s.mastery === "mastered") t.mastered++;
      if (a) { t.answered += n(a.n); t.right += n(a.right); t.sec += n(a.sec); t.timed += n(a.timed); }
    }
    return { name, answered: t.answered, right: t.right, accuracy: t.answered ? Math.round((100 * t.right) / t.answered) : null, avgSeconds: t.timed ? Math.round(t.sec / t.timed) : null, skills: t.skills, mastered: t.mastered };
  });
  const levels = { notStarted: 0, attempted: 0, familiar: 0, proficient: 0, mastered: 0 };
  for (const s of skills.results) levels[(s.mastery || "notStarted") as keyof typeof levels]++;
  // Weak: the latest topic quiz is under 80%, or fewer than 70% of at least 3 answers in quizzes and tests are right.
  const weak = skills.results.map((s) => {
    const a = by.get(Number(s.id)), bank = a && n(a.n) >= 3 ? Math.round((100 * n(a.right)) / n(a.n)) : null, quiz = s.last === null ? null : n(s.last);
    const low = [quiz !== null && quiz < 80 ? quiz : 101, bank !== null && bank < 70 ? bank : 101];
    return { id: s.id, title: s.title, domain: s.domain, lessonId: s.ready ? s.lessonId : null, percent: Math.min(...low) };
  }).filter((s) => s.percent <= 100).sort((a, b) => a.percent - b.percent).slice(0, 6);
  const next = skills.results.filter((s) => s.ready && !s.done && !weak.some((w) => w.lessonId === s.lessonId)).slice(0, 3).map((s) => ({ title: s.title, lessonId: s.lessonId, why: "Next in the course" }));
  const recommended = [...weak.filter((w) => w.lessonId).slice(0, 3).map((w) => ({ title: w.title, lessonId: w.lessonId, why: `Review: ${w.percent}% right` })), ...next].slice(0, 4);
  const firstOpen = skills.results.find((s) => !s.done), unitNo = Number((String(firstOpen?.unit || "").match(/\d+/) || [13])[0]);
  const stage = ["Foundation", "Medium", "Advanced", "Challenge and test readiness"][Math.min(3, Math.floor((unitNo - 1) / 4))];
  const units = new Map<string, boolean>(); for (const s of skills.results) units.set(String(s.unit), (units.get(String(s.unit)) ?? true) && !!s.done);
  return { courseId: id, stage, skills: skills.results.length, skillsDone: skills.results.filter((s) => s.done).length, units: units.size, unitsDone: [...units.values()].filter(Boolean).length,
    openLessons: skills.results.filter((s) => s.ready).length, levels, domains, weak, recommended, tests: tests.results };
}
