// Question bank API for the teacher dashboard (step 1c of the quiz builder).
// Teacher routes only: /api/admin/bank/*  (browse, add, edit, version, retire, import, coverage, skills). Writes use POST, like the rest of the site.
// Tables: cloudflare/migrations/0010_question_bank.sql. Rules: cloudflare/bank-rules.ts.
// Lesson quizzes and Practice still read their own tables until a later step switches them to the bank.
import type { Env } from "./worker";
import { currentUser, fail, int, json, readJson, text } from "./platform";
import {
  changesMeaning, coverageLevel, MAX_IMPORT_ROWS, normalizeBankQuestion, normalizeSkillRef, normalizeText, questionCode,
  STATUSES, type BankQuestionInput, type Row, type SkillRef,
} from "./bank-rules";
import { listFlags, setFlagStatus } from "./flags";

type Db = D1Database;
const PAGE = 50;

export async function handleBank(request: Request, env: Env): Promise<Response | null> {
  const url = new URL(request.url);
  const p = url.pathname;
  if (!p.startsWith("/api/admin/bank/")) return null;
  const method = request.method;
  if (method !== "GET" && method !== "HEAD") {
    const origin = request.headers.get("Origin");
    if (origin && origin !== url.origin) return fail("Origin not allowed.", 403);
  }
  try {
    const user = await currentUser(request, env);
    if (!user) return fail("Please log in.", 401, "login_required");
    if (user.role !== "admin") return fail("Teacher only.", 403);
    return await routes(request, env.DB, url, p, method, user.id);
  } catch (error) {
    if (String(error).includes("UNIQUE constraint")) return fail("A skill with that name already exists in this course.", 409);
    console.error("Bank API error", error);
    return fail("Something went wrong. Please try again.", 500);
  }
}

// ---------- reads ----------
const QUESTION_FIELDS = `q.id, q.skill_id AS skillId, q.position, q.type, q.difficulty, q.calculator, q.stem, q.choices, q.correct_index AS correctIndex,
  q.explanation, q.rubric, q.max_points AS maxPoints, q.estimated_minutes AS estimatedMinutes, q.graph, q.image_key AS imageKey, q.tags,
  q.source, q.status, q.metadata_reviewed AS metadataReviewed, q.author, q.teacher_notes AS teacherNotes, q.version, q.replaces_id AS replacesId,
  q.legacy_lesson_question_id AS legacyLessonQuestionId, q.legacy_practice_question_id AS legacyPracticeQuestionId,
  q.created_at AS createdAt, q.updated_at AS updatedAt,
  COALESCE(st.answered, 0) AS answered, COALESCE(st.correct, 0) AS correctAnswers,
  (SELECT COUNT(*) FROM bank_question_flags f WHERE f.question_id = q.id AND f.status = 'open') AS openFlags`;

function shapeQuestion(q: Row) {
  const parse = (v: unknown) => { try { const x = JSON.parse(String(v)); return Array.isArray(x) ? x : []; } catch { return []; } };
  return { ...q, code: questionCode(Number(q.id)), choices: parse(q.choices), rubric: parse(q.rubric) };
}

