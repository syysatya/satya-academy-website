-- Quiz builder (step 2 of the question bank): a student picks skills, question counts, difficulty and
-- calculator use, and gets a quiz built from live bank questions. Quizzes are saved so they can be resumed.
-- New table only; nothing else changes. Safe to run more than once.
--
-- question_ids: JSON list of bank_questions.id in quiz order.
-- responses:    JSON object keyed by question id: {"c": chosen index, "t": written answer, "sec": seconds spent,
--               "done": 1 once checked (practice mode), "self": points the student gave a written answer}.
-- Each answer is also written to bank_answers (context 'quiz', quiz_id = this id) when it is checked or submitted.
-- created_by: who made it; the student, or later the teacher when a quiz is assigned.

CREATE TABLE IF NOT EXISTS bank_quizzes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  title TEXT NOT NULL DEFAULT '',
  mode TEXT NOT NULL DEFAULT 'practice' CHECK (mode IN ('practice', 'midterm')),
  settings TEXT NOT NULL DEFAULT '{}',
  question_ids TEXT NOT NULL DEFAULT '[]',
  responses TEXT NOT NULL DEFAULT '{}',
  time_limit_minutes INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'submitted')),
  score INTEGER NOT NULL DEFAULT 0,
  max_score INTEGER NOT NULL DEFAULT 0,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  started_at TEXT NOT NULL DEFAULT (datetime('now')),
  submitted_at TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_quizzes_user ON bank_quizzes(user_id, status, updated_at);
CREATE INDEX IF NOT EXISTS idx_bank_answers_quiz ON bank_answers(quiz_id) WHERE quiz_id IS NOT NULL;
