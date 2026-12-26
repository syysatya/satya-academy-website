-- Homework made from a course topic's quiz: given to one student, marked by itself when the student finishes the quiz.
CREATE TABLE IF NOT EXISTS topic_homework (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  teacher_id INTEGER,
  due_date TEXT NOT NULL DEFAULT '',                 -- YYYY-MM-DD, or '' for none
  assigned_at TEXT NOT NULL DEFAULT (datetime('now')),
  done_at TEXT,                                      -- first finished try after it was given
  score INTEGER                                      -- best score since then, in percent
);
CREATE INDEX IF NOT EXISTS topic_homework_user ON topic_homework (user_id, assigned_at);
CREATE UNIQUE INDEX IF NOT EXISTS topic_homework_open ON topic_homework (user_id, lesson_id) WHERE done_at IS NULL; -- one open copy at a time
