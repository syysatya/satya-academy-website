-- Class options chosen by the admin when a session is scheduled or edited (cloudflare/class-options.ts). Run ONCE in the D1 console (test site first).
-- scope: 's:<session id>' = one class, 'c:<calendar id>' = every class of that calendar without options of its own. No row = the usual settings.
CREATE TABLE IF NOT EXISTS class_options (
  scope TEXT PRIMARY KEY,
  opts TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
) WITHOUT ROWID;
