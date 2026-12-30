-- Microsoft Excel – Beginner to Advanced: the course, its 6 units and 82 lessons, added as a draft that students cannot see. Written by scripts/excel/build.py.
-- Not a migration: run by hand on a database. Safe to repeat; it only adds what is missing.
-- Lesson text and quizzes then load from the course page ("New content is ready to load").
INSERT INTO courses (title,description,grade,published)
SELECT 'Microsoft Excel – Beginner to Advanced','Learn Excel 365 from the first cell to dashboards, Power Query, VBA and Copilot. Every lesson has step-by-step practice in a real workbook, an exercise with answers, homework and a quiz. You finish with a portfolio project.','Data Analytics · College, job seekers and professionals',0
WHERE NOT EXISTS (SELECT 1 FROM courses WHERE title='Microsoft Excel – Beginner to Advanced');

INSERT OR IGNORE INTO course_units (course_id,position,title,description)
SELECT (SELECT id FROM courses WHERE title='Microsoft Excel – Beginner to Advanced'),column1,column2,column3 FROM (VALUES
  (1,'Unit 1: Excel Fundamentals','Find your way around Excel, enter and format data, and write your first formulas and tables.'),
  (14,'Unit 2: Excel Formulas and Functions','Logic, text, dates, lookups and dynamic arrays, and how to handle errors.'),
  (29,'Unit 3: Data Cleaning and Analysis','Turn messy lists into data you can trust, and answer what-if questions.'),
  (43,'Unit 4: Pivot Tables and Dashboards','Summarise thousands of rows, choose the right chart and build interactive dashboards.'),
  (56,'Unit 5: Power Query and Automation','Import, clean and combine files with Refresh, and take the first steps with the data model and DAX.'),
  (70,'Unit 6: Advanced Excel, VBA and AI','Macros, VBA, Copilot and Power Automate, interview preparation and four capstone projects.'));

