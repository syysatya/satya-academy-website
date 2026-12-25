-- Teacher profile: country (two-letter code, shows the flag) and an optional YouTube intro video (the video's id, after the admin approves it). Run once.
ALTER TABLE teacher_profiles ADD COLUMN country TEXT NOT NULL DEFAULT '';
ALTER TABLE teacher_profiles ADD COLUMN video TEXT NOT NULL DEFAULT '';
