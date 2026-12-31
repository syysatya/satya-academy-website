# Satya Academy — Cloudflare Workers

This repository uses **Cloudflare Workers only** for the website, the enquiry API and the student learning platform.

## Where things live
| What | Where |
|---|---|
| Public website pages | `public/` (this is the ONLY place to edit pages) |
| Homework: who gave it, and the list with due date and status | `cloudflare/homework.ts` (work handed in goes only to the teacher who gave it: `assignments.teacher_id`, migration 0082). Shown on the Homework and Homework to mark pages of `public/teach.html`. Tested in `tests/homework.test.mjs` |
| Worksheet rules | `cloudflare/sheet-rights.ts` (which teacher sees and adds which worksheets: the course set on their class calendars), `cloudflare/sheet-state.ts` (what a student can open: one worksheet at a time, homework any time once given), `cloudflare/worksheet-library.ts` (library API). Shown in `public/worksheet-library.html`, the student page in `public/teach.html` and `public/portal.html`. Tested in `tests/worksheet-library.test.mjs` |
| Subjects page (country + level → courses) | `public/data/subjects.json` (the list: edit this to add or rename courses; `status` `new` shows the New label, `open` hides it), `public/subjects.html`, `public/subjects.js`. Tested in `tests/subjects.test.mjs` |
| Math tools (menu + pages) | `public/data/math-tools.json` (the list), `public/tools/<subject>/` (the pages), `public/tools.js` (builds the menu). See `docs/ADDING-A-MATH-TOOL.md` |
| Check before joining a class (camera, mic, speaker, internet) | `public/class-check.js`, opened from Join in `public/class-board.html` |
| Course lesson inside a class (+ → Course lesson) | tab kind `lesson` in `cloudflare/board-logic.ts`, `/lessons`, `/lesson` and `/lesson-file` in `cloudflare/class-board.ts` (students read it with the key in the tab), shown in `public/class-board.html`. Tested in `tests/class-lesson.test.mjs` |
| Sessions: list, calendar, move or cancel one class (admin) | `public/teacher-sessions.js`, `public/teacher-quick-session.js`, `cloudflare/session-links.ts`, `cloudflare/quick-sessions.ts` (`/change`). Tested in `tests/quick-sessions.test.mjs` |
| Graphing engine (Satya Graph) | `public/tools/lib/satya-graph.js` + `.css`. See `docs/SATYA-GRAPH.md`. Tests: `node --test tests/*.test.mjs` |
| Student login / teacher dashboard / student portal | `public/login.html`, `public/teacher.html`, `public/portal.html` |
| Course builder & lesson editor (teacher) | `public/teacher-builder.js`, `cloudflare/builder.ts`, lesson text renderer `public/markdown.js` |
| Lessons & topic quizzes (Khan Academy-style) | `public/learn.html` (lesson page + mastery quiz), `cloudflare/learn.ts` (API), `content/` (lesson text and quiz questions kept in Git: `content/ap-calculus-ab/`, `content/sat-math/`, `content/ap-precalculus/`) |
| Course packs (tagged quiz questions, exam-focus text and free-response questions kept in Git, loaded with the **Load content** button on the course page) | written in `scripts/ap-precalculus/` and `scripts/ap-calculus/`, built into `content/<course>/packs/` and `public/course-img/`, loaded by `cloudflare/course-packs.ts`. Tested in `tests/course-packs.test.mjs` and `tests/ap-calculus.test.mjs` |
| Math 8 IM course (126 lessons, worksheets) | written and built in `scripts/math-8/` (start with its `README.md`), into `content/math-8/`. Worksheets under each lesson of the course page come from `courseSheets` in `cloudflare/sheet-state.ts`. Tested in `tests/math-8.test.mjs` |
| Microsoft Excel course (lessons, quizzes, practice workbooks, pictures) | written and built in `scripts/excel/` (start with its `README.md`), into `content/excel/`, `public/course-files/excel/` and `public/course-img/excel/`. Tested in `tests/excel-course.test.mjs` |
| Advanced Power BI course (16 units, 96 lessons, labs, graded work) | written and built in `scripts/power-bi/` (start with its `README.md`), into `content/power-bi/`, `public/course-files/power-bi/` and `public/course-img/power-bi/`. Landing page `public/advanced-power-bi.html`. Tested in `tests/power-bi-course.test.mjs` |
| Weighted grades, capstone, viva marks and certificates (any course with a row in `course_grading`) | rules in `cloudflare/grade-rules.ts`, API in `cloudflare/course-work.ts`, pages `public/course-work.html` + `.js` and `public/certificate.html`; tables in `cloudflare/migrations/0083_course_work.sql`. Work is handed in through the normal `assignments` and `submissions`. Tested in `tests/course-work.test.mjs` |
| DAX and Power Query practice labs | `cloudflare/labs.ts` (the site does not run DAX or M: it checks one typed number, the teacher reviews the code), shown by `public/course-work.js`. The challenges are written in `scripts/power-bi/labs.py` |
| Digital SAT Math Mastery (13 units, 127 skills) | written and built in `scripts/digital-sat-math/` (start with its `README.md`), into `content/digital-sat-math/`. Landing page `public/digital-sat-math.html` |
| SAT practice tests (two modules, adaptive) and SAT progress by domain | rules in `cloudflare/sat-mock.ts` (explained at the top), routes in `cloudflare/sat-api.ts`, taken in `cloudflare/quiz.ts` and `public/quiz.html`, shown by `public/sat-insights.js` on the course page, the teacher's student page and the parent page. Tested in `tests/digital-sat-math.test.mjs` |
| Type-in number questions (type `numeric`) | `cloudflare/numeric-answer.ts` (what counts as equal), tested in `tests/numeric-answer.test.mjs`. The accepted answers are in `bank_questions.choices` |
| Study tools on the lesson pages of data courses (contents, notes, bookmarks, search, quiz history, continue) | `public/lesson-study.js`, `cloudflare/study.ts`, tables in `cloudflare/migrations/0081_lesson_study.sql`. Tested in `tests/study.test.mjs` |
| Free-response questions on lesson pages, marked by AI | `POST /api/learn/frq/<id>/mark` in `cloudflare/learn.ts`, marking in `aiGrade` (`cloudflare/practice.ts`): Claude when `ANTHROPIC_API_KEY` is set, otherwise Cloudflare Workers AI |
| Class schedule from Google Calendar | `cloudflare/classes.ts` (sync API, statuses), `public/teacher-classes.js` (teacher Classes tab + the Google Apps Script), Classes page in `public/portal.html`, tables in `cloudflare/migrations/0007_classes.sql` |
| What a class deleted in Google Calendar means (cancelled / still happened / gone) | `cloudflare/class-rules.ts`, tested in `tests/class-rules.test.mjs`; monthly summary on the teacher Classes tab (`/api/admin/classes/stats`) |
| Make-up and extra classes students book | `cloudflare/bookings.ts` (requests, approval, the sync script creates the event), table in `cloudflare/migrations/0013_class_bookings.sql` |
| KPIs (Admin → KPIs and the top of the admin home) | `cloudflare/kpis.ts` (`GET /api/admin/kpis`, each KPI's rule is in its `detail`; marketing spend is saved in `app_settings` as `kpi_costs:YYYY-MM`), `public/teacher-kpis.js`, `public/visit.js` (anonymous daily visitor count, table in `cloudflare/migrations/0079_site_visits.sql`), tested in `tests/kpis.test.mjs` |
| Revenue analytics (Admin → Revenue) | `cloudflare/revenue.ts` (`GET /api/admin/revenue`; how money is counted is explained at the top), `public/teacher-revenue.js`, tested in `tests/revenue.test.mjs` |
| Teacher feedback, My profile page and teacher photos | `cloudflare/teacher-feedback.ts` (who sees what is explained at the top), `public/teacher-profile.js` (profile card, photo editor, parent form), `public/teacher-feedback.js` (Admin → Teacher feedback), `public/avatars/`; tables in `cloudflare/migrations/0070_teacher_feedback.sql`, tested in `tests/teacher-feedback.test.mjs` |
| Teacher pay and payroll (Admin → Payroll, payslips) | `cloudflare/pay.ts` (the one pay calculation, also used by My earnings and Reports; the no-show fee rule is explained at the top), `cloudflare/payroll.ts` (API), `public/teacher-payroll.js`, `public/payslip.html`; table in `cloudflare/migrations/0069_teacher_payroll.sql`, tested in `tests/payroll.test.mjs` |
| Billing, invoices and parent accounts | `cloudflare/billing.ts`, `public/teacher-billing.js` (Billing tab), `public/invoice.html`, `public/parent.html`; tables in `cloudflare/migrations/0014_billing.sql` |
| Parent feedback links and homepage reviews | `cloudflare/reviews.ts`, `public/review.html` (parent form), `public/teacher-reviews.js` (Reviews tab); tables in `cloudflare/migrations/0015_reviews.sql` |
| Students changing a class time | `cloudflare/reschedule.ts` (requests, approval, sync script moves), `cloudflare/reschedule-slots.ts` (free-time rules, tested in `tests/reschedule-slots.test.mjs`), tables in `cloudflare/migrations/0009_class_reschedule.sql` |
| Study rooms for Math Tools (room codes) | `cloudflare/rooms.ts` (API + the live room, a Durable Object), `cloudflare/room-logic.ts` (rules, tested in `tests/rooms.test.mjs`), `public/tools/lib/satya-room.js` + `.css` (the "Study together" bar), tables in `cloudflare/migrations/0012_tool_rooms.sql` |
| Whiteboard (Satya Board) and Scratchpad | `public/tools/lib/satya-board.js` + `.css` (the board: pen, highlighter, eraser, line, paper, pages, undo), `public/tools/lib/scratchpad.js` (the floating "Scratchpad" window for rough work with a basic calculator; not saved; on Math Tools, lessons and practice), pen strokes by `public/tools/lib/vendor/perfect-freehand` (MIT) |
| Practice question bank | `public/practice.html` (students and visitors), `public/teacher-practice.js` (teacher's Practice tab), `public/practice-template.csv` (spreadsheet template) |
| Question bank (one bank for lesson quizzes, Practice and the quiz builder; being built) | tables in `cloudflare/migrations/0010_question_bank.sql` (`bank_skills`, `bank_questions`, `bank_question_stats`, `bank_answers`), tested in `tests/question-bank-migration.test.mjs`. Lesson quizzes and Practice still read their old tables until a later step switches them over |
| Question bank tab (teacher dashboard: coverage, browse, add/edit with preview, versions, retire, spreadsheet import) | `public/teacher-bank.js`, API in `cloudflare/bank.ts` (`/api/admin/bank/*`, teacher only), rules in `cloudflare/bank-rules.ts`, template `public/question-bank-template.csv`. Tested in `tests/bank-rules.test.mjs` and `tests/bank-api.test.mjs` (scratch SQLite via `tests/helpers/`) |
| Question flags (students flag a question in a lesson quiz or Practice with a reason and short note; teacher reviews them under Question bank → Flags) | `public/flag.js` (button and form), `cloudflare/flags.ts` (`POST /api/flags`, logged in; teacher routes `/api/admin/bank/flags*`), table in `cloudflare/migrations/0011_question_flags.sql`, tested in `tests/question-flags.test.mjs` |
| Shared page styles and helpers | `public/app.css`, `public/app.js` |
| Phone layout (760px and narrower) | the "Phones" block at the end of `public/app.css`; the ☰ menu (`phoneMenu`) and tables shown as cards (`phoneTables`) in `public/app.js`. Give every table a `<thead>`: its headings become the labels on phones. Add class `keep` to a table that must stay a table |
| Server code (API) | `cloudflare/worker.ts` (routing, trial form, feedback), `cloudflare/platform.ts` (login, courses, lessons, homework, files), `cloudflare/curriculum.ts` (curriculum metadata, reflections, teacher feedback) and `cloudflare/practice.ts` (practice questions, progress, AI marking) |
| Database tables | `cloudflare/schema.sql` (enquiries, feedback) `cloudflare/migrations/0002_learning_platform.sql` (students, courses, homework) `cloudflare/migrations/0003_practice.sql` (practice), `0004_curriculum.sql` (curriculum) `0005_lesson_quiz.sql` (lesson quizzes, mastery) `0010_question_bank.sql` (question bank) and `0011_question_flags.sql` (question flags) |
| Settings | `wrangler.jsonc` |

There must be **no page files in the repository root**. Anything outside `public/` is not published.

## Production
- Worker: `satya-academy-website` — https://satya-academy-website.syysatya.workers.dev
- Custom domain: https://satyaacademy.org
- Production branch: `main` (every merge to `main` deploys automatically through Cloudflare Workers Builds)
- Database (D1): binding `DB`, database `satya-academy-db`
- File storage (R2): binding `FILES`, bucket `satya-academy-files` (PDFs, worksheets, homework uploads)

## URLs
- `/login` — students and teacher log in here
- `/teacher` — teacher dashboard (students, courses, lessons, homework, marking)
- `/portal` — student portal
- `/practice` — practice question bank (free units open to everyone)
- `/setup` — one-time creation of the teacher account (see `UPGRADE-STEPS.md`)

## API
- `GET /api/health`, `POST /api/trial`, `POST /api/feedback` — unchanged
- `/api/auth/*` — login, logout, change password, one-time setup
- `/api/admin/*` — teacher only
- `/api/student/*` — enrolled students only
- `/api/calendar-sync/*` — Google Apps Script only (needs the sync key); `/api/admin/classes*` — teacher; `/api/student/classes` — student
- `/api/practice/*` — practice for visitors and students; `/api/admin/practice/*` — teacher only
- `/api/rooms`, `/api/rooms/<code>`, `/api/rooms/<code>/ws`, `/api/rooms/<code>/end` — study rooms (logged-in users; a student may host one open room)
- `/api/files/<id>` — file download, only for the teacher or students who may see that file

## Security notes
- Practice answers are checked on the server; correct answers are never sent to the browser before the student answers. Locked units are refused by the server, not just hidden.
- AI marking (secret `ANTHROPIC_API_KEY`) is limited per student per day (`AI_DAILY_LIMIT`, default 20), never awards more than the rubric allows, and treats the student's answer as data, not instructions.
- Passwords are stored as PBKDF2-SHA256 hashes with a random salt, never as plain text.
- Login sessions last 7 days, use an HttpOnly cookie, and are cleared when a password is reset or a student is switched off.
- 6 wrong passwords for one username (or 30 from one network) locks logins for 15 minutes.
- Study rooms: only logged-in students and the teacher can start or join; rooms hold 30 people, allow reactions but no chat, and close after 3 hours or 15 minutes after everyone leaves. Only the person in control can change what everyone sees.
- Uploads accept only PDF, PNG, JPG and WEBP up to 25 MB. Students can only open files from their own courses and their own submissions.

## One-time Cloudflare setup (enquiry form)
1. Verify that D1 database `satya-academy-db` exists and the ID in `wrangler.jsonc` matches.
2. Apply `cloudflare/schema.sql` once: `npx wrangler d1 execute satya-academy-db --remote --file=cloudflare/schema.sql`
3. Create a Cloudflare Turnstile widget for `satyaacademy.org` and `www.satyaacademy.org`, put its public site key in `public/index.html`, and add the secret: `npx wrangler secret put TURNSTILE_SECRET`.

## Verification
- `npx wrangler deploy --dry-run`
- `curl https://satya-academy-website.syysatya.workers.dev/api/health`
