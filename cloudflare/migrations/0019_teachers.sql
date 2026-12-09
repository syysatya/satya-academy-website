-- Teacher accounts (cloudflare/teachers.ts). ADDITIVE ONLY: new tables and one new column; the users table is not changed.
-- Teachers have their own logins, like parents (cookie sa_teacher). The admin (Satya) also teaches: that teacher row
-- is linked to the admin's user account (user_id) and has no separate login.
-- calendar_sources.teacher_id: who teaches the classes in that calendar. NULL = the admin's own classes.

CREATE TABLE IF NOT EXISTS teachers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT UNIQUE,                                   -- NULL for the admin's own teacher row
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL DEFAULT '',
  password_salt TEXT NOT NULL DEFAULT '',
  user_id INTEGER UNIQUE REFERENCES users(id) ON DELETE SET NULL,
  pay_per_class REAL NOT NULL DEFAULT 0,
  pay_currency TEXT NOT NULL DEFAULT 'INR' CHECK (pay_currency IN ('INR','USD')),
  active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0,1)),
  must_change_password INTEGER NOT NULL DEFAULT 1 CHECK (must_change_password IN (0,1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS teacher_sessions (
  token_hash TEXT PRIMARY KEY,
  teacher_id INTEGER NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_teacher_sessions_teacher ON teacher_sessions(teacher_id);

-- The admin's own teacher row.
INSERT INTO teachers (display_name, user_id, must_change_password)
SELECT display_name, id, 0 FROM users WHERE role = 'admin' AND id NOT IN (SELECT user_id FROM teachers WHERE user_id IS NOT NULL);

-- Run once (not safe to repeat): which teacher teaches each calendar.
ALTER TABLE calendar_sources ADD COLUMN teacher_id INTEGER REFERENCES teachers(id) ON DELETE SET NULL;
