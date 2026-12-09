# Adding the student platform — step by step

You do these once. Nothing changes on the live site until step 5.

## 1. Remove the duplicate files (GitHub website)
In the repository root, delete: `index.html`, `fraction-calculator.html`, `quadratic-solver.html`, `unit-circle.html`.
(The real copies are inside the `public` folder. Do not delete those.)
Choose "Create a new branch" when committing, e.g. `student-platform`, and keep using that same branch for the next steps.

## 2. Upload the new files
On the same branch, use **Add file → Upload files** and add these, keeping the folders:
- `wrangler.jsonc` (replaces the old one)
- `README.md`, `UPGRADE-STEPS.md`
- `cloudflare/worker.ts` (replaces), `cloudflare/platform.ts`, `cloudflare/migrations/0002_learning_platform.sql`
- `public/app.css`, `public/app.js`, `public/login.html`, `public/setup.html`, `public/teacher.html`, `public/portal.html`

## 3. Create the file storage bucket (Cloudflare dashboard)
Cloudflare → **R2 Object Storage** → **Create bucket** → name it exactly `satya-academy-files`.
(R2 may ask you to add a payment method. The free allowance of 10 GB is far more than a tutoring site needs.)

## 4. Create the new database tables (Cloudflare dashboard)
Cloudflare → **Storage & Databases → D1** → `satya-academy-db` → **Console**.
Paste the whole contents of `cloudflare/migrations/0002_learning_platform.sql` and run it. It only adds tables and can safely be run twice.

## 5. Set the one-time setup code and publish
1. Cloudflare → Workers & Pages → `satya-academy-website` → **Settings → Variables and Secrets** → add a **Secret** named `SETUP_TOKEN` with a long random value you invent.
2. On GitHub, open a pull request from your branch to `main`, check that Cloudflare's build passes, and merge.
3. Open `https://satyaacademy.org/setup`, enter your setup code, your name, a username and a strong password.
4. Go back to Cloudflare and **delete the `SETUP_TOKEN` secret**, then delete `public/setup.html` from the repo at your convenience.

## 6. Use it
- Log in at `https://satyaacademy.org/login` (you go straight to `/teacher`).
- **Students → Add a student**: give each child a username and temporary password. They choose their own password at first login.
- **Courses → New course**: add lessons (notes, a YouTube link, a PDF), add homework, tick "Visible to enrolled students", then enrol students.
- **Homework to mark**: read answers, give a score and feedback.
- Students log in at `/login` and land in `/portal`.

## Before you tell families
Update `public/privacy.html`: it still says form data is stored by Netlify, and it must now also say that student accounts, progress and homework are stored (in Cloudflare).

---

# Adding the practice question bank (like S&D Academy)

This adds `satyaacademy.org/practice`: exam-style questions by course → unit → topic, step-by-step explanations, written answers marked point by point by AI against your rubric, a free first unit for visitors, and progress tracking with a mistakes notebook. You do these steps once.

## 1. Create the new database tables (Cloudflare dashboard)
Cloudflare → **Storage & Databases → D1** → `satya-academy-db` → **Console**.
Paste the whole contents of `cloudflare/migrations/0003_practice.sql` and run it. It only adds new tables and can safely be run twice. Do this **before** merging the pull request.

## 2. Merge the pull request
On GitHub, open the pull request, wait for Cloudflare's build check to pass, and merge. The site updates by itself.

## 3. Switch on AI marking of written answers (optional, can be done later)
Without this, students still answer written questions and then see your marking points and model solution to check themselves.
1. Create an API key at https://console.anthropic.com (Settings → API keys). Add a small amount of credit and set a monthly spend limit there.
2. Cloudflare → Workers & Pages → `satya-academy-website` → **Settings → Variables and Secrets** → add a **Secret** named `ANTHROPIC_API_KEY` with the key.
3. Optional plain-text variables: `AI_DAILY_LIMIT` (markings per student per day, default 20) and `AI_MODEL` (default `claude-sonnet-5-5`).
The teacher dashboard's Practice tab shows "AI marking is on" once it works.

## 4. Add your first course
1. Log in → **Practice** tab → **New practice course** (e.g. AP Calculus AB).
2. **Upload spreadsheet**: download the template, fill one question per row, save as **CSV UTF-8**, upload, press **Import**. If any row has a problem, nothing is imported and the rows to fix are listed.
3. Or add questions one by one under **Units & questions** (with pictures, live maths preview, and a rubric editor for written questions).
4. Mark Unit 1 as **Free for everyone**, then tick **Show this course on the website**.
5. **Students & results**: give each paying student access (with an end date for monthly plans), and see their scores and written answers.

