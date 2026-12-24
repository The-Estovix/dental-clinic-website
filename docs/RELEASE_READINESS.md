# Release readiness and owner acceptance

Development stays on `develop`; merge to `main` and deploy only after all agreed development checks and explicit production approval. Always use merge commits, never squash.

## Development gates

- [ ] All Phase 4, 5 and 6 development PRs have passed GitHub Actions and merged to `develop` in order.
- [ ] Formatting, lint, TypeScript, unit tests, database/RLS tests, Playwright, production build, release configuration tests and dependency audit pass.
- [ ] Review [SECURITY_CHECKLIST.md](SECURITY_CHECKLIST.md), migration order and the rollback plan.
- [ ] Verify the final development tree with appropriate desktop and mobile browsers.
- [ ] Record final development CI links in [PROJECT_PHASES.md](PROJECT_PHASES.md).

## Owner input (Phases 1F, 2, 3, 4R, 6)

- [ ] Actual clinic contact, address, opening hours, map links, treatments, doctor and staff details.
- [ ] Approved logos, photos and hero video, with permission for publication and acceptable file sizes.
- [ ] Actual testimonials with publication permission; no invented reviews.
- [ ] Owner approval of the design and content; record date and approver.
- [ ] Clinic-approved consent text and privacy notice, data retention and authorized dashboard users.

## Hosted staging (Phases 2, 7C)

- [ ] Owner-controlled Vercel account and separate staging Supabase project; avoid preview writes to the production database.
- [ ] Hosted HTTPS preview URL and matching publishable/server-only key configuration; run the offline release check.
- [ ] Apply all migrations in order; check backups, sign-up disabled, RLS and admin account.
- [ ] Replace seed placeholders; validate actual media, page content and public navigation, noindex, appointment/enquiry, status, realtime updates and password reset email with SMTP.
- [ ] Run Lighthouse on actual media and check console errors, accessibility and real phone layout.
- [ ] Owner accepts the staging preview and approves production.

## Production, SEO and handover (Phases 7C, 8C, 7D)

- [ ] Confirm production domain/DNS, isolated production database, environment variables and backup.
- [ ] Only after explicit approval, merge `develop` to `main` using a normal merge commit; run the production deployment and smoke tests in [DEPLOYMENT.md](DEPLOYMENT.md).
- [ ] Keep indexing disabled until clinic content and consent are approved; then verify canonical links, robots.txt, sitemap and Dentist structured data on the real HTTPS domain.
- [ ] Connect the owner's Google Search Console and branch Business Profiles; submit the verified sitemap, confirm indexing and review Core Web Vitals. Choose analytics only with owner approval and appropriate privacy/consent handling.
- [ ] Complete [OWNER_HANDOVER.md](OWNER_HANDOVER.md), train the authorized clinic team, agree on support/rollback contacts and record launch approval.

Offline release verification does not prove the keys are authentic, the database is reachable or the hosted deployment works. The local placeholder Lighthouse SEO score is intentionally low because indexing is disabled; it is not the live SEO result.
