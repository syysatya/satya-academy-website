-- Where a hired teacher wants to be paid: UPI only for now (cloudflare/teacher-payment.ts). Safe to repeat.
CREATE TABLE IF NOT EXISTS teacher_payment (
  teacher_id INTEGER PRIMARY KEY REFERENCES teachers(id) ON DELETE CASCADE,
  upi TEXT NOT NULL,
  name TEXT NOT NULL,                                     -- as the UPI app shows it
  verified_at TEXT,                                       -- NULL: not checked by the admin since the last change
  previous TEXT NOT NULL DEFAULT '',                      -- the last verified UPI ID, kept until the new one is verified
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
