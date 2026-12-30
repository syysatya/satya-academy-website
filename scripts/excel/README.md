# Microsoft Excel – Beginner to Advanced

Build everything with `python3 scripts/excel/build.py` (needs `pip install xlsxwriter openpyxl` and LibreOffice, which works out the results of the formulas).

| File | What it holds |
|---|---|
| `unit-1a.md`, `unit-1b.md`, `unit-2a.md`, `unit-2b.md`, `unit-3a.md`, `unit-3b.md`, `unit-4a.md`, `unit-4b.md`, `unit-5a.md`, `unit-5b.md`, `unit-6a.md`, `unit-6b.md`, `unit-6-capstone.md` | Lesson text and quizzes |
| `files.py` | The Unit 1 practice workbook and the eight datasets, each with a solution. It stops if a workbook total differs from the same total worked out in Python |
| `files3.py`, `files4.py` | The Unit 3 and Unit 4 practice workbooks. The Unit 4 solutions hold a finished dashboard made with formulas and charts |
| `files5.py`, `m/*.pq` | The Unit 5 files: practice and solutions workbooks, CSV files and a ZIP. Power Query and Power Pivot do not run here, so the expected results are worked out in Python. The M code was checked with Microsoft's parser (`npm i @microsoft/powerquery-parser`) |
| `files6.py`, `vba/` | The Unit 6 workbooks, the macros and one Office Script. The site offers macro code only as text and no .xlsm files. `vba_check.py` runs the macros in LibreOffice and compares the cells with Python |
| `files2.py` | The Unit 2 practice workbook. Results of `XLOOKUP`, `LET`, `FILTER` and similar are worked out in Python, because LibreOffice does not know them yet |
| `pictures.py`, `pictures2.py`, `pictures3.py`, `pictures4.py`, `pictures5.py`, `pictures6.py` | The worksheet pictures (SVG) |
| `build.py` | The course outline (6 units, 82 lessons), and the packs in `content/excel/packs/` |

## Writing a lesson
```
=== 5.1 Introduction to Power Query      the exact title from the outline in build.py
minutes: 45
obj: one learning objective on each line
## First heading                          lesson text: Markdown and the boxes of public/markdown.js
--- quiz
Q easy: A question                        easy, medium or hard
+ the right answer
- wrong    (three of these)
> why the answer is right
Q medium tf: A true or false statement
+ True
> why
```
- Put every formula and every `$` inside `` `code` ``. A `$` outside code would be read as maths, so the build stops.
- `{{sales.net}}` puts in a number that `files.py` worked out.
- For a new unit: write its `.md` file, add it at the end of `parts` in `build.py` and import its pack in `cloudflare/course-packs.ts`.

## Putting it on a site
1. Once for each database: run `cloudflare/migrations/0081_lesson_study.sql`, then `content/excel/course.sql` (a draft course that students cannot see).
2. After the deployment: Teacher → Courses → Microsoft Excel → **Load content**. Loading again is safe.

The same structure works for SQL, Python or Power BI: a new folder in `scripts/`, a new `content/<course>/`, and the packs in `course-packs.ts`. Courses whose title contains Excel, Power BI, SQL, data analysis or data science get the study tools (`public/lesson-study.js`) by themselves.
