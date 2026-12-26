-- Worksheets are made by the admin. 1 = the admin lets this teacher add worksheets too (each one still waits for approval).
ALTER TABLE teachers ADD COLUMN add_sheets INTEGER NOT NULL DEFAULT 0;