INSERT INTO lessons (course_id,position,title,unit_title,estimated_minutes,objectives,published)
SELECT (SELECT id FROM courses WHERE title='Microsoft Excel – Beginner to Advanced'),column1,column2,column3,column4,column5,1 FROM (VALUES
  (1,'1.1 Introduction to Microsoft Excel','Unit 1: Excel Fundamentals',40,'Explain what Excel is and name four jobs it is used for
Tell the difference between a workbook, a worksheet and a cell
Open, change and save a workbook
See how a total updates by itself when a number changes'),
  (2,'1.2 Excel Interface and Navigation','Unit 1: Excel Fundamentals',45,'Name the main parts of the Excel window
Find commands on the ribbon and with Search
Move around a large sheet with the keyboard
Use the Name Box, zoom and the status bar'),
  (3,'1.3 Workbook and Worksheet Management','Unit 1: Excel Fundamentals',40,'Create, save and reopen workbooks
Choose the right file type for the job
Add, rename, move, copy and delete worksheets
Give files and sheets names that others understand'),
  (4,'1.4 Rows, Columns, Cells and Ranges','Unit 1: Excel Fundamentals',45,'Write and read the address of a range
Select cells, ranges, rows and columns quickly
Insert, delete, resize and hide rows and columns
Explain the difference between deleting and clearing'),
  (5,'1.5 Data Entry and Editing','Unit 1: Excel Fundamentals',45,'Enter text, numbers, dates and percentages correctly
Tell from its alignment how Excel has understood an entry
Edit, copy, move and undo safely
Fill series with AutoFill'),
  (6,'1.6 Formatting Worksheets','Unit 1: Excel Fundamentals',45,'Use number, currency, percentage and date formats
Format headings, borders, colours and alignment with a purpose
Explain why a format changes the look but not the value
Copy formats with Format Painter and clear them'),
  (7,'1.7 Basic Mathematical Operations','Unit 1: Excel Fundamentals',40,'Use + − * / ^ and % in Excel
Predict a result with the order of operations
Use brackets to change the order
Work out increases, discounts and shares with percentages'),
  (8,'1.8 Introduction to Excel Formulas','Unit 1: Excel Fundamentals',45,'Write formulas with cell addresses instead of typed numbers
Copy a formula down a column
Build a small invoice with subtotal, discount and GST
Read the most common error messages'),
  (9,'1.9 Basic Functions','Unit 1: Excel Fundamentals',50,'Explain what a function and an argument are
Use SUM, AVERAGE, MIN, MAX, COUNT, COUNTA and ROUND
Enter functions with AutoSum and with the keyboard
Predict how functions treat text, zeros and empty cells'),
  (10,'1.10 Cell References','Unit 1: Excel Fundamentals',50,'Explain what happens to a relative reference when it is copied
Lock a reference with $ and with the F4 key
Choose between relative, absolute and mixed references
Build a two-way table with one formula'),
  (11,'1.11 Worksheet Management','Unit 1: Excel Fundamentals',45,'Keep headings visible with Freeze Panes, and compare parts with Split
Write formulas that use other worksheets
Add the same cell across many sheets with a 3D reference
Group, protect and print worksheets'),
  (12,'1.12 Introduction to Excel Tables','Unit 1: Excel Fundamentals',50,'Turn a range into an Excel Table and name it
Sort and filter with the table buttons
Use a calculated column and structured references
Add a Total Row and new records'),
  (13,'1.13 Unit 1 Exam and Practical Assignment','Unit 1: Excel Fundamentals',90,'Show what you have learned in lessons 1.1 to 1.12
Build a complete marksheet with formulas, formats and a table'),
  (14,'2.1 Understanding Formula Syntax','Unit 2: Excel Formulas and Functions',40,'Read a function''s help text and tell required from optional arguments
Write text, numbers, comparisons and cell references correctly inside a formula
Find and correct the usual syntax mistakes'),
  (15,'2.2 Relative, Absolute and Mixed References','Unit 2: Excel Formulas and Functions',45,'Build a running total with a range that grows
Combine relative and locked references in a report
Name a cell or range and use the name in formulas'),
  (16,'2.3 Mathematical Functions','Unit 2: Excel Formulas and Functions',45,'Add with one or more conditions using SUMIF and SUMIFS
Multiply and add in one step with SUMPRODUCT
Choose between ROUND, ROUNDUP, ROUNDDOWN and INT, and use MOD'),
  (17,'2.4 Statistical Functions','Unit 2: Excel Formulas and Functions',45,'Count and average with conditions
Choose between average and median
Rank values and describe how far they are spread'),
  (18,'2.5 Logical Functions','Unit 2: Excel Formulas and Functions',45,'Make decisions with IF
Combine conditions with AND, OR and NOT
Build grades with nested IF and with IFS'),
  (19,'2.6 Text Functions','Unit 2: Excel Formulas and Functions',50,'Clean names with TRIM, PROPER, UPPER and LOWER
Take parts out of a text with LEFT, RIGHT, MID and FIND
Join text with &, TEXTJOIN and TEXT'),
  (20,'2.7 Date and Time Functions','Unit 2: Excel Formulas and Functions',50,'Calculate days, months and years between dates
Find due dates, month ends and working days
Calculate with times'),
  (21,'2.8 Lookup Functions','Unit 2: Excel Formulas and Functions',40,'Explain what a lookup does and prepare a good lookup table
Choose between an exact and an approximate match
Use MATCH and LOOKUP, and choose the right lookup function for a task'),
  (22,'2.9 VLOOKUP and HLOOKUP','Unit 2: Excel Formulas and Functions',45,'Use VLOOKUP with an exact match
Use VLOOKUP with an approximate match for ranges
Know the limits of VLOOKUP and use HLOOKUP for horizontal tables'),
  (23,'2.10 XLOOKUP','Unit 2: Excel Formulas and Functions',45,'Replace VLOOKUP and HLOOKUP with XLOOKUP
Give your own message when nothing is found
Return several columns, and search from the end'),
  (24,'2.11 INDEX and MATCH','Unit 2: Excel Formulas and Functions',45,'Return a value from a position with INDEX
Combine INDEX and MATCH for a lookup in any direction
Build a two-way lookup with rows and columns'),
  (25,'2.12 Dynamic Array Functions','Unit 2: Excel Formulas and Functions',50,'Explain spilling and refer to a spilled range with #
Use UNIQUE, SORT, FILTER and SEQUENCE
Build a small report that updates by itself'),
  (26,'2.13 Nested Functions','Unit 2: Excel Formulas and Functions',45,'Read a nested formula from the inside out
Build long formulas in small, tested steps
Use LET and Evaluate Formula to keep formulas understandable'),
  (27,'2.14 Error Handling','Unit 2: Excel Formulas and Functions',45,'Name the reasons for the common error values
Use IFERROR and IFNA without hiding real mistakes
Prevent errors by checking the input first'),
  (28,'2.15 Unit 2 Exam and Practical Assignment','Unit 2: Excel Formulas and Functions',120,'Show what you have learned in lessons 2.1 to 2.14
Build a payroll that takes every rate from one place'),
  (29,'3.1 Data Types and Data Quality','Unit 3: Data Cleaning and Analysis',45,'Recognise text, numbers, dates, TRUE/FALSE and errors in a list
Check a list for the six usual quality problems
Write a short quality report before you analyse'),
  (30,'3.2 Sorting and Filtering','Unit 3: Data Cleaning and Analysis',45,'Sort by one or more columns without mixing up rows
Filter by text, numbers and dates
Calculate only the visible rows with SUBTOTAL'),
  (31,'3.3 Remove Duplicates','Unit 3: Data Cleaning and Analysis',40,'Tell true duplicates from repeated values
Find duplicates with COUNTIF before you delete anything
Use Remove Duplicates and check the result'),
  (32,'3.4 Text to Columns','Unit 3: Data Cleaning and Analysis',40,'Split one column into several with a separator or a fixed width
Choose the right type for each new column
Repair dates that were read in the wrong order'),
  (33,'3.5 Flash Fill','Unit 3: Data Cleaning and Analysis',35,'Split, join and reshape text by giving one example
Check the result and give a second example when needed
Choose between Flash Fill and a formula'),
  (34,'3.6 Find and Replace','Unit 3: Data Cleaning and Analysis',40,'Replace values safely with the right options
Search with the wildcards * ? and ~
Find and change formats, and search a whole workbook'),
  (35,'3.7 Data Validation','Unit 3: Data Cleaning and Analysis',50,'Allow only sensible entries with rules for numbers, dates and lists
Write helpful messages for the person who types
Build a list that depends on another list'),
  (36,'3.8 Conditional Formatting','Unit 3: Data Cleaning and Analysis',45,'Highlight cells with ready-made rules, data bars and colour scales
Colour whole rows with a formula
Manage the order of several rules'),
  (37,'3.9 Handling Missing Values','Unit 3: Data Cleaning and Analysis',40,'Tell a real zero from a missing value
Find gaps and fill them down when that is right
Choose and explain a way to treat missing values'),
  (38,'3.10 Data Cleaning Techniques','Unit 3: Data Cleaning and Analysis',55,'Clean a list in a fixed order with formulas
Correct spellings with a mapping table
Prove with checks that the cleaned data is right'),
  (39,'3.11 What-If Analysis','Unit 3: Data Cleaning and Analysis',45,'Build a model with inputs, calculations and results
Answer what-if questions with one-variable and two-variable data tables
Say which input matters most'),
  (40,'3.12 Goal Seek','Unit 3: Data Cleaning and Analysis',35,'Find the input that leads to a wanted result
Calculate a break-even point with Goal Seek and with a formula
Know the limits of Goal Seek'),
  (41,'3.13 Scenario Manager','Unit 3: Data Cleaning and Analysis',40,'Save several sets of inputs under names
Switch between a good, a normal and a bad case
Make a summary report and present it clearly'),
  (42,'3.14 Unit 3 Exam and Practical Assignment','Unit 3: Data Cleaning and Analysis',130,'Show what you have learned in lessons 3.1 to 3.13
Clean a real-looking customer list and answer a business question with a model'),
  (43,'4.1 Introduction to Pivot Tables','Unit 4: Pivot Tables and Dashboards',35,'Explain what a pivot table does and when to use one
Name the four areas of a pivot table
Check whether data is ready for a pivot table'),
  (44,'4.2 Creating Pivot Tables','Unit 4: Pivot Tables and Dashboards',45,'Create a pivot table from an Excel Table
Arrange fields, change the calculation and format the numbers
Refresh, look behind a number and copy a pivot table'),
  (45,'4.3 Grouping and Summarizing Data','Unit 4: Pivot Tables and Dashboards',45,'Group dates into months, quarters and years
Group numbers into ranges and text into your own groups
Sort, show the top values and choose a clear layout'),
  (46,'4.4 Pivot Table Calculations','Unit 4: Pivot Tables and Dashboards',50,'Show values as a share, a difference, a running total or a rank
Add a calculated field, and know when it goes wrong
Choose the right kind of percentage for a question'),
  (47,'4.5 Pivot Charts','Unit 4: Pivot Tables and Dashboards',40,'Make a chart that is connected to a pivot table
Clean up a pivot chart so that the message is visible
Know which chart types a pivot table does not support'),
  (48,'4.6 Slicers and Timelines','Unit 4: Pivot Tables and Dashboards',40,'Filter pivot tables with slicers and timelines
Connect one slicer to several pivot tables
Arrange and format slicers for a dashboard'),
  (49,'4.7 Chart Types','Unit 4: Pivot Tables and Dashboards',45,'Choose a chart type from the question
Build line, column, bar, scatter and pie charts
Know when no chart is needed'),
  (50,'4.8 Data Visualization Principles','Unit 4: Pivot Tables and Dashboards',45,'Remove everything that does not help the reader
Lead the eye with colour, order and a clear title
Recognise and repair misleading charts'),
  (51,'4.9 Interactive Dashboards','Unit 4: Pivot Tables and Dashboards',60,'Plan a dashboard with questions before building it
Build a dashboard with pivot charts, KPI cards and slicers
Test a dashboard and prepare it for others'),
  (52,'4.10 KPI Cards','Unit 4: Pivot Tables and Dashboards',40,'Choose useful KPIs and compare them with a target
Build KPI cards from cells and shapes
Show the status with formats, arrows and small charts'),
  (53,'4.11 Dashboard Design','Unit 4: Pivot Tables and Dashboards',45,'Arrange a page so that the eye finds the answer
Use a grid, white space, few colours and few fonts
Improve a dashboard with a checklist'),
  (54,'4.12 Business Reporting Project','Unit 4: Pivot Tables and Dashboards',150,'Go through a complete reporting project from the question to the presentation
Combine pivot tables, charts, KPI cards and slicers in one report
Explain a result and a recommendation to a manager'),
  (55,'4.13 Unit 4 Exam and Practical Assignment','Unit 4: Pivot Tables and Dashboards',120,'Show what you have learned in lessons 4.1 to 4.12
Build a dashboard from new data without step-by-step help'),
  (56,'5.1 Introduction to Power Query','Unit 5: Power Query and Automation',40,'Explain what Power Query does and why the steps are recorded
Name the four parts of the Power Query Editor
Make a first query from a table and load the result'),
  (57,'5.2 Importing Data','Unit 5: Power Query and Automation',45,'Import a CSV file with the right data types
Keep leading zeros and read dates in the right order
Choose where the result is loaded'),
  (58,'5.3 Data Transformation','Unit 5: Power Query and Automation',55,'Turn a report made for people into a list made for Excel
Remove rows, use the first row as headings and fill down
Unpivot columns into rows'),
  (59,'5.4 Removing Errors','Unit 5: Power Query and Automation',40,'Find out why Power Query shows an error
Replace, remove or keep errors on purpose
Tell a cell error from a step error'),
  (60,'5.5 Merging Queries','Unit 5: Power Query and Automation',50,'Join two tables by a common key
Choose the right kind of join
Find rows without a partner with an anti join'),
  (61,'5.6 Appending Queries','Unit 5: Power Query and Automation',35,'Put tables with the same columns under each other
Correct headings that differ before appending
Add a column that says where each row comes from'),
  (62,'5.7 Combining Multiple Files','Unit 5: Power Query and Automation',50,'Read all files of a folder into one table
Understand the helper queries Excel makes
Protect the query against files that do not belong there'),
  (63,'5.8 Power Query M Language','Unit 5: Power Query and Automation',50,'Read a query in the Advanced Editor
Write simple formulas with if, text and date functions
Change a step by hand without breaking the query'),
  (64,'5.9 Refreshing Data','Unit 5: Power Query and Automation',35,'Refresh one query, all queries and connected pivot tables
Set queries to refresh by themselves
Find and repair the reasons for a failed refresh'),
  (65,'5.10 Query Automation','Unit 5: Power Query and Automation',45,'Control a query with values from a sheet
Reuse work with references and functions
Organise queries so that others can maintain them'),
  (66,'5.11 Data Model Fundamentals','Unit 5: Power Query and Automation',45,'Explain fact tables, lookup tables and relationships
Connect tables and build a pivot table from several of them
Recognise the signs of a wrong relationship'),
  (67,'5.12 Introduction to Power Pivot','Unit 5: Power Query and Automation',45,'Open the Power Pivot window and find its views
Sort months correctly, hide columns and mark a date table
Tell a calculated column from a measure'),
  (68,'5.13 Introduction to DAX','Unit 5: Power Query and Automation',60,'Write measures with SUM, SUMX, COUNTROWS, DISTINCTCOUNT and DIVIDE
Explain filter context, and change it with CALCULATE
Calculate a share and a running total for the year'),
  (69,'5.14 Unit 5 Exam and Practical Assignment','Unit 5: Power Query and Automation',150,'Show what you have learned in lessons 5.1 to 5.13
Build a report that needs only one click next month'),
  (70,'6.1 Advanced Excel Techniques','Unit 6: Advanced Excel, VBA and AI',50,'Build a model with inputs, calculations and checks that others can trust
Use names, custom number formats and the Watch Window
Find a mistake with the formula auditing tools'),
  (71,'6.2 Advanced Formula Applications','Unit 6: Advanced Excel, VBA and AI',55,'Make long formulas readable with LET
Write your own function with LAMBDA
Summarise and scan whole columns with one formula'),
  (72,'6.3 Macros','Unit 6: Advanced Excel, VBA and AI',45,'Record, run and store a macro
Choose between absolute and relative recording
Open files with macros safely'),
  (73,'6.4 VBA Fundamentals','Unit 6: Advanced Excel, VBA and AI',60,'Find your way around the VBA editor
Read and write cells with Range and Cells
Use variables, With and messages'),
  (74,'6.5 VBA Programming','Unit 6: Advanced Excel, VBA and AI',65,'Let a macro decide with If and Select Case
Repeat work with For, For Each and Do
Write a function of your own and find mistakes in code'),
  (75,'6.6 Automating Excel Tasks','Unit 6: Advanced Excel, VBA and AI',60,'Split a list into sheets and save a sheet as a PDF
Let a macro react to a change in the sheet
Make macros fast, safe and easy to hand over'),
  (76,'6.7 Copilot in Excel','Unit 6: Advanced Excel, VBA and AI',45,'Say what Copilot in Excel can do and what you need for it
Write a clear request with goal, data, rules and format
Check the answer before you use it'),
  (77,'6.8 AI-Assisted Data Analysis','Unit 6: Advanced Excel, VBA and AI',50,'Decide which steps AI may help with, and which not
Protect personal and secret data
Measure how good an AI result is'),
  (78,'6.9 Power Automate Integration','Unit 6: Advanced Excel, VBA and AI',55,'Explain trigger, action and condition
Plan a flow that reads an Excel table and sends a message
Know when an Office Script is needed'),
  (79,'6.10 Business Analytics Applications','Unit 6: Advanced Excel, VBA and AI',55,'Find the few products that matter with an ABC analysis
Work out the break-even point
Make a simple forecast and say how certain it is'),
  (80,'6.11 Excel Interview Preparation','Unit 6: Advanced Excel, VBA and AI',60,'Answer the usual questions with an example
Solve a test task within a time limit
Show your work in a portfolio'),
  (81,'6.12 Capstone Project','Unit 6: Advanced Excel, VBA and AI',600,'Turn a business problem into a working Excel solution
Clean, calculate, analyse and present real-looking data
Explain your findings to somebody who does not use Excel'),
  (82,'6.13 Unit 6 Exam and Practical Assignment','Unit 6: Advanced Excel, VBA and AI',150,'Show what you have learned in lessons 6.1 to 6.11
Automate a complete task and check the result'))
WHERE NOT EXISTS (SELECT 1 FROM lessons l WHERE l.course_id=(SELECT id FROM courses WHERE title='Microsoft Excel – Beginner to Advanced') AND l.title=column2);

INSERT OR IGNORE INTO bank_skills (course_id,unit_id,title,ap_topic,lesson_id,position)
SELECT l.course_id,u.id,l.title,substr(l.title,1,instr(l.title,' ')-1),l.id,l.position
FROM lessons l JOIN course_units u ON u.course_id=l.course_id AND u.title=l.unit_title
WHERE l.course_id=(SELECT id FROM courses WHERE title='Microsoft Excel – Beginner to Advanced') AND NOT EXISTS (SELECT 1 FROM bank_skills s WHERE s.lesson_id=l.id);
