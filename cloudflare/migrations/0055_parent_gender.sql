-- Parent: m = Sir, f = Mam (how the parent dashboard greets them); empty = name only.
ALTER TABLE parents ADD COLUMN gender TEXT NOT NULL DEFAULT '';
