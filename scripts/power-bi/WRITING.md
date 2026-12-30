# Writing the units of the Advanced Power BI course (short guide for a writing session)

**Next unit:** the lowest number from 2 to 16 without a `unit-N.md` here. Read only this file, that unit's block in `outline.py` and one lesson of `unit-1.md` (`sed -n '/^=== 1.3/,/^=== 1.4/p'`) as the model for style and depth. Do not read other site code.

## One file, `unit-N.md`, six lessons
```
=== 2.1 Exact title from outline.py          objectives come from outline.py by themselves
## A heading that makes curious               2-4 sentences: why this matters
**Before you start:** …
@pic cards | alt text | Head: short detail | Head: short detail
## …the topic, with a table and code
## Step by step                               numbered, exact menu names
## Where this is used
## Guided practice                            question, then the answer in :::solution … :::
## Independent practice
## Common mistakes
## Key takeaways
## Homework                                   points to the assignment or lab challenges that fit
--- quiz                                      8 questions: about 2 easy, 4 medium, 2 hard; 1 of them tf
Q medium: …?
+ right answer
- wrong (three)
> why
Q easy tf: statement
+ True
> why
```
All the headings above must be there (the tests check them). 450-650 words a lesson plus code. Lessons 8.6 and 16.1-16.6 are review, project and examination lessons: keep the headings, but fill them with a checklist, plan or sample tasks.

- **Pictures:** at least one `@pic` in each lesson, types in `pictures.py` (`flow`, `cards`, `steps`, `star`, `bars`). Vary them. Colours: about 70% blue, 30% orange. Mark what matters most with a star (`*Head: detail`): it becomes orange. One star in nearly every picture, two when it has four or more items. No other colours. Boxes: `:::note`, `:::tip`, `:::warning`, `:::example Title`, closed by `:::`.
- **Language:** simple, clear English for college students. Short sentences. No marketing words. Indian examples, rupees. Invented names and data only.
- **Data:** the course dataset. Tables and columns are listed in `tests/power-bi-course.test.mjs` (`const cols`), base measures: `[Total Sales]`, `[Total Cost]`, `[Total Profit]`. DAX in code blocks must work with this model. Any result shown as a number must be worked out in `facts.py` and written as `{{name}}`. Otherwise leave the number out.
- **Truth:** Power BI changes often. Look up a fact in Microsoft Learn only when you are not sure and it matters (at most 5 look-ups a unit). Say "check your version" for preview features. Never promise exam results or jobs. No `$` outside code.
- Quiz: wrong answers must be plausible and of similar length as the right one. No question twice in the course.

## Finish
```
pip install --break-system-packages -q xlsxwriter
python3 scripts/power-bi/build.py
node --test tests/power-bi-course.test.mjs tests/course-packs.test.mjs
```
All tests must pass. Commit each finished unit by itself on the branch `feature/power-bi-units` (`Power BI: Unit N`) and push. Never force-push, never touch `main` or `staging`, never merge.
Open a pull request to `staging` if this branch has no open one: `gh api repos/syysatya/satya-academy-website/pulls -f title=… -f head=feature/power-bi-units -f base=staging -f body=…`

Videos are made in a separate step, not while writing units: `videos/VIDEOS.md`.
