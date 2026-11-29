# Cloudflare Backend Foundation (Recovery Branch)

Isolated backend code for a preview environment only. Not connected to the production website/forms.

## Components
- `schema.sql`: D1 tables for private trial intake, feedback, audit events and hashed-key rate-limit counters.
- `worker.ts`: trial/feedback intake and admin API routes guarded by Cloudflare Access JWT verification plus email allow-list.
- Admin routes remain inaccessible unless Access configuration is supplied and JWT checks pass.

## Routes
- `GET /api/health`
- `POST /api/trials` (Turnstile)
- `POST /api/feedback` (Turnstile; submissions pending)
- `GET /api/admin/trials?status=&limit=` (Access protected)
- `PATCH /api/admin/trials/:id` (status only)
- `GET /api/admin/feedback?status=&limit=` (Access protected)\n- `GET /api/admin/audit?limit=` (Access protected, read-only audit view)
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
5. Apply the updated schema including `intake_rate_limits`.\n6. Intake requests are limited to 8 per hashed-IP per 15-minute window and bounded by request size.\n7. Configure Cloudflare platform-level rate limits as a second layer before exposing intake publicly.
8. Test invalid/expired/wrong-audience/forged JWTs and unauthorized requests.
9. Test consent-gated moderation, statuses, audit events, input errors and database failures.
10. Confirm the public feedback projection only returns explicitly approved and consented records; it is not implemented yet.
11. No live form wiring, deployment, DNS change, or production data access without explicit approval.

## API body fields
Trial: `parentName,email,phone,studentName,gradeLevel,subject,curriculum,preferredDateTime,timezone,goals,notes,consent:true,turnstileToken`.
Feedback: `name,role,course,rating,feedback,publishingConsent,turnstileToken`.

## Status
The admin routes are code foundation only and are **not runtime-tested**. This commit does not imply deployment readiness. Security review and preview testing are mandatory.
