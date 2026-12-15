-- Practice boards (whiteboard study rooms) started by a teacher login. Run ONCE in the D1 console (test site first).
-- host_user_id must point at a user, so a teacher's room uses the admin's user row there and the real host here.
ALTER TABLE tool_rooms ADD COLUMN host_teacher_id INTEGER REFERENCES teachers(id);
CREATE INDEX IF NOT EXISTS idx_tool_rooms_teacher ON tool_rooms(host_teacher_id, status);
