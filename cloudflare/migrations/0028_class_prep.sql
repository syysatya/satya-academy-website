-- What a student shares before a class: a short note and up to 3 worksheets (PDF or image). Run once.
-- files: [{ key, name, type, added }] (added = 1 once put on the class board)
CREATE TABLE IF NOT EXISTS class_prep (
  session_id INTEGER NOT NULL REFERENCES class_sessions(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  note TEXT NOT NULL DEFAULT '',
  files TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (session_id, user_id)
);
