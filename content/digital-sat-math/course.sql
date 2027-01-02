-- Digital SAT Math Mastery: the course, its 13 units, all 127 skills (one lesson and one question-bank skill each) and the 24-week learning plan.
-- Added as a draft that students cannot see. Written by scripts/digital-sat-math/build.py. Not a migration: run by hand on a database.
-- Safe to repeat; it only adds what is missing. Lesson text and questions then load from the course page ("New content is ready to load").
INSERT INTO courses (title,description,grade,published)
SELECT 'Digital SAT Math Mastery','A 24-week Digital SAT Math program: 13 units and 127 skills in four levels, from foundations to the hardest questions, with calculator techniques and two-module practice tests.','Grades 9–12 · target 700–800',0
WHERE NOT EXISTS (SELECT 1 FROM courses WHERE title='Digital SAT Math Mastery');

INSERT OR IGNORE INTO course_units (course_id,position,title,description)
SELECT (SELECT id FROM courses WHERE title='Digital SAT Math Mastery'),column1,column2,column3 FROM (VALUES
  (1,'Unit 1: Foundations – Algebra','Learn each skill from the start, with short questions.'),
  (9,'Unit 2: Foundations – Problem Solving and Data Analysis','Learn each skill from the start, with short questions.'),
  (19,'Unit 3: Foundations – Advanced Math','Learn each skill from the start, with short questions.'),
  (32,'Unit 4: Foundations – Geometry and Trigonometry','Learn each skill from the start, with short questions.'),
  (38,'Unit 5: Medium – Algebra','The same skills at the level of a typical SAT question.'),
  (46,'Unit 6: Medium – Problem Solving and Data Analysis','The same skills at the level of a typical SAT question.'),
  (56,'Unit 7: Medium – Advanced Math','The same skills at the level of a typical SAT question.'),
  (69,'Unit 8: Medium – Geometry and Trigonometry','The same skills at the level of a typical SAT question.'),
  (75,'Unit 9: Advanced – Algebra','The same skills at the level of the hardest questions in Module 2.'),
  (83,'Unit 10: Advanced – Problem Solving and Data Analysis','The same skills at the level of the hardest questions in Module 2.'),
  (93,'Unit 11: Advanced – Advanced Math','The same skills at the level of the hardest questions in Module 2.'),
  (106,'Unit 12: Advanced – Geometry and Trigonometry','The same skills at the level of the hardest questions in Module 2.'),
  (112,'Unit 13: Highest-Difficulty SAT Challenge','Mixed skills at the highest level, then full practice tests.'));

