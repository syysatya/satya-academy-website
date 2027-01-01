-- Teacher contact channels for payroll delivery. Additive migration.
ALTER TABLE teachers ADD COLUMN email TEXT NOT NULL DEFAULT '';
ALTER TABLE teachers ADD COLUMN phone TEXT NOT NULL DEFAULT '';
