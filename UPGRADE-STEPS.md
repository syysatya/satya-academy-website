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
