-- The video-call link of each class (Google Meet, from the calendar event), so students get a Join button
-- from 15 minutes before class. Filled in by the calendar sync script. Run once.
ALTER TABLE class_sessions ADD COLUMN meet_url TEXT NOT NULL DEFAULT '';
