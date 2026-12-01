# Local WordPress comment acceptance plan

## Phase 5 manual browser acceptance

The user confirmed nine local browser checks: approved comments display; the form submits and shows correct feedback; a new comment appears pending in WordPress and remains private; approving and trashing it changes public visibility after cache refresh; required-field validation works; and article design remains unchanged. Phase 5 is locally verified, not production-ready. Trusted-proxy and edge protection, transaction recovery and WordPress hook compatibility, privacy, retention, monitoring, and outstanding failure testing remain required before production enablement.

## Phase 5C.2 local Next.js bridge test

`POST /api/comments` and the form are enabled only when `NODE_ENV=development`, `COMMENTS_LOCAL_TEST=true`, the article source is exactly `https://jobshubhr-test.local/wp-json/wp/v2`, the write origin is exactly `https://jobshubhr-test.local`, credentials are present, and the configured frontend origin is a loopback HTTP origin with a port. Only slug `local-comment-phase5b-test` and verified local post ID `990000001` are accepted. Default and production submission stay disabled. The bridge now returns `received` rather than claiming pending moderation for spam or already-moderated replays; this required a small local plugin update and regenerated ZIP.

For an isolated PowerShell session, run from the repository root (the existing Git-ignored JSON credential file is never printed):

```powershell
$secret = Get-Content -Raw .env.local.comment-test | ConvertFrom-Json
$env:COMMENTS_WP_USER = $secret.user
$env:COMMENTS_WP_APP_PASSWORD = $secret.password
$env:COMMENTS_LOCAL_TEST = 'true'
$env:COMMENTS_ALLOWED_ORIGIN = 'http://127.0.0.1:3114'
$env:COMMENTS_WORDPRESS_ORIGIN = 'https://jobshubhr-test.local'
$env:WORDPRESS_API_BASE_URL = 'https://jobshubhr-test.local/wp-json/wp/v2'
$env:NODE_OPTIONS = '--use-system-ca'
npm run dev -- --hostname 127.0.0.1 --port 3114
```

Open `http://127.0.0.1:3114/local-comment-phase5b-test`, submit synthetic example.com details, and inspect the local WordPress Comments dashboard. Approve, then trash a test comment and check the article after each 300-second comment-cache refresh. Stop the isolated server afterward; the environment changes belong only to that PowerShell process. Do not use production details or addresses.

Actual loopback HTTP tests returned 201 and 200 for concurrent identical submissions, 409 for a changed payload with the same key, 422 for missing or invalid fields and a different slug, and 429 with `Retry-After` for the email limit. Direct local bridge traffic also reached the global limit and received 429 with `Retry-After`. The synthetic Next submission was verified in local native storage as pending and unattributed. Synthetic comment limiter buckets were cleared without touching enquiry buckets. Browser submission, dashboard moderation and the full cache-refresh interval remain unverified. Interrupted transactions and live upstream outage tests remain outstanding; upstream failures and a closed post are covered by isolated automated mocks. Existing enquiry tests passed, but no new enquiry was submitted in this phase.

## Phase 5C.1 local bridge, 2026-11-27

The plugin supplies authenticated `POST /wp-json/jobshubhr/v1/comments` guarded by `submit_jobshubhr_comments`. LocalWP has a dedicated non-administrator service identity with that capability and no enquiry capability. The endpoint accepts JSON `post`, `name`, `email`, `website` and `comment`, plus a UUID v4 `Idempotency-Key`. It checks the post and discussion restrictions and calls native `wp_new_comment`, retaining spam decisions while forcing other comments into moderation. The native comment remains unattributed (`user_id=0`).

