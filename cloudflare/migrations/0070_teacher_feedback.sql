-- Teacher feedback and photo (cloudflare/teacher-feedback.ts). Run once.
-- share: 0 = new, only the admin sees it; 1 = the admin shared the comment with the teacher; 2 = kept private.
ALTER TABLE class_feedback ADD COLUMN teacher_id INTEGER;             -- who taught the class when the feedback was given
ALTER TABLE class_feedback ADD COLUMN praise TEXT NOT NULL DEFAULT '[]'; -- JSON list of praise keys
ALTER TABLE class_feedback ADD COLUMN share INTEGER NOT NULL DEFAULT 0;
UPDATE class_feedback SET teacher_id = (SELECT COALESCE(cs.teacher_id, (SELECT id FROM teachers WHERE user_id IS NOT NULL ORDER BY id LIMIT 1))
  FROM class_sessions s JOIN calendar_sources cs ON cs.calendar_id = s.calendar_id WHERE s.id = class_feedback.session_id) WHERE role = 'student';
CREATE INDEX IF NOT EXISTS class_feedback_teacher ON class_feedback (teacher_id, role);
-- A parent's feedback about their child's teacher, asked after every 10 classes.
CREATE TABLE IF NOT EXISTS parent_feedback (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  parent_id INTEGER NOT NULL REFERENCES parents(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  teacher_id INTEGER NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  scores TEXT NOT NULL DEFAULT '{}',          -- JSON {clarity, preparation, punctuality, engagement}: 1-5, admin only
  praise TEXT NOT NULL DEFAULT '[]',
  text TEXT NOT NULL DEFAULT '',
  consent INTEGER NOT NULL DEFAULT 0,         -- the parent allows it on the website (not shown there yet)
  share INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS parent_feedback_teacher ON parent_feedback (teacher_id);
CREATE INDEX IF NOT EXISTS parent_feedback_child ON parent_feedback (user_id, parent_id, teacher_id);
-- The admin's own words to a teacher: a thank-you or a gentle idea to try.
CREATE TABLE IF NOT EXISTS teacher_notes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  teacher_id INTEGER NOT NULL REFERENCES teachers(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('thanks','idea')),
  text TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS teacher_notes_teacher ON teacher_notes (teacher_id);
ALTER TABLE teacher_profiles ADD COLUMN photo_key TEXT NOT NULL DEFAULT '';
ALTER TABLE teacher_profiles ADD COLUMN gender TEXT NOT NULL DEFAULT '';  -- m | f | '' : which avatar shows when there is no photo
