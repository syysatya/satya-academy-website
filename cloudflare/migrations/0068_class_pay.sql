-- Teacher pay for one calendar (a student's class), in the teacher's currency. NULL = the teacher's usual pay per class. Run once.
ALTER TABLE calendar_sources ADD COLUMN pay_rate REAL;
