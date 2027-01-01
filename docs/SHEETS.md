# Interactive sheets (class board)

A sheet is a lesson worksheet written as a plain-text `.md` file. In class, the teacher adds it with **＋ → 📝 Sheet**.
The site draws it as A4 pages at the end of the board, in a new 📝 tab. Teacher and student write on it with the usual pen,
and it is saved with the class notes like any board page.

Files: `public/sheet.js` (turns the text into pages), `public/markdown.js` (maths and formatting),
`public/class-board.html` (Sheet menu, My folders insert), sample `public/sheets/sample-ap-precalc-1-1.md`.
Teachers can keep sheets in **My folders** (upload the `.md` file) and press **Insert** in class.

## Format

```
title: 1.1 Change in Tandem
course: AP Precalculus
unit: Unit 1 · Polynomial and Rational Functions

:::objectives
- Describe how the output of a function changes as the input changes.
:::

:::wedo 1a
Teacher-led question. Maths in dollars: $f(x) = x^2$, display maths in $$...$$. Tables, lists and **bold** work.
:::

:::yourturn 2a
Student question.
:::

:::answer
Answers stay in the file for the teacher and are never shown on the sheet.
:::

+++

:::challenge 3
Stretch question.
[space 400]
:::
```

| Rule | What it does |
|---|---|
| `title:` `course:` `unit:` (first lines) | Header on every page |
| `:::objectives` | "By the end of this lesson, I will be able to" box |
| `:::wedo 1a` | Blue teacher-led block with writing space under it |
| `:::yourturn 2a` | Green student block with writing space under it |
| `:::challenge 3` | Orange stretch block with writing space under it |
| `[space 300]` | Writing space of that height (40–1200) instead of the default |
| `+++` | Start a new page (long pages also break by themselves) |
| `:::answer` / `:::solution` / `:::hint` | Kept in the file, never drawn |
| `![picture](/api/images/...)` | A picture uploaded to the site |
| `![graph right](data:image/webp;base64,...)` | A picture kept inside the file ("right" puts it beside the text), so a sheet with graphs is still one private file |

## Turning a worksheet into a sheet with ChatGPT

Paste the worksheet text and ask: *"Convert this worksheet to the Satya Academy sheet format below. Keep my questions word for
word. Put worked examples in :::wedo blocks and practice questions in :::yourturn blocks, numbered 1a, 1b… Put answers in
:::answer blocks. Use $...$ for maths. Start a new page with +++ every 3–4 blocks."* followed by the format above.

## Sheet maker (admin)

`/sheet-maker` (admin dashboard → Academics → 📝 Sheet maker), all in the browser, no database:
1. Open a worksheet PDF. 2. Drag a box round each graph (numbered in the order boxed).
3. Copy the ChatGPT prompt, attach the PDF (and solutions PDF) in ChatGPT and send.
4. Paste the answer back; `[graph N right]` lines become the cropped graphs. Preview the pages.
5. Save to My folders (or download the .md).

**Saved worksheets and homework** (top of the Sheet maker): sheets are filed in My folders as `Saved sheets / subject / unit / lesson`, from the `course:`, `unit:` and
`title:` lines (`cloudflare/sheet-folders.ts`). Homework goes beside its lesson; folders with the same unit or lesson number are treated as one. **Sort my older sheets** files
sheets saved at the top level before this. These folders can't be shared with students, because the files hold the answers.

**Homework note:** homework pages end with "AI-generated, expert-reviewed. If you still find any errors, please let us know."

**Homework from your exact problems:** in step 3 choose *Homework — my exact problems* (or press the button in step 6). The prompt keeps every
question word for word, places the boxed graphs, and uses only green `:::yourturn` blocks. The preview reports the question count, unused graphs
and blocks too tall for a page. **Save and get PDF** stores the `.md` in My folders and downloads the PDF.

**Homework look:** a sheet whose title ends in `· Homework` (or `· Homework 2`) gets a title block (logo, Name / Grade / Date), "Question 5" labels
instead of "Your turn: 5", and in the Sheet maker an answer key page made from its `:::answer` blocks (tick box in step 4). On the class board the key is never drawn.

