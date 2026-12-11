-- Payments: class packages, quotes (with a public pay link), payments + receipts, and prepaid class credits.
-- Run ONCE in the D1 console (the two ALTER TABLE lines fail if run a second time; that is harmless).
ALTER TABLE billing_students ADD COLUMN prepaid INTEGER NOT NULL DEFAULT 0;        -- 1 = pays for packages up front
ALTER TABLE billing_students ADD COLUMN prepaid_since TEXT NOT NULL DEFAULT '';     -- classes from this time use credits

CREATE TABLE IF NOT EXISTS packages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  subject TEXT NOT NULL DEFAULT '',
  classes REAL NOT NULL,                       -- one-hour classes in the package
  price_inr REAL NOT NULL DEFAULT 0,
  price_usd REAL NOT NULL DEFAULT 0,
  validity_days INTEGER NOT NULL DEFAULT 0,    -- 0 = no expiry
  active INTEGER NOT NULL DEFAULT 1,
  sort INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- A quote is for a student (user_id) or for someone not yet a student (lead_*), e.g. from a trial request.
CREATE TABLE IF NOT EXISTS quotes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token TEXT NOT NULL UNIQUE,                  -- secret part of the public pay link
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  lead_name TEXT NOT NULL DEFAULT '',
  lead_email TEXT NOT NULL DEFAULT '',
  lead_phone TEXT NOT NULL DEFAULT '',
  trial_id INTEGER,
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency IN ('INR','USD')),
  lines TEXT NOT NULL DEFAULT '[]',            -- JSON [{label, qty, rate, amount, packageId?, classes?, validityDays?}]
  discount REAL NOT NULL DEFAULT 0,
  total REAL NOT NULL DEFAULT 0,
  note TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','sent','paid','cancelled')),
  expires_at TEXT NOT NULL DEFAULT '',
  gateway_link_id TEXT NOT NULL DEFAULT '',
  gateway_link_url TEXT NOT NULL DEFAULT '',
  credited INTEGER NOT NULL DEFAULT 0,         -- class credits created for this quote
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  sent_at TEXT, paid_at TEXT
);

CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token TEXT NOT NULL UNIQUE,                  -- secret part of the public receipt link
  quote_id INTEGER REFERENCES quotes(id) ON DELETE SET NULL,
  invoice_id INTEGER REFERENCES invoices(id) ON DELETE SET NULL,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  payer_name TEXT NOT NULL DEFAULT '',
  payer_email TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  currency TEXT NOT NULL,
  amount REAL NOT NULL,
  method TEXT NOT NULL DEFAULT 'razorpay',     -- razorpay, upi, bank, paypal, cash, other
  reference TEXT NOT NULL DEFAULT '',
  gateway_payment_id TEXT UNIQUE,              -- stops one Razorpay payment being recorded twice
  refunded_amount REAL NOT NULL DEFAULT 0,
  note TEXT NOT NULL DEFAULT '',
  paid_at TEXT NOT NULL DEFAULT (datetime('now')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Prepaid classes. Negative classes = refunded or removed. Classes used are counted from class attendance.
CREATE TABLE IF NOT EXISTS class_credits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  payment_id INTEGER REFERENCES payments(id) ON DELETE SET NULL,
  package_id INTEGER,
  label TEXT NOT NULL DEFAULT '',
  classes REAL NOT NULL,
  expires_at TEXT NOT NULL DEFAULT '',         -- '' = no expiry
  note TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_class_credits_user ON class_credits (user_id);
CREATE INDEX IF NOT EXISTS idx_payments_user ON payments (user_id);
