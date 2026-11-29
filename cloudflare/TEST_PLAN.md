# Cloudflare API Test Plan (Preview Only)

## Safety gate
Use a dedicated preview Worker and disposable D1 database. No production data, production form wiring, DNS changes, or deployment to the live site.

## Automated/manual checks

### Health
- GET /api/health -> 200 JSON, no sensitive data.
- Verify no cache of API response.

### Trial intake
- Missing required fields -> 400.
- Invalid email -> 400.
- Consent false or missing -> 400.
- Honeypot filled -> generic success response; no database row.
- Missing Turnstile token / missing secret -> fail closed.
- Invalid Turnstile token -> fail closed.
- Valid token and valid fields -> 201; exactly one pending row.
- Verify sensitive fields are not returned in response.
- Verify malformed JSON -> safe error (no stack trace).

### Feedback intake
- Missing fields -> 400.
- Rating below 1, above 5, or non-integer -> 400.
- Honeypot filled -> generic success; no row.
- Turnstile failure -> fail closed.
- Valid submission -> 201 and status pending.
- Publishing consent false -> stored as false.
- Confirm no feedback is exposed publicly by this Worker.

### Origin and method handling
- Origin outside the allowed domain -> 403.
- Allowed origins -> CORS response only for exact configured origins.
- OPTIONS preflight -> 204.
- Unknown route -> 404.
- Admin routes -> 401 without valid Access JWT.\n- GET /api/admin/audit -> Access-protected audit entries only.

### Request hardening and rate limits\n- Intake routes reject non-JSON content types.\n- Oversized trial JSON (>12 KB) and feedback JSON (>10 KB) rejected.\n- Invalid JSON and JSON arrays/scalars rejected safely.\n- Trial and feedback intake throttled at 8 requests per hashed-IP 15-minute window.\n- Rate-limit table stores a SHA-256 hash, not raw IP.\n- Rate-limit threshold returns 429; verify no successful intake row is added.\n- Verify limit keys are route-specific and window-specific.\n- Admin PATCH bodies reject oversized and malformed JSON.\n\n### Database and privacy
- SQL schema including `intake_rate_limits` can be applied to a disposable D1 database.
- Confirm indexes and status defaults.
- Confirm database failure returns generic 500.
- Confirm logs contain no full form payloads or secrets.

## Launch blockers
- Verified admin authentication/authorization.
- Rate limiting configured.
- Turnstile configured for preview and verified.
- Test suite and preview results recorded.
- Admin review, edit, publish/unpublish, and deletion workflow implemented.
- Public feedback endpoint returns only consented, approved entries.
- Form integration and user-facing success/error states tested.
- Email notifications and MeritHub integration separately verified.
- Explicit owner approval before live deployment.
