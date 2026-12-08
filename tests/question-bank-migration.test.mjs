// Tests for cloudflare/migrations/0010_question_bank.sql on a scratch SQLite database.
// Run with: node --test tests/*.test.mjs   (uses Node's built-in node:sqlite; no network, no dependencies)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const ROOT = new URL("..", import.meta.url).pathname;
const MIG = join(ROOT, "cloudflare/migrations");
const read = (p) => readFileSync(p, "utf8");

// Every migration before 0010, in order, on top of schema.sql: the database as it is today.
function baseDatabase() {
  const db = new DatabaseSync(":memory:");
  db.exec(read(join(ROOT, "cloudflare/schema.sql")));
  for (const f of readdirSync(MIG).filter((f) => f.endsWith(".sql") && f < "0010").sort()) db.exec(read(join(MIG, f)));
  return db;
}

// Sample content shaped like production: two courses, units, numbered lessons, a lesson with no unit,
// lesson quiz questions, and practice questions stored twice.
function seed(db) {
  db.exec(`
    INSERT INTO users (id, username, display_name, role, password_hash, password_salt) VALUES (1, 'teacher', 'Teacher', 'admin', 'x', 'y');
    INSERT INTO courses (id, title, published) VALUES (2, 'AP Calculus AB', 1), (4, 'Geometry', 0);
    INSERT INTO lessons (id, course_id, position, title, unit_title) VALUES
      (10, 2, 1, '1.1 Introducing Calculus: Can Change Occur at an Instant?', 'Unit 1: Limits and Continuity'),
      (11, 2, 6, '1.6 Determining Limits Using Algebraic Manipulation', 'Unit 1: Limits and Continuity'),
      (12, 2, 13, '1.13 Removing Discontinuities', 'Unit 1: Limits and Continuity'),
      (13, 2, 20, 'Course welcome', 'Unit 1: Limits and Continuity'),
      (20, 4, 1, 'Chapter 1', '');
    INSERT OR IGNORE INTO course_units (course_id, position, title) VALUES (2, 1, 'Unit 1: Limits and Continuity');
    INSERT INTO lesson_questions (id, lesson_id, position, stem, choices, correct_index, explanation) VALUES
      (100, 10, 0, 'Average rate of change of $x^2$ on $[1,4]$?', '["$5$","$3$","$15$","$1$"]', 0, 'Because.'),
      (101, 10, 1, 'Second question', '["a","b","c","d"]', 2, ''),
      (102, 11, 0, 'Limit by factoring', '["1","2","3","4"]', 1, 'Factor.'),
      (103, 20, 0, 'Which object has no dimensions?', '["Line","Point","Plane","Ray"]', 1, 'A point.');
    INSERT INTO practice_courses (id, slug, title, published) VALUES (2, 'ap-calc-ab', 'AP Calculus AB', 1);
    INSERT INTO practice_units (id, course_id, position, title, is_free) VALUES (1, 2, 1, 'Limits and Continuity', 1), (2, 2, 2, 'Differentiation', 0);
    INSERT INTO practice_topics (id, unit_id, position, title) VALUES (2, 1, 1, 'Limits algebraically'), (3, 1, 2, 'Continuity'), (4, 2, 1, 'Derivative rules');
    INSERT INTO practice_questions (id, topic_id, position, type, stem, choices, correct_index, explanation, rubric, max_points, difficulty) VALUES
      (1, 2, 0, 'mcq', 'P limit', '["1","2","3","4"]', 3, 'e', '[]', 1, 'easy'),
      (2, 3, 0, 'mcq', 'P continuity k', '["1","2","3","4"]', 0, 'e', '[]', 1, 'medium'),
      (3, 3, 1, 'frq', 'P frq g', '[]', NULL, '', '[{"points":1,"criterion":"x"}]', 3, 'medium'),
      (4, 4, 0, 'mcq', 'P derivative', '["1","2","3","4"]', 1, 'e', '[]', 1, ''),
      (5, 2, 0, 'mcq', 'P limit', '["1","2","3","4"]', 3, 'e', '[]', 1, 'easy'),
      (6, 3, 0, 'mcq', 'P continuity k', '["1","2","3","4"]', 0, 'e', '[]', 1, 'medium'),
      (7, 3, 1, 'frq', 'P frq g', '[]', NULL, '', '[{"points":1,"criterion":"x"}]', 3, 'medium'),
      (8, 4, 0, 'mcq', 'P derivative', '["1","2","3","4"]', 1, 'e', '[]', 1, '');
  `);
}

function snapshotOldTables(db) {
  const t = ["lesson_questions", "practice_questions", "practice_topics", "lessons", "courses", "course_units"];
  return Object.fromEntries(t.map((name) => [name, db.prepare(`SELECT * FROM ${name} ORDER BY rowid`).all()]));
}

const MIGRATION = read(join(MIG, "0010_question_bank.sql"));

