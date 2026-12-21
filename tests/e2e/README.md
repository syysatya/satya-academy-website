# End-to-end checks (test site)

1. Once: `npm i -D @playwright/test && npx playwright install chromium`
2. Copy `tests/e2e/.env.example` to `tests/e2e/.env` and type the test passwords there (never in chat or GitHub).
3. Run: `npx playwright test -c tests/e2e`  — every page on desktop and phone size; failures save a screenshot.
4. See the report: `npx playwright show-report`
