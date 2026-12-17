-- Student enrollment forms: the parent fills in student + parent details and accepts the enrollment terms.
-- The admin then creates the logins and the payment link by hand. Run ONCE in the D1 console.
CREATE TABLE IF NOT EXISTS enrollment_forms (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token TEXT NOT NULL UNIQUE,                 -- secret part of the form link
  course TEXT NOT NULL DEFAULT '',
  lead_name TEXT NOT NULL DEFAULT '',         -- optional, to recognise the link in the list
  data TEXT,                                  -- the parent's answers (JSON)
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting','filled','done')),
  filled_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
