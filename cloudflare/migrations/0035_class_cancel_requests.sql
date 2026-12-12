-- Students and parents can also ask to cancel an upcoming class (same 24-hour rule and teacher approval as moving it).
-- kind: 'move' (new time) | 'cancel' (the Google script deletes that one class). Run ONCE.
ALTER TABLE class_reschedule_requests ADD COLUMN kind TEXT NOT NULL DEFAULT 'move';
