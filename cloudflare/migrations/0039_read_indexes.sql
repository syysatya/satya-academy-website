-- Cut D1 rows_read: indexes for per-session lookups that were scanning whole tables.
-- Already applied to the live database on 2026-12-12 (IF NOT EXISTS keeps re-runs safe).
CREATE INDEX IF NOT EXISTS idx_class_boards_session ON class_boards(session_id);
CREATE INDEX IF NOT EXISTS idx_class_logs_session  ON class_logs(session_id);
CREATE INDEX IF NOT EXISTS idx_bank_skills_unit    ON bank_skills(unit_id);
