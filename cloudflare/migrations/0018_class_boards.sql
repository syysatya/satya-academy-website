-- Live class boards (cloudflare/class-board.ts). The board itself lives in a Durable Object named after the class;
-- this row only records that a class has a board, so the portal can offer to open it after class.
-- New table only. Safe to run more than once.
CREATE TABLE IF NOT EXISTS class_boards (
  session_id INTEGER PRIMARY KEY REFERENCES class_sessions(id) ON DELETE CASCADE,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
