-- Lesson plans need the admin's approval when a teacher makes or changes them. Existing plans stay approved.
-- status: approved (live: any teacher can use it) | pending (waiting for the admin) | rejected (sent back with a note)
ALTER TABLE course_plan_templates ADD COLUMN status TEXT NOT NULL DEFAULT 'approved';
ALTER TABLE course_plan_templates ADD COLUMN review_note TEXT NOT NULL DEFAULT '';
ALTER TABLE course_plan_templates ADD COLUMN reviewed_at TEXT NOT NULL DEFAULT '';