async function overview(db: Db) {
  const [courses, units, skills, flags] = await Promise.all([
    db.prepare(`SELECT c.id, c.title, c.published, c.archived_at AS archivedAt FROM courses c
      WHERE c.archived_at = '' OR EXISTS (SELECT 1 FROM bank_skills s WHERE s.course_id = c.id) ORDER BY c.archived_at <> '', c.title`).all(),
    db.prepare("SELECT id, course_id AS courseId, title, position FROM course_units ORDER BY course_id, position, id").all(),
    db.prepare(`SELECT s.id, s.course_id AS courseId, s.unit_id AS unitId, s.subtopic, s.title, s.ap_topic AS apTopic,
        s.learning_objective AS learningObjective, s.lesson_id AS lessonId, s.position,
        COALESCE(SUM(q.status = 'live'), 0) AS live,
        COALESCE(SUM(q.status = 'live' AND q.difficulty = 'easy'), 0) AS easy,
        COALESCE(SUM(q.status = 'live' AND q.difficulty = 'medium'), 0) AS medium,
        COALESCE(SUM(q.status = 'live' AND q.difficulty = 'hard'), 0) AS hard,
        COALESCE(SUM(q.status = 'live' AND q.calculator = 1), 0) AS calculator,
        COALESCE(SUM(q.status IN ('draft','reviewed')), 0) AS waiting,
        COALESCE(SUM(q.status <> 'retired' AND q.metadata_reviewed = 0), 0) AS untagged,
        (SELECT COUNT(*) FROM bank_question_flags f JOIN bank_questions fq ON fq.id = f.question_id WHERE fq.skill_id = s.id AND f.status = 'open') AS flags
      FROM bank_skills s LEFT JOIN bank_questions q ON q.skill_id = s.id
      LEFT JOIN course_units cu ON cu.id = s.unit_id
      GROUP BY s.id ORDER BY s.course_id, COALESCE(cu.position, 9999), s.position, s.id`).all<Row>(),
    db.prepare("SELECT COUNT(*) AS n FROM bank_question_flags WHERE status = 'open'").first<{ n: number }>(),
  ]);
  return {
    courses: courses.results, units: units.results, openFlags: flags?.n ?? 0,
    skills: skills.results.map((s) => ({ ...s, level: coverageLevel(Number(s.live)) })),
  };
}

async function listQuestions(db: Db, url: URL) {
  const where: string[] = [], args: unknown[] = [];
  const num = (k: string) => { const v = int(url.searchParams.get(k)); return v && v > 0 ? v : null; };
  const course = num("course"), unit = num("unit"), skill = num("skill");
  if (course) { where.push("s.course_id = ?"); args.push(course); }
  if (unit) { where.push("s.unit_id = ?"); args.push(unit); }
  if (url.searchParams.get("unit") === "none") where.push("s.unit_id IS NULL");
  if (skill) { where.push("s.id = ?"); args.push(skill); }
  const subtopic = text(url.searchParams.get("subtopic"), 120);
  if (subtopic) { where.push("s.subtopic = ?"); args.push(subtopic); }
  const difficulty = text(url.searchParams.get("difficulty"), 10);
  if (["easy", "medium", "hard"].includes(difficulty)) { where.push("q.difficulty = ?"); args.push(difficulty); }
  const status = text(url.searchParams.get("status"), 12);
  if ((STATUSES as readonly string[]).includes(status)) { where.push("q.status = ?"); args.push(status); }
  else if (status !== "all") where.push("q.status <> 'retired'");
  const calc = url.searchParams.get("calculator");
  if (calc === "yes" || calc === "no") { where.push("q.calculator = ?"); args.push(calc === "yes" ? 1 : 0); }
  if (url.searchParams.get("untagged") === "1") where.push("q.metadata_reviewed = 0");
  if (url.searchParams.get("flagged") === "1") where.push("EXISTS (SELECT 1 FROM bank_question_flags f WHERE f.question_id = q.id AND f.status = 'open')");
  const type = url.searchParams.get("type");
  if (type === "mcq" || type === "frq" || type === "numeric") { where.push("q.type = ?"); args.push(type); }
  const search = text(url.searchParams.get("q"), 30); // D1 allows LIKE patterns of at most 50 bytes
  if (search) {
    const code = search.match(/^q-?0*(\d+)$/i);
    if (code) { where.push("q.id = ?"); args.push(Number(code[1])); }
    else { where.push("q.stem LIKE ? ESCAPE '\\'"); args.push("%" + search.replace(/[\\%_]/g, (c) => "\\" + c) + "%"); }
  }
  const offset = Math.max(0, int(url.searchParams.get("offset")) ?? 0);
  const filter = where.length ? "WHERE " + where.join(" AND ") : "";
  const from = `FROM bank_questions q JOIN bank_skills s ON s.id = q.skill_id LEFT JOIN course_units cu ON cu.id = s.unit_id
    LEFT JOIN bank_question_stats st ON st.question_id = q.id ${filter}`;
  const [total, rows] = await Promise.all([
    db.prepare(`SELECT COUNT(*) AS n ${from}`).bind(...args).first<{ n: number }>(),
    db.prepare(`SELECT ${QUESTION_FIELDS}, s.title AS skill, s.subtopic, s.course_id AS courseId ${from}
      ORDER BY s.course_id, COALESCE(cu.position, 9999), s.position, s.id, q.position, q.id LIMIT ${PAGE} OFFSET ?`).bind(...args, offset).all<Row>(),
  ]);
  return { total: total?.n ?? 0, offset, pageSize: PAGE, questions: rows.results.map(shapeQuestion) };
}