The bridge shares the existing limiter table, using HMAC-hashed `comment:` buckets separate from enquiries. Defaults are 60 global and 5 per normalized email per hour; `JOBSHUBHR_COMMENT_GLOBAL_LIMIT`, `JOBSHUBHR_COMMENT_EMAIL_LIMIT` and `JOBSHUBHR_LIMIT_WINDOW` configure them. Invalid and replay traffic consumes capacity; 429 includes `Retry-After`. No proxy headers are trusted. The new `jobshubhr_comment_keys` table stores HMAC request and payload hashes and native comment IDs. Its primary key and the native InnoDB comments table are written in one transaction; replay uses a locking read. Both tables must be InnoDB or the bridge fails closed. Keep key metadata for at least the full retry horizon; a privacy and retention policy is still needed.

On the isolated LocalWP site, direct HTTPS tests returned 401 without authentication; 201 plus 200 for concurrent identical requests; 409 for changed payload with the same key; 422 for invalid input, a missing post, and a separate synthetic closed post; and 429 for the per-email limit. Pending bridge comments were absent from public REST results, which still contained two existing approved comments. The local database showed the idempotency primary key, pending comments with `user_id=0`, and nine preserved enquiry records. The comment identity received 403 from the enquiry limiter, while the existing enquiry identity received 200. These are local endpoint tests, not browser or production acceptance. The synthetic closed post is `990000002`.

The Next.js form and `/api/comments` remain disabled. Global-limit saturation, interrupted database transactions, moderation-dashboard operations, cache refresh, and real email delivery were not verified in this phase. Before production, review transaction behavior with the actual database engine and installed WordPress hooks, moderation notification side effects, rate limiting at a trusted edge, privacy/retention, observability and credentials. In particular, WordPress hooks can have external side effects before a database commit and third-party hooks may affect transaction guarantees; no exactly-once notification guarantee is claimed.

## Phase 5C progress, 2026-11-27

The synthetic local article endpoint was reachable over HTTPS using Node's system certificate trust. Comment input validation now also rejects email header injection and credential-bearing, newline-containing or excessively long website URLs. This does not enable submission: the authenticated bridge, separate durable comment rate limits and atomic idempotency, local integration and moderation tests remain outstanding. The form and public POST endpoint remain disabled. No plugin was installed or synchronized during this work.

## Phase 5B inspection, 2026-11-27

Created synthetic LocalWP post `local-comment-phase5b-test` (local post ID `990000001`) with approved and pending comments, one approved nested reply, and spam. No local discussion settings were changed. The unauthenticated local REST listing returned only the two approved entries and retained the reply's parent relationship; a local anonymous REST submission returned HTTP 401 `rest_comment_login_required`. A direct call to the Next.js read helper returned the two approved entries. No live post or comment was modified.

Submission remains disabled. A secure native submission adapter still needs local testing, independently namespaced durable rate limits, atomic duplicate protection, enforced moderation, and browser/HTTP verification. The existing enquiry limiter cannot simply be reused as-is: its scopes share global enquiry capacity. The local test post and its synthetic comments remain available for the next phase. Normal `WORDPRESS_API_BASE_URL` has not been changed.

Comment submission is disabled. The live site must not receive test comments. Create one synthetic post in the isolated LocalWP site only when authorized for the next test phase; do not use a production post ID or import production content. Use an isolated Next.js process with `WORDPRESS_API_BASE_URL` set to the local HTTPS `/wp-json/wp/v2` endpoint and Node system certificate trust, retaining the normal environment configuration unchanged.

Record the synthetic post ID and set its discussion status locally. Create approved and pending comments and replies through the local admin; verify only approved comments appear, including on multiple pages. Check closed status, unavailable API, sanitization, and that no email/IP is exposed. Confirm actual local anonymous submission permissions and moderation behavior separately; do not enable the disabled API merely to test it.

Before write integration, agree required fields, moderation, privacy, spam prevention, durable request and replay limits, notification behavior, cache invalidation after moderation, and safe authorization. Test locally with synthetic data, rate-limit failures and controlled cleanup before staging or production approval.
# Phase 6B security notes

Authenticated comment bridge requests reject redirects. Production comment submission remains disabled. Review WordPress hook side effects, transaction interruption, independent edge abuse controls, privacy and retention before enabling a production implementation; see `SECURITY_REVIEW.md`.
