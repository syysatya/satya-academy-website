-- Curriculum metadata and student reflections. Existing courses/lessons remain the source of truth.
ALTER TABLE lessons ADD COLUMN unit_title TEXT NOT NULL DEFAULT '';
ALTER TABLE lessons ADD COLUMN objectives TEXT NOT NULL DEFAULT '';
ALTER TABLE lessons ADD COLUMN estimated_minutes INTEGER NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS lesson_reflections (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_id INTEGER NOT NULL REFERENCES lessons(id) ON DELETE CASCADE,
  mastery_level TEXT NOT NULL DEFAULT 'developing' CHECK (mastery_level IN ('starting','developing','confident','mastered')),
  student_note TEXT NOT NULL DEFAULT '',
  teacher_note TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, lesson_id)
);
CREATE INDEX IF NOT EXISTS idx_lesson_reflections_lesson ON lesson_reflections(lesson_id);