async function getQuestion(db: Db, id: number) {
  const q = await db.prepare(`SELECT ${QUESTION_FIELDS}, s.title AS skill, s.subtopic, s.course_id AS courseId, s.unit_id AS unitId
    FROM bank_questions q JOIN bank_skills s ON s.id = q.skill_id LEFT JOIN bank_question_stats st ON st.question_id = q.id WHERE q.id = ?`).bind(id).first<Row>();
  if (!q) return null;
  const versions = await db.prepare(`WITH RECURSIVE chain(id, replaces_id) AS (
      SELECT id, replaces_id FROM bank_questions WHERE id = ?1
      UNION ALL SELECT b.id, b.replaces_id FROM bank_questions b JOIN chain ON b.id = chain.replaces_id)
    SELECT b.id, b.version, b.status, b.updated_at AS updatedAt FROM chain JOIN bank_questions b ON b.id = chain.id ORDER BY b.version DESC`).bind(id).all();
  const newer = await db.prepare("SELECT id FROM bank_questions WHERE replaces_id = ?").bind(id).first<{ id: number }>();
  return { ...shapeQuestion(q), versions: versions.results, replacedBy: newer?.id ?? null };
}

// ---------- writes ----------
function questionValues(v: BankQuestionInput) {
  return [v.type, v.difficulty, v.calculator, v.stem, JSON.stringify(v.choices), v.correctIndex, v.explanation, JSON.stringify(v.rubric),
    v.maxPoints, v.estimatedMinutes, v.graph, v.tags, v.source, v.status, v.author, v.teacherNotes];
}
const INSERT_QUESTION = `INSERT INTO bank_questions (skill_id, position, type, difficulty, calculator, stem, choices, correct_index, explanation, rubric,
  max_points, estimated_minutes, graph, tags, source, status, author, teacher_notes, metadata_reviewed, version, replaces_id)
  VALUES (?1, (SELECT COALESCE(MAX(position), 0) + 1 FROM bank_questions WHERE skill_id = ?1), ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, 1, ?18, ?19)`;

async function skillExists(db: Db, id: number) {
  return !!(await db.prepare("SELECT 1 AS ok FROM bank_skills WHERE id = ?").bind(id).first());
}

async function createQuestion(db: Db, b: Row) {
  const skillId = int(b.skillId);
  if (!skillId || !(await skillExists(db, skillId))) return fail("Choose the skill this question belongs to.");
  const v = normalizeBankQuestion(b, { status: "live", source: "original" });
  if (Array.isArray(v)) return fail(v.join(" "));
  const r = await db.prepare(INSERT_QUESTION).bind(skillId, ...questionValues(v), 1, null).run();
  const id = Number(r.meta.last_row_id);
  await db.prepare("INSERT OR IGNORE INTO bank_question_stats (question_id) VALUES (?)").bind(id).run();
  return json({ ok: true, id, code: questionCode(id) }, 201);
}

