# Satya Academy — Cloudflare Workers

This repository uses **Cloudflare Workers only** for the website, the enquiry API and the student learning platform.

## Where things live
| What | Where |
|---|---|
| Public website pages | `public/` (this is the ONLY place to edit pages) |
| Math tools (menu + pages) | `public/data/math-tools.json` (the list), `public/tools/<subject>/` (the pages), `public/tools.js` (builds the menu). See `docs/ADDING-A-MATH-TOOL.md` |
| Student login / teacher dashboard / student portal | `public/login.html`, `public/teacher.html`, `public/portal.html` |
| Shared page styles and helpers | `public/app.css`, `public/app.js` |
| Server code (API) | `cloudflare/worker.ts` (trial form, feedback) and `cloudflare/platform.ts` (login, courses, homework, files) |
| Database tables | `cloudflare/schema.sql` (enquiries, feedback) and `cloudflare/migrations/0002_learning_platform.sql` (students, courses, homework) |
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
- `/setup` — one-time creation of the teacher account (see `UPGRADE-STEPS.md`)

## API
- `GET /api/health`, `POST /api/trial`, `POST /api/feedback` — unchanged
- `/api/auth/*` — login, logout, change password, one-time setup
- `/api/admin/*` — teacher only
- `/api/student/*` — enrolled students only
- `/api/files/<id>` — file download, only for the teacher or students who may see that file

## Security notes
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
