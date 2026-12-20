-- Cost: the test site copies changed classes from the live database every 5 minutes (class-mirror.ts) with
-- "WHERE updated_at > ?". Without this index that read the whole class_sessions table each time (~4,100 rows x 288 a day).
CREATE INDEX IF NOT EXISTS idx_class_sessions_updated ON class_sessions(updated_at);