test("0010 runs on today's schema and copies every question once", () => {
  const db = baseDatabase(); seed(db);
  db.exec(MIGRATION);
  const n = (sql) => db.prepare(sql).get().n;
  assert.equal(n("SELECT COUNT(*) n FROM bank_questions WHERE legacy_lesson_question_id IS NOT NULL"), 4, "all lesson questions");
  assert.equal(n("SELECT COUNT(*) n FROM bank_questions WHERE legacy_practice_question_id IS NOT NULL"), 4, "practice questions, duplicates merged");
  assert.equal(n("SELECT COUNT(*) n FROM bank_question_stats"), 8, "a stats row per question");
  assert.equal(n("SELECT COUNT(*) n FROM bank_answers"), 0);
});

test("0010 is safe to run twice", () => {
  const db = baseDatabase(); seed(db);
  db.exec(MIGRATION);
  const before = db.prepare("SELECT COUNT(*) q, (SELECT COUNT(*) FROM bank_skills) s FROM bank_questions").get();
  db.exec(MIGRATION);
  const after = db.prepare("SELECT COUNT(*) q, (SELECT COUNT(*) FROM bank_skills) s FROM bank_questions").get();
  assert.deepEqual(after, before);
});

test("0010 changes nothing in the existing tables", () => {
  const db = baseDatabase(); seed(db);
  const before = snapshotOldTables(db);
  db.exec(MIGRATION);
  assert.deepEqual(snapshotOldTables(db), before);
});

test("lesson questions keep their text, answers and order, and become live with placeholder metadata", () => {
  const db = baseDatabase(); seed(db);
  db.exec(MIGRATION);
  const rows = db.prepare(`
    SELECT lq.id, lq.stem = bq.stem same_stem, lq.choices = bq.choices same_choices, lq.correct_index = bq.correct_index same_answer,
           lq.explanation = bq.explanation same_expl, lq.position = bq.position same_pos, s.lesson_id = lq.lesson_id same_lesson,
           bq.status, bq.type, bq.difficulty, bq.calculator, bq.metadata_reviewed, bq.source
    FROM lesson_questions lq JOIN bank_questions bq ON bq.legacy_lesson_question_id = lq.id JOIN bank_skills s ON s.id = bq.skill_id`).all();
  assert.equal(rows.length, 4);
  for (const r of rows) {
    for (const k of ["same_stem", "same_choices", "same_answer", "same_expl", "same_pos", "same_lesson"]) assert.equal(r[k], 1, `${k} for ${r.id}`);
    assert.deepEqual([r.status, r.type, r.difficulty, r.calculator, r.metadata_reviewed, r.source], ["live", "mcq", "medium", 0, 0, "claude-draft"]);
  }
});

test("skills come from lessons, with unit and AP topic number", () => {
  const db = baseDatabase(); seed(db);
  db.exec(MIGRATION);
  const s = Object.fromEntries(db.prepare("SELECT title, unit_id, ap_topic, lesson_id FROM bank_skills").all().map((r) => [r.title, r]));
  assert.equal(s["1.1 Introducing Calculus: Can Change Occur at an Instant?"].ap_topic, "1.1");
  assert.equal(s["1.13 Removing Discontinuities"].ap_topic, "1.13");
  assert.ok(s["1.6 Determining Limits Using Algebraic Manipulation"].unit_id, "unit matched");
  assert.equal(s["Chapter 1"].ap_topic, "", "no number, no AP topic");
  assert.equal(s["Chapter 1"].unit_id, null, "lesson without a unit");
  assert.equal(s["Course welcome"], undefined, "lessons without questions get no skill yet");
});

test("practice topics map onto lesson skills where they match, otherwise get a skill of their own", () => {
  const db = baseDatabase(); seed(db);
  db.exec(MIGRATION);
  const rows = db.prepare(`SELECT bq.legacy_practice_question_id pid, s.title skill, s.unit_id, bq.type, bq.difficulty, bq.estimated_minutes, bq.rubric
    FROM bank_questions bq JOIN bank_skills s ON s.id = bq.skill_id WHERE bq.legacy_practice_question_id IS NOT NULL ORDER BY pid`).all();
  assert.deepEqual(rows.map((r) => r.pid), [1, 2, 3, 4], "first copy of each kept");
  assert.equal(rows[0].skill, "1.6 Determining Limits Using Algebraic Manipulation");
  assert.equal(rows[1].skill, "1.13 Removing Discontinuities");
  assert.equal(rows[2].skill, "1.13 Removing Discontinuities");
  assert.equal(rows[2].type, "frq"); assert.equal(rows[2].estimated_minutes, 15); assert.match(rows[2].rubric, /criterion/);
  assert.equal(rows[3].skill, "Derivative rules", "no matching lesson: own skill");
  assert.equal(rows[3].unit_id, null, "no Differentiation unit exists yet");
  assert.equal(rows[3].difficulty, "medium", "blank difficulty becomes medium");
});

test("question checks reject bad values", () => {
  const db = baseDatabase(); seed(db);
  db.exec(MIGRATION);
  const skill = db.prepare("SELECT id FROM bank_skills LIMIT 1").get().id;
  const bad = [["difficulty", "'tricky'"], ["status", "'published'"], ["type", "'essay'"], ["source", "'web'"], ["calculator", "2"]];
  for (const [col, val] of bad) {
    assert.throws(() => db.exec(`INSERT INTO bank_questions (skill_id, stem, ${col}) VALUES (${skill}, 'x', ${val})`), /CHECK/, col);
  }
});