// Small fixes keep the question id. A change to what students were marked against, once anyone has answered,
// becomes a new version and the old one is retired, so earlier scores stay true.
async function updateQuestion(db: Db, id: number, b: Row) {
  const old = await db.prepare(`SELECT q.*, COALESCE(st.answered, 0) AS answered,
      (SELECT COUNT(*) FROM bank_answers a WHERE a.question_id = q.id) AS answers
    FROM bank_questions q LEFT JOIN bank_question_stats st ON st.question_id = q.id WHERE q.id = ?`).bind(id).first<Row>();
  if (!old) return fail("Question not found.", 404);
  if (old.status === "retired") return fail("This question is retired. Open its newest version to edit it.", 409);
  const skillId = int(b.skillId) ?? Number(old.skill_id);
  if (!(await skillExists(db, skillId))) return fail("Choose the skill this question belongs to.");
  const v = normalizeBankQuestion(b);
  if (Array.isArray(v)) return fail(v.join(" "));
  const answered = Number(old.answered) + Number(old.answers) > 0;
  if (answered && changesMeaning(old as never, v)) {
    const r = await db.prepare(INSERT_QUESTION).bind(skillId, ...questionValues(v), Number(old.version) + 1, id).run();
    const newId = Number(r.meta.last_row_id);
    await db.batch([
      db.prepare("INSERT OR IGNORE INTO bank_question_stats (question_id) VALUES (?)").bind(newId),
      db.prepare("UPDATE bank_questions SET status = 'retired', updated_at = datetime('now') WHERE id = ?").bind(id),
    ]);
    return json({ ok: true, id: newId, code: questionCode(newId), newVersion: true,
      message: `Students had answered ${questionCode(id)}, so your change was saved as a new version, ${questionCode(newId)}. The old version is retired and earlier scores are kept.` });
  }
  await db.prepare(`UPDATE bank_questions SET skill_id = ?, type = ?, difficulty = ?, calculator = ?, stem = ?, choices = ?, correct_index = ?,
      explanation = ?, rubric = ?, max_points = ?, estimated_minutes = ?, graph = ?, tags = ?, source = ?, status = ?, author = ?, teacher_notes = ?,
      metadata_reviewed = 1, updated_at = datetime('now') WHERE id = ?`).bind(skillId, ...questionValues(v), id).run();
  return json({ ok: true, id, code: questionCode(id), newVersion: false });
}

async function setStatus(db: Db, id: number, status: string) {
  if (!(STATUSES as readonly string[]).includes(status)) return fail("Status must be draft, reviewed, live or retired.");
  const r = await db.prepare("UPDATE bank_questions SET status = ?, updated_at = datetime('now') WHERE id = ?").bind(status, id).run();
  if (!r.meta.changes) return fail("Question not found.", 404);
  return json({ ok: true });
}

// Only a draft that nobody has answered and that did not come from an old table can be deleted. Everything else is retired.
async function deleteQuestion(db: Db, id: number) {
  const q = await db.prepare(`SELECT q.status, q.legacy_lesson_question_id AS l, q.legacy_practice_question_id AS p,
      (SELECT COUNT(*) FROM bank_answers a WHERE a.question_id = q.id) AS answers,
      (SELECT COUNT(*) FROM bank_questions n WHERE n.replaces_id = q.id) AS newer FROM bank_questions q WHERE q.id = ?`).bind(id).first<Row>();
  if (!q) return fail("Question not found.", 404);
  if (q.status !== "draft" || q.l !== null || q.p !== null || Number(q.answers) > 0 || Number(q.newer) > 0) {
    return fail("Only a draft that no student has seen can be deleted. Retire this question instead.", 409);
  }
  await db.batch([
    db.prepare("DELETE FROM bank_question_stats WHERE question_id = ?").bind(id),
    db.prepare("DELETE FROM bank_questions WHERE id = ?").bind(id),
  ]);
  return json({ ok: true });
}

