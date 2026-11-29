# Trial Booking and Feedback Backend Recovery Audit

## Current main-branch workflow
- Trial booking: homepage form posts to the Netlify Forms workflow and redirects to `/thank-you.html`. Fields include parent/guardian name, email, phone, student name, grade/level, subject, curriculum, preferred date, preferred time window, time zone, notes, consent, and honeypot.
- Website feedback: homepage form posts to Netlify Forms and redirects to `/feedback-thank-you.html`. Fields include name, Student/Parent role, course, rating, feedback, optional publication consent, and honeypot.
- `netlify/functions/signup.js`: MeritHub learner-account creation candidate, but API payload/token assumptions explicitly marked VERIFY and not tested.
- `netlify.toml`: static publish directory is `public`; Netlify Functions directory is `netlify/functions`.
- No end-to-end runtime or real form submission verification was performed.

## Migration risks / missing pieces
1. Both front-end forms currently rely on Netlify Forms.
2. Trial-request storage, admin inbox/dashboard and notifications are not confirmed in main's code.
3. MeritHub user creation uses unverified API assumptions; do not activate or migrate without API verification.
4. Submission data includes personal contact information and information about students; protect access, retention and privacy.
5. Existing thank-you pages communicate that a request is not a confirmed appointment; preserve that distinction.

## Recommended Cloudflare architecture
- Worker routes for trial intake, feedback intake, public testimonial read and secure admin APIs.
- D1 database with separate tables for trial requests, feedback/testimonials and admin audit log.
- Trial request records should preserve all currently collected fields; consent should be recorded with timestamp.
- Feedback records start pending; public display requires explicit consent and admin approval.
- Validate lengths, email and field allow-lists; honeypot plus Turnstile; consider edge rate limiting.
- Secure admin authentication with verified sessions/identity and explicit allow-list; never rely on arbitrary request headers or user-submitted email as authorization.
- Public testimonial feed exposes only minimal approved records; no parent email, phone, student name unless separately consented and deliberately approved.
- Email notifications to the administrator should be implemented only after an email provider and secrets are configured.
- Preserve existing thank-you pages and messaging.
- MeritHub account creation should remain a separate later milestone after its API is verified; do not create accounts automatically as a side effect of form submission unless the workflow and consent are explicitly confirmed.

## Proposed D1 entities (outline)
- `trial_requests`: request ID, parent/guardian name, email, phone, student name, grade, subject, curriculum, preferred date/time, timezone, message, consent, submitted timestamp, status, admin notes.
- `feedback_submissions`: ID, display name, role, course, rating, feedback, publication consent, status, submitted timestamp, review metadata.
- `admin_audit_log`: actor, action, record type, record ID, timestamp, non-sensitive event details.

## Testing checklist
- Validate missing/invalid fields, length limits, consent and honeypot behavior.
- Turnstile and rate-limit tests.
- D1 persistence and duplicate/retry behavior.
- Admin authentication, role/allow-list, list/search/filter, status updates.
- Privacy check: admin data protected; public feed only approved and consented records.
- Error states, mobile form usability, accessible labels and success/failure messaging.
- Preview/staging only; no production deployment or DNS change.

## Status
Audit documented. No forms changed, no backend implemented, no submissions migrated, no external account created, no production changes made.
