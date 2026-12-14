-- Direct chat between a student and their teacher. The admin can read every chat (safety), but writes only in their own.
CREATE TABLE IF NOT EXISTS chat_messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  student_id INTEGER NOT NULL,
  teacher_id INTEGER NOT NULL,
  from_role TEXT NOT NULL CHECK (from_role IN ('student', 'teacher')),
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  read_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_chat_pair ON chat_messages (student_id, teacher_id, id);
CREATE INDEX IF NOT EXISTS idx_chat_teacher ON chat_messages (teacher_id, id);
