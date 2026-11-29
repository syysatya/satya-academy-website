# Testimonial Recovery Audit — Cloudflare Adaptation

## Source reviewed
Audited the legacy `feat/dynamic-testimonials` branch and the current `main` homepage feedback form. This is an audit/recovery plan, not a migration or deployment.

## Existing main-branch state
- The homepage already contains a feedback form with name, role (Student/Parent), course, 1–5 rating, feedback text, optional publishing permission, and a honeypot field.
- The form currently posts to a Netlify Forms workflow and the feedback-thank-you page says submissions are reviewed before publishing.
- The site has a static testimonial/review section; the audit did not locate a live dynamic public-feed integration in main.
- The homepage's current form has no dynamic testimonial database or public-feed behavior confirmed.

## Legacy branch features worth recovering
- Private pending submissions, with explicit publication consent.
- Public feed limited to approved/published records with permission.
- Admin list, search, course/rating/status filters, statistics.
- Admin actions: approve, reject, unpublish, edit and delete.
- Public testimonials page and homepage/course-specific integration.

## Legacy implementation dependencies to replace
The candidate branch relies on Netlify Blobs, Netlify Functions, Netlify Identity, and Netlify deploy configuration. These are not copied into this Cloudflare recovery branch. Its endpoints and frontend are not compatible with a Cloudflare deployment as-is.

## Recommended Cloudflare architecture (not implemented yet)
1. Cloudflare Worker routes: feedback intake, public testimonials read, admin actions.
2. D1 schema for submissions and review/audit data.
3. Admin authentication: use a secure, verified identity/session mechanism; do not rely on client-supplied email or weak headers. Restrict to an explicit admin allow-list.
4. Intake: validate and normalize fields, length limits, honeypot and Turnstile verification; always create submissions as pending.
5. Publication: require explicit consent and admin approval. Public endpoint returns a minimal public projection only.
6. Admin interface: authenticated operations, confirmation before permanent deletion, no sensitive information exposed in public API.
7. Homepage integration: preserve the existing feedback form layout and consent wording; progressively connect to the Worker and handle failures without losing entered feedback.
8. Public testimonials page: accessible filtering and empty/loading/error states. Course-specific display only when matching approved testimonials exist.
9. Email notification is a later optional layer; no mail service or credentials assumed.

## Security and privacy cautions
- The legacy admin API trusts a Netlify-provided identity header in its runtime; this is not portable. Cloudflare implementation must independently verify authentication.
- Approval must fail if permission was not given.
- Never auto-publish or seed historic submissions as published.
- The legacy documentation specifically notes an AP Calculus BC testimonial that requires identity and publication-permission confirmation. It must not be migrated or published automatically.
- Rate limiting, anti-spam, request-origin strategy, and admin audit logging should be tested before deployment.

## Testing checklist
- Submit valid and invalid form entries; verify pending status and permission flag.
- Test spam honeypot and Turnstile failure.
- Public API exposes only approved, consented submissions and minimal fields.
- Admin auth: unauthorized requests denied; admin-only actions work.
- Permission-less approval rejected.
- Test approve, reject, edit, unpublish and delete.
- Verify public page filters, course matching, empty/loading/error behavior, mobile and accessibility.
- Verify no legacy Netlify endpoint references remain in the migrated workflow.
- Conduct preview/staging tests only; production deployment requires explicit approval.

## Status
Audit completed. Adaptation design recorded. No testimonial backend, form changes, production deployment, DNS change or main-branch modification made.
