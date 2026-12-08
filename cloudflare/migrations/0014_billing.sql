-- Billing: per-student billing settings, per-calendar (subject) hourly rates, monthly invoices,
-- and parent accounts (kept apart from `users`, whose role column only allows admin/student).
CREATE TABLE IF NOT EXISTS billing_students (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  billing_type TEXT NOT NULL DEFAULT 'hourly' CHECK (billing_type IN ('hourly','fixed')),
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR','USD')),
  monthly_fee REAL NOT NULL DEFAULT 0,
  parent_name TEXT NOT NULL DEFAULT '',
  parent_email TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS billing_rates (
  calendar_id TEXT PRIMARY KEY,
  rate REAL NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS invoices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  month TEXT NOT NULL,                       -- YYYY-MM
  currency TEXT NOT NULL,
  billing_type TEXT NOT NULL,
  lines TEXT NOT NULL DEFAULT '[]',          -- JSON, saved so later rate changes never alter it
  adjustments TEXT NOT NULL DEFAULT '[]',    -- JSON [{label, amount}]
  total REAL NOT NULL DEFAULT 0,
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','sent','paid')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  sent_at TEXT, paid_at TEXT,
  UNIQUE (user_id, month)
);
CREATE TABLE IF NOT EXISTS parents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS parent_students (
  parent_id INTEGER NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY (parent_id, user_id)
);
CREATE TABLE IF NOT EXISTS parent_sessions (
  token_hash TEXT PRIMARY KEY,
  parent_id INTEGER NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
  expires_at TEXT NOT NULL
);
