-- Lets the teacher hide a class that was created by mistake (students never see it).
ALTER TABLE class_sessions ADD COLUMN hidden INTEGER NOT NULL DEFAULT 0;
