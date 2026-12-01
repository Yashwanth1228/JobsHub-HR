# Production readiness — pending

Do not enable public indexing, enquiries or comments until explicitly approved after staging acceptance.

Phase 6C local implementation and manual acceptance are complete: the user confirmed all ten local production-build checks covering the main pages, responsive layouts, navigation, images, blog and category interactions, maps, WhatsApp, keyboard navigation and form display. This does not establish production readiness or full accessibility compliance. **Phase 7A — Hosting Infrastructure Verification** is the next phase; the following staging and production requirements remain open.

1. Confirm Hostinger supports the actual Next.js server, runtime, TLS, resource limits, environment separation and trusted proxy headers. Configure proportionate edge abuse controls without relying on spoofable client IP headers.
2. Verify isolated WordPress plugin versions, dedicated capability separation, secure application passwords, InnoDB indexes, database rollback and hooks. Test actual timeouts, invalid credentials, write and limiter failures, simultaneous retries, interrupted transactions and expiry without affecting real records.
3. Confirm approved recipients, sender, mail transport, actual inbox delivery, failed notification monitoring and administrator recovery. `accepted` means mailer acceptance, not delivery. Do not claim exactly-once email.
4. Obtain approved privacy notice, consent, retention, access and deletion procedures; verify logs and backups do not expose PII. Test backup restoration and incident ownership.
5. Inspect CSP report-only violations against real pages and Google Maps, WordPress media and fonts; validate and approve an enforced policy. Enable HSTS only after HTTPS has been verified, without preload or `includeSubDomains` unless separately reviewed.
6. Complete SEO URL, legal, tag and feed inventory; choose `/home-page/` canonical behavior; verify public media paths, Search Console, analytics, populated sitemap and redirects. Preserve rollback and the live WordPress site during migration.
7. Run all automated tests and an isolated end-to-end staging acceptance with synthetic identities and a controlled mail sink. Record results and obtain approval before enabling anything.
8. On the selected host, test desktop and mobile performance with browser tooling, actual image optimization and media routing, maps, keyboard and assistive technology, form feedback and reduced motion. Record LCP and CLS under repeatable conditions; assess INP using real interaction data when approved. See `PERFORMANCE_REVIEW.md`.

If an incident occurs, disable the public feature flag, preserve records and logs without PII disclosure, investigate before retries, revoke compromised credentials and roll back application or DNS only under the approved deployment plan. Do not delete enquiry or comment records as a rollback shortcut.
