-- Teachers without UPI can give a bank account (cloudflare/teacher-payment.ts). Run once, after 0084.
ALTER TABLE teacher_payment ADD COLUMN method TEXT NOT NULL DEFAULT 'upi' CHECK (method IN ('upi','bank'));
ALTER TABLE teacher_payment ADD COLUMN account TEXT NOT NULL DEFAULT '';
ALTER TABLE teacher_payment ADD COLUMN ifsc TEXT NOT NULL DEFAULT '';
ALTER TABLE teacher_payment ADD COLUMN bank TEXT NOT NULL DEFAULT '';
-- New on every change, so the admin can only verify exactly what they looked at.
ALTER TABLE teacher_payment ADD COLUMN rev TEXT NOT NULL DEFAULT '';
