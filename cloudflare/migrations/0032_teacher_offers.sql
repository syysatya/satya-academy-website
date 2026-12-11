-- Offer letters for teachers: written by the admin, accepted by the teacher on the site (typed name + tick). Run once.
-- letter = the full text frozen when it is sent; letter_hash = SHA-256 of that text, kept with the acceptance.
CREATE TABLE IF NOT EXISTS teacher_offers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  teacher_id INTEGER NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  subjects TEXT NOT NULL DEFAULT '',
  rate REAL NOT NULL DEFAULT 0,
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR','USD')),
  pay_cycle TEXT NOT NULL DEFAULT 'monthly',
  start_date TEXT NOT NULL DEFAULT '',
  terms TEXT NOT NULL DEFAULT '',
  letter TEXT NOT NULL DEFAULT '',
  letter_hash TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','sent','accepted','withdrawn')),
  sent_at TEXT, accepted_at TEXT, accepted_name TEXT NOT NULL DEFAULT '', accepted_ip TEXT NOT NULL DEFAULT '', accepted_agent TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_teacher_offers_teacher ON teacher_offers(teacher_id, id);
