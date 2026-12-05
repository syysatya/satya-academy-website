-- Satya Academy practice platform: question bank, free first unit, access grants, attempts and AI grading.
-- Safe to run more than once (every statement uses IF NOT EXISTS).

-- A practice course, e.g. "AP Calculus AB". slug is the short name used in links.
CREATE TABLE IF NOT EXISTS practice_courses (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  grade TEXT NOT NULL DEFAULT '',
  published INTEGER NOT NULL DEFAULT 0 CHECK (published IN (0,1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Units inside a course. is_free = 1 means anyone can practise it without paying (like "Unit 1 free").
CREATE TABLE IF NOT EXISTS practice_units (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_id INTEGER NOT NULL REFERENCES practice_courses(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0,
  title TEXT NOT NULL,
  is_free INTEGER NOT NULL DEFAULT 0 CHECK (is_free IN (0,1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_practice_units_course ON practice_units(course_id, position);

-- Topics inside a unit, each with an optional video lesson and PDF notes.
CREATE TABLE IF NOT EXISTS practice_topics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  unit_id INTEGER NOT NULL REFERENCES practice_units(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0,
  title TEXT NOT NULL,
  video_url TEXT NOT NULL DEFAULT '',
  notes_file_key TEXT NOT NULL DEFAULT '',
  notes_file_name TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_practice_topics_unit ON practice_topics(unit_id, position);

-- Questions. type 'mcq' uses choices (JSON list) + correct_index; type 'frq' uses rubric (JSON list of {points, criterion}).
-- Text may contain math between $...$ (shown with KaTeX).
CREATE TABLE IF NOT EXISTS practice_questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  topic_id INTEGER NOT NULL REFERENCES practice_topics(id) ON DELETE CASCADE,
  position INTEGER NOT NULL DEFAULT 0,
  type TEXT NOT NULL CHECK (type IN ('mcq','frq')),
  stem TEXT NOT NULL,
  choices TEXT NOT NULL DEFAULT '[]',
  correct_index INTEGER,
  explanation TEXT NOT NULL DEFAULT '',
  rubric TEXT NOT NULL DEFAULT '[]',
  max_points INTEGER NOT NULL DEFAULT 1,
  difficulty TEXT NOT NULL DEFAULT '' ,
  image_key TEXT NOT NULL DEFAULT '',
  published INTEGER NOT NULL DEFAULT 1 CHECK (published IN (0,1)),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_practice_questions_topic ON practice_questions(topic_id, position);

-- Which students may use the locked (paid) units of a course, optionally until a date.
CREATE TABLE IF NOT EXISTS practice_access (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  course_id INTEGER NOT NULL REFERENCES practice_courses(id) ON DELETE CASCADE,
  expires_on TEXT NOT NULL DEFAULT '',
  granted_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, course_id)
);

-- Every answer a logged-in student gives. ai_feedback holds the AI marking of written answers (JSON).
CREATE TABLE IF NOT EXISTS practice_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id INTEGER NOT NULL REFERENCES practice_questions(id) ON DELETE CASCADE,
  chosen_index INTEGER,
  answer_text TEXT NOT NULL DEFAULT '',
  is_correct INTEGER NOT NULL DEFAULT 0 CHECK (is_correct IN (0,1)),
  points INTEGER NOT NULL DEFAULT 0,
  max_points INTEGER NOT NULL DEFAULT 1,
  ai_feedback TEXT NOT NULL DEFAULT '',
  ai_graded INTEGER NOT NULL DEFAULT 0 CHECK (ai_graded IN (0,1)),
  seconds INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_practice_attempts_user ON practice_attempts(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_practice_attempts_question ON practice_attempts(question_id, user_id);
