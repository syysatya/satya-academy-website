-- Class schedule from Google Calendar: which calendar belongs to which student, the classes themselves, and attendance.
-- Safe to run more than once (every statement uses IF NOT EXISTS).

-- Every calendar the Google sync script reports. Only calendars linked to a student are read.
CREATE TABLE IF NOT EXISTS calendar_sources (
  calendar_id TEXT PRIMARY KEY,
  name TEXT NOT NULL DEFAULT '',
  time_zone TEXT NOT NULL DEFAULT '',
  ignored INTEGER NOT NULL DEFAULT 0 CHECK (ignored IN (0,1)),
  last_seen_at TEXT NOT NULL DEFAULT (datetime('now')),
  last_synced_at TEXT
);

-- A calendar can belong to one student, or to several (a group class).
CREATE TABLE IF NOT EXISTS calendar_students (
  calendar_id TEXT NOT NULL REFERENCES calendar_sources(calendar_id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (calendar_id, user_id)
);
CREATE INDEX IF NOT EXISTS idx_calendar_students_user ON calendar_students(user_id);

-- One row per class (one occurrence of a repeating event). Times are UTC, e.g. 2026-12-06T14:30:00.000Z.
-- gcal_status: confirmed | cancelled (deleted in Google Calendar) | removed (no longer in the calendar at all, hidden)
CREATE TABLE IF NOT EXISTS class_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  calendar_id TEXT NOT NULL,
  event_id TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  start_at TEXT NOT NULL,
  end_at TEXT NOT NULL,
  original_start_at TEXT NOT NULL DEFAULT '',
  gcal_status TEXT NOT NULL DEFAULT 'confirmed',
  sync_mark TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (calendar_id, event_id)
);
CREATE INDEX IF NOT EXISTS idx_class_sessions_cal_start ON class_sessions(calendar_id, start_at);

-- The teacher's mark for one student in one class. No mark on a past class = completed.
CREATE TABLE IF NOT EXISTS class_attendance (
  session_id INTEGER NOT NULL REFERENCES class_sessions(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  mark TEXT NOT NULL CHECK (mark IN ('present','no_show','cancelled')),
  marked_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (session_id, user_id)
);

-- Small key/value settings (the calendar sync key is stored only as a SHA-256 hash).
CREATE TABLE IF NOT EXISTS app_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