## Adding curriculum and student progress tracking

This extends the existing course and lesson records; it does not replace courses, homework, the practice bank, or student accounts.

1. In Cloudflare → Storage & Databases → D1 → `satya-academy-db` → Console, run the full contents of `cloudflare/migrations/0004_curriculum.sql` **once before merging the pull request**.
2. Merge the curriculum pull request after the Cloudflare build check passes.
3. In the teacher dashboard, open **Curriculum**. Choose a course, group lessons under unit/chapter names, add learning objectives and estimated time, and review student progress.
4. Students open **Curriculum** in their portal to see learning objectives, mark topics complete, self-assess confidence and write reflections. Teacher feedback appears alongside the topic.

The migration adds curriculum metadata to existing lessons and creates a separate student reflection table. Existing lesson completion, homework, courses, and practice data are preserved.

## Lessons and mastery quizzes (Khan Academy-style)

Each course lesson now has its own page at `/learn#/l/<lesson id>` with the lesson text, worked examples and a multiple-choice quiz.

1. Run `cloudflare/migrations/0005_lesson_quiz.sql` once in the D1 console (already done for satya-academy-db on 2026-12-06).
2. Write lesson text in **Courses → lesson → Lesson text**. Formatting: `## Heading`, `- bullet`, `**bold**`, maths in `$...$`, and boxes `:::key`, `:::example Title`, `:::solution`, `:::tip`, `:::warning`, each closed with `:::`.
3. Edit quiz questions in **Curriculum → course → Edit quiz** for each topic. Use **Preview** to see it as a student.
4. Mastery levels: Attempted (tried), Familiar (70%+), Proficient (100%), Mastered (100% twice). Scoring 70%+ also marks the topic complete. Teachers see quiz levels in the Curriculum progress report.

The AP Calculus AB Unit 1 lesson text and quizzes are kept in `content/ap-calculus-ab/` as a record.

### SAT Math course
The **SAT Math** course (5 units, 20 lessons, 119 mastery-quiz questions) was loaded straight into the live database on 2026-12-06, so nothing needs to be run. It follows the four Digital SAT domains (Algebra, Advanced Math, Problem-Solving and Data Analysis, Geometry and Trigonometry) plus an introduction to the test. It starts **hidden from students**: review it in **Courses → SAT Math**, then tick **Visible to enrolled students** and enrol students. The lesson text and quizzes are kept in `content/sat-math/` as a record.

### AP Precalculus course
The **AP Precalculus** course follows the College Board Course and Exam Description (including the clarifications effective Fall 2026): an exam overview plus all 58 topics in Units 1–4, each with a lesson and a mastery quiz (294 questions). Unit 4 is included for completeness; it is not assessed on the AP Exam. It was loaded straight into the live database on 2026-12-06 and starts **hidden from students**: review it in **Courses → AP Precalculus**, then tick **Visible to enrolled students**. The lesson text and quizzes are kept in `content/ap-precalculus/` as a record.

## Course builder, lesson editor, pictures and archiving

1. Run `cloudflare/migrations/0006_course_builder.sql` once in the D1 console (already done for satya-academy-db on 2026-12-06).
2. **Courses → a course → Content** shows units and topics. Drag ⠿ to reorder topics or units, use ⋮ for more actions, and click a topic name to open the lesson editor.
3. **Lesson editor**: formatting toolbar, live preview, Ctrl+S to save. Paste straight from ChatGPT: maths, headings, lists and tables are kept. Add pictures with the 🖼 button, by pasting a screenshot, or by dropping a file on the text box.
4. **Settings → Archive course** hides a course from students and keeps everything. Archived courses can be restored, or deleted permanently by typing the course name.

## Bulk quiz import from ChatGPT

- **One topic:** Curriculum or Courses → a topic → Edit quiz → **⇪ Bulk import from ChatGPT**. Copy the ready-made prompt into ChatGPT, paste its answer back, check the preview, then **Add to quiz** (or Replace) and **Save quiz**.
- **A whole unit:** Courses → a course → Content → **⇪ Bulk quiz import**. Choose the unit, copy the prompt, paste ChatGPT's answer. Each `Topic:` section is matched to a topic (you can change the match), then **Save quizzes**.
- Format: `Q1. question`, `A) … D) …`, `Answer: B`, `Explanation: …`; maths in `$...$`. A `*` after a choice also marks the answer. Up to 50 questions per topic.

