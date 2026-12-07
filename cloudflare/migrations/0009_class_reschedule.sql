-- Students can ask to move an upcoming class to a free hour; the teacher approves, then the Google script moves it.
-- Run ONCE (the ALTER TABLE line fails if it is run a second time; that error is harmless).

-- 1 = busy times in this calendar block students' new times (Codeyoung, Preply, personal… count too). 0 = ignore for availability.
ALTER TABLE calendar_sources ADD COLUMN availability INTEGER NOT NULL DEFAULT 1;
UPDATE calendar_sources SET availability = 0
 WHERE lower(name) LIKE '%holiday%' OR lower(name) LIKE '%birthday%' OR lower(name) LIKE '%todoist%' OR lower(name) LIKE '%tasks%';

-- One row per change request. Times are UTC ISO, e.g. 2026-12-12T00:00:00.000Z.
-- status: pending (waiting for the teacher) | approved (waiting for the Google script) | done (moved in Google Calendar)
--         declined | withdrawn (by the student) | failed (the script could not move it) | expired (class time passed first)
CREATE TABLE IF NOT EXISTS class_reschedule_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL REFERENCES class_sessions(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  old_start_at TEXT NOT NULL,
  old_end_at TEXT NOT NULL,
  new_start_at TEXT NOT NULL,
  new_end_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','done','declined','withdrawn','failed','expired')),
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  decided_at TEXT,
  applied_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_resched_session ON class_reschedule_requests(session_id, status);
CREATE INDEX IF NOT EXISTS idx_resched_status ON class_reschedule_requests(status, new_start_at);
CREATE INDEX IF NOT EXISTS idx_resched_user ON class_reschedule_requests(user_id, created_at);
-- A class can have only one open request at a time.
CREATE UNIQUE INDEX IF NOT EXISTS uq_resched_open ON class_reschedule_requests(session_id) WHERE status IN ('pending','approved');
