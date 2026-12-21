-- Interactive lesson sheets (blanks with answers checked on the server) and each student's progress on them.
CREATE TABLE IF NOT EXISTS lesson_sheets (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token TEXT NOT NULL UNIQUE,              -- link students open; the sheet text without answers
  teacher_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  source TEXT NOT NULL,                    -- Markdown with [[ans: ...]] blanks; answers are only ever sent to the owner or admin
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS lesson_sheets_teacher ON lesson_sheets (teacher_id, updated_at);
CREATE TABLE IF NOT EXISTS lesson_sheet_progress (
  sheet_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  blank_id TEXT NOT NULL,
  tries INTEGER NOT NULL DEFAULT 0,
  first_try INTEGER NOT NULL DEFAULT 0,    -- 1 when the very first answer was right
  solved INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (sheet_id, user_id, blank_id)
);
