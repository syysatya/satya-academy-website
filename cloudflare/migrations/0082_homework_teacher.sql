-- Which teacher gave a homework (teachers.id), so the work a student hands in goes to that teacher only. Run once.
ALTER TABLE assignments ADD COLUMN teacher_id INTEGER;
-- Homework given before this: the teacher whose glimpse was saved in the same minute …
UPDATE assignments SET teacher_id = (SELECT l.teacher_id FROM class_logs l JOIN class_sessions s ON s.id = l.session_id JOIN calendar_students st ON st.calendar_id = s.calendar_id
    WHERE st.user_id = assignments.user_id AND MIN(ABS(julianday(l.created_at) - julianday(assignments.created_at)), ABS(julianday(l.updated_at) - julianday(assignments.created_at))) < 0.0007
    ORDER BY ABS(julianday(l.created_at) - julianday(assignments.created_at)) LIMIT 1)
  WHERE teacher_id IS NULL AND user_id IS NOT NULL;
-- … or the teacher of the same homework given to the same student in another save.
UPDATE assignments SET teacher_id = (SELECT b.teacher_id FROM assignments b WHERE b.user_id = assignments.user_id AND b.title = assignments.title AND b.teacher_id IS NOT NULL ORDER BY b.id LIMIT 1)
  WHERE teacher_id IS NULL AND user_id IS NOT NULL;
-- Anything left stays empty: cloudflare/homework.ts then uses the teacher of that course for the student.