## Interactive lesson sheets (blanks checked on the server)

Separate from the A4 board sheets above: `/learn-sheet` (teacher: `/learn-sheet`, no link, to write one; students open `/learn-sheet?t=<token>` after login).
Blanks are written inside the sheet text:

| Blank | Student sees | Right answer |
|---|---|---|
| `[[ans: 3/4 \| 0.75]]` | maths answer box (the graph tool's math keyboard) | any equal value: `3/4`, `0.75`, `6/8`; `x^2+2x+1` = `(x+1)^2`; lists such as `2, 3` in any order |
| `[[ans: 1.159 ~ 0.002]]` | maths answer box | any number within 0.002 of 1.159: for rounded decimals and estimates |
| `[[text: parabola \| a parabola]]` | text box | same words, ignoring case and spaces |
| `[[pick: even \| odd* \| neither]]` | dropdown | the choice marked `*` |
| `[[show: continuous]]` | "Click to reveal" button | not scored |

Answers are kept on the server (`lesson_sheets.source`) and are never sent to a student; a correct answer comes back with a green ✓ and the answer. The teacher (owner/admin) sees the answers in grey.
Students can retry until right. The score is **first-try accuracy** over the scored blanks (answer box, text, dropdown); lessons are meant to unlock at 80% (wired up in a later step).
Tables: `lesson_sheets`, `lesson_sheet_progress` (migration 0064). API: `cloudflare/learn-sheets.ts`; checking: `cloudflare/sheet-check.ts`.

### Sheets on lessons (migration 0065)

Each interactive sheet has a **type** (Class notes, Practice, Homework) and can be attached to a **lesson** (the course lessons on the site). `/my-sheets` lists everything by course and lesson and imports many sheets from one file:

```
=== 1.1 Change in Tandem | notes | AP Precalculus | 1.1 ===
# 1.1 Change in Tandem
... text with [[ans: ...]] blanks ...
=== 1.1 Practice | practice | AP Precalculus | 1.1 ===
...
```

Importing the same title, type and lesson again updates that sheet. **Completion:** a lesson is complete when every class-notes and practice blank is answered and at least 80% were right the first time (homework is scored separately). That marks the lesson done (`lesson_progress`).
**Locking:** once any lesson of a course has class-notes or practice sheets, each lesson opens only when the one before is complete. Lessons with no quiz and no sheets never hold a student up. A student who finished under 80% can press "Try again" on the lesson; a teacher can open a lesson for one student on `/my-sheets` (table `lesson_unlocks`). Admins and teacher previews are never locked.

### Folders on My sheets (migration 0075)

`/my-sheets` keeps sheets in folders (`lesson_sheets.folder`, a name; a folder exists while it holds a sheet). Tick sheets and use "Move ticked sheets to", or fill in "Folder" when importing. Importing again without a folder leaves an updated sheet where it is. Folders are only for teachers: they change nothing for students or lessons.

### Live class, homework, graphs and tick boxes (migration 0066)

- **Live class:** notes and practice sheets on a lesson open for a student only while a teacher has the class live (`/my-sheets` → "Live class", table `sheet_live`, closes after 4 hours or on "End class"). Teachers and admin are never gated. Sheets not attached to a lesson stay open to anyone with the link.
- **Homework:** a homework sheet on a lesson opens when the teacher gives it (`/my-sheets` → "Give homework", table `sheet_assignments`) and closes after its due date (end of that day, India time). Not-given homework is hidden on the lesson page.
- **Tick boxes:** `[[check: a* | b | c*]]` is right only when exactly the starred choices are ticked.
- **Graphs:** in `/sheet-maker` step 7 the graphs you boxed travel as pictures; the server saves each `![](data:image/...)` as a file (`/api/images/<id>`), so sheet text stays small. Up to 40 pictures of 4 MB per sheet.
- **Save to lesson:** `/sheet-maker` step 7 pastes ChatGPT's interactive sheet and saves it straight to a course lesson.

### Sheet maker step 7 (interactive sheets)

The interactive prompt asks ChatGPT for two sheets (`=== Title Notes | notes | Course | Lesson ===` and `... Practice | practice ...`) using blanks that check reliably: `[[pick: ]]` for one right choice, `[[check: ]]` for intervals, zeros and "select all", `[[ans: ]]` only for numbers and algebra. **Check sheet** reports mistakes before saving (intervals in `[[ans: ]]`, a choice with no `*`, blanks inside table rows, graphs not boxed, class-board format pasted). **Save to lesson** saves every sheet through the bulk import (graphs become files), and **Download .md** gives the same text as a file for `/my-sheets`.

### Worksheet library and locks (migration 0077) — the current rules

This replaces the older rules above ("live class" opening and locked course lessons). Course lessons are always open to read; only worksheets lock.

- **Library** `/worksheet-library` (teachers): every approved worksheet, by curriculum (`courses.curriculum`), grade (read from `courses.grade`), course, unit and lesson. Any teacher can use a live worksheet with their own students; only its author and the admin can change it. The admin sets a course's curriculum and grade there.
- **Goal → worksheets:** the student's goal sets their learning plan (`student_plans`); the plan's units, in the plan's order, decide which worksheets they have. Nothing extra to set up per student.
- **Locks** (`cloudflare/sheet-state.ts`, the only place that decides): the first lesson with worksheets is open; the next opens when the one before is finished at 80% right first time. Once open, class notes and practice can be used at any time. Lessons without worksheets hold nobody up. The teacher can unlock or lock any worksheet for one student (`sheet_access`; "Back to plan" removes the choice).
- **Homework** is open from when it is given until the end of its due date (India time), then read-only.
- **Approval:** a teacher's new worksheet has `status = 'review'` until the admin approves it (`changes` = sent back). A teacher's change to a live worksheet waits in `draft`; students keep the approved text. The admin's own worksheets go straight in.
- **Student:** Worksheets page in the portal (locks, homework, "Look back"), a dashboard card, and the Homework page. The link to a locked worksheet is never sent to the student.
- **Teacher's own copy:** "My own copy (saved)" under Working with; kept under minus the teacher id.
- **Class board:** ＋ → 📚 Worksheet picks from the library, unlocks it for the class and opens it in a tab for everyone.

### Chapters, lessons and the look of a worksheet

- **Path view** (`public/ws-plan.js`, used by the portal's Worksheets page and the teacher's student page): homework strip, numbered chapter tiles with a progress ring, then each lesson with Learn, Practice and Homework cards. The teacher's cards have a ⋮ menu (open their copy, lock or unlock, give homework). Locks are still decided only in `cloudflare/sheet-state.ts`.
- **Worksheet page** (`learn-sheet.html`): `# title` is the cover, each `## heading` is a full-width section banner, and each `:::wedo`, `:::yourturn` and `:::challenge` block is a coloured card with writing room under it. The top bar has one dot per question; it shows ✓ when all its blanks are right.
- Pen strokes are saved relative to paragraphs (`PLACE` in `learn-sheet.html`). Don't add, remove or resize headings and paragraphs when changing the look, or old rough work will move.

### Live worksheets (teacher and student together)

A student has one copy of a sheet. When the teacher opens the same sheet link, the page joins the first student who has it open (or choose a student under **Working with**, also when they are offline). Choices, ticks, typing, reveals, wrong tries, ✓ and the score then show on both screens at once, and an orange frame shows where the other person is.
- A right answer given by the teacher is saved as solved but **not** as right first time; a wrong one is not counted against the student. **↺** (teacher only) clears one answer so the student can do it again.
- **Follow:** the teacher's page scrolls with the student (on by default; the 👁 button turns it off). The teacher's own scroll or click pauses it for 4 seconds. The top bar says which question the student is at, or that they are on another tab; an orange line at the page edge marks the part on the student's screen; pointers show both ways. Places are sent as paragraph positions, so different screen sizes work. Nothing about location is stored, and nothing is sent while no teacher is on the sheet.
- **Follow teacher:** while a teacher is on their copy, the student has a "Follow teacher" button in the top bar (off by default, remembered for that tab). While it is on, the student's page scrolls with the teacher's and the teacher's own Follow rests, so the pages never pull each other. The teacher's place is sent only while a student follows.
- **Name tags** (on the orange frame and the pointer) fade while the mouse is on them.
- **Endless writing room:** with the pen on there is always free room left, right and below the page, growing after every line (up to 9000 px each side, 20000 below). Arrows at the screen edges, a trackpad, Shift + wheel or two fingers move sideways, and Follow goes sideways too. With the pen off, the page gets narrower to show a little side work on a smaller screen; more than that is reached by scrolling.
- **Rough work (migration 0076):** the toolbar at the bottom has pen, highlighter, eraser, colours, sizes, undo/redo, hide and clear; **✏️ Rough space** under a question opens a squared area. Both people see strokes as they are drawn. Each stroke is a row in `sheet_ink` for that student and sheet, and stays until erased or the sheet is deleted (which asks first). A student can't erase the teacher's strokes. "Start again" clears answers, not rough work. When a sheet is closed to a student (class over, homework past due) they can still open it to look at their own answers and rough work, read-only ("View my work" on the lesson page). Strokes are tied to paragraph numbers, so adding or removing paragraphs in a sheet that already has rough work can move the drawing. Code: `public/sheet-ink.js`.
- **Flag a question:** the small flag at the top right of each question box. The student picks what is wrong; it becomes one report per student and question in Admin → Bug tracker (`bug_reports`, no migration), with a link that opens that student's copy at the question. The flag clears when the report is marked Fixed or Won't fix. The teacher on that copy sees it in red.
- **After an update** an open worksheet refreshes itself: the server sends its deployment id (`VERSION`) with the sheet, and a page that sees a different id than before reloads once nobody is mid-line or typing. A deploy drops the live connection, so this happens within seconds.
- Only the sheet's owner and the admin can join, and a teacher only for their own students. Students never receive the answers or other students' work.
- How: one `ToolRoom` Durable Object per sheet, named `sheet:<id>` (`cloudflare/sheet-live.ts` for the rules, `rooms.ts` for the connection). Unsent answers are kept there, for a week after everyone leaves; checked answers are in `lesson_sheet_progress`. No migration.

### Testing mode (SHEETS_OPEN, test site only)

`"SHEETS_OPEN": "on"` in the staging vars opens every sheet to every logged-in student: no live class, no homework assignment or due date, no lesson locking. The student dashboard then shows a "Worksheets · testing, all open" card with every sheet and a "Start again" button. To go back to the normal rules, remove `SHEETS_OPEN` from the staging vars and deploy. Never set it on the live site.

Choose the type, course and lesson before copying the prompt: *Class notes and practice* gives two sheets, *Homework* one. **Check sheet** also warns about rounded decimals without `~`. The admin can download a whole course as one `.md` from the worksheet library.

### Live since 26 Dec 2026 (LEARN_SHEETS)

Migrations 0064, 0065, 0066, 0075, 0076 and 0077 are on the live database, and `LEARN_SHEETS` is "on" for both sites. To hide every worksheet page at once, remove it from the top-level `vars` and deploy; nothing is deleted. The section below describes the switch as it was while worksheets were paused.

### Before that: paused on the live site

Interactive lesson sheets are **off on the live site** and **on in staging**: `wrangler.jsonc` sets `LEARN_SHEETS = "on"` only in the staging env. When it is not "on": every sheet route answers "Interactive sheets are not switched on yet" (`sheets_off`), lessons are never locked, lesson pages show no sheet cards, and no sheet table is read, so migrations 0064 to 0066 are not needed on the live database until the feature is switched on.
The pages follow the same switch through `GET /api/features` and `public/features.js`: the class board "+ Sheet" button and the admin "Sheet maker" card stay hidden, and `/sheet-maker`, `/my-sheets` and `/learn-sheet` show "Not available yet".
**To switch it on later:** apply migrations 0064, 0065, 0066 to the live database, then add `"LEARN_SHEETS": "on"` to the top-level `vars` in `wrangler.jsonc` and deploy.
