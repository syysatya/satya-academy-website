# Cloudflare Backend Foundation (Recovery Branch)

Isolated backend code for a preview environment only. Not connected to the production website/forms.

## Components
- `schema.sql`: D1 tables for private trial intake, feedback, audit events.
- `worker.ts`: trial/feedback intake and admin API routes guarded by Cloudflare Access JWT verification plus email allow-list.
- Admin routes remain inaccessible unless Access configuration is supplied and JWT checks pass.

## Routes
- `GET /api/health`
- `POST /api/trials` (Turnstile)
- `POST /api/feedback` (Turnstile; submissions pending)
- `GET /api/admin/trials?status=&limit=` (Access protected)
- `PATCH /api/admin/trials/:id` (status only)
- `GET /api/admin/feedback?status=&limit=` (Access protected)
- `PATCH /api/admin/feedback/:id` (status only; approval requires publishing consent)

## Access configuration required
Set Worker environment variables in the preview environment:
- `ACCESS_TEAM_DOMAIN`: full Cloudflare Access team issuer URL, e.g. `https://YOURTEAM.cloudflareaccess.com`
- `ACCESS_AUD`: audience tag of the Access application protecting the preview admin API.
- `ADMIN_EMAILS`: comma-separated allow-listed email addresses.
- `TURNSTILE_SECRET`: configured as a secret for intake verification.

Configure Cloudflare Access to protect the admin/API preview hostname. The Worker independently validates JWT RS256 signature, issuer, audience, expiry, optional not-before, and email allow-list. Missing configuration/token fails closed. CORS is not authorization.

## Preview-only prerequisites
1. Use a disposable preview D1 database and test data only.
2. Configure D1 binding `DB`.
3. Configure Access application and allow-list.
4. Configure Turnstile preview keys.
5. Configure rate limits and body-size limits before exposing intake publicly.
6. Test invalid/expired/wrong-audience/forged JWTs and unauthorized requests.
7. Test consent-gated moderation, statuses, audit events, input errors and database failures.
8. Confirm the public feedback projection only returns explicitly approved and consented records; it is not implemented yet.
9. No live form wiring, deployment, DNS change, or production data access without explicit approval.

## API body fields
Trial: `parentName,email,phone,studentName,gradeLevel,subject,curriculum,preferredDateTime,timezone,goals,notes,consent:true,turnstileToken`.
Feedback: `name,role,course,rating,feedback,publishingConsent,turnstileToken`.

## Status
The admin routes are code foundation only and are **not runtime-tested**. This commit does not imply deployment readiness. Security review and preview testing are mandatory.
