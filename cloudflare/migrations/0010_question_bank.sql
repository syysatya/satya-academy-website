-- Question bank (step 1 of the quiz builder): one bank for lesson quizzes, Practice and the quiz builder.
-- Spec: "Satya Academy Question Bank Specification" (Dec 2026).
--
-- SAFE TO RUN MORE THAN ONCE, and ADDITIVE ONLY:
--   * creates new tables (IF NOT EXISTS) and copies existing questions into them (INSERT OR IGNORE,
--     keyed on the old question's id);
--   * changes, moves or deletes nothing in lesson_questions, practice_questions or any other table.
-- Lesson quizzes and Practice keep reading their old tables until a later step switches them over.

-- ---------------------------------------------------------------- skills
-- A skill is what a student ticks in the quiz builder. Usually one lesson = one skill.
CREATE TABLE IF NOT EXISTS bank_skills (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  unit_id INTEGER REFERENCES course_units(id) ON DELETE SET NULL,   -- NULL: not in a unit yet
  subtopic TEXT NOT NULL DEFAULT '',                                 -- heading in the quiz builder; '' = none
  title TEXT NOT NULL,
  ap_topic TEXT NOT NULL DEFAULT '',                                 -- e.g. '1.6'
  learning_objective TEXT NOT NULL DEFAULT '',
  lesson_id INTEGER REFERENCES lessons(id) ON DELETE SET NULL,       -- the matching lesson, if any
  position INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (course_id, title)
);
CREATE INDEX IF NOT EXISTS idx_bank_skills_course ON bank_skills(course_id, unit_id, position);
CREATE UNIQUE INDEX IF NOT EXISTS idx_bank_skills_lesson ON bank_skills(lesson_id) WHERE lesson_id IS NOT NULL;

-- ---------------------------------------------------------------- questions
-- One row per question version. The public question number is 'Q-' + id padded to 6 digits;
-- AUTOINCREMENT guarantees an id is never reused, even after a delete.
CREATE TABLE IF NOT EXISTS bank_questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  skill_id INTEGER NOT NULL REFERENCES bank_skills(id) ON DELETE RESTRICT,
  position INTEGER NOT NULL DEFAULT 0,                                -- order inside the skill (lesson quiz order)
  type TEXT NOT NULL DEFAULT 'mcq' CHECK (type IN ('mcq','frq','numeric')),
  difficulty TEXT NOT NULL DEFAULT 'medium' CHECK (difficulty IN ('easy','medium','hard')),
  calculator INTEGER NOT NULL DEFAULT 0 CHECK (calculator IN (0,1)),
  stem TEXT NOT NULL,
  choices TEXT NOT NULL DEFAULT '[]',                                 -- JSON list of 4 or 5 strings (mcq)
  correct_index INTEGER,                                              -- 0 = A (mcq)
  explanation TEXT NOT NULL DEFAULT '',
  rubric TEXT NOT NULL DEFAULT '[]',                                  -- JSON list of {points, criterion} (frq)
  max_points INTEGER NOT NULL DEFAULT 1,
  estimated_minutes INTEGER NOT NULL DEFAULT 2,
  graph TEXT NOT NULL DEFAULT '',                                     -- Satya Graph description, drawn live
  image_key TEXT NOT NULL DEFAULT '',                                 -- R2 key, only when a graph cannot do it
  tags TEXT NOT NULL DEFAULT '',                                      -- comma list
  source TEXT NOT NULL DEFAULT 'original' CHECK (source IN ('original','claude-draft','adapted')),
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','reviewed','live','retired')),
  metadata_reviewed INTEGER NOT NULL DEFAULT 0 CHECK (metadata_reviewed IN (0,1)), -- difficulty/calculator/subtopic approved
  author TEXT NOT NULL DEFAULT '',
  teacher_notes TEXT NOT NULL DEFAULT '',
  version INTEGER NOT NULL DEFAULT 1,
  replaces_id INTEGER REFERENCES bank_questions(id),                  -- the retired version this one replaces
  legacy_lesson_question_id INTEGER UNIQUE,                           -- copied from lesson_questions.id
  legacy_practice_question_id INTEGER UNIQUE,                         -- copied from practice_questions.id
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_bank_questions_pick ON bank_questions(skill_id, status, difficulty, calculator);
CREATE INDEX IF NOT EXISTS idx_bank_questions_status ON bank_questions(status, metadata_reviewed);

-- ---------------------------------------------------------------- stats
-- Kept up to date with each answer, so the dashboard never has to count all answers.
CREATE TABLE IF NOT EXISTS bank_question_stats (
  question_id INTEGER PRIMARY KEY REFERENCES bank_questions(id) ON DELETE CASCADE,
  answered INTEGER NOT NULL DEFAULT 0,
  correct INTEGER NOT NULL DEFAULT 0,
  total_seconds INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ---------------------------------------------------------------- answers
-- One short row per answer a logged-in student gives (lesson quiz, practice or quiz builder).
CREATE TABLE IF NOT EXISTS bank_answers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id INTEGER NOT NULL REFERENCES bank_questions(id) ON DELETE CASCADE,
  quiz_id INTEGER,                                                    -- quiz builder quiz, added in a later step
  context TEXT NOT NULL DEFAULT 'quiz' CHECK (context IN ('lesson','practice','quiz')),
  chosen_index INTEGER,
  answer_text TEXT NOT NULL DEFAULT '',
  is_correct INTEGER NOT NULL DEFAULT 0 CHECK (is_correct IN (0,1)),
  points INTEGER NOT NULL DEFAULT 0,
  max_points INTEGER NOT NULL DEFAULT 1,
  seconds INTEGER NOT NULL DEFAULT 0,
  ai_feedback TEXT NOT NULL DEFAULT '',
  ai_graded INTEGER NOT NULL DEFAULT 0 CHECK (ai_graded IN (0,1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_bank_answers_user_question ON bank_answers(user_id, question_id);
CREATE INDEX IF NOT EXISTS idx_bank_answers_user_time ON bank_answers(user_id, created_at);

-- ================================================================ copy existing questions
-- 1. One skill per lesson that has quiz questions. AP topic = the number at the start of the title.
INSERT OR IGNORE INTO bank_skills (course_id, unit_id, title, ap_topic, lesson_id, position)
SELECT l.course_id,
       (SELECT cu.id FROM course_units cu WHERE cu.course_id = l.course_id AND cu.title = l.unit_title),
       l.title,
       CASE WHEN l.title GLOB '[0-9]*.[0-9]* *' THEN substr(l.title, 1, instr(l.title, ' ') - 1) ELSE '' END,
       l.id,
       l.position
FROM lessons l
WHERE EXISTS (SELECT 1 FROM lesson_questions q WHERE q.lesson_id = l.id);

-- 2. Lesson quiz questions: already used by students, so live. Difficulty and calculator are
--    placeholders until the teacher approves them (metadata_reviewed = 0).
INSERT OR IGNORE INTO bank_questions
  (skill_id, position, type, difficulty, calculator, stem, choices, correct_index, explanation,
   max_points, estimated_minutes, source, status, metadata_reviewed, legacy_lesson_question_id, created_at)
SELECT s.id, q.position, 'mcq', 'medium', 0, q.stem, q.choices, q.correct_index, q.explanation,
       1, 2, 'claude-draft', 'live', 0, q.id, q.created_at
FROM lesson_questions q
JOIN bank_skills s ON s.lesson_id = q.lesson_id;

-- 3. Practice questions. Practice topics that match a lesson join that lesson's skill; any other
--    topic becomes a skill of its own. Each question is stored twice in practice_questions
--    (same topic, same text), so only the first copy of each is taken.
--    The topic-to-lesson list is written out in both statements below: ('Limits algebraically' -> lesson 1.6,
--    'Continuity' -> lesson 1.13).

-- 3a. A matched lesson that has no quiz questions yet still needs its skill.
INSERT OR IGNORE INTO bank_skills (course_id, unit_id, title, ap_topic, lesson_id, position)
WITH m(topic_title, lesson_prefix) AS (VALUES ('Limits algebraically', '1.6 '), ('Continuity', '1.13 '))
SELECT l.course_id,
       (SELECT cu.id FROM course_units cu WHERE cu.course_id = l.course_id AND cu.title = l.unit_title),
       l.title,
       CASE WHEN l.title GLOB '[0-9]*.[0-9]* *' THEN substr(l.title, 1, instr(l.title, ' ') - 1) ELSE '' END,
       l.id,
       l.position
FROM practice_topics pt
JOIN practice_units pu ON pu.id = pt.unit_id
JOIN practice_courses pc ON pc.id = pu.course_id
JOIN courses c ON c.title = pc.title
JOIN m ON m.topic_title = pt.title
JOIN lessons l ON l.course_id = c.id AND l.title LIKE m.lesson_prefix || '%';

-- 3b. Practice topics with no matching lesson become skills of their own.
INSERT OR IGNORE INTO bank_skills (course_id, unit_id, title, position)
WITH m(topic_title, lesson_prefix) AS (VALUES ('Limits algebraically', '1.6 '), ('Continuity', '1.13 '))
SELECT c.id,
       (SELECT cu.id FROM course_units cu WHERE cu.course_id = c.id AND (cu.title = pu.title OR cu.title LIKE '%: ' || pu.title)),
       pt.title,
       1000 + pt.position
FROM practice_topics pt
JOIN practice_units pu ON pu.id = pt.unit_id
JOIN practice_courses pc ON pc.id = pu.course_id
JOIN courses c ON c.title = pc.title
WHERE NOT EXISTS (
  SELECT 1 FROM m JOIN lessons l ON l.course_id = c.id AND l.title LIKE m.lesson_prefix || '%'
  WHERE m.topic_title = pt.title
);

-- 3c. The practice questions themselves.
INSERT OR IGNORE INTO bank_questions
  (skill_id, position, type, difficulty, calculator, stem, choices, correct_index, explanation, rubric,
   max_points, estimated_minutes, image_key, source, status, metadata_reviewed, legacy_practice_question_id, created_at)
WITH m(topic_title, lesson_prefix) AS (VALUES ('Limits algebraically', '1.6 '), ('Continuity', '1.13 ')),
picked AS (
  SELECT COALESCE(
           (SELECT s.id FROM m
              JOIN lessons l ON l.course_id = c.id AND l.title LIKE m.lesson_prefix || '%'
              JOIN bank_skills s ON s.lesson_id = l.id
            WHERE m.topic_title = pt.title),
           (SELECT s.id FROM bank_skills s WHERE s.course_id = c.id AND s.title = pt.title)) AS skill_id,
         pq.*
  FROM practice_questions pq
  JOIN practice_topics pt ON pt.id = pq.topic_id
  JOIN practice_units pu ON pu.id = pt.unit_id
  JOIN practice_courses pc ON pc.id = pu.course_id
  JOIN courses c ON c.title = pc.title
  WHERE pq.id = (SELECT MIN(p2.id) FROM practice_questions p2 WHERE p2.topic_id = pq.topic_id AND p2.stem = pq.stem AND p2.type = pq.type)
)
SELECT skill_id, 1000 + position, type,
       CASE WHEN difficulty IN ('easy','medium','hard') THEN difficulty ELSE 'medium' END,
       0, stem, choices, correct_index, explanation, rubric,
       max_points, CASE type WHEN 'frq' THEN 15 ELSE 2 END, image_key, 'claude-draft',
       CASE published WHEN 1 THEN 'live' ELSE 'draft' END, 0, id, created_at
FROM picked
WHERE skill_id IS NOT NULL;

-- 4. Empty stats row for every question.
INSERT OR IGNORE INTO bank_question_stats (question_id) SELECT id FROM bank_questions;
