-- Course builder: archive before delete, and units with their own order and description.
ALTER TABLE courses ADD COLUMN archived_at TEXT NOT NULL DEFAULT '';
CREATE TABLE IF NOT EXISTS course_units (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (course_id, title)
);
CREATE INDEX IF NOT EXISTS idx_course_units_course ON course_units(course_id, position);
-- Existing unit names on lessons become units, in lesson order.
INSERT OR IGNORE INTO course_units (course_id, position, title)
  SELECT course_id, MIN(position), unit_title FROM lessons WHERE unit_title <> '' GROUP BY course_id, unit_title;
