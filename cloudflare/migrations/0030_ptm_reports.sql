-- PTM progress reports: a saved snapshot of the student's progress with the teacher's words, opened by a share link. Run once.
CREATE TABLE IF NOT EXISTS ptm_reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token TEXT NOT NULL UNIQUE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  teacher_id INTEGER REFERENCES teachers(id) ON DELETE SET NULL,
  period_from TEXT NOT NULL,
  period_to TEXT NOT NULL,
  data TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_ptm_reports_user ON ptm_reports(user_id, created_at);
