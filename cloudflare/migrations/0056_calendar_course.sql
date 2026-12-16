-- Already on the test DB (from the older feat/multi-course migration 0044); run on the live DB only.
-- The course taught in each class calendar. A teacher sees and plans only these courses on a student's page (the admin sees all).
ALTER TABLE calendar_sources ADD COLUMN course_id INTEGER REFERENCES courses(id) ON DELETE SET NULL;
