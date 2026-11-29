# Admin UI Preview Guide

The static interface is `admin-preview.html`. It is not linked from the public site and is not deployed.

## Features
- Connect to a configured preview Worker using a short-lived Cloudflare Access JWT supplied manually.
- View trial requests and filter by status.
- Change trial enquiry status.
- View feedback and filter by status.
- Moderate feedback (approval is blocked in the interface if publishing consent is absent; Worker also enforces this).
- Token is held in page memory/input only; no localStorage persistence.

## Limitations / safety
- This is a prototype, not production-ready admin software.
- Requires the preview Worker API and D1 to be configured first.
- Worker authentication and routes require runtime security testing.
- Do not use production records or a production API URL.
- Do not deploy or link this UI publicly until review.
- Pagination, advanced search, delete/unpublish, edit-public-copy, and audit viewer are not yet implemented.
- The UI loads trial and feedback datasets in parallel; API currently limits results.
