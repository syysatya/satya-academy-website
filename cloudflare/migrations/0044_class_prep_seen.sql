-- Teacher marks a student's pre-class note as seen, so it leaves the "Student notes" count. Run once.
ALTER TABLE class_prep ADD COLUMN seen_at TEXT;
