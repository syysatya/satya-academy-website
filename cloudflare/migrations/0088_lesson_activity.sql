-- Calculus II lessons: what a student did in a lesson besides the quiz and the worksheets, and the production status of each lesson.
-- Opening something is only "started"; "done" needs real use (video watched, tool worked with). Neither changes mastery.
CREATE TABLE IF NOT EXISTS lesson_activity (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('lesson','video','tool','worksheet')),
  started_at TEXT NOT NULL DEFAULT (datetime('now')),
  done_at TEXT NOT NULL DEFAULT '',
  seconds INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, lesson_id, kind)
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS lesson_activity_lesson ON lesson_activity(lesson_id, kind);
-- Only what a person decides is stored (draft, approved, processing); what can be seen in the lesson itself is worked out each time.
CREATE TABLE IF NOT EXISTS lesson_production (
  lesson_id INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  item TEXT NOT NULL CHECK (item IN ('content','examples','worksheet','script','video','tool','quiz','homework')),
  status TEXT NOT NULL,
  updated_by INTEGER,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (lesson_id, item)
) WITHOUT ROWID;
