-- Interactive sheets belong to a lesson and have a type (class notes, practice or homework); teachers can open a locked lesson for one student.
ALTER TABLE lesson_sheets ADD COLUMN kind TEXT NOT NULL DEFAULT 'notes';   -- notes | practice | homework
ALTER TABLE lesson_sheets ADD COLUMN lesson_id INTEGER;                     -- lessons.id (NULL = not attached yet)
CREATE INDEX IF NOT EXISTS lesson_sheets_lesson ON lesson_sheets (lesson_id, kind);
CREATE TABLE IF NOT EXISTS lesson_unlocks (
  user_id INTEGER NOT NULL,
  lesson_id INTEGER NOT NULL,
  teacher_id INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, lesson_id)
);
