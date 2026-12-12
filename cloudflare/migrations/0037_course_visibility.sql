-- Course visibility: 'public' (anyone can read it, no login needed) or 'private' (only enrolled students). Run once.
ALTER TABLE courses ADD COLUMN visibility TEXT NOT NULL DEFAULT 'private';
