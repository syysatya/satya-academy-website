-- The student's primary goal, set by the teacher after talking with the parents (teacher only; shared at PTMs). Run once.
CREATE TABLE IF NOT EXISTS student_goals (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  goal_type TEXT NOT NULL DEFAULT '' CHECK (goal_type IN ('', 'sat', 'ap', 'school', 'concepts', 'homework')),
  course_name TEXT NOT NULL DEFAULT '',
  curriculum TEXT NOT NULL DEFAULT '',
  target TEXT NOT NULL DEFAULT '',
  target_date TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'on_track' CHECK (status IN ('on_track', 'at_risk', 'achieved')),
  parent_note TEXT NOT NULL DEFAULT '',
  updated_by INTEGER REFERENCES teachers(id) ON DELETE SET NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