INSERT INTO lessons (course_id,position,title,unit_title,estimated_minutes,objectives,published)
SELECT (SELECT id FROM courses WHERE title='Digital SAT Math Mastery'),column1,column2,column3,column4,column5,1 FROM (VALUES
  (1,'1.1 Solving linear equations and inequalities','Unit 1: Foundations – Algebra',50,'Solve linear equations with brackets, fractions and the variable on both sides
Decide whether an equation has one solution, no solution or infinitely many
Solve linear inequalities and reverse the sign at the right moment'),
  (2,'1.2 Linear equation word problems','Unit 1: Foundations – Algebra',50,'Turn a sentence into a linear equation in one variable
Choose a variable and say exactly what it stands for
Answer the question that was asked, with a sensible unit'),
  (3,'1.3 Linear relationship word problems','Unit 1: Foundations – Algebra',50,'Explain what the slope and the starting value mean in a real situation
Write a linear function from a description, a table or two data points
Use the function to predict a value or to find when a value is reached'),
  (4,'1.4 Graphs of linear equations and functions','Unit 1: Foundations – Algebra',55,'Read slope and intercepts from a graph or an equation
Write the equation of a line in slope-intercept, point-slope or standard form
Use slopes to recognise parallel and perpendicular lines'),
  (5,'1.5 Solving systems of linear equations','Unit 1: Foundations – Algebra',55,'Solve a system by substitution and by elimination, and choose the faster way
Decide how many solutions a system has by comparing slopes and intercepts
Find an expression such as x + y directly, without solving for each variable'),
  (6,'1.6 Systems of linear equations word problems','Unit 1: Foundations – Algebra',50,'Write two equations from one situation
Tell a "how many" equation from a "how much" equation
Interpret the solution of a system in context'),
  (7,'1.7 Linear inequality word problems','Unit 1: Foundations – Algebra',50,'Translate at least, at most, no more than and exceeds into the right sign
Write one inequality or a system of inequalities from a situation
Round the answer in the direction that makes sense'),
  (8,'1.8 Graphs of linear systems and inequalities','Unit 1: Foundations – Algebra',55,'Graph a linear inequality with the right line style and shading
Test whether a point is a solution of a system of inequalities
Match a system of inequalities with its graph'),
  (9,'2.1 Ratios, rates, and proportions','Unit 2: Foundations – Problem Solving and Data Analysis',50,'Write and simplify ratios, and tell part-to-part from part-to-whole
Solve proportions by cross-multiplying or with a unit rate
Split a total in a given ratio'),
  (10,'2.2 Unit conversion','Unit 2: Foundations – Problem Solving and Data Analysis',45,'Convert units by multiplying with fractions equal to 1
Convert rates such as miles per hour to feet per second
Convert square and cubic units correctly'),
  (11,'2.3 Percentages','Unit 2: Foundations – Problem Solving and Data Analysis',55,'Find a percent of a number, and find what percent one number is of another
Increase or decrease a number with one multiplication
Work backward from the result of a percent change'),
  (12,'2.4 Center, spread, and shape of distributions','Unit 2: Foundations – Problem Solving and Data Analysis',55,'Find the mean, median, mode and range of a data set
Predict how a change or an outlier affects each of them
Compare the spread of two data sets without calculating the standard deviation'),
  (13,'2.5 Data representations','Unit 2: Foundations – Problem Solving and Data Analysis',50,'Read bar graphs, histograms, dot plots and box plots
Find totals, fractions and medians from a graph
Say what a graph can and cannot tell you'),
  (14,'2.6 Scatterplots','Unit 2: Foundations – Problem Solving and Data Analysis',50,'Describe the relationship in a scatterplot as positive, negative or none
Use a line of best fit to predict, and say what its slope and intercept mean
Compare an actual value with the value the line predicts'),
  (15,'2.7 Linear and exponential growth','Unit 2: Foundations – Problem Solving and Data Analysis',50,'Decide whether a situation is linear or exponential
Write an exponential function from a start value and a growth factor
Compare linear and exponential growth over time'),
  (16,'2.8 Probability and relative frequency','Unit 2: Foundations – Problem Solving and Data Analysis',50,'Find a probability as a fraction, decimal or percent
Read probabilities from a two-way table
Choose the right total when the question says "given that"'),
  (17,'2.9 Data inferences','Unit 2: Foundations – Problem Solving and Data Analysis',45,'Use a random sample to estimate a value for the whole population
Use a margin of error to give a range of plausible values
Say how the sample size changes the margin of error'),
  (18,'2.10 Evaluating statistical claims','Unit 2: Foundations – Problem Solving and Data Analysis',45,'Tell an experiment from an observational study
Decide whether a study can show cause and effect
Decide to which group a result can be applied'),
  (19,'3.1 Factoring quadratic and polynomial expressions','Unit 3: Foundations – Advanced Math',55,'Take out a common factor
Factor trinomials and differences of squares
Factor completely, and check by expanding'),
  (20,'3.2 Radicals and rational exponents','Unit 3: Foundations – Advanced Math',50,'Use the rules for powers
Change between roots and fraction exponents
Simplify square roots'),
  (21,'3.3 Operations with polynomials','Unit 3: Foundations – Advanced Math',45,'Add and subtract polynomials
Multiply polynomials and use the square patterns
Match coefficients to find an unknown constant'),
  (22,'3.4 Operations with rational expressions','Unit 3: Foundations – Advanced Math',50,'Simplify a fraction by cancelling common factors
Multiply and divide rational expressions
Add and subtract them with a common denominator'),
  (23,'3.5 Nonlinear functions','Unit 3: Foundations – Advanced Math',50,'Read and use function notation
Evaluate a function from a formula, a table or a graph
Say what a value of a function means in a real situation'),
  (24,'3.6 Isolating quantities','Unit 3: Foundations – Advanced Math',40,'Rearrange a formula for any of its letters
Handle fractions, squares and roots in a formula
Isolate a letter that appears twice by factoring'),
  (25,'3.7 Solving quadratic equations','Unit 3: Foundations – Advanced Math',60,'Solve by factoring, by square roots and with the quadratic formula
Use the discriminant to count the solutions
Find the sum and product of the solutions without solving'),
  (26,'3.8 Linear and quadratic systems','Unit 3: Foundations – Advanced Math',50,'Solve a system of a line and a parabola by substitution
Connect the number of solutions with the graph and the discriminant
Find an unknown constant when the line touches the parabola'),
  (27,'3.9 Radical, rational, and absolute value equations','Unit 3: Foundations – Advanced Math',55,'Solve equations with a square root and check for false solutions
Solve equations with the variable in a denominator
Solve absolute value equations as two cases'),
  (28,'3.10 Quadratic and exponential word problems','Unit 3: Foundations – Advanced Math',55,'Write a quadratic equation for areas, products and flying objects
Use an exponential model for growth and decay
Interpret the numbers in both kinds of models'),
  (29,'3.11 Quadratic graphs','Unit 3: Foundations – Advanced Math',60,'Read vertex, zeros and intercept from the three forms of a quadratic
Find the vertex of any parabola
Match graphs with equations and describe shifts'),
  (30,'3.12 Exponential graphs','Unit 3: Foundations – Advanced Math',45,'Recognize growth and decay from an equation or a graph
Read the y-intercept and the horizontal asymptote
Write an exponential equation from a graph'),
  (31,'3.13 Polynomial and other nonlinear graphs','Unit 3: Foundations – Advanced Math',50,'Connect the factors of a polynomial with the zeros of its graph
Tell from a graph whether a zero is single or double
Use the remainder theorem and describe shifts of any graph'),
  (32,'4.1 Area and volume','Unit 4: Foundations – Geometry and Trigonometry',55,'Choose and use the right formula for area, surface and volume
Break a composite figure into simple parts
Say how area and volume change when lengths are scaled'),
  (33,'4.2 Congruence, similarity, and angle relationships','Unit 4: Foundations – Geometry and Trigonometry',60,'Find angles with parallel lines, triangles and polygons
Tell congruent from similar triangles
Use the scale factor of similar triangles to find lengths'),
  (34,'4.3 Right triangle trigonometry','Unit 4: Foundations – Geometry and Trigonometry',60,'Use the Pythagorean theorem and the two special right triangles
Write sine, cosine and tangent as ratios of sides
Use the link between the sine and cosine of the two acute angles'),
  (35,'4.4 Circle theorems','Unit 4: Foundations – Geometry and Trigonometry',55,'Find arc lengths and sector areas as fractions of a circle
Use central angles, inscribed angles and the angle in a half circle
Use the right angle between a radius and a tangent'),
  (36,'4.5 Unit circle trigonometry','Unit 4: Foundations – Geometry and Trigonometry',55,'Read sine and cosine as coordinates on the unit circle
Find exact values for the common angles in every quadrant
Use the signs of the quadrants and equal positions on the circle'),
  (37,'4.6 Circle equations','Unit 4: Foundations – Geometry and Trigonometry',50,'Read the center and the radius from the equation of a circle
Write the equation from a center and a radius, a point or a diameter
Complete the square to find center and radius'),
  (38,'5.1 Solving linear equations and inequalities','Unit 5: Medium – Algebra',45,'Solve for an expression such as 4x − 6 without finding x first
Find a constant that gives no solution or infinitely many
Solve compound inequalities'),
  (39,'5.2 Linear equation word problems','Unit 5: Medium – Algebra',45,'Set up equations with percents, mixtures and fractions of a total
Solve distance and work problems with a table
Decide which quantity to call x'),
  (40,'5.3 Linear relationship word problems','Unit 5: Medium – Algebra',45,'Interpret slope, intercept and whole terms in context
Build a linear model when the data are given in steps other than 1
Change a model when the unit or the starting point changes'),
  (41,'5.4 Graphs of linear equations and functions','Unit 5: Medium – Algebra',45,'Find a line from conditions such as parallel, perpendicular or through a point
Move and reflect lines
Find unknown constants from points, slopes and intercepts'),
  (42,'5.5 Solving systems of linear equations','Unit 5: Medium – Algebra',45,'Solve systems with fractions, decimals and brackets
Combine equations to get an expression directly
Find constants for no solution or infinitely many solutions'),
  (43,'5.6 Systems of linear equations word problems','Unit 5: Medium – Algebra',45,'Set up systems for mixtures, two-part prices and changing amounts
Choose a system that fits a text, without solving it
Check a solution against the story'),
  (44,'5.7 Linear inequality word problems','Unit 5: Medium – Algebra',45,'Write inequalities with percents, averages and comparisons
Combine two limits into one range
Round whole-number answers correctly'),
  (45,'5.8 Graphs of linear systems and inequalities','Unit 5: Medium – Algebra',45,'Write a system of inequalities from a shaded region
Find the greatest or least value in a region
Find constants from a known solution point'),
  (46,'6.1 Ratios, rates, and proportions','Unit 6: Medium – Problem Solving and Data Analysis',40,'Work with ratios of three parts and with changing ratios
Combine rates, such as price per pound and pounds per person
Tell direct from inverse relationships'),
  (47,'6.2 Unit conversion','Unit 6: Medium – Problem Solving and Data Analysis',40,'Convert rates with two changing units
Use density and other "per" quantities
Convert areas and volumes in real problems'),
  (48,'6.3 Percentages','Unit 6: Medium – Problem Solving and Data Analysis',45,'Combine several percent changes with one multiplier
Compare two quantities with "percent greater" and "percent less"
Find an original value or an unknown percent'),
  (49,'6.4 Center, spread, and shape of distributions','Unit 6: Medium – Problem Solving and Data Analysis',45,'Use sums to solve problems about changing means
Decide from the shape whether the mean or the median is greater
Compare the standard deviations of two distributions'),
  (50,'6.5 Data representations','Unit 6: Medium – Problem Solving and Data Analysis',45,'Compare two box plots
Work with percents and medians in histograms and frequency tables
Decide which statements a graph supports'),
  (51,'6.6 Scatterplots','Unit 6: Medium – Problem Solving and Data Analysis',40,'Find and use the equation of a line of best fit from a graph
Work with residuals and with predictions inside and outside the data
Choose between a linear and an exponential model'),
  (52,'6.7 Linear and exponential growth','Unit 6: Medium – Problem Solving and Data Analysis',45,'Write exponential models with time periods other than 1
Change the time unit of a model
Find when a model reaches a value, by table or by graph'),
  (53,'6.8 Probability and relative frequency','Unit 6: Medium – Problem Solving and Data Analysis',40,'Fill in and use incomplete two-way tables
Solve conditional probability problems given in percents
Find unknown counts from a probability'),
  (54,'6.9 Data inferences','Unit 6: Medium – Problem Solving and Data Analysis',40,'Combine an estimate with its margin of error in counts and percents
Compare two estimates that have margins of error
Judge which change makes an estimate better'),
  (55,'6.10 Evaluating statistical claims','Unit 6: Medium – Problem Solving and Data Analysis',40,'Decide what a study can conclude from how it was done
Find the weak point in a claim
Improve a study so that it supports a claim'),
  (56,'7.1 Factoring quadratic and polynomial expressions','Unit 7: Medium – Advanced Math',45,'Factor trinomials with a leading coefficient, by grouping if necessary
Factor expressions that are quadratic in x² or in a bracket
Use a known factor to find an unknown constant'),
  (57,'7.2 Radicals and rational exponents','Unit 7: Medium – Advanced Math',45,'Simplify products and quotients of roots with rational exponents
Solve equations with equal bases
Rationalize a denominator'),
  (58,'7.3 Operations with polynomials','Unit 7: Medium – Advanced Math',40,'Find one coefficient of a product without expanding everything
Use identities to find unknown constants
Write areas and sums as polynomials'),
  (59,'7.4 Operations with rational expressions','Unit 7: Medium – Advanced Math',45,'Combine fractions with different polynomial denominators
Simplify a fraction inside a fraction
Write a rational expression as quotient plus remainder'),
  (60,'7.5 Nonlinear functions','Unit 7: Medium – Advanced Math',45,'Work with composite functions and with expressions as inputs
Find unknown constants from given function values
Solve f(x) = c from a graph or a table'),
  (61,'7.6 Isolating quantities','Unit 7: Medium – Advanced Math',40,'Rearrange formulas with squares, roots and fractions
Isolate a variable that appears more than once
Find a ratio such as a/b from an equation'),
  (62,'7.7 Solving quadratic equations','Unit 7: Medium – Advanced Math',50,'Solve quadratics that must first be rearranged
Use the discriminant with unknown constants
Complete the square, and use sum and product of the solutions'),
  (63,'7.8 Linear and quadratic systems','Unit 7: Medium – Advanced Math',40,'Solve systems of a line and a parabola and use the pairs correctly
Use the discriminant to find a constant
Interpret the solutions on a graph'),
  (64,'7.9 Radical, rational, and absolute value equations','Unit 7: Medium – Advanced Math',45,'Solve radical equations with a variable on both sides and check them
Solve rational equations that lead to a quadratic
Solve absolute value equations with an expression on the right side'),
  (65,'7.10 Quadratic and exponential word problems','Unit 7: Medium – Advanced Math',45,'Build quadratic models for areas, right triangles and income
Use zeros, vertex and starting value to answer questions about a height
Interpret and use exponential models with different periods'),
  (66,'7.11 Quadratic graphs','Unit 7: Medium – Advanced Math',45,'Change between the three forms of a quadratic function
Find an equation from the vertex or the zeros and one more point
Use symmetry to find missing points'),
  (67,'7.12 Exponential graphs','Unit 7: Medium – Advanced Math',40,'Read the equation of a shifted exponential graph
Rewrite an exponential function to show a certain value
Find zeros and unknown constants of exponential functions'),
  (68,'7.13 Polynomial and other nonlinear graphs','Unit 7: Medium – Advanced Math',45,'Write the equation of a polynomial from its graph
Use the remainder and factor theorems with tables and constants
Follow a point through shifts of a graph'),
  (69,'8.1 Area and volume','Unit 8: Medium – Geometry and Trigonometry',45,'Find areas and volumes of figures made of several parts
Predict how a change of the measurements changes area and volume
Work backward from a volume or a density'),
  (70,'8.2 Congruence, similarity, and angle relationships','Unit 8: Medium – Geometry and Trigonometry',45,'Find similar triangles in crossing lines and in a right triangle with its altitude
Decide whether given facts are enough for congruence
Combine parallel lines, isosceles triangles and exterior angles'),
  (71,'8.3 Right triangle trigonometry','Unit 8: Medium – Geometry and Trigonometry',45,'Draw the missing right triangle in a figure or a word problem
Use exact values for 30°, 45° and 60°
Move from one trigonometric ratio to another'),
  (72,'8.4 Circle theorems','Unit 8: Medium – Geometry and Trigonometry',45,'Work backward from an arc length or a sector area
Use tangents, chords and inscribed quadrilaterals
Use the short radian formulas for arc and sector'),
  (73,'8.5 Unit circle trigonometry','Unit 8: Medium – Geometry and Trigonometry',45,'Find sine, cosine and tangent for special angles in all quadrants
Use symmetry for angles such as π − θ and θ + π
Find points on circles of any radius'),
  (74,'8.6 Circle equations','Unit 8: Medium – Geometry and Trigonometry',40,'Complete the square twice to find center and radius
Decide whether a point lies inside, on or outside a circle
Use tangents and intersections with the axes'),
  (75,'9.1 Solving linear equations and inequalities','Unit 9: Advanced – Algebra',45,'Find constants that give no solution or infinitely many solutions
Solve equations for an expression or in terms of another letter
Count integer solutions of a compound inequality'),
  (76,'9.2 Linear equation word problems','Unit 9: Advanced – Algebra',50,'Set up equations for work, mixture and motion with several stages
Handle percent changes that follow each other
Answer exactly the question that is asked'),
  (77,'9.3 Linear relationship word problems','Unit 9: Advanced – Algebra',45,'Change the unit or the starting point of a linear model
Build a linear function from two scales or from a price with two steps
Reason about changes without knowing the constant'),
  (78,'9.4 Graphs of linear equations and functions','Unit 9: Advanced – Algebra',45,'Find constants from intercepts, slopes and tables with letters
Move a line in both directions and write the new equation
Use perpendicular bisectors and triangles with the axes'),
  (79,'9.5 Solving systems of linear equations','Unit 9: Advanced – Algebra',45,'Choose constants for no solution or infinitely many solutions
Solve systems with letters or with 1/x and 1/y
Find an expression by combining the equations'),
  (80,'9.6 Systems of linear equations word problems','Unit 9: Advanced – Algebra',50,'Set up two equations for prices, mixtures, money and motion
Handle percent changes of two quantities
Solve problems about digits and fractions'),
  (81,'9.7 Linear inequality word problems','Unit 9: Advanced – Algebra',45,'Find a greatest or least value under two conditions
Compare offers and use tolerances with absolute value
Round in the direction that the story needs'),
  (82,'9.8 Graphs of linear systems and inequalities','Unit 9: Advanced – Algebra',45,'Match a shaded region with its system, including the kind of line
Find extreme values and areas of regions
Use conditions on the intersection point to find a constant'),
  (83,'10.1 Ratios, rates, and proportions','Unit 10: Advanced – Problem Solving and Data Analysis',45,'Solve problems with direct and inverse proportion, including squares
Use one letter for the parts of a ratio when amounts change
Combine worker, time and output in one rate'),
  (84,'10.2 Unit conversion','Unit 10: Advanced – Problem Solving and Data Analysis',40,'Convert speeds, densities and other rates in two units at once
Convert areas and volumes with squared and cubed factors
Solve problems with several conversions in a chain'),
  (85,'10.3 Percentages','Unit 10: Advanced – Problem Solving and Data Analysis',45,'Work with unknown percents and percent changes that follow each other
Use the part that does not change in drying and mixing problems
Tell percent and percentage points apart'),
  (86,'10.4 Center, spread, and shape of distributions','Unit 10: Advanced – Problem Solving and Data Analysis',45,'Use sums to solve hard problems about means
Predict how changes of the data affect mean, median, range and standard deviation
Build a data set that fits given conditions'),
  (87,'10.5 Data representations','Unit 10: Advanced – Problem Solving and Data Analysis',45,'Find medians and limits for the mean in a histogram
Compare box plots and decide what they do not show
Find missing frequencies from a mean'),
  (88,'10.6 Scatterplots','Unit 10: Advanced – Problem Solving and Data Analysis',40,'Work with residuals to find constants of a line of best fit
Choose between linear, quadratic and exponential models
Judge the effect of units and single points on the line'),
  (89,'10.7 Linear and exponential growth','Unit 10: Advanced – Problem Solving and Data Analysis',45,'Change the time step of an exponential function
Compare linear and exponential change over several steps
Use compound interest and half-life'),
  (90,'10.8 Probability and relative frequency','Unit 10: Advanced – Problem Solving and Data Analysis',45,'Find conditional probabilities from tables and percents
Combine two events, with and without replacement
Find unknown numbers from a given probability'),
  (91,'10.9 Data inferences','Unit 10: Advanced – Problem Solving and Data Analysis',40,'Turn an estimate and a margin of error into numbers of people
Compare two estimates with overlapping ranges
Decide to which population a result applies'),
  (92,'10.10 Evaluating statistical claims','Unit 10: Advanced – Problem Solving and Data Analysis',40,'Decide whether a study allows a general or a causal conclusion
Find hidden reasons and weak points in a claim
Check claims about rates, risks and graphs with numbers'),
  (93,'11.1 Factoring quadratic and polynomial expressions','Unit 11: Advanced – Advanced Math',45,'Factor expressions with a bracket, two letters or a cube
Find all possible values of a constant from a factorization
Use a factorization to find a value without solving'),
  (94,'11.2 Radicals and rational exponents','Unit 11: Advanced – Advanced Math',45,'Solve equations with powers of the same base and with a common factor
Simplify roots inside roots and roots with powers outside
Rationalize denominators with two roots'),
  (95,'11.3 Operations with polynomials','Unit 11: Advanced – Advanced Math',45,'Find single coefficients and the sum of all coefficients
Write a polynomial in powers of a bracket
Use identities for sums, differences and reciprocals'),
  (96,'11.4 Operations with rational expressions','Unit 11: Advanced – Advanced Math',45,'Simplify fractions with several levels
Split a fraction into quotient and remainder or into two simple fractions
Use sums and products to find values'),
  (97,'11.5 Nonlinear functions','Unit 11: Advanced – Advanced Math',45,'Find f(x) from a rule for f(x + 2) and work with f(f(x))
Use function notation with letters as inputs
Find domains with roots and denominators'),
  (98,'11.6 Isolating quantities','Unit 11: Advanced – Advanced Math',40,'Rearrange formulas in which the variable is in two denominators
Solve for x² or for a ratio
Predict how a formula changes when its letters change'),
  (99,'11.7 Solving quadratic equations','Unit 11: Advanced – Advanced Math',50,'Use the discriminant for a range of constants
Use sum and product to find expressions in the solutions
Solve equations that become quadratic after a substitution'),
  (100,'11.8 Linear and quadratic systems','Unit 11: Advanced – Advanced Math',45,'Solve systems with circles and parabolas
Find tangent lines and ranges of constants with the discriminant
Read an inequality between two functions from a graph'),
  (101,'11.9 Radical, rational, and absolute value equations','Unit 11: Advanced – Advanced Math',50,'Solve equations with two roots or several fractions
Find constants from a given solution or number of solutions
Recognize solutions that are not valid'),
  (102,'11.10 Quadratic and exponential word problems','Unit 11: Advanced – Advanced Math',50,'Build quadratic models from a vertex or from changes of a price
Find widths, times and lengths between two points of a parabola
Compare exponential models with different periods'),
  (103,'11.11 Quadratic graphs','Unit 11: Advanced – Advanced Math',45,'Decide signs of a, b and c from a graph or a description
Reflect and move parabolas
Find an equation from symmetry and an extreme value'),
  (104,'11.12 Exponential graphs','Unit 11: Advanced – Advanced Math',45,'Find the equation of a shifted graph from an asymptote and points
Rewrite shifts as factors and compare values
Solve exponential equations that are quadratic or have one clear solution'),
  (105,'11.13 Polynomial and other nonlinear graphs','Unit 11: Advanced – Advanced Math',50,'Find polynomials from graphs, zeros and remainders
Use repeated factors and constants together
Work with absolute value, root and rational graphs'),
  (106,'12.1 Area and volume','Unit 12: Advanced – Geometry and Trigonometry',0,''),
  (107,'12.2 Congruence, similarity, and angle relationships','Unit 12: Advanced – Geometry and Trigonometry',0,''),
  (108,'12.3 Right triangle trigonometry','Unit 12: Advanced – Geometry and Trigonometry',0,''),
  (109,'12.4 Circle theorems','Unit 12: Advanced – Geometry and Trigonometry',0,''),
  (110,'12.5 Unit circle trigonometry','Unit 12: Advanced – Geometry and Trigonometry',0,''),
  (111,'12.6 Circle equations','Unit 12: Advanced – Geometry and Trigonometry',0,''),
  (112,'13.1 Linear equations, functions, and inequalities','Unit 13: Highest-Difficulty SAT Challenge',0,''),
  (113,'13.2 Linear word problems','Unit 13: Highest-Difficulty SAT Challenge',0,''),
  (114,'13.3 Systems of linear equations','Unit 13: Highest-Difficulty SAT Challenge',0,''),
  (115,'13.4 Ratios, rates, proportions, and unit conversion','Unit 13: Highest-Difficulty SAT Challenge',0,''),
  (116,'13.5 Percentages and probability','Unit 13: Highest-Difficulty SAT Challenge',0,''),
  (117,'13.6 Data and distributions','Unit 13: Highest-Difficulty SAT Challenge',0,''),
  (118,'13.7 Solving quadratic equations','Unit 13: Highest-Difficulty SAT Challenge',0,''),
  (119,'13.8 Quadratic word problems','Unit 13: Highest-Difficulty SAT Challenge',0,''),
  (120,'13.9 Quadratic graphs','Unit 13: Highest-Difficulty SAT Challenge',0,''),
  (121,'13.10 Linear and quadratic systems','Unit 13: Highest-Difficulty SAT Challenge',0,''),
  (122,'13.11 Exponential graphs and word problems','Unit 13: Highest-Difficulty SAT Challenge',0,''),
  (123,'13.12 Radical, rational, and absolute value expressions and equations','Unit 13: Highest-Difficulty SAT Challenge',0,''),
  (124,'13.13 Polynomial expressions, equations, and graphs','Unit 13: Highest-Difficulty SAT Challenge',0,''),
  (125,'13.14 Area, volume, and angle relationships','Unit 13: Highest-Difficulty SAT Challenge',0,''),
  (126,'13.15 Right triangle and unit circle trigonometry','Unit 13: Highest-Difficulty SAT Challenge',0,''),
  (127,'13.16 Circle equations','Unit 13: Highest-Difficulty SAT Challenge',0,''))
WHERE NOT EXISTS (SELECT 1 FROM lessons l WHERE l.course_id=(SELECT id FROM courses WHERE title='Digital SAT Math Mastery') AND l.title=column2);

-- subtopic is the SAT domain: practice tests and the progress page count by it.
INSERT OR IGNORE INTO bank_skills (course_id,unit_id,title,subtopic,ap_topic,lesson_id,position)
SELECT l.course_id,u.id,l.title,d.column2,substr(l.title,1,instr(l.title,' ')-1),l.id,l.position
FROM (VALUES
  ('1.1 Solving linear equations and inequalities','Algebra'),
  ('1.2 Linear equation word problems','Algebra'),
  ('1.3 Linear relationship word problems','Algebra'),
  ('1.4 Graphs of linear equations and functions','Algebra'),
  ('1.5 Solving systems of linear equations','Algebra'),
  ('1.6 Systems of linear equations word problems','Algebra'),
  ('1.7 Linear inequality word problems','Algebra'),
  ('1.8 Graphs of linear systems and inequalities','Algebra'),
  ('2.1 Ratios, rates, and proportions','Problem Solving and Data Analysis'),
  ('2.2 Unit conversion','Problem Solving and Data Analysis'),
  ('2.3 Percentages','Problem Solving and Data Analysis'),
  ('2.4 Center, spread, and shape of distributions','Problem Solving and Data Analysis'),
  ('2.5 Data representations','Problem Solving and Data Analysis'),
  ('2.6 Scatterplots','Problem Solving and Data Analysis'),
  ('2.7 Linear and exponential growth','Problem Solving and Data Analysis'),
  ('2.8 Probability and relative frequency','Problem Solving and Data Analysis'),
  ('2.9 Data inferences','Problem Solving and Data Analysis'),
  ('2.10 Evaluating statistical claims','Problem Solving and Data Analysis'),
  ('3.1 Factoring quadratic and polynomial expressions','Advanced Math'),
  ('3.2 Radicals and rational exponents','Advanced Math'),
  ('3.3 Operations with polynomials','Advanced Math'),
  ('3.4 Operations with rational expressions','Advanced Math'),
  ('3.5 Nonlinear functions','Advanced Math'),
  ('3.6 Isolating quantities','Advanced Math'),
  ('3.7 Solving quadratic equations','Advanced Math'),
  ('3.8 Linear and quadratic systems','Advanced Math'),
  ('3.9 Radical, rational, and absolute value equations','Advanced Math'),
  ('3.10 Quadratic and exponential word problems','Advanced Math'),
  ('3.11 Quadratic graphs','Advanced Math'),
  ('3.12 Exponential graphs','Advanced Math'),
  ('3.13 Polynomial and other nonlinear graphs','Advanced Math'),
  ('4.1 Area and volume','Geometry and Trigonometry'),
  ('4.2 Congruence, similarity, and angle relationships','Geometry and Trigonometry'),
  ('4.3 Right triangle trigonometry','Geometry and Trigonometry'),
  ('4.4 Circle theorems','Geometry and Trigonometry'),
  ('4.5 Unit circle trigonometry','Geometry and Trigonometry'),
  ('4.6 Circle equations','Geometry and Trigonometry'),
  ('5.1 Solving linear equations and inequalities','Algebra'),
  ('5.2 Linear equation word problems','Algebra'),
  ('5.3 Linear relationship word problems','Algebra'),
  ('5.4 Graphs of linear equations and functions','Algebra'),
  ('5.5 Solving systems of linear equations','Algebra'),
  ('5.6 Systems of linear equations word problems','Algebra'),
  ('5.7 Linear inequality word problems','Algebra'),
  ('5.8 Graphs of linear systems and inequalities','Algebra'),
  ('6.1 Ratios, rates, and proportions','Problem Solving and Data Analysis'),
  ('6.2 Unit conversion','Problem Solving and Data Analysis'),
  ('6.3 Percentages','Problem Solving and Data Analysis'),
  ('6.4 Center, spread, and shape of distributions','Problem Solving and Data Analysis'),
  ('6.5 Data representations','Problem Solving and Data Analysis'),
  ('6.6 Scatterplots','Problem Solving and Data Analysis'),
  ('6.7 Linear and exponential growth','Problem Solving and Data Analysis'),
  ('6.8 Probability and relative frequency','Problem Solving and Data Analysis'),
  ('6.9 Data inferences','Problem Solving and Data Analysis'),
  ('6.10 Evaluating statistical claims','Problem Solving and Data Analysis'),
  ('7.1 Factoring quadratic and polynomial expressions','Advanced Math'),
  ('7.2 Radicals and rational exponents','Advanced Math'),
  ('7.3 Operations with polynomials','Advanced Math'),
  ('7.4 Operations with rational expressions','Advanced Math'),
  ('7.5 Nonlinear functions','Advanced Math'),
  ('7.6 Isolating quantities','Advanced Math'),
  ('7.7 Solving quadratic equations','Advanced Math'),
  ('7.8 Linear and quadratic systems','Advanced Math'),
  ('7.9 Radical, rational, and absolute value equations','Advanced Math'),
  ('7.10 Quadratic and exponential word problems','Advanced Math'),
  ('7.11 Quadratic graphs','Advanced Math'),
  ('7.12 Exponential graphs','Advanced Math'),
  ('7.13 Polynomial and other nonlinear graphs','Advanced Math'),
  ('8.1 Area and volume','Geometry and Trigonometry'),
  ('8.2 Congruence, similarity, and angle relationships','Geometry and Trigonometry'),
  ('8.3 Right triangle trigonometry','Geometry and Trigonometry'),
  ('8.4 Circle theorems','Geometry and Trigonometry'),
  ('8.5 Unit circle trigonometry','Geometry and Trigonometry'),
  ('8.6 Circle equations','Geometry and Trigonometry'),
  ('9.1 Solving linear equations and inequalities','Algebra'),
  ('9.2 Linear equation word problems','Algebra'),
  ('9.3 Linear relationship word problems','Algebra'),
  ('9.4 Graphs of linear equations and functions','Algebra'),
  ('9.5 Solving systems of linear equations','Algebra'),
  ('9.6 Systems of linear equations word problems','Algebra'),
  ('9.7 Linear inequality word problems','Algebra'),
  ('9.8 Graphs of linear systems and inequalities','Algebra'),
  ('10.1 Ratios, rates, and proportions','Problem Solving and Data Analysis'),
  ('10.2 Unit conversion','Problem Solving and Data Analysis'),
  ('10.3 Percentages','Problem Solving and Data Analysis'),
  ('10.4 Center, spread, and shape of distributions','Problem Solving and Data Analysis'),
  ('10.5 Data representations','Problem Solving and Data Analysis'),
  ('10.6 Scatterplots','Problem Solving and Data Analysis'),
  ('10.7 Linear and exponential growth','Problem Solving and Data Analysis'),
  ('10.8 Probability and relative frequency','Problem Solving and Data Analysis'),
  ('10.9 Data inferences','Problem Solving and Data Analysis'),
  ('10.10 Evaluating statistical claims','Problem Solving and Data Analysis'),
  ('11.1 Factoring quadratic and polynomial expressions','Advanced Math'),
  ('11.2 Radicals and rational exponents','Advanced Math'),
  ('11.3 Operations with polynomials','Advanced Math'),
  ('11.4 Operations with rational expressions','Advanced Math'),
  ('11.5 Nonlinear functions','Advanced Math'),
  ('11.6 Isolating quantities','Advanced Math'),
  ('11.7 Solving quadratic equations','Advanced Math'),
  ('11.8 Linear and quadratic systems','Advanced Math'),
  ('11.9 Radical, rational, and absolute value equations','Advanced Math'),
  ('11.10 Quadratic and exponential word problems','Advanced Math'),
  ('11.11 Quadratic graphs','Advanced Math'),
  ('11.12 Exponential graphs','Advanced Math'),
  ('11.13 Polynomial and other nonlinear graphs','Advanced Math'),
  ('12.1 Area and volume','Geometry and Trigonometry'),
  ('12.2 Congruence, similarity, and angle relationships','Geometry and Trigonometry'),
  ('12.3 Right triangle trigonometry','Geometry and Trigonometry'),
  ('12.4 Circle theorems','Geometry and Trigonometry'),
  ('12.5 Unit circle trigonometry','Geometry and Trigonometry'),
  ('12.6 Circle equations','Geometry and Trigonometry'),
  ('13.1 Linear equations, functions, and inequalities','Algebra'),
  ('13.2 Linear word problems','Algebra'),
  ('13.3 Systems of linear equations','Algebra'),
  ('13.4 Ratios, rates, proportions, and unit conversion','Problem Solving and Data Analysis'),
  ('13.5 Percentages and probability','Problem Solving and Data Analysis'),
  ('13.6 Data and distributions','Problem Solving and Data Analysis'),
  ('13.7 Solving quadratic equations','Advanced Math'),
  ('13.8 Quadratic word problems','Advanced Math'),
  ('13.9 Quadratic graphs','Advanced Math'),
  ('13.10 Linear and quadratic systems','Advanced Math'),
  ('13.11 Exponential graphs and word problems','Advanced Math'),
  ('13.12 Radical, rational, and absolute value expressions and equations','Advanced Math'),
  ('13.13 Polynomial expressions, equations, and graphs','Advanced Math'),
  ('13.14 Area, volume, and angle relationships','Geometry and Trigonometry'),
  ('13.15 Right triangle and unit circle trigonometry','Geometry and Trigonometry'),
  ('13.16 Circle equations','Geometry and Trigonometry')) d
JOIN lessons l ON l.course_id=(SELECT id FROM courses WHERE title='Digital SAT Math Mastery') AND l.title=d.column1 JOIN course_units u ON u.course_id=l.course_id AND u.title=l.unit_title
WHERE NOT EXISTS (SELECT 1 FROM bank_skills s WHERE s.lesson_id=l.id);

INSERT INTO course_plan_templates (course_id,name,units,extras)
SELECT (SELECT id FROM courses WHERE title='Digital SAT Math Mastery'),'Digital SAT Math: 24 weeks, 3 classes a week',
  (SELECT json_group_array(json_object('unitId',id,'weeks',w,'classes',c)) FROM (SELECT u.id,v.column2 AS w,v.column3 AS c FROM (VALUES
    ('Unit 1: Foundations – Algebra',1,4),
    ('Unit 2: Foundations – Problem Solving and Data Analysis',2,5),
    ('Unit 3: Foundations – Advanced Math',2,6),
    ('Unit 4: Foundations – Geometry and Trigonometry',1,3),
    ('Unit 5: Medium – Algebra',1,4),
    ('Unit 6: Medium – Problem Solving and Data Analysis',2,5),
    ('Unit 7: Medium – Advanced Math',2,6),
    ('Unit 8: Medium – Geometry and Trigonometry',1,3),
    ('Unit 9: Advanced – Algebra',1,4),
    ('Unit 10: Advanced – Problem Solving and Data Analysis',2,5),
    ('Unit 11: Advanced – Advanced Math',2,6),
    ('Unit 12: Advanced – Geometry and Trigonometry',1,3),
    ('Unit 13: Highest-Difficulty SAT Challenge',2,6)) v JOIN course_units u ON u.course_id=(SELECT id FROM courses WHERE title='Digital SAT Math Mastery') AND u.title=v.column1 ORDER BY u.position)),
  '[{"title": "Week 21: Algebra and Advanced Math integration", "weeks": 1}, {"title": "Week 22: Data Analysis and Geometry integration", "weeks": 1}, {"title": "Week 23: Adaptive examination practice", "weeks": 1}, {"title": "Week 24: Final revision and examination readiness", "weeks": 1}]'
WHERE NOT EXISTS (SELECT 1 FROM course_plan_templates WHERE course_id=(SELECT id FROM courses WHERE title='Digital SAT Math Mastery'));
