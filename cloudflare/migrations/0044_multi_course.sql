-- Multi-course tutoring (step 1): a student can take several tutoring courses, each with its own course teacher.
-- enrollments.tutoring = 1: a tutoring course (lesson plan + teacher); 0: a supplementary self-study course.
-- calendar_sources.course_id: which course a class calendar is for (filled where it is clear; admin sets the rest).
ALTER TABLE enrollments ADD COLUMN teacher_id INTEGER REFERENCES teachers(id) ON DELETE SET NULL;
ALTER TABLE enrollments ADD COLUMN tutoring INTEGER NOT NULL DEFAULT 0;
ALTER TABLE calendar_sources ADD COLUMN course_id INTEGER REFERENCES courses(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_enrollments_teacher ON enrollments(teacher_id, tutoring);

-- Each student's current goal course becomes their first tutoring course.
INSERT OR IGNORE INTO enrollments (user_id, course_id) SELECT user_id, course_id FROM student_goals WHERE course_id IS NOT NULL;
UPDATE enrollments SET tutoring = 1 WHERE EXISTS (SELECT 1 FROM student_goals g WHERE g.user_id = enrollments.user_id AND g.course_id = enrollments.course_id);
-- Its teacher: the teacher of the student's class calendar, or the admin when the calendar has no teacher set.
UPDATE enrollments SET teacher_id = COALESCE(
    (SELECT cs.teacher_id FROM calendar_students st JOIN calendar_sources cs ON cs.calendar_id = st.calendar_id
      WHERE st.user_id = enrollments.user_id AND cs.ignored = 0 AND cs.teacher_id IS NOT NULL LIMIT 1),
    (SELECT id FROM teachers WHERE user_id IS NOT NULL ORDER BY id LIMIT 1))
  WHERE tutoring = 1 AND teacher_id IS NULL;
-- A class calendar whose students all have the same goal course is for that course.
UPDATE calendar_sources SET course_id = (SELECT MIN(g.course_id) FROM calendar_students st JOIN student_goals g ON g.user_id = st.user_id WHERE st.calendar_id = calendar_sources.calendar_id)
  WHERE course_id IS NULL AND (SELECT COUNT(DISTINCT g.course_id) FROM calendar_students st JOIN student_goals g ON g.user_id = st.user_id WHERE st.calendar_id = calendar_sources.calendar_id AND g.course_id IS NOT NULL) = 1;
