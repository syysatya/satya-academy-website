-- Package offer links for parents after a demo (or anyone): /packages?o=<token> shows the packages for one level and currency,
-- with an optional extra discount; the parent picks one and is sent to pay for just that package.
CREATE TABLE IF NOT EXISTS package_offers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token TEXT NOT NULL UNIQUE,
  trial_id INTEGER REFERENCES trial_requests(id) ON DELETE SET NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  name TEXT NOT NULL DEFAULT '',          -- child's name shown on the page
  parent_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  level TEXT NOT NULL DEFAULT '',         -- packages.subject; '' = all levels
  currency TEXT NOT NULL DEFAULT 'USD' CHECK (currency IN ('INR','USD')),
  discount_pct REAL NOT NULL DEFAULT 0,
  quote_id INTEGER,                       -- the quote made when the parent chose a package
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT NOT NULL
);
