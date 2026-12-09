-- In-site notifications (cloudflare/notifications.ts): homework, class summaries and "what's new" announcements.
-- New tables only. Safe to run more than once.
--   audience: 'user' (user_id set: one student; their parents see it too) | 'students' | 'parents' | 'everyone'
CREATE TABLE IF NOT EXISTS notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  audience TEXT NOT NULL DEFAULT 'user' CHECK (audience IN ('user','students','parents','everyone')),
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  kind TEXT NOT NULL DEFAULT 'info' CHECK (kind IN ('homework','summary','feature','info')),
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  link TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_notifications_audience ON notifications(audience, created_at);
-- When each person last opened their notifications ('u:<user id>' or 'p:<parent id>').
CREATE TABLE IF NOT EXISTS notification_seen (
  who TEXT PRIMARY KEY,
  seen_at TEXT NOT NULL DEFAULT (datetime('now'))
);