async function saveSkill(db: Db, id: number | null, b: Row) {
  const subtopic = text(b.subtopic, 120), apTopic = text(b.apTopic, 12), lo = text(b.learningObjective, 60);
  if (apTopic && !/^\d{1,2}\.\d{1,2}$/.test(apTopic)) return fail("AP topic must look like 1.6 or 2.13.");
  if (id) {
    const title = text(b.title, 200);
    if (!title) return fail("The skill needs a name.");
    const r = await db.prepare(`UPDATE bank_skills SET title = ?, subtopic = ?, ap_topic = ?, learning_objective = ?, updated_at = datetime('now') WHERE id = ?`)
      .bind(title, subtopic, apTopic, lo, id).run();
    if (!r.meta.changes) return fail("Skill not found.", 404);
    return json({ ok: true, id });
  }
  const courseId = int(b.courseId), unitId = int(b.unitId), title = text(b.title, 200);
  if (!courseId || !title) return fail("Choose a course and name the skill.");
  if (unitId && !(await db.prepare("SELECT 1 AS ok FROM course_units WHERE id = ? AND course_id = ?").bind(unitId, courseId).first())) return fail("That unit is not in this course.");
  const r = await db.prepare(`INSERT INTO bank_skills (course_id, unit_id, title, subtopic, ap_topic, learning_objective, position)
    VALUES (?, ?, ?, ?, ?, ?, (SELECT COALESCE(MAX(position), 0) + 1 FROM bank_skills WHERE course_id = ?))`)
    .bind(courseId, unitId || null, title, subtopic, apTopic, lo, courseId).run();
  return json({ ok: true, id: Number(r.meta.last_row_id) }, 201);
}

