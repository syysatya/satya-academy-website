-- Extra discount for one student's packages (on top of the bigger-pack discount), e.g. siblings or a special offer.
ALTER TABLE billing_students ADD COLUMN discount_pct REAL NOT NULL DEFAULT 0;