---

# Writing maths
Put maths between dollar signs, e.g. `$\lim_{x \to 2} \frac{x^2-4}{x-2}$`. It is drawn with KaTeX on the page.

---

# Class schedule from Google Calendar

Students see **Upcoming, Completed, Cancelled and Expired (missed)** classes on their dashboard and on a new **Classes** page, taken from your Google Calendar. You keep scheduling in Google Calendar exactly as before.

How each class gets its status:
- **Upcoming**: the class hasn't started yet.
- **Completed**: the class time has passed (you can also tick **Present** to confirm).
- **Cancelled**: you deleted that class in Google Calendar ("This event" only), its title contains "cancelled", or you clicked **Cancelled** in the Classes tab.
- **Expired**: you clicked **No-show** for that student in the Classes tab.
- A class you drag to another time shows "moved from …".

## 1. Create the new tables (before merging)
Cloudflare → **Storage & Databases → D1** → `satya-academy-db` → **Console**: paste `cloudflare/migrations/0007_classes.sql` and run it. It only adds tables and can safely be run twice.

## 2. Merge the pull request

## 3. Connect Google Calendar (once, about 5 minutes)
Teacher dashboard → **Classes** tab → **Create sync key & script**, then follow the steps shown there (paste the script into script.google.com, paste the manifest, add the **Google Calendar API** under **Services +**, run `setup`, allow read-only calendar access).

## 4. Link calendars to students
Still on the **Classes** tab: each Google calendar appears in the list. Click **Link <name>** next to a suggestion, or **Change** to tick the students (several students for a group class). Calendars you don't link (Codeyoung, personal, Preply) are never read. Classes appear within 15 minutes.

## Day to day
- After a class a student missed, click **No-show** next to it in the Classes tab.
- To cancel one class, delete just that occurrence in Google Calendar.

# Students can ask to change a class time (teacher approves)

On the **Classes** page, each upcoming one-on-one class has an **Edit** button. The student sees free one-hour times
in their own time zone and picks one. Nothing changes until you approve it in the teacher dashboard → **Classes** →
**Class change requests**. After you approve, the Google script moves that one class (not the weekly series) in
Google Calendar on its next run (within about 15 minutes) and Google emails the new time to anyone invited to the event.

Rules: no changes within 24 hours of the class; new times only within the next 14 days; new times start on the hour
in US time (:30 in India) and must fall inside your **teaching hours** and be free in every calendar ticked
"I'm busy during this calendar's events" (Codeyoung, Preply and personal count too; holidays and birthdays don't).
Group classes (a calendar linked to several students) can't be changed by students. Changes are unlimited; the
teacher dashboard and the student's page show how many were asked this month.

## 1. Database (before merging)
D1 console: run `cloudflare/migrations/0009_class_reschedule.sql` once. (Already applied to satya-academy-db.)

## 2. Merge the pull request

## 3. Update the Google script (about 3 minutes)
Teacher dashboard → **Classes** → **Create a new sync key & script**. In your existing script.google.com project,
replace `Code.gs` with the new script and `appsscript.json` with the new manifest, Save, choose **setup** → **Run**,
and allow access. Google asks again because the script may now move events (only ones you approved).

## 4. Set your teaching hours
**Classes** → **Class change requests** → **Teaching hours**, e.g. `05:30-09:30, 18:30-22:30` for each day.

---

# Adding study rooms to Math Tools (room codes)

Students and the teacher can start a room in a Math Tools page and share a code; everyone who joins sees the tool of
the person in control change live. First tools: Graphing Calculator and Slope Fields. Join box on `/tools/`.

## 1. Create the new database tables (before merging)
Cloudflare → **Storage & Databases → D1** → `satya-academy-db` → **Console**.
Paste the whole contents of `cloudflare/migrations/0012_tool_rooms.sql` and run it. It only adds new tables and can safely be run twice.

## 2. Merge the pull request
The live rooms use Cloudflare **Durable Objects** (SQLite type, included in the free Workers plan). Cloudflare sets them up
by itself when the site deploys; there is nothing to create in the dashboard.

## 3. Try it
Open the Graphing Calculator logged in as the teacher, press **Start a room**, then on your phone log in as a student,
go to `/tools/` and type the code.
