-- Speed: find classes by start time alone (class reminders every 5 minutes read the whole classes table without it).
CREATE INDEX IF NOT EXISTS idx_class_sessions_start ON class_sessions(start_at);
PRAGMA optimize;
