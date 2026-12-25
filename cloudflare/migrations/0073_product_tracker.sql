-- Admin → Product & development: what to build next, where each piece of work stands, and which release it goes out in.
CREATE TABLE IF NOT EXISTS product_releases (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  goal TEXT NOT NULL DEFAULT '',
  target_date TEXT,                      -- YYYY-MM-DD
  released_at TEXT,                      -- set when it goes live
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS product_items (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  details TEXT NOT NULL DEFAULT '',
  test_steps TEXT NOT NULL DEFAULT '',   -- how to check it on the test site
  type TEXT NOT NULL DEFAULT 'feature' CHECK (type IN ('feature','improvement','bug','content','task')),
  status TEXT NOT NULL DEFAULT 'idea' CHECK (status IN ('idea','planned','in_progress','testing','live','dropped')),
  priority TEXT NOT NULL DEFAULT 'medium' CHECK (priority IN ('low','medium','high','urgent')),
  area TEXT NOT NULL DEFAULT '',
  owner TEXT NOT NULL DEFAULT '',
  target_date TEXT,                      -- YYYY-MM-DD
  pr_url TEXT NOT NULL DEFAULT '',
  release_id INTEGER REFERENCES product_releases(id) ON DELETE SET NULL,
  bug_id INTEGER REFERENCES bug_reports(id) ON DELETE SET NULL,
  live_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS product_items_status ON product_items (status, updated_at);
CREATE INDEX IF NOT EXISTS product_items_release ON product_items (release_id);
CREATE UNIQUE INDEX IF NOT EXISTS product_items_bug ON product_items (bug_id) WHERE bug_id IS NOT NULL; -- one item per bug report
-- The development log: notes typed by the admin, and every status change by itself.
CREATE TABLE IF NOT EXISTS product_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item_id INTEGER NOT NULL REFERENCES product_items(id) ON DELETE CASCADE,
  kind TEXT NOT NULL DEFAULT 'note' CHECK (kind IN ('note','status')),
  text TEXT NOT NULL,
  author TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS product_log_item ON product_log (item_id, id);
