-- Resources: a teacher shares a folder of My folders with their own students (read-only; everything inside it).
ALTER TABLE library_items ADD COLUMN shared INTEGER NOT NULL DEFAULT 0;
