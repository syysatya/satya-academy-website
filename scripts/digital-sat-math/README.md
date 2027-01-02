# Digital SAT Math Mastery

Build everything with `python3 scripts/digital-sat-math/build.py` (needs `pip install sympy`).

| File | What it holds |
|---|---|
| `build.py` | The curriculum (13 units, 127 skills, SAT domains), the 24-week plan, and the build |
| `unit-1a.md` … `unit-11b.md` | Units 1 to 11: 105 lessons (from Unit 5 on in a shorter, more exam-style form), each with 10 multiple-choice and 2 type-in questions |
| `test-questions.md`, `test-questions-2.md` | Sets of 56 questions kept for practice tests. Each set is enough for one new test, whichever Module 2 comes |
| `pictures.py` | The pictures (SVG): `Graph` for axes, `Chart` for data, `Figure` for geometry |

Output: `content/digital-sat-math/` (packs and `course.sql`), `public/course-img/digital-sat-math/`, and the curriculum list in `public/digital-sat-math.html`.

## Writing questions
```
Q hard: A question                easy, medium or hard; the picture or table can follow on more lines
+ the right answer
- wrong    (three of these)
? solve(3*x-9,x)[0]               works the answer out again with sympy; the build stops if it differs from the + line
> the worked solution
Q medium num: The student types a number
+ 7/2                             equal values (3.5, 14/4) are accepted by themselves; "2 | -5" accepts either
```
- Write prices as "12 dollars". A dollar sign starts maths.
- A `?` line that gives True or False is a check of a statement. Type-in questions must have a `?` line.
- `test-questions.md`: `@ 7.11` is the skill number. For a new practice test add a file with 56 questions in the same mix, and add it at the end of the list in `main()` of `build.py`: see `BLUEPRINT` in `cloudflare/sat-mock.ts` (Algebra 7 easy, 5 medium, 7 hard; Advanced Math 5, 7, 7; Problem Solving and Data Analysis 3, 3, 3; Geometry and Trigonometry 3, 2, 4).

## The next unit
Write its `.md` file in the same form as Unit 1, add it to `FILES` in `build.py`, and import the pack in `cloudflare/course-packs.ts`. The build checks that every lesson has all its parts.

## Putting it on a site
1. Once for each database: run `content/digital-sat-math/course.sql` (a draft course that students cannot see). No migration is needed.
2. After the deployment: open the course as admin, then **Load content**. Loading again is safe.
3. When the course is published: remove the `noindex` line from `public/digital-sat-math.html` and add the page to `public/sitemap.xml`.
