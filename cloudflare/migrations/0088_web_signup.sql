-- People who sign up on the website themselves, with Google or email (cloudflare/signup.ts). Run ONCE in the D1 console (test site first), BEFORE the code goes live.
-- users.web = 1: a website learner (free courses only). 0: a tutoring student made by the admin. Student lists show only web = 0.
ALTER TABLE users ADD COLUMN web INTEGER NOT NULL DEFAULT 0;
CREATE TABLE IF NOT EXISTS web_accounts (
  user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,              -- always confirmed: by Google, or by the link we emailed
  google_sub TEXT UNIQUE,                                 -- Google's fixed id for this person; NULL: email and password only
  minor INTEGER NOT NULL DEFAULT 0 CHECK (minor IN (0,1)),-- under 18 when they signed up. The date of birth itself is not kept
  parent_email TEXT NOT NULL DEFAULT '',
  consent TEXT NOT NULL DEFAULT 'not_needed' CHECK (consent IN ('not_needed','waiting','approved')),
  consent_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
-- Links sent by email. Only a hash of each link's code is kept.
CREATE TABLE IF NOT EXISTS web_tokens (
  token_hash TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('verify','reset','parent','notice')),
  email TEXT NOT NULL COLLATE NOCASE,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  data TEXT NOT NULL DEFAULT '{}',                        -- verify: the details to make the account from, once the link is opened
  ip TEXT NOT NULL DEFAULT '',
  used INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_web_tokens_email ON web_tokens(email, created_at);
CREATE INDEX IF NOT EXISTS idx_web_tokens_ip ON web_tokens(ip, created_at);
