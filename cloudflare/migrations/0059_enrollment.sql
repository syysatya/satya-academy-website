-- Student enrollment links: a quote the parent completes themselves (student + parent details, package, terms), then pays.
-- On payment the site creates the student login and the parent login, links them, and adds the package's classes.
-- Run ONCE in the D1 console (the ALTER TABLE lines fail if run a second time; that is harmless).
ALTER TABLE quotes ADD COLUMN enroll INTEGER NOT NULL DEFAULT 0;           -- 1 = enrollment link
ALTER TABLE quotes ADD COLUMN enroll_packages TEXT NOT NULL DEFAULT '[]';  -- package ids the admin offered on this link
ALTER TABLE quotes ADD COLUMN enroll_data TEXT;                            -- the parent's answers (JSON; passwords only as hashes)
ALTER TABLE quotes ADD COLUMN enroll_at TEXT;                              -- when the parent submitted the form
