-- Admin → Teachers → Teaching profiles: take a teacher off the public website (homepage and Our teachers). Run once.
ALTER TABLE teacher_profiles ADD COLUMN hidden INTEGER NOT NULL DEFAULT 0;
