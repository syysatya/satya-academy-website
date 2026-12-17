-- New price list (2026-12-18): per-hour rates by level, packs of 24/48/96/144 with bigger-pack discounts.
-- K-5 ₹1000/$12, 6-8 ₹1200/$15, 9-12 ₹1500/$18, Test Prep ₹1500/$18 per class; 48 = 5% off, 96 = 7.5% off, 144 = 10% off.
-- Old packages are switched off (not deleted) so existing quotes and class credits keep their history.
UPDATE packages SET active = 0;
INSERT INTO packages (name, subject, classes, price_inr, price_usd, validity_days, active, sort) VALUES
('24 classes','K–5 (Elementary)',24,24000,288,120,1,1),
('48 classes (save 5%)','K–5 (Elementary)',48,45600,547,240,1,2),
('96 classes (save 7.5%)','K–5 (Elementary)',96,88800,1066,365,1,3),
('144 classes (save 10%)','K–5 (Elementary)',144,129600,1555,540,1,4),
('24 classes','Grades 6–8 (Middle School)',24,28800,360,120,1,5),
('48 classes (save 5%)','Grades 6–8 (Middle School)',48,54720,684,240,1,6),
('96 classes (save 7.5%)','Grades 6–8 (Middle School)',96,106560,1332,365,1,7),
('144 classes (save 10%)','Grades 6–8 (Middle School)',144,155520,1944,540,1,8),
('24 classes','Grades 9–12 (High School)',24,36000,432,120,1,9),
('48 classes (save 5%)','Grades 9–12 (High School)',48,68400,821,240,1,10),
('96 classes (save 7.5%)','Grades 9–12 (High School)',96,133200,1598,365,1,11),
('144 classes (save 10%)','Grades 9–12 (High School)',144,194400,2333,540,1,12),
('24 classes','Test Prep (AP, SAT, ACT)',24,36000,432,120,1,13),
('48 classes (save 5%)','Test Prep (AP, SAT, ACT)',48,68400,821,240,1,14),
('96 classes (save 7.5%)','Test Prep (AP, SAT, ACT)',96,133200,1598,365,1,15),
('144 classes (save 10%)','Test Prep (AP, SAT, ACT)',144,194400,2333,540,1,16);
-- Students who were on the old SAT / Test Prep tiers move to the new Test Prep tier; other old tiers are cleared (admin picks).
UPDATE billing_students SET price_tier = 'Test Prep (AP, SAT, ACT)' WHERE price_tier IN ('SAT Math', 'Test Prep & AP');
UPDATE billing_students SET price_tier = '' WHERE price_tier IN ('Middle & High School', 'Small Group');
