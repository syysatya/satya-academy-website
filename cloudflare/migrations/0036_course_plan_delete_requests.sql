-- Course plans: which plan a student's plan was started from, and teachers' requests to delete a plan that is in use. Run once.
ALTER TABLE student_plans ADD COLUMN template_id INTEGER;
ALTER TABLE course_plan_templates ADD COLUMN delete_requested_by INTEGER;
ALTER TABLE course_plan_templates ADD COLUMN delete_requested_at TEXT NOT NULL DEFAULT '';
ALTER TABLE course_plan_templates ADD COLUMN delete_reason TEXT NOT NULL DEFAULT '';
