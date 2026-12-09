-- Which calendars need glimpses (class logs). 0 for calendars that are not Satya Academy student classes
-- (e.g. Code Young, Content Creation). Glimpses are only asked for classes from the glimpse start date
-- (app_settings 'glimpse_start', default 2026-12-10). Run once.
ALTER TABLE calendar_sources ADD COLUMN needs_log INTEGER NOT NULL DEFAULT 1;
UPDATE calendar_sources SET needs_log = 0 WHERE name IN ('Code Young', 'Content Creation');
INSERT OR IGNORE INTO app_settings (key, value) VALUES ('glimpse_start', '2026-12-09T18:30:00.000Z');
