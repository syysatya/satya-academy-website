-- Advanced Power BI – Business Intelligence, DAX & Enterprise Analytics: adds the course as a draft that students cannot see. Written by scripts/power-bi/build.py.
-- Not a migration: run by hand on a database, after migration 0083. Safe to repeat.
-- Units, lessons, quizzes, graded work and labs then load from the course page ("New content is ready to load").
INSERT INTO courses (title,description,grade,published)
SELECT 'Advanced Power BI – Business Intelligence, DAX & Enterprise Analytics','A 16-week course from professional data models to expert DAX, security and deployment. Live classes and self-paced lessons, practice labs, graded projects, a capstone and a Satya Academy certificate.','Data Analytics · College, graduates and BI professionals',0
WHERE NOT EXISTS (SELECT 1 FROM courses WHERE title='Advanced Power BI – Business Intelligence, DAX & Enterprise Analytics');
