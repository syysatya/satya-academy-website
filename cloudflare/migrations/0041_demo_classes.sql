-- Demo classes: a trial request can be assigned to a teacher, scheduled, given feedback and converted.
-- Rules: a demo is always free for the parent. The teacher is paid one full class for it only if the student converts.
-- Status values on trial_requests: new | contacted | booked (scheduled) | done | enrolled (converted) | closed (not converted)
ALTER TABLE trial_requests ADD COLUMN teacher_id INTEGER REFERENCES teachers(id) ON DELETE SET NULL;
ALTER TABLE trial_requests ADD COLUMN demo_at TEXT;            -- UTC ISO start time
ALTER TABLE trial_requests ADD COLUMN demo_minutes INTEGER NOT NULL DEFAULT 60;  -- 30, 45 or 60
ALTER TABLE trial_requests ADD COLUMN feedback TEXT;           -- JSON from the teacher's demo feedback form
ALTER TABLE trial_requests ADD COLUMN feedback_at TEXT;
ALTER TABLE trial_requests ADD COLUMN converted_at TEXT;       -- set when the student converts; the teacher's pay counts from here
ALTER TABLE trial_requests ADD COLUMN user_id INTEGER REFERENCES users(id) ON DELETE SET NULL;  -- student account made on convert
CREATE INDEX IF NOT EXISTS idx_trial_requests_teacher ON trial_requests(teacher_id, demo_at);