// ---------- spreadsheet import ----------
// Checks every row first (preview). Saving is all-or-nothing and only when no row has an error.
// Near-duplicates of an existing question in the same skill (or of an earlier row) are skipped, never saved twice.
interface PlannedRow { line: number; ref: SkillRef; q: BankQuestionInput; courseId: number; unitId: number; skillId: number | null; newSkill: boolean }
async function importRows(db: Db, b: Row) {
  const rows = Array.isArray(b.rows) ? (b.rows as Row[]) : [];
  const commit = b.commit === true;
  if (!rows.length) return fail("The file has no question rows.");
  if (rows.length > MAX_IMPORT_ROWS) return fail(`Upload at most ${MAX_IMPORT_ROWS} questions at a time.`);

  const [courses, units, skills] = await Promise.all([
    db.prepare("SELECT id, title FROM courses").all<{ id: number; title: string }>(),
    db.prepare("SELECT id, course_id, title FROM course_units").all<{ id: number; course_id: number; title: string }>(),
    db.prepare("SELECT id, course_id, title, subtopic, ap_topic FROM bank_skills").all<{ id: number; course_id: number; title: string; subtopic: string; ap_topic: string }>(),
  ]);
  const key = (s: string) => s.trim().toLowerCase();
  const courseBy = new Map(courses.results.map((c) => [key(c.title), c.id]));
  const unitBy = new Map(units.results.map((u) => [u.course_id + "|" + key(u.title), u.id]));
  const skillBy = new Map(skills.results.map((s) => [s.course_id + "|" + key(s.title), s]));

  const errors: { line: number; messages: string[] }[] = [], warnings: { line: number; message: string }[] = [];
  const planned: PlannedRow[] = [];
  for (let i = 0; i < rows.length; i++) {
    const line = Number(rows[i].line) || i + 2, problems: string[] = [];
    const ref = normalizeSkillRef(rows[i]);
    const q = normalizeBankQuestion(rows[i]);
    if (Array.isArray(ref)) problems.push(...ref);
    if (Array.isArray(q)) problems.push(...q);
    let courseId = 0, unitId = 0, skillId: number | null = null, newSkill = false;
    if (!Array.isArray(ref)) {
      courseId = courseBy.get(key(ref.course)) ?? 0;
      if (!courseId) problems.push(`Course “${ref.course}” does not exist. Use the exact course name from the Courses tab.`);
      else {
        unitId = unitBy.get(courseId + "|" + key(ref.unit)) ?? 0;
        if (!unitId) problems.push(`Unit “${ref.unit}” is not in ${ref.course}. Add it in the Courses tab first, or fix the spelling.`);
        const s = skillBy.get(courseId + "|" + key(ref.skill));
        if (s) {
          skillId = s.id;
          if (ref.subtopic && s.subtopic && key(ref.subtopic) !== key(s.subtopic)) warnings.push({ line, message: `Skill “${s.title}” is already under subtopic “${s.subtopic}”; the row's subtopic “${ref.subtopic}” is ignored.` });
        } else newSkill = true;
      }
    }
    if (problems.length) errors.push({ line, messages: problems });
    else planned.push({ line, ref: ref as SkillRef, q: q as BankQuestionInput, courseId, unitId, skillId, newSkill });
  }

  // Duplicates: against the bank (same skill) and within the file (same course and skill).
  const existingIds = [...new Set(planned.map((r) => r.skillId).filter((x): x is number => !!x))];
  const seen = new Map<string, string>();
  if (existingIds.length) {
    const { results } = await db.prepare(`SELECT q.id, q.skill_id, q.stem FROM bank_questions q
      WHERE q.status <> 'retired' AND q.skill_id IN (SELECT value FROM json_each(?))`).bind(JSON.stringify(existingIds)).all<{ id: number; skill_id: number; stem: string }>();
    for (const r of results) seen.set(r.skill_id + "|" + normalizeText(r.stem), questionCode(r.id));
  }
  const toSave: PlannedRow[] = [], skipped: { line: number; duplicateOf: string }[] = [];
  for (const r of planned) {
    const k = (r.skillId ?? "new:" + r.courseId + "|" + key(r.ref.skill)) + "|" + normalizeText(r.q.stem);
    const dup = seen.get(k);
    if (dup) { skipped.push({ line: r.line, duplicateOf: dup }); continue; }
    seen.set(k, `row ${r.line}`);
    toSave.push(r);
  }
  const newSkills = [...new Map(toSave.filter((r) => r.newSkill).map((r) => [r.courseId + "|" + key(r.ref.skill), r])).values()]
    .map((r) => ({ courseId: r.courseId, unitId: r.unitId, title: r.ref.skill, subtopic: r.ref.subtopic, apTopic: r.ref.apTopic, learningObjective: r.ref.learningObjective }));
  const summary = {
    rows: rows.length, errors, warnings, skipped, newSkills: newSkills.map((s) => s.title),
    toSave: toSave.length,
    byStatus: toSave.reduce((a: Record<string, number>, r) => { a[r.q.status] = (a[r.q.status] || 0) + 1; return a; }, {}),
    preview: toSave.slice(0, 5).map((r) => ({ line: r.line, skill: r.ref.skill, type: r.q.type, difficulty: r.q.difficulty, stem: r.q.stem.slice(0, 160) })),
  };
  if (!commit) return json({ ok: true, checked: true, ...summary });
  if (errors.length) return fail(`Fix the ${errors.length} row${errors.length === 1 ? "" : "s"} with problems before saving.`);
  if (!toSave.length) return fail("Nothing to save: every row is already in the bank.");

  // One statement each, with the rows passed as one JSON value (D1 allows at most 100 bound values per query).
  const stmts: D1PreparedStatement[] = [];
  if (newSkills.length) {
    stmts.push(db.prepare(`INSERT OR IGNORE INTO bank_skills (course_id, unit_id, title, subtopic, ap_topic, learning_objective, position)
      SELECT json_extract(value, '$.courseId'), json_extract(value, '$.unitId'), json_extract(value, '$.title'), json_extract(value, '$.subtopic'),
             json_extract(value, '$.apTopic'), json_extract(value, '$.learningObjective'),
             (SELECT COALESCE(MAX(position), 0) FROM bank_skills b WHERE b.course_id = json_extract(value, '$.courseId')) + key + 1
      FROM json_each(?)`).bind(JSON.stringify(newSkills)));
  }
  const payload = toSave.map((r, i) => ({
    courseId: r.courseId, skill: r.ref.skill, order: i, type: r.q.type, difficulty: r.q.difficulty, calculator: r.q.calculator, stem: r.q.stem,
    choices: JSON.stringify(r.q.choices), correctIndex: r.q.correctIndex, explanation: r.q.explanation, rubric: JSON.stringify(r.q.rubric),
    maxPoints: r.q.maxPoints, minutes: r.q.estimatedMinutes, graph: r.q.graph, tags: r.q.tags, source: r.q.source, status: r.q.status,
    author: r.q.author, notes: r.q.teacherNotes, reviewed: r.q.status === "live" || r.q.status === "reviewed" ? 1 : 0,
  }));
  stmts.push(db.prepare(`INSERT INTO bank_questions (skill_id, position, type, difficulty, calculator, stem, choices, correct_index, explanation, rubric,
      max_points, estimated_minutes, graph, tags, source, status, author, teacher_notes, metadata_reviewed)
    SELECT s.id,
           (SELECT COALESCE(MAX(position), 0) FROM bank_questions b WHERE b.skill_id = s.id) + json_extract(j.value, '$.order') + 1,
           json_extract(j.value, '$.type'), json_extract(j.value, '$.difficulty'), json_extract(j.value, '$.calculator'), json_extract(j.value, '$.stem'),
           json_extract(j.value, '$.choices'), json_extract(j.value, '$.correctIndex'), json_extract(j.value, '$.explanation'), json_extract(j.value, '$.rubric'),
           json_extract(j.value, '$.maxPoints'), json_extract(j.value, '$.minutes'), json_extract(j.value, '$.graph'), json_extract(j.value, '$.tags'),
           json_extract(j.value, '$.source'), json_extract(j.value, '$.status'), json_extract(j.value, '$.author'), json_extract(j.value, '$.notes'),
           json_extract(j.value, '$.reviewed')
    FROM json_each(?) j JOIN bank_skills s ON s.course_id = json_extract(j.value, '$.courseId') AND lower(s.title) = lower(json_extract(j.value, '$.skill'))
    ORDER BY json_extract(j.value, '$.order')`).bind(JSON.stringify(payload)));
  stmts.push(db.prepare("INSERT OR IGNORE INTO bank_question_stats (question_id) SELECT id FROM bank_questions"));
  const results = await db.batch(stmts);
  const saved = Number(results[newSkills.length ? 1 : 0].meta.changes);
  return json({ ok: true, saved, newSkills: newSkills.length, skipped: skipped.length });
}

