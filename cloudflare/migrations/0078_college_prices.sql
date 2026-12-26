-- College price levels (2026-12-27): standard ₹2000/$22 and advanced ₹2500/$28 per class, same pack discounts as the school levels.
-- Advanced = e.g. Real Analysis, Signals and Systems, Electromagnetic Fields. Safe to repeat: adds nothing if these levels exist.
INSERT INTO packages (name, subject, classes, price_inr, price_usd, validity_days, active, sort)
SELECT * FROM (VALUES
('24 classes','College: standard subjects',24,48000,528,120,1,17),
('48 classes (save 5%)','College: standard subjects',48,91200,1003,240,1,18),
('96 classes (save 7.5%)','College: standard subjects',96,177600,1954,365,1,19),
('144 classes (save 10%)','College: standard subjects',144,259200,2851,540,1,20),
('24 classes','College: advanced subjects',24,60000,672,120,1,21),
('48 classes (save 5%)','College: advanced subjects',48,114000,1277,240,1,22),
('96 classes (save 7.5%)','College: advanced subjects',96,222000,2486,365,1,23),
('144 classes (save 10%)','College: advanced subjects',144,324000,3629,540,1,24)
) WHERE NOT EXISTS (SELECT 1 FROM packages WHERE subject LIKE 'College: %');
