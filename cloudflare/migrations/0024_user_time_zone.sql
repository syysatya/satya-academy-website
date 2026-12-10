-- Each student's own time zone, sent by the student portal, so teachers see class times as the student does. Run once.
ALTER TABLE users ADD COLUMN time_zone TEXT NOT NULL DEFAULT '';
