-- Due date for quizzes a teacher assigns (YYYY-MM-DD; '' = none). Run once.
ALTER TABLE bank_quizzes ADD COLUMN due_date TEXT NOT NULL DEFAULT '';
