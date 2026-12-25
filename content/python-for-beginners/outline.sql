-- Python for Beginners: course outline (10 units, 40 topics), added as a draft course that students cannot see.
-- Not a migration: run by hand on a database. Safe to repeat; it only adds what is missing.

INSERT INTO courses (title,description,grade,published)
SELECT 'Python for Beginners','Learn to code in Python from the very first line, with plenty of maths along the way: variables, decisions, loops, drawing with Turtle, functions, lists, files and projects. No experience needed. Three tracks: Grades 4-5 take Units 1-6 and the guessing game; Grades 6-8 take Units 1-8 and two projects; Grades 9-12, college students and adults take all 10 units.','Grades 4–12 and adults · Coding',0
WHERE NOT EXISTS (SELECT 1 FROM courses WHERE title='Python for Beginners');

INSERT OR IGNORE INTO course_units (course_id,position,title,description)
SELECT (SELECT id FROM courses WHERE title='Python for Beginners'),column1,column2,column3 FROM (VALUES
  (1,'Unit 1: Getting Started','All tracks'),
  (2,'Unit 2: Variables and Data','All tracks'),
  (3,'Unit 3: Maths with Python','All tracks'),
  (4,'Unit 4: Making Decisions','All tracks'),
  (5,'Unit 5: Loops','All tracks'),
  (6,'Unit 6: Drawing with Turtle','All tracks'),
  (7,'Unit 7: Functions','Tracks: Grades 6-8 and Grades 9+'),
  (8,'Unit 8: Strings and Lists','Tracks: Grades 6-8 and Grades 9+'),
  (9,'Unit 9: Organising Data','Track: Grades 9+'),
  (10,'Unit 10: Projects','Grades 4-5: the guessing game. Grades 6-8: any two projects. Grades 9+: all'));

INSERT INTO lessons (course_id,position,title,unit_title,published)
SELECT (SELECT id FROM courses WHERE title='Python for Beginners'),column1,column2,column3,1 FROM (VALUES
  (1,'1.1 What a Program Is','Unit 1: Getting Started'),
  (2,'1.2 Running Your First Program','Unit 1: Getting Started'),
  (3,'1.3 The print() Function','Unit 1: Getting Started'),
  (4,'1.4 Comments and Reading Error Messages','Unit 1: Getting Started'),
  (5,'2.1 Variables','Unit 2: Variables and Data'),
  (6,'2.2 Numbers and Strings','Unit 2: Variables and Data'),
  (7,'2.3 Getting Input with input()','Unit 2: Variables and Data'),
  (8,'2.4 Converting Between Types','Unit 2: Variables and Data'),
  (9,'3.1 Arithmetic Operators','Unit 3: Maths with Python'),
  (10,'3.2 Order of Operations','Unit 3: Maths with Python'),
  (11,'3.3 Floor Division and Remainders (// and %)','Unit 3: Maths with Python'),
  (12,'3.4 Rounding and the math Module','Unit 3: Maths with Python'),
  (13,'4.1 Comparisons and True/False','Unit 4: Making Decisions'),
  (14,'4.2 if and else','Unit 4: Making Decisions'),
  (15,'4.3 Choosing Between Many Cases with elif','Unit 4: Making Decisions'),
  (16,'4.4 Combining Conditions with and, or, not','Unit 4: Making Decisions'),
  (17,'5.1 for Loops and range()','Unit 5: Loops'),
  (18,'5.2 while Loops','Unit 5: Loops'),
  (19,'5.3 break and continue','Unit 5: Loops'),
  (20,'5.4 Nested Loops and Patterns','Unit 5: Loops'),
  (21,'6.1 Moving and Turning','Unit 6: Drawing with Turtle'),
  (22,'6.2 Drawing Shapes with Loops','Unit 6: Drawing with Turtle'),
  (23,'6.3 Angles and Polygons','Unit 6: Drawing with Turtle'),
  (24,'6.4 Colours and Designs','Unit 6: Drawing with Turtle'),
  (25,'7.1 Defining Functions','Unit 7: Functions'),
  (26,'7.2 Parameters','Unit 7: Functions'),
  (27,'7.3 Return Values','Unit 7: Functions'),
  (28,'7.4 Local and Global Variables','Unit 7: Functions'),
  (29,'8.1 Indexing and Slicing','Unit 8: Strings and Lists'),
  (30,'8.2 String Methods','Unit 8: Strings and Lists'),
  (31,'8.3 Lists','Unit 8: Strings and Lists'),
  (32,'8.4 Looping Through Lists','Unit 8: Strings and Lists'),
  (33,'9.1 Dictionaries','Unit 9: Organising Data'),
  (34,'9.2 Tuples and Sets','Unit 9: Organising Data'),
  (35,'9.3 Reading and Writing Files','Unit 9: Organising Data'),
  (36,'9.4 Handling Errors','Unit 9: Organising Data'),
  (37,'10.1 Project: Guessing Game','Unit 10: Projects'),
  (38,'10.2 Project: Maths Quiz App','Unit 10: Projects'),
  (39,'10.3 Project: Marks Analyser','Unit 10: Projects'),
  (40,'10.4 Project: Your Own Program','Unit 10: Projects'))
WHERE NOT EXISTS (SELECT 1 FROM lessons l WHERE l.course_id=(SELECT id FROM courses WHERE title='Python for Beginners') AND l.title=column2);

INSERT OR IGNORE INTO bank_skills (course_id,unit_id,title,ap_topic,lesson_id,position)
SELECT l.course_id,u.id,l.title,substr(l.title,1,instr(l.title,' ')-1),l.id,l.position
FROM lessons l JOIN course_units u ON u.course_id=l.course_id AND u.title=l.unit_title
WHERE l.course_id=(SELECT id FROM courses WHERE title='Python for Beginners') AND NOT EXISTS (SELECT 1 FROM bank_skills s WHERE s.lesson_id=l.id);
