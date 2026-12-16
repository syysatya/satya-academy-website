-- Homework worksheets made with the AI worksheet generator (ChatGPT prompt -> pasted questions and key, checked by the teacher).
CREATE TABLE IF NOT EXISTS worksheets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token TEXT NOT NULL UNIQUE,              -- link for the printable page; students see it without the key
  teacher_id INTEGER NOT NULL,
  student_id INTEGER,
  meta TEXT NOT NULL DEFAULT '{}',          -- { subject, unit, lesson, difficulty, count, studentName, grade }
  items TEXT NOT NULL DEFAULT '[]',         -- [{ q, a }]
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS worksheets_teacher ON worksheets (teacher_id, updated_at);
