# Satya Academy — Cloudflare Workers

This repository uses **Cloudflare Workers only** for the website and trial-enquiry API. Netlify deployment and Netlify Forms have been removed.

## Production
- Worker: `satya-academy-website`
- Worker URL: https://satya-academy-website.syysatya.workers.dev
- Custom domain: https://satyaacademy.org
- Production branch: `main`
- Static assets: `public/` (single source of truth for website HTML and static files)
- Worker entry: `cloudflare/worker.ts`
- Config: `wrangler.jsonc`
- D1 binding: `DB` (`satya-academy-db`)
- Static assets binding: `ASSETS`

## API
- `GET /api/health` — Worker liveness check; intentionally does not require Turnstile.
- `POST /api/trial` — validates Turnstile and enquiry fields, then stores trial requests in D1.
- Other `/api/*` routes return 404. Public feedback collection is not enabled.
- Non-API routes are served from Cloudflare static assets.

## One-time Cloudflare setup
1. Verify that the D1 database `satya-academy-db` exists and that the ID in `wrangler.jsonc` matches the database in the Cloudflare account.
2. Apply the D1 schema: `npx wrangler d1 execute satya-academy-db --remote --file=cloudflare/schema.sql`
3. Create a Cloudflare Turnstile widget for `satyaacademy.org` and `www.satyaacademy.org`.
4. Replace `REPLACE_WITH_TURNSTILE_SITE_KEY` in `public/index.html` with the widget's public site key.
5. Add the private Turnstile secret to the Worker: `npx wrangler secret put TURNSTILE_SECRET`. Never commit the secret.
6. Deploy from the repository root: `npx wrangler deploy`.

## Cloudflare Workers Builds
Configure the Git-connected **Workers Builds** project:
- Repository: `syysatya/satya-academy-website`
- Branch: `main`
- Root directory: `/`
- Build command: none
- Deploy command: `npx wrangler deploy`

## Verification
- `npx wrangler deploy --dry-run`
- `curl https://satya-academy-website.syysatya.workers.dev/api/health`
- Submit a test trial request and confirm it appears in D1 before announcing the form is live.

**Production prerequisites:** the D1 database/schema and both Turnstile keys must be configured before trial submissions can succeed. The health endpoint only verifies Worker liveness; it does not test D1 or Turnstile.