// ---------- router ----------
async function routes(request: Request, db: Db, url: URL, p: string, method: string, teacherId: number): Promise<Response> {
  let m: RegExpMatchArray | null;
  if (method === "GET" && p === "/api/admin/bank/overview") return json(await overview(db));
  if (method === "GET" && p === "/api/admin/bank/questions") return json(await listQuestions(db, url));
  if (method === "POST" && p === "/api/admin/bank/questions") return createQuestion(db, await readJson(request));
  if ((m = p.match(/^\/api\/admin\/bank\/questions\/(\d+)$/))) {
    const id = Number(m[1]);
    if (method === "GET") { const q = await getQuestion(db, id); return q ? json({ question: q }) : fail("Question not found.", 404); }
    if (method === "POST") return updateQuestion(db, id, await readJson(request));
  }
  if (method === "POST" && (m = p.match(/^\/api\/admin\/bank\/questions\/(\d+)\/status$/))) return setStatus(db, Number(m[1]), text((await readJson(request)).status, 12));
  if (method === "POST" && (m = p.match(/^\/api\/admin\/bank\/questions\/(\d+)\/delete$/))) return deleteQuestion(db, Number(m[1]));
  if (method === "POST" && p === "/api/admin/bank/skills") return saveSkill(db, null, await readJson(request));
  if (method === "POST" && (m = p.match(/^\/api\/admin\/bank\/skills\/(\d+)$/))) return saveSkill(db, Number(m[1]), await readJson(request));
  if (method === "GET" && p === "/api/admin/bank/flags") return json(await listFlags(db, url));
  if (method === "POST" && (m = p.match(/^\/api\/admin\/bank\/flags\/(\d+)$/))) return setFlagStatus(db, Number(m[1]), text((await readJson(request)).status, 12), teacherId);
  if (method === "POST" && p === "/api/admin/bank/import") return importRows(db, await readJson(request));
  return fail("Not found.", 404);
}
