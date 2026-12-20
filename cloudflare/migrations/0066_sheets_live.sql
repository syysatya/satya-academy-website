-- Class notes and practice open only in a live class; homework opens when assigned, until its due date.
CREATE TABLE IF NOT EXISTS sheet_live (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id INTEGER NOT NULL,
  teacher_id INTEGER NOT NULL,
  expires_at TEXT NOT NULL,
  opened_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, lesson_id)
);
CREATE TABLE IF NOT EXISTS sheet_assignments (
  sheet_id INTEGER NOT NULL REFERENCES lesson_sheets(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  teacher_id INTEGER NOT NULL,
  due_date TEXT NOT NULL DEFAULT '',
  assigned_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (sheet_id, user_id)
);
