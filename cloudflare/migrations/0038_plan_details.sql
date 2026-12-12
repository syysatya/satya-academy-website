-- Course plan page: plan details (target students, duration, prerequisites, concepts, resources, notes) and a share link. Run once.
ALTER TABLE course_plan_templates ADD COLUMN details TEXT NOT NULL DEFAULT '{}';
ALTER TABLE course_plan_templates ADD COLUMN share_token TEXT NOT NULL DEFAULT '';
