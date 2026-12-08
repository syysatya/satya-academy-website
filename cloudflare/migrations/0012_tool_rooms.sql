-- Study rooms for Math Tools (cloudflare/rooms.ts). Only adds new tables; safe to run twice.
-- Numbered 0012 because 0010 and 0011 belong to the question bank work on other branches.

-- One row per room. The live room itself (people, the shared drawing) lives in a Durable Object named after the code.
CREATE TABLE IF NOT EXISTS tool_rooms (
  code         TEXT PRIMARY KEY,                       -- 6 letters/digits, e.g. K7M2QX
  host_user_id INTEGER NOT NULL REFERENCES users(id),  -- who started it (teacher or student)
  tool_path    TEXT NOT NULL,                          -- e.g. /tools/functions/graphing-calculator
  tool_name    TEXT NOT NULL,
  status       TEXT NOT NULL DEFAULT 'open',           -- open | closed
  created_at   TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at   TEXT NOT NULL,                          -- closes by itself after 3 hours
  closed_at    TEXT,
  end_reason   TEXT,                                   -- ended by the host, everyone left, time ran out, ...
  peak_people  INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_tool_rooms_host ON tool_rooms(host_user_id, status);
CREATE INDEX IF NOT EXISTS idx_tool_rooms_status ON tool_rooms(status, created_at);

-- Who joined each room (first time they joined), for the teacher's view.
CREATE TABLE IF NOT EXISTS tool_room_visits (
  code      TEXT NOT NULL REFERENCES tool_rooms(code),
  user_id   INTEGER NOT NULL REFERENCES users(id),
  joined_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (code, user_id)
);
