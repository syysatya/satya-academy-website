# Cloudflare Admin Dashboard — Security & Implementation Plan

## Scope
Preview-only planning for a private Satya Academy admin dashboard to review trial enquiries and feedback. This document does not authorize deployment, DNS changes, production data access, or frontend wiring.

## Authentication recommendation
Use **Cloudflare Access** in front of the admin UI and admin API, with a restrictive allow-list for the owner's verified email address(es). Do not implement homemade password authentication or rely on CORS as authorization.

The Worker must independently validate the Cloudflare Access JWT on every `/api/admin/*` request:
- Verify signature using the Access JWKS for the configured team domain.
- Validate issuer, audience (Access application AUD), expiry and not-before.
- Extract verified email/subject; compare against an explicit allow-list.
- Reject missing/invalid tokens before any database read/write.
- Keep Access application audience/domain configuration in environment bindings; never hardcode secrets.
- Do not trust forwarded email headers without cryptographic JWT validation.

## Dashboard features (incremental)
1. **Trial requests**
   - List and paginate private requests.
   - View details.
   - Status transitions: pending, contacted, scheduled, completed, closed.
   - Add internal notes only after separate schema review.
2. **Feedback moderation**
   - List pending/approved/rejected submissions.
   - Review publishing consent.
   - Edit public-safe copy, approve, reject, unpublish, or delete.
   - Public feed must expose only explicitly approved submissions with consent.
3. **Audit trail**
   - Record actor, action, entity type/id, timestamp.
   - Avoid storing full payloads or sensitive data in audit events.
4. **Data controls**
   - Admin API responses: no-store.
   - Pagination and bounded result sizes.
   - Validate IDs and fields; prepared SQL only.
   - Rate-limit administrative endpoints.
   - Protect against CSRF where cookie-based auth is used (Access token validation alone does not remove the need to assess CSRF).
   - No private submissions in public endpoints, logs, analytics, or error messages.

## Suggested endpoints (admin-only)
- GET /api/admin/trials?status=&cursor=
- PATCH /api/admin/trials/:id (status only initially)
- GET /api/admin/feedback?status=&cursor=
- PATCH /api/admin/feedback/:id (status and approved public copy; enforce publishing consent)
- DELETE /api/admin/feedback/:id (only after explicit confirmation)
- GET /api/admin/audit?cursor=

## Public feedback projection
A separate public endpoint may return only approved records with publishing_consent=1 and a carefully selected set of fields (name or approved display name, course, rating, public feedback). Never expose pending submissions, email, phone, student names, or internal notes.

## Implementation gates
- [ ] Access application configured on a preview host and allow-list verified.
- [ ] Worker JWT validation tested against valid, expired, wrong-audience, and forged tokens.
- [ ] Unauthorized requests receive 401/403 before DB access.
- [ ] Pagination, payload limits, input validation, rate limits and no-store headers tested.
- [ ] Audit events tested.
- [ ] Feedback consent and unpublish behavior tested.
- [ ] Staging D1 only; disposable test records only.
- [ ] No production forms or production DNS touched.
- [ ] Security review before any deployment or public exposure.

## Current state
Admin routes in `cloudflare/worker.ts` remain disabled (501). No admin dashboard is deployed. This is a design plan, not a completed authentication implementation.
