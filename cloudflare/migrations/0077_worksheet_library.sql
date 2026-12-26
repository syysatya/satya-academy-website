-- Master worksheet library: every worksheet sits under curriculum > grade > course > unit > lesson, teachers add and the admin approves,
-- and each student's copy is locked or open by their learning plan, with the teacher able to open or lock any one of them.
ALTER TABLE courses ADD COLUMN curriculum TEXT NOT NULL DEFAULT '';            -- library shelf, e.g. 'AP (College Board)'; the grade shelf is read from courses.grade
UPDATE courses SET curriculum = CASE
  WHEN grade LIKE '%SAT%' AND title LIKE 'SAT%' THEN 'SAT'
  WHEN title LIKE 'AP %' THEN 'AP (College Board)'
  WHEN grade LIKE '%Common Core%' THEN 'US Common Core'
  WHEN grade LIKE '%CBSE%' THEN 'CBSE / AP State Board'
  WHEN grade LIKE '%BC, Canada%' THEN 'BC, Canada'
  WHEN grade LIKE '%Coding%' THEN 'Coding' ELSE '' END WHERE curriculum = '';
ALTER TABLE lesson_sheets ADD COLUMN status TEXT NOT NULL DEFAULT 'live';     -- live | review (new, waiting for the admin) | changes (sent back)
ALTER TABLE lesson_sheets ADD COLUMN draft TEXT NOT NULL DEFAULT '';          -- a teacher's change to a live sheet, waiting for the admin: {title, source, kind, lessonId}
ALTER TABLE lesson_sheets ADD COLUMN review_note TEXT NOT NULL DEFAULT '';
ALTER TABLE lesson_sheets ADD COLUMN scored INTEGER NOT NULL DEFAULT -1;      -- number of scored blanks (-1: not counted yet)
CREATE TABLE IF NOT EXISTS sheet_access (                                     -- a teacher's own choice for one student and one worksheet; no row = the learning plan decides
  user_id INTEGER NOT NULL,
  sheet_id INTEGER NOT NULL,
  open INTEGER NOT NULL,                                                       -- 1 unlocked, 0 locked
  teacher_id INTEGER NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, sheet_id)
) WITHOUT ROWID;
