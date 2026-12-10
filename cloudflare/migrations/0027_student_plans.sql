-- The course plan for one student in one course: which units, in what months, plus the teacher's own topics. Run once.
-- units: [{ unitId, include, month: "YYYY-MM", done }]; extras: [{ title, month, done }]
CREATE TABLE IF NOT EXISTS student_plans (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  units TEXT NOT NULL DEFAULT '[]',
  extras TEXT NOT NULL DEFAULT '[]',
  updated_by INTEGER REFERENCES teachers(id) ON DELETE SET NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, course_id)
);
