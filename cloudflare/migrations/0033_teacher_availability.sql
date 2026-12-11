-- Teacher availability: weekly hours (in the teacher's own time zone) plus dated time off / extra hours. Run once.
-- hours = JSON {"tz":"Asia/Kolkata","days":[[[330,570]],...]} (days[0] = Sunday; minutes after midnight).
-- The admin's row starts from the old single "teacher_hours" setting until they save their own.
CREATE TABLE IF NOT EXISTS teacher_availability (
  teacher_id INTEGER PRIMARY KEY REFERENCES teachers(id) ON DELETE CASCADE,
  hours TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
-- kind 'off' = not available (time off), 'extra' = available outside the weekly hours. Times are UTC ISO.
CREATE TABLE IF NOT EXISTS teacher_availability_changes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  teacher_id INTEGER NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('off','extra')),
  start_at TEXT NOT NULL,
  end_at TEXT NOT NULL,
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_avail_changes_teacher ON teacher_availability_changes (teacher_id, end_at);
