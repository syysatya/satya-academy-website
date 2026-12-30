-- Weighted course grades, practice labs (DAX, Power Query) and course certificates. Safe to repeat.
-- Reuses courses, enrollments, lessons, assignments and submissions: nothing here is a second copy of them.

-- A course with a row here has weighted grades and a certificate. weights: percent per part, adding up to 100.
CREATE TABLE IF NOT EXISTS course_grading (
  course_id INTEGER PRIMARY KEY REFERENCES courses(id) ON DELETE CASCADE,
  weights TEXT NOT NULL,
  pass_score INTEGER NOT NULL DEFAULT 70 CHECK (pass_score BETWEEN 1 AND 100),
  merit_score INTEGER NOT NULL DEFAULT 75,
  distinction_score INTEGER NOT NULL DEFAULT 85,
  min_attendance INTEGER NOT NULL DEFAULT 80 CHECK (min_attendance BETWEEN 0 AND 100),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  CHECK (pass_score <= merit_score AND merit_score <= distinction_score AND distinction_score <= 100)
);
-- Which part of the grade an assignment counts for. An assignment without a row here is ordinary homework or practice.
CREATE TABLE IF NOT EXISTS course_assessments (
  assignment_id INTEGER PRIMARY KEY REFERENCES assignments(id) ON DELETE CASCADE,
  component TEXT NOT NULL CHECK (component IN ('assignment','project','midterm','capstone','final')),
  code TEXT NOT NULL DEFAULT '',                                      -- fixed name in the course pack, e.g. 'A03'
  unit_title TEXT NOT NULL DEFAULT '',
  position INTEGER NOT NULL DEFAULT 0,
  required INTEGER NOT NULL DEFAULT 1 CHECK (required IN (0,1)),
  is_open INTEGER NOT NULL DEFAULT 1 CHECK (is_open IN (0,1)),         -- 0: students see only the title (exams)
  rubric TEXT NOT NULL DEFAULT '[]'                                   -- JSON list of {points, criterion}
);
-- What the teacher decides about a student in a course: attendance typed in by hand, or approved equal participation.
CREATE TABLE IF NOT EXISTS course_standing (
  course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  attendance INTEGER CHECK (attendance BETWEEN 0 AND 100),             -- NULL: worked out from the class calendar
  participation_ok INTEGER NOT NULL DEFAULT 0 CHECK (participation_ok IN (0,1)),
  note TEXT NOT NULL DEFAULT '',
  updated_by TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (course_id, user_id)
);
CREATE TABLE IF NOT EXISTS course_certificates (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  code TEXT NOT NULL UNIQUE,
  course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  student_name TEXT NOT NULL,                                         -- as printed; a later rename does not change it
  course_title TEXT NOT NULL,
  classification TEXT NOT NULL CHECK (classification IN ('Distinction','Merit','Pass')),
  score REAL NOT NULL,
  issued_by TEXT NOT NULL DEFAULT '',
  issued_at TEXT NOT NULL DEFAULT (datetime('now')),
  revoked_at TEXT NOT NULL DEFAULT '',
  revoke_reason TEXT NOT NULL DEFAULT ''
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_course_certificates_valid ON course_certificates(course_id, user_id) WHERE revoked_at = '';

-- Practice labs. The site cannot run DAX or M: the student runs the code in Power BI and hands in the code with one result.
CREATE TABLE IF NOT EXISTS lab_challenges (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  course_id INTEGER NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  lab TEXT NOT NULL CHECK (lab IN ('dax','m')),
  code TEXT NOT NULL,                                                 -- fixed name, e.g. 'D-014'
  category TEXT NOT NULL,
  position INTEGER NOT NULL DEFAULT 0,
  difficulty TEXT NOT NULL CHECK (difficulty IN ('easy','medium','hard')),
  title TEXT NOT NULL,
  problem TEXT NOT NULL,
  dataset TEXT NOT NULL,                                              -- file address
  expected TEXT NOT NULL,                                             -- Markdown: what the finished visual shows
  checkpoint TEXT NOT NULL,                                           -- the question the typed result answers
  answer REAL NOT NULL,                                               -- its value (never sent before a try)
  tolerance REAL NOT NULL DEFAULT 0,
  hints TEXT NOT NULL DEFAULT '[]',
  solution TEXT NOT NULL,
  explanation TEXT NOT NULL,
  criteria TEXT NOT NULL DEFAULT '[]',
  version TEXT NOT NULL DEFAULT '',                                   -- fingerprint of the text, so an update can be loaded
  UNIQUE (course_id, code)
);
CREATE INDEX IF NOT EXISTS idx_lab_challenges_course ON lab_challenges(course_id, lab, position);
CREATE TABLE IF NOT EXISTS lab_answers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  challenge_id INTEGER NOT NULL REFERENCES lab_challenges(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  result TEXT NOT NULL DEFAULT '',
  result_ok INTEGER NOT NULL DEFAULT 0 CHECK (result_ok IN (0,1)),     -- the typed result equals the checkpoint value
  review TEXT NOT NULL DEFAULT 'waiting' CHECK (review IN ('waiting','approved','redo')), -- the teacher's decision about the code
  feedback TEXT NOT NULL DEFAULT '',
  reviewed_by TEXT NOT NULL DEFAULT '',
  reviewed_at TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_lab_answers_user ON lab_answers(user_id, challenge_id, id);
CREATE INDEX IF NOT EXISTS idx_lab_answers_review ON lab_answers(review, id);
