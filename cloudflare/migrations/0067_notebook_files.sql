-- Student Notebook: PDFs a teacher uploads into a student's notebook (e.g. old OneNote notes exported as PDF). Run once.
CREATE TABLE IF NOT EXISTS notebook_files (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  unit_id INTEGER REFERENCES course_units(id) ON DELETE SET NULL,   -- NULL: Unsorted
  title TEXT NOT NULL,
  file_key TEXT NOT NULL,
  size INTEGER NOT NULL DEFAULT 0,
  teacher_id INTEGER REFERENCES teachers(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS notebook_files_user ON notebook_files (user_id, unit_id);
