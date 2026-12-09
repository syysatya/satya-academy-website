-- Class logs ("glimpses", cloudflare/classlog.ts): what happened in each class, written by its teacher within 2 days.
-- New table only. Safe to run more than once.
--   kind: topic (course topic) | random (topic outside the course) | homework (homework help) | doubts | test | ptm (parent meeting)
--   skill_ids: JSON list of bank_skills.id covered; topics: anything else covered, as text
--   summary, homework: shown to the student and parents; private_note: teacher and admin only
--   notes_key: R2 key of the class notes PDF or image (uploads/<uuid>)
CREATE TABLE IF NOT EXISTS class_logs (
  session_id INTEGER PRIMARY KEY REFERENCES class_sessions(id) ON DELETE CASCADE,
  teacher_id INTEGER REFERENCES teachers(id) ON DELETE SET NULL,
  kind TEXT NOT NULL DEFAULT 'topic' CHECK (kind IN ('topic','random','homework','doubts','test','ptm')),
  skill_ids TEXT NOT NULL DEFAULT '[]',
  topics TEXT NOT NULL DEFAULT '',
  score REAL,
  max_score REAL,
  summary TEXT NOT NULL DEFAULT '',
  homework TEXT NOT NULL DEFAULT '',
  private_note TEXT NOT NULL DEFAULT '',
  notes_key TEXT NOT NULL DEFAULT '',
  notes_name TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_class_logs_teacher ON class_logs(teacher_id, updated_at);
