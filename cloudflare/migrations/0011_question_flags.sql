-- Question flags: a student marks a question that looks wrong or unclear and leaves a short note,
-- so the teacher can fix the question bank. New table only; nothing else changes.
-- Safe to run more than once.
--
-- context + source_question_id say which question the student saw:
--   lesson   -> lesson_questions.id   (topic quiz in /learn)
--   practice -> practice_questions.id (/practice)
--   quiz     -> bank_questions.id     (quiz builder, later)
-- question_id is the matching bank question when there is one. stem_snapshot keeps the text the student saw,
-- because a lesson quiz that is saved again gets new question ids.

CREATE TABLE IF NOT EXISTS bank_question_flags (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  context TEXT NOT NULL CHECK (context IN ('lesson', 'practice', 'quiz')),
  source_question_id INTEGER NOT NULL,
  question_id INTEGER REFERENCES bank_questions(id) ON DELETE SET NULL,
  stem_snapshot TEXT NOT NULL DEFAULT '',
  reason TEXT NOT NULL CHECK (reason IN ('wrong-answer', 'mistake', 'unclear', 'explanation', 'display', 'other')),
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'fixed', 'dismissed')),
  resolved_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  resolved_at TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_flags_status ON bank_question_flags(status, created_at);
CREATE INDEX IF NOT EXISTS idx_flags_question ON bank_question_flags(question_id, status);
CREATE INDEX IF NOT EXISTS idx_flags_user ON bank_question_flags(user_id, created_at);
-- One open flag per student per question: flagging again updates the note.
CREATE UNIQUE INDEX IF NOT EXISTS idx_flags_one_open ON bank_question_flags(user_id, context, source_question_id) WHERE status = 'open';
