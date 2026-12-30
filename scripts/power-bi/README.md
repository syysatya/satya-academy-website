# Advanced Power BI – Business Intelligence, DAX & Enterprise Analytics

Build everything with `python3 scripts/power-bi/build.py` (needs `pip install xlsxwriter`).

| File | What it holds |
|---|---|
| `outline.py` | 16 units and 96 lessons with minutes and objectives |
| `unit-1.md` | Lesson text and quizzes. The format is explained in `scripts/excel/README.md`; the objectives must be the same as in `outline.py` |
| `labs.py` | The practice lab challenges. Every expected value is worked out in Python from the dataset |
| `work.py` | Assignments, unit projects, mid-course assessment, capstone, final examination, and the weights of the grade |
| `data.py` | The invented dataset Godavari Retail and the two CSV files of the Power Query lab |
| `check-all.dax` | Written by `build.py`. **Run it once in Power BI Desktop** (DAX query view, model from lesson 1.4): it runs the solutions and compares them with the values on the site. DAX cannot run in our tests |

The M solutions were checked with Microsoft's parser (`npm i @microsoft/powerquery-parser`), which finds typing mistakes but does not run them.

## Adding a unit
Write `unit-N.md`, add it to `PARTS` in `build.py`, run the build, import the pack in `cloudflare/course-packs.ts`.

## Adding challenges
Add `c(...)` entries to a category in `labs.py`. Add new ones only at the **end** of the file (a new `lab("D", "Aggregation", …)` block): the numbers D-001, D-002 … follow the order, and students' answers belong to a number.

## Putting it on a site
1. Once for each database: run `cloudflare/migrations/0083_course_work.sql`, then `content/power-bi/course.sql` (a draft course that students cannot see).
2. After the deployment: Teacher → Courses → Advanced Power BI → **Load content**. Loading again is safe. It updates lab challenges and never changes assignments or lesson text that is already there.
3. For live classes: set the course on the class calendar. Attendance and the teacher's access come from there.
4. When you publish: remove the `noindex` line in `public/advanced-power-bi.html` and add the page to `public/sitemap.xml`.
