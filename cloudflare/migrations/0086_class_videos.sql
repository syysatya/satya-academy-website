-- Class video for revision (cloudflare/class-video.ts). Run ONCE in the D1 console (test site first). New tables only.
-- A parent's agreement to video is separate from the audio agreement (recording_consent).
CREATE TABLE IF NOT EXISTS video_consent (
  user_id INTEGER PRIMARY KEY,
  agreed INTEGER NOT NULL DEFAULT 0,      -- 1 = the parent agreed, 0 = withdrawn
  set_by TEXT NOT NULL DEFAULT '',        -- 'parent:<name>' or 'admin:<name>'
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
-- One row per recording (a class has more than one if recording was stopped and started again).
CREATE TABLE IF NOT EXISTS class_videos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL,
  students TEXT NOT NULL DEFAULT '[]',    -- JSON: the student ids in the class when it was recorded; only they (and their parents) can watch
  started_by TEXT NOT NULL DEFAULT '',
  started_at TEXT NOT NULL,
  last_at TEXT NOT NULL,                  -- when the newest piece arrived
  ended_at TEXT,
  ms INTEGER NOT NULL DEFAULT 0,
  bytes INTEGER NOT NULL DEFAULT 0,
  hidden INTEGER NOT NULL DEFAULT 0,      -- 1 = only the admin sees it
  keep INTEGER NOT NULL DEFAULT 0         -- 1 = not deleted after 90 days
);
CREATE INDEX IF NOT EXISTS idx_class_videos_session ON class_videos (session_id);
CREATE INDEX IF NOT EXISTS idx_class_videos_started ON class_videos (started_at);
-- The video pieces in file storage: classvideo/<video id>/<n>. Piece 0 is the header; the others are about 12 seconds each.
CREATE TABLE IF NOT EXISTS class_video_parts (
  video_id INTEGER NOT NULL,
  n INTEGER NOT NULL,
  ms INTEGER NOT NULL DEFAULT 0,
  bytes INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (video_id, n)
) WITHOUT ROWID;
-- The admin asked for this class to be recorded (Admin -> Live classes): the teacher sees a prompt on the class board.
CREATE TABLE IF NOT EXISTS class_video_asks (
  session_id INTEGER PRIMARY KEY,
  asked_at TEXT NOT NULL DEFAULT (datetime('now'))
);
