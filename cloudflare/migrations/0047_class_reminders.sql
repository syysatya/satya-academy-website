-- Upcoming-class reminders (cloudflare/reminders.ts): the 🔔 for teachers who log in with a teacher account,
-- which reminders have gone out, and phone/desktop alert subscriptions.

-- Notifications for teacher accounts (students, parents and the admin use the notifications table).
CREATE TABLE IF NOT EXISTS teacher_notifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  teacher_id INTEGER NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL DEFAULT '',
  link TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_teacher_notifications ON teacher_notifications(teacher_id, created_at);

-- One row per class and reminder ('1h', '15m', or 'day:<date>' for the admin's daily summary), so none is sent twice.
CREATE TABLE IF NOT EXISTS class_reminders (
  session_id INTEGER NOT NULL,
  stage TEXT NOT NULL,
  sent_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (session_id, stage)
);

-- Phone/desktop alerts: one row per device that tapped "Allow". who = 'u:<user id>', 'p:<parent id>' or 't:<teacher id>'.
CREATE TABLE IF NOT EXISTS push_subscriptions (
  endpoint TEXT PRIMARY KEY,
  who TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_push_who ON push_subscriptions(who);
