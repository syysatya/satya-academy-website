-- Rough work: pen strokes on a student's copy of an interactive sheet, by the student or the teacher. Kept until someone erases them or the sheet itself is deleted.
CREATE TABLE IF NOT EXISTS sheet_ink (
  sheet_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,          -- the student whose copy it is
  id TEXT NOT NULL,                  -- stroke id; 'pads' = the opened rough-work spaces and their heights
  by_teacher INTEGER NOT NULL DEFAULT 0,
  n INTEGER NOT NULL,                -- drawing order
  data TEXT NOT NULL,                -- JSON (cloudflare/sheet-live.ts cleanStroke)
  PRIMARY KEY (sheet_id, user_id, id)
) WITHOUT ROWID;
