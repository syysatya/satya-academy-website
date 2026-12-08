# Satya Academy — Cloudflare Workers

This repository uses **Cloudflare Workers only** for the website, the enquiry API and the student learning platform.

## Where things live
| What | Where |
|---|---|
| Public website pages | `public/` (this is the ONLY place to edit pages) |
| Math tools (menu + pages) | `public/data/math-tools.json` (the list), `public/tools/<subject>/` (the pages), `public/tools.js` (builds the menu). See `docs/ADDING-A-MATH-TOOL.md` |
| Graphing engine (Satya Graph) | `public/tools/lib/satya-graph.js` + `.css`. See `docs/SATYA-GRAPH.md`. Tests: `node --test tests/*.test.mjs` |
| Student login / teacher dashboard / student portal | `public/login.html`, `public/teacher.html`, `public/portal.html` |
| Course builder & lesson editor (teacher) | `public/teacher-builder.js`, `cloudflare/builder.ts`, lesson text renderer `public/markdown.js` |
| Lessons & topic quizzes (Khan Academy-style) | `public/learn.html` (lesson page + mastery quiz), `cloudflare/learn.ts` (API), `content/` (lesson text and quiz questions kept in Git: `content/ap-calculus-ab/`, `content/sat-math/`, `content/ap-precalculus/`) |
| Class schedule from Google Calendar | `cloudflare/classes.ts` (sync API, statuses), `public/teacher-classes.js` (teacher Classes tab + the Google Apps Script), Classes page in `public/portal.html`, tables in `cloudflare/migrations/0007_classes.sql` |
| Students changing a class time | `cloudflare/reschedule.ts` (requests, approval, sync script moves), `cloudflare/reschedule-slots.ts` (free-time rules, tested in `tests/reschedule-slots.test.mjs`), tables in `cloudflare/migrations/0009_class_reschedule.sql` |
| Practice question bank | `public/practice.html` (students and visitors), `public/teacher-practice.js` (teacher's Practice tab), `public/practice-template.csv` (spreadsheet template) |
| Question bank (one bank for lesson quizzes, Practice and the quiz builder; being built) | tables in `cloudflare/migrations/0010_question_bank.sql` (`bank_skills`, `bank_questions`, `bank_question_stats`, `bank_answers`), tested in `tests/question-bank-migration.test.mjs`. Lesson quizzes and Practice still read their old tables until a later step switches them over |
| Question bank tab (teacher dashboard: coverage, browse, add/edit with preview, versions, retire, spreadsheet import) | `public/teacher-bank.js`, API in `cloudflare/bank.ts` (`/api/admin/bank/*`, teacher only), rules in `cloudflare/bank-rules.ts`, template `public/question-bank-template.csv`. Tested in `tests/bank-rules.test.mjs` and `tests/bank-api.test.mjs` (scratch SQLite via `tests/helpers/`) |
| Question flags (students flag a question in a lesson quiz or Practice with a reason and short note; teacher reviews them under Question bank → Flags) | `public/flag.js` (button and form), `cloudflare/flags.ts` (`POST /api/flags`, logged in; teacher routes `/api/admin/bank/flags*`), table in `cloudflare/migrations/0011_question_flags.sql`, tested in `tests/question-flags.test.mjs` |
| Shared page styles and helpers | `public/app.css`, `public/app.js` |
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
- `/api/files/<id>` — file download, only for the teacher or students who may see that file

## Security notes
- Practice answers are checked on the server; correct answers are never sent to the browser before the student answers. Locked units are refused by the server, not just hidden.
- AI marking (secret `ANTHROPIC_API_KEY`) is limited per student per day (`AI_DAILY_LIMIT`, default 20), never awards more than the rubric allows, and treats the student's answer as data, not instructions.
- Passwords are stored as PBKDF2-SHA256 hashes with a random salt, never as plain text.
- Login sessions last 7 days, use an HttpOnly cookie, and are cleared when a password is reset or a student is switched off.
- 6 wrong passwords for one username (or 30 from one network) locks logins for 15 minutes.
- Uploads accept only PDF, PNG, JPG and WEBP up to 25 MB. Students can only open files from their own courses and their own submissions.

## One-time Cloudflare setup (enquiry form)
1. Verify that D1 database `satya-academy-db` exists and the ID in `wrangler.jsonc` matches.
2. Apply `cloudflare/schema.sql` once: `npx wrangler d1 execute satya-academy-db --remote --file=cloudflare/schema.sql`
3. Create a Cloudflare Turnstile widget for `satyaacademy.org` and `www.satyaacademy.org`, put its public site key in `public/index.html`, and add the secret: `npx wrangler secret put TURNSTILE_SECRET`.

## Verification
- `npx wrangler deploy --dry-run`
- `curl https://satya-academy-website.syysatya.workers.dev/api/health`
