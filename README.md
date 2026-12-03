# Satya Academy — Website

The official Satya Academy website is maintained in this repository.

## Production deployment

- **Production platform:** Cloudflare Workers
- **Worker URL:** https://satya-academy-website.syysatya.workers.dev
- **Custom domain:** https://satyaacademy.org
- **Production source branch:** `main`
- **Static website files:** `public/`
- **Root homepage:** `index.html` (kept synchronized with `public/index.html` as a fallback)

Cloudflare deployment and environment settings are managed in the Cloudflare dashboard. This repository does not currently contain a checked-in Wrangler configuration or GitHub Actions deployment workflow. Confirm the Cloudflare Git integration/build settings before assuming a push has reached production.

## Current homepage features

- Satya Academy branding and responsive navigation
- Daily motivation section backed by a 365-day library in `public/data/daily-motivation/`
- Mathematics course categories and interactive curriculum dialogs
- Tutor profile and founder portrait
- Student login and trial enquiry links
- Mathematics tools: Unit Circle, Fraction Calculator and Quadratic Solver
- Privacy and enquiry confirmation pages

## Tutor profile

Satyanarayana Yedla is an M.Sc. Mathematics educator with 15+ years of teaching experience, a former Assistant Professor, a Math Mentor at CodeYoung, and a Subject Matter Expert with 13 years of experience at Chegg.

## Deployment checklist

1. Review the changes on the feature branch and merge to `main`.
2. In Cloudflare, verify the production Worker is connected to the intended repository and branch.
3. Confirm the static asset directory points to `public/` and that all files under `public/data/` are included.
4. Wait for the Cloudflare deployment to finish.
5. Verify the homepage, daily motivation, profile image, course dialogs, Math Tools, enquiry form and student login on both the Worker URL and custom domain.
6. Test a mobile viewport and a desktop viewport, and check the browser console for JavaScript or asset errors.

## Legacy deployment files

Older Netlify configuration and package files are retained for reference only. They are not the current production deployment instructions. Do not publish secrets, API tokens or private environment values in this repository.
