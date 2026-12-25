-- Pre-Calculus 11 (BC): the course and its 9 chapters, added as a draft that students cannot see.
-- Not a migration: run by hand on a database. Safe to repeat. The 65 lessons and quizzes then load from the course page ("New content is ready to load").
INSERT INTO courses (title,description,grade,published)
SELECT 'Pre-Calculus 11','The full BC Pre-Calculus 11 course in 9 chapters: radicals, factoring, trigonometry, quadratics, rational expressions, inequalities and financial mathematics. Every lesson has a short description, a key idea and a quiz with instant feedback, and every chapter ends with a practice test.','Grade 11 · BC, Canada',0
WHERE NOT EXISTS (SELECT 1 FROM courses WHERE title='Pre-Calculus 11');

INSERT OR IGNORE INTO course_units (course_id,position,title,description)
SELECT (SELECT id FROM courses WHERE title='Pre-Calculus 11'),column1,column2,column3 FROM (VALUES
  (0,'Chapter 1: Exponents and Radicals','Classify real numbers, simplify radicals, and connect radicals with rational exponents.'),
  (8,'Chapter 2: Operations on Radicals','Add, subtract, multiply and divide radicals, and rationalize denominators.'),
  (13,'Chapter 3: Factoring and Applications','Factor polynomials, and use factoring to solve quadratic and radical equations.'),
  (21,'Chapter 4: Trigonometry - Angles and Ratios','Work with angles from 0° to 360°, reference angles, the CAST rule, exact values and the unit circle.'),
  (28,'Chapter 5: Trigonometry - Sine and Cosine Laws','Solve any triangle with the sine and cosine laws, including the ambiguous case.'),
  (34,'Chapter 6: Quadratic Functions and Equations','Graph and analyze parabolas, complete the square, use the quadratic formula, and solve applied problems.'),
  (44,'Chapter 7: Rational Expressions and Equations','Simplify and combine rational expressions, and solve rational equations and word problems.'),
  (54,'Chapter 8: Inequalities','Solve linear and quadratic inequalities, and write the answers in interval notation.'),
  (59,'Chapter 9: Financial Mathematics','Interest, investments, loans, Canadian mortgages, and choosing to buy, rent or lease.'));
