-- Teacher payroll (cloudflare/payroll.ts). Run once.
-- One row per teacher and month. While 'draft', only the admin's extras are kept here and the classes are worked out live;
-- approving copies the classes and amounts into the row, so later changes to rates or attendance never alter it.
CREATE TABLE IF NOT EXISTS teacher_payrolls (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  teacher_id INTEGER NOT NULL REFERENCES teachers(id),
  month TEXT NOT NULL,                         -- YYYY-MM, India time
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','approved','paid')),
  currency TEXT NOT NULL DEFAULT 'INR',
  decisions TEXT NOT NULL DEFAULT '{}',        -- JSON {"<class id>": true|false}: pay the class (or no-show fee) or not
  adjustments TEXT NOT NULL DEFAULT '[]',      -- JSON [{label, amount}]: bonus (+) or deduction (-)
  note TEXT NOT NULL DEFAULT '',               -- shown on the payslip
  tds_rate REAL NOT NULL DEFAULT 0,            -- percent, 0 = no TDS line
  lines TEXT NOT NULL DEFAULT '[]',            -- JSON, filled in on approval
  gross REAL NOT NULL DEFAULT 0,
  tds REAL NOT NULL DEFAULT 0,
  total REAL NOT NULL DEFAULT 0,
  approved_at TEXT,
  paid_on TEXT NOT NULL DEFAULT '',            -- YYYY-MM-DD
  paid_method TEXT NOT NULL DEFAULT '',
  paid_ref TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (teacher_id, month)
);
-- When the teacher last left the class board: shows whether they waited 15 minutes for a student who never came.
ALTER TABLE class_joins ADD COLUMN last_at TEXT;
