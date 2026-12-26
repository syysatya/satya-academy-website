-- Folders on My sheets: the folder an interactive sheet is kept in ('' = not in a folder). A folder exists while it holds a sheet.
ALTER TABLE lesson_sheets ADD COLUMN folder TEXT NOT NULL DEFAULT '';
