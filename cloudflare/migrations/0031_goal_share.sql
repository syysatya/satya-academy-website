-- The student's goal is teacher-only unless the teacher ticks Share with parents. Run once.
ALTER TABLE student_goals ADD COLUMN share_parents INTEGER NOT NULL DEFAULT 0;
