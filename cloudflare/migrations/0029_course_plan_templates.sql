-- Named course plans teachers make for a course (e.g. "AP Calc AB – 9 months"), used to start a student's plan. Run once.
-- units: [{ unitId, weeks }] in teaching order; extras: [{ title, weeks }]
CREATE TABLE IF NOT EXISTS course_plan_templates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  units TEXT NOT NULL DEFAULT '[]',
  extras TEXT NOT NULL DEFAULT '[]',
  created_by INTEGER REFERENCES teachers(id) ON DELETE SET NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
