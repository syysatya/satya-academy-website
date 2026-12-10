-- Homework for one student (set from the teacher's student page). NULL = the whole course, as before. Run once.
ALTER TABLE assignments ADD COLUMN user_id INTEGER REFERENCES users(id) ON DELETE CASCADE;
