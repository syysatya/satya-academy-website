-- The primary goal is now one course plan: which plan, the student's grade and school, and the parents' confirmation. Run once.
ALTER TABLE student_goals ADD COLUMN course_id INTEGER;
ALTER TABLE student_goals ADD COLUMN plan_id INTEGER;
ALTER TABLE student_goals ADD COLUMN grade TEXT NOT NULL DEFAULT '';
ALTER TABLE student_goals ADD COLUMN school TEXT NOT NULL DEFAULT '';
ALTER TABLE student_goals ADD COLUMN parents_confirmed_at TEXT NOT NULL DEFAULT '';
ALTER TABLE student_goals ADD COLUMN parents_confirmed_by TEXT NOT NULL DEFAULT '';
