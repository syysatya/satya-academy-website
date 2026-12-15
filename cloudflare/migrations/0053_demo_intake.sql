-- Pre-demo student details form (sent to the parent with a link, or filled by the admin): JSON answers.
ALTER TABLE trial_requests ADD COLUMN intake TEXT;
ALTER TABLE trial_requests ADD COLUMN intake_at TEXT;
