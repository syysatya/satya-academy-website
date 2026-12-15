-- Who joined each class board, and when (first time only). The 5-minute job uses it to mark no-shows
-- (teacher joined and waited 14 minutes, no student came). person_id: a student's user id; a teacher login is negative.
CREATE TABLE IF NOT EXISTS class_joins (
  session_id INTEGER NOT NULL REFERENCES class_sessions(id) ON DELETE CASCADE,
  person_id INTEGER NOT NULL,
  is_teacher INTEGER NOT NULL DEFAULT 0,
  first_at TEXT NOT NULL,
  PRIMARY KEY (session_id, person_id)
);
-- 1 = marked no-show by the site (not by a person); a student who joins late clears it.
ALTER TABLE class_attendance ADD COLUMN auto INTEGER NOT NULL DEFAULT 0;

-- After class: the thank-you note's rating (1-5) and suggestions, from the student and the teacher.
CREATE TABLE IF NOT EXISTS class_feedback (
  session_id INTEGER NOT NULL,
  person_id INTEGER NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student','teacher')),
  name TEXT NOT NULL DEFAULT '',
  rating INTEGER,
  text TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (session_id, person_id)
);
CREATE INDEX IF NOT EXISTS class_feedback_time ON class_feedback (created_at);

-- Admin → Bug tracker: problems reported by anyone logged in, or added by the admin.
CREATE TABLE IF NOT EXISTS bug_reports (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  page TEXT NOT NULL DEFAULT '',
  severity TEXT NOT NULL DEFAULT 'medium' CHECK (severity IN ('low','medium','high','critical')),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_progress','fixed','wont_fix')),
  reporter TEXT NOT NULL DEFAULT '',
  reporter_role TEXT NOT NULL DEFAULT '',
  admin_note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS bug_reports_status ON bug_reports (status, created_at);
