-- Make-up classes (for a cancelled class) and extra classes that students book; the teacher approves,
-- then the Google script creates a one-time event in the student's calendar.
CREATE TABLE IF NOT EXISTS class_bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kind TEXT NOT NULL CHECK (kind IN ('makeup','extra')),
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  calendar_id TEXT NOT NULL,
  for_session_id INTEGER REFERENCES class_sessions(id) ON DELETE SET NULL,
  start_at TEXT NOT NULL,
  end_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','done','declined','withdrawn','failed','expired')),
  note TEXT NOT NULL DEFAULT '',
  event_id TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  decided_at TEXT,
  applied_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON class_bookings(user_id, status);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON class_bookings(status);
-- One live make-up per cancelled class.
CREATE UNIQUE INDEX IF NOT EXISTS idx_bookings_one_makeup ON class_bookings(for_session_id, user_id)
  WHERE for_session_id IS NOT NULL AND status IN ('pending','approved','done');
