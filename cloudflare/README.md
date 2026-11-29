# Cloudflare Backend Foundation (Recovery Branch)

This is an isolated backend foundation. It is **not connected to the production site or its forms**.

## Components
- `schema.sql`: D1 tables for private trial intake, feedback, and audit events.
- `worker.ts`: minimal Worker API for trial and feedback intake, with strict origin handling and Turnstile verification.
- Admin endpoints remain disabled until authentication and authorization are implemented.

## Routes
- `GET /api/health`: health check.
- `POST /api/trials`: intake. Requires fields and consent, plus Turnstile token.
- `POST /api/feedback`: intake. Stores submissions as pending, plus Turnstile token.
- `/api/admin/*`: returns 501 until verified auth is built.

## Configuration / deployment prerequisites
1. Create a separate preview D1 database; never use production data for early tests.
2. Bind it as `DB`.
3. Set `TURNSTILE_SECRET` as a secret; configure a separate preview Turnstile site key.
4. Set up rate limiting (e.g. Cloudflare rate limiting rules) before public exposure.
5. Test all routes in preview, including invalid inputs, spam, CORS and database errors.
6. Build secure admin authentication (verified identity, allow-list, CSRF/session handling as appropriate) before admin endpoints.
7. Keep public testimonial reads restricted to explicitly approved submissions with consent; no private data fields in the public projection.
8. Do not connect website forms or deploy until approved.

## API body field names
Trial: `parentName,email,phone,studentName,gradeLevel,subject,curriculum,preferredDateTime,timezone,goals,notes,consent:true,turnstileToken`.
Feedback: `name,role,course,rating,feedback,publishingConsent,turnstileToken`.

The code fails closed if Turnstile is not configured or verification is unsuccessful.
