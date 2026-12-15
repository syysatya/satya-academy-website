-- Package price tiers, trial pack once per student, and the standard packages (prices editable later in Teacher dashboard → Payments).
-- Run ONCE in the D1 console (the ALTER TABLE lines fail if run a second time; that is harmless).
ALTER TABLE billing_students ADD COLUMN price_tier TEXT NOT NULL DEFAULT '';   -- matches packages.subject, e.g. 'Test Prep & AP'; '' = all packages
ALTER TABLE billing_students ADD COLUMN trial_ok INTEGER NOT NULL DEFAULT 0;   -- 1 = admin allows the trial pack again

INSERT INTO packages (name, subject, classes, price_inr, price_usd, validity_days, sort)
SELECT * FROM (VALUES
  ('Trial pack: 5 classes', 'Middle & High School', 5,  5000, 60,  30, 1),
  ('12 classes',            'Middle & High School', 12, 11400, 138, 60, 2),
  ('24 classes',            'Middle & High School', 24, 22080, 264, 120, 3),
  ('36 classes',            'Middle & High School', 36, 32400, 387, 180, 4),
  ('48 classes',            'Middle & High School', 48, 42000, 504, 240, 5),
  ('Trial pack: 5 classes', 'Test Prep & AP', 5,  7500, 90,  30, 11),
  ('12 classes',            'Test Prep & AP', 12, 17100, 204, 60, 12),
  ('24 classes',            'Test Prep & AP', 24, 33120, 396, 120, 13),
  ('36 classes',            'Test Prep & AP', 36, 47520, 576, 180, 14),
  ('48 classes',            'Test Prep & AP', 48, 60000, 720, 240, 15)
) WHERE NOT EXISTS (SELECT 1 FROM packages WHERE subject IN ('Middle & High School', 'Test Prep & AP'));
