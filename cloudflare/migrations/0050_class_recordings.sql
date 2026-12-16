-- Class audio recording (step 1 of AI class analysis). Run ONCE in the D1 console (test site first).
-- Students agree once (tick on the class board); teachers agree through their offer letter (clause 12).
CREATE TABLE IF NOT EXISTS recording_consent (
  user_id INTEGER PRIMARY KEY,
  agreed_at TEXT NOT NULL DEFAULT (datetime('now'))
);
-- One row per audio piece (one stretch of speaking, at most ~90 s, one speaker). user_id is negative for teacher logins (same as the class board).
-- status: 'new' = waiting for the overnight transcription (step 2), 'done', 'error'.
CREATE TABLE IF NOT EXISTS class_audio (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  speaker TEXT NOT NULL,             -- 'teacher' or 'student'
  speaker_name TEXT NOT NULL DEFAULT '',
  r2_key TEXT NOT NULL UNIQUE,
  mime TEXT NOT NULL,
  started_at TEXT NOT NULL,          -- when this piece began (ISO)
  duration_ms INTEGER NOT NULL DEFAULT 0,
  bytes INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'new',
  transcript TEXT,
  tries INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_class_audio_session ON class_audio (session_id, started_at);
CREATE INDEX IF NOT EXISTS idx_class_audio_status ON class_audio (status);
-- AI analysis of one class (step 2), made from the class_audio transcripts once the class has gone quiet.
-- status: 'pending' = waiting for the teacher's approval (parents see the summary only after it), 'approved'.
CREATE TABLE IF NOT EXISTS class_analysis (
  session_id INTEGER PRIMARY KEY,
  transcript TEXT NOT NULL,
  stats TEXT NOT NULL DEFAULT '{}',  -- JSON: talk time per speaker, first/last speech
  analysis TEXT NOT NULL DEFAULT '{}', -- JSON: summary, strengths, weaknesses, recommendations, teacher feedback, possible violations…
  status TEXT NOT NULL DEFAULT 'pending',
  approved_at TEXT,
  admin_reviewed_at TEXT,
  violation_sent_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
