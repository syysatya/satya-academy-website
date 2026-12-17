-- Teaching profile: what each teacher can teach. Subjects, grade levels, curricula and qualifications need the admin's
-- approval (they wait in `pending` until approved); experience, languages and the bio go live straight away.
CREATE TABLE IF NOT EXISTS teacher_profiles (
  teacher_id INTEGER PRIMARY KEY REFERENCES teachers(id) ON DELETE CASCADE,
  subjects TEXT NOT NULL DEFAULT '[]',
  grades TEXT NOT NULL DEFAULT '',
  curricula TEXT NOT NULL DEFAULT '[]',
  qualifications TEXT NOT NULL DEFAULT '',
  experience_years INTEGER NOT NULL DEFAULT 0,
  languages TEXT NOT NULL DEFAULT '[]',
  bio TEXT NOT NULL DEFAULT '',
  pending TEXT NOT NULL DEFAULT '',          -- JSON of fields waiting for approval, '' when none
  pending_at TEXT,
  review_note TEXT NOT NULL DEFAULT '',      -- the admin's note when a change was not approved
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
