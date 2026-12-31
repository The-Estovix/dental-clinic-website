# Dental clinic website — remaining work and AI handover

Last verified: 2026-12-31 (IST)

Repository: [The-Estovix/dental-clinic-website](https://github.com/The-Estovix/dental-clinic-website)

This document is the continuation brief for another developer or coding assistant. It records the remaining development and production-readiness work, not a claim that the live website is ready. Read the current repository and PRs before implementing anything; the repository may have moved since this snapshot.

## 1. Non-negotiable workflow

- **Development branch: `develop`. Production branch: `main`. Do not merge to `main`, deploy production, enable public indexing, or alter production data without Akhil's explicit approval.**
- Create a separate feature branch and PR for each implementation phase. Independent phases may be developed and have CI run in parallel. Merge into `develop` only in the dependency order below, after both required checks pass on the current PR head. Use a regular GitHub merge commit (`--merge`); **never squash and merge**. Do not force-push shared branches or bypass failing checks.
- Scope each PR to its phase. Use small, reviewable commits, add regressions and include migrations, regenerated database types, documentation and rollback notes where relevant.
- Review existing open PRs, especially Dependabot and Mergify queue PRs, before starting. Do not manually merge speculative queue PRs. Keep automated merges restricted to `develop` with the regular merge method.
- Read `AGENTS.md` and the installed Next.js documentation before editing framework code. Work from the current lockfile, Node 22 and the actual dependency compatibility constraints.
- Use synthetic test data and a local or explicitly approved isolated staging project. Never copy patient records, service-role tokens, session tokens, credentials, or private clinic images into GitHub, logs, screenshots, AI prompts or test fixtures.
- Do not treat code changes, local tests, onboarding documentation, or a 200 HTTP response as proof that external infrastructure has been configured. Record verifiable evidence, mark blocked tasks honestly, and request only the missing access or owner decision.

### Verified repository baseline

| Item                      | Status at handover                                                                                                                |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `develop`                 | `d7a3f54ef00a297f36363088edb3134cd8020449` — merged Phase 13                                                                      |
| `main`                    | `a124c5314854844cd81198b2735fc5b31ee44da5` — unchanged during Phases 9–14                                                         |
| Enhancement PRs           | All six merged into `develop`; no open enhancement PR                                                                             |
| Open PRs                  | None when rechecked on 2026-12-31; recheck before working                                                                         |
| Phase 24 dependency PR    | [#112](https://github.com/The-Estovix/dental-clinic-website/pull/112) is **closed, not merged**; see Phase 24                     |
| Verification              | Final combined local suite: 42 files, 457 tests passed; all six enhancement PRs passed their required GitHub CI jobs before merge |
| Hosted staging/production | Not independently verified; do not claim this is deployed or launch-ready                                                         |

Completed PRs, in actual merge order:

| Phase | PR                                                                    | Delivered scope                                                                                                                                  |
| ----- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| 14    | [#105](https://github.com/The-Estovix/dental-clinic-website/pull/105) | Per-PR Supabase/Playwright CI isolation, Dependabot/Mergify targeting develop, scheduled dependency audit and operations runbook                 |
| 9     | [#106](https://github.com/The-Estovix/dental-clinic-website/pull/106) | CSP and server-only safeguards, request validation/deduplication, versioned consent, privacy notice and privileged retention/deletion audit RPCs |
| 10    | [#108](https://github.com/The-Estovix/dental-clinic-website/pull/108) | Authenticated browser-to-private-storage uploads, signature/size validation and copy, shared media retention, verified contact/CMS controls      |
| 11    | [#111](https://github.com/The-Estovix/dental-clinic-website/pull/111) | Responsive cards, dashboard/mobile keyboard accessibility, load/error handling, hydration-safe CMS saves                                         |
| 12    | [#113](https://github.com/The-Estovix/dental-clinic-website/pull/113) | Count-backed inbox pagination, filters, preferred-date agenda, request references and manual confirmation guidance                               |
| 13    | [#114](https://github.com/The-Estovix/dental-clinic-website/pull/114) | Opt-in mobile/embedded video, SEO breadcrumbs, booking FAQ and public site smoke-check script                                                    |

Do not recreate the completed capabilities. Extend them where specified below.

### Existing references

- [PROJECT_PHASES.md](PROJECT_PHASES.md) — original development roadmap.
- [SECURITY_CHECKLIST.md](SECURITY_CHECKLIST.md) and [REQUEST_PRIVACY.md](REQUEST_PRIVACY.md) — security/consent/retention constraints.
- [CMS_MEDIA.md](CMS_MEDIA.md) — direct upload and shared media safety.
- [OPERATIONS.md](OPERATIONS.md), [DEPLOYMENT.md](DEPLOYMENT.md), [RELEASE_READINESS.md](RELEASE_READINESS.md), [OWNER_HANDOVER.md](OWNER_HANDOVER.md) — environment, backup, operations and launch checklists.
- [PERFORMANCE_REVIEW.md](PERFORMANCE_REVIEW.md) — hosted checks and performance baseline.
- `.env.example`, `.github/workflows/ci.yml`, `.github/mergify.yml`, `.github/dependabot.yml`, `next.config.ts`, `supabase/config.toml`, `supabase/migrations/`, `supabase/tests/`, `src/lib/supabase/database.types.ts`, `e2e/`.

## 2. Remaining phase register

| Phase | Priority | Scope                                                               | Dependency / blocker                                                       | State                                 |
| ----- | -------- | ------------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------- |
| 15    | High     | Repository security rulesets and supply-chain controls              | GitHub repository administrator                                            | Pending                               |
| 16    | High     | Admin MFA, recovery and authorization verification                  | Approved auth policy; isolated Supabase project                            | Pending                               |
| 17    | High     | Privacy approval, safe retention automation and request handling    | Owner-approved retention and hold policy; Phase 19 backup before any apply | Pending                               |
| 18    | High     | Resumable direct uploads and safe staging/orphan maintenance        | Phase 10 foundation; hosted Storage verification                           | Pending                               |
| 19    | High     | Database and object backups, restoration and recovery rehearsal     | Supabase plan/access; isolated restore project                             | Pending                               |
| 20    | Medium   | Appointment/enquiry notifications and reminder workflow             | Approved channels, consent, provider credentials; Phases 16–17             | Pending                               |
| 21    | Medium   | Privacy-preserving monitoring and incident alerts                   | Approved monitoring destination and recipients                             | Pending                               |
| 22    | Medium   | Verified content, brand assets and owner review                     | Clinic provides and approves actual content/assets                         | Pending                               |
| 23    | Medium   | Live performance, SEO, cross-browser and accessibility verification | Phase 18 and representative approved Phase 22 content on staging           | Pending                               |
| 24    | Medium   | Dependency upgrade compatibility review                             | Compatible toolchain; do not force TypeScript 7                            | Deferred until compatible; review now |
| 25    | High     | Integrated staging acceptance and release readiness                 | All launch-blocking phases verified or explicitly waived by owner          | Pending                               |

Recommended workflow: Phase 15 settings review, 16, 17 (design/implementation only), 18, 19, 20, 21, 22, 23, 24 compatibility decision, 25. Phases 18, 19, 21, 22 and 24 can be implemented or investigated in parallel. Phase 19 restore verification must precede real Phase 17/18 deletion jobs; notification design can proceed in parallel but must not send real messages before authorization and privacy approval. An externally blocked phase must remain visibly open even if independent code PRs proceed. A docs-only or owner-only phase may use a checklist/evidence PR rather than pretending settings can be changed through source code.

## 3. Detailed implementation and acceptance criteria

### Phase 15 — GitHub branch protection and security

**Current finding:** Ruleset `Protect main` (ID 28334933) was verified as disabled and targets `~DEFAULT_BRANCH`, which currently means `develop`, not specifically `main`. Its existing rule types include deletion, non-fast-forward, pull-request and required-status-check rules. The prior connection lacked administration permissions to enable it. Repo automation has already been corrected to target develop, and uses merge commits.

**Work:**

1. Obtain administrator authorization and inspect actual settings, CI check names and bypass/exemption actors. Use GitHub settings/API only with authorized access. Do not blindly enable the current rule against the wrong branch.
2. Create or correct rulesets explicitly targeting `refs/heads/main` and `refs/heads/develop` (separate rulesets if review policies differ). Require PRs and successful `lint-typecheck-build` and `e2e` checks. Prevent branch deletion and force pushes. Agree the appropriate reviewer count and stale-review behavior with the owner; avoid locking a single-maintainer repo by assuming reviewers exist.
3. Keep merge commits enabled; disable squash/rebase merging if the owner authorizes the setting. Preserve Mergify's approved access only where necessary; no automatic production merges and no broad bypass.
4. Verify secret scanning/push protection and code scanning availability and configure appropriate coverage. Existing npm audit and scheduled audit are not a substitute for secret scanning. Do not commit actual secrets to demonstrate detection.
5. Document final rule targets, enforcement, required checks, reviewers, privileged bypasses and date of verification in `docs/OPERATIONS.md` or a dedicated checklist. Keep admin-only settings and secrets out of public documentation.

**Acceptance:** Settings/API evidence confirms the rules are active, target the intended branches, forbid force push/deletion, require the two real checks, allow regular merge commits, and cannot automatically merge into main. Confirm an authorized harmless develop PR works; never intentionally bypass production protections. If access is unavailable, leave this phase blocked and give the owner exact settings instructions.

### Phase 16 — Admin MFA and authorization

**Current implementation:** `src/lib/auth/admin.ts` validates Supabase `getUser()` and the database `is_admin()` RPC through `checkAdmin`, `requireAdmin`, `assertAdmin` and `adminGuard`. The database also uses admin RLS policies. Login, password reset and callback exist under `src/app/dashboard/`, `src/app/auth/callback/route.ts`. Existing authorization is largely an admin allow-list; hosted signup/MFA settings are not verified.

**Work:**

1. Review all server actions, route handlers, pages, Storage policies, realtime reads, RPC permissions, service-role code and browser access. Confirm non-admin and anonymous users cannot read patient inboxes or mutate CMS content.
2. Obtain owner approval for eligible admin accounts, MFA enrollment/recovery process, session policy and support process. Verify hosted signup is disabled, password/reset SMTP and redirect origins are correct, and individual named admin accounts are used.
3. Implement supported Supabase MFA enrollment, challenge, verify and recovery UX for admins (prefer TOTP if appropriate). Check server-side assurance level and enforce the agreed stronger session requirement for privileged operations, not just a UI screen. Review RLS/RPC policies so direct authenticated API calls cannot bypass the intended enforcement. Preserve a secure recovery route and do not lock out the only owner.
4. If branch-scoped staff or differentiated permissions are required, design a capability/role matrix and explicit DB policies with the owner before implementation. Do not silently give all staff access to all patient requests. Keep service-role usage on the server minimum necessary.
5. Audit privileged changes with actor, action, timestamp and resource reference only; no patient text/contacts or tokens in logs. Review the existing CSP and deployed behavior; nonce/hash CSP is a separate tested architectural change, not a reason to break static rendering.

**Tests:** New unit tests for unauthenticated, non-admin, admin without verified MFA and fully authorized admin; direct API/RLS regression for restricted users; Playwright enrollment/challenge and session-expiry recovery on disposable test accounts; password reset and normal CMS save/login regressions.

**Acceptance:** Hosted settings verified, no unauthorized data access, approved admin MFA/recovery path demonstrated, least-privilege role/access rules documented. Do not enable mandatory MFA on production until the owner confirms enrollment and recovery.

### Phase 17 — Patient privacy, retention and deletion lifecycle

**Current implementation:** `src/app/(public)/privacy/page.tsx` and both forms provide a versioned contact-consent notice. Migration `20261231090000_request_privacy.sql` records consent and supplies `purge_closed_requests(retention_days, dry_run)`, `delete_website_request(request_type, request_id, dry_run)` and restricted `request_deletion_runs` audit records. No deletion scheduler exists. Existing sweep considers completed/cancelled appointments and closed enquiries; it excludes open requests, but there are no record hold flags.

**Work:**

1. Ask clinic owner/qualified privacy reviewer to approve actual privacy wording, permitted use/retention periods, contacts, holds/exceptions, access/correction/deletion procedures, authorized operators and treatment of backups/exports/providers. Do not assert legal compliance, hardcode an unapproved period or mistake enquiry records for full clinical records. Version consent wording when changed, and never backfill a fictional historical version.
2. Define explicit hold/exception model and tightly authorized request handling. Minimize collected data; keep personal information out of notifications/logs; confirm manual identity verification for data rights requests. Add a migration and DB types for approved fields only.
3. Extend retention to respect holds and status transitions transactionally. Ensure preview and apply use a shared eligibility predicate, recheck eligibility at apply time, use bounded batches and concurrency-safe processing, and record minimal audit metadata (authorized actor/operation, count, time, policy version). Default to dry run. Do not expose deletion to public users or general authenticated staff.
4. Implement a disabled-by-default scheduled private worker/job only after Phase 19 restore readiness and documented owner approval. Use a narrowly authorized server credential, safe retries, an explicit enable switch and alerting. Do not run an apply command against actual patient data in development or use a service-role credential from a browser.
5. Separate online deletion from backup retention and any provider/outbox exports; handle downstream data according to policy. Document how a deletion request is verified and how completion is evidenced without retaining excessive information.

**Tests:** Extend `supabase/tests/request-privacy.test.sql` for held rows, eligibility cutoffs, concurrent/changed status, dry-run no mutation, authorization, idempotent/bounded execution and audit access. Test consent version changes and scheduled job disabled default with synthetic data. Perform a staged dry run; never purge real records to demonstrate the feature.

**Acceptance:** Policy approval recorded, holds honored, no unapproved deletion, preview/apply evidence, recovery plan verified, and approved automation disabled until expressly enabled.

### Phase 18 — Resumable media uploads and safe cleanup

**Current implementation:** `src/components/dashboard/cms/media-field.tsx` stages direct browser uploads to private `cms-staging`; `src/lib/cms/upload.ts` verifies size, user/path, signed range signature and copies into public Storage. Server Actions receive small references. `20261231001000_cms_staging_and_media_safety.sql` provides immutable public objects and reference-aware deletion guard. Limit: images 5 MiB, videos 50 MiB, gallery batches up to 20. Sequential direct upload and manual staging cleanup already exist, but TUS/resume and automated cleanup are not implemented.

**Work:**

1. Review the actual hosted Supabase plan, supported resumable/TUS upload API and SDK, upload hostname and authentication requirements using official current documentation. Do not guess API contracts. Preserve existing security/limits; do not raise Vercel function body limits or transport 50 MiB files through Next.js.
2. Implement resumable browser upload for larger files with progress, retry, cancel and resume after interrupted connection as supported. Retain authenticated per-editor staging paths; never expose a server-role key. Protect against overwrite, stale auth, forged references, cross-admin reads, replay and invalid MIME/size. Use bounded concurrency and sensible batch behavior; provide accessible status, loading and failure messages. If adopting a dependency, keep it pinned/compatible and audit it.
3. Keep server finalization as the authoritative verification, not the client metadata. Ensure save is blocked while upload is unresolved, no stale hidden reference can be saved, failed finalization cleans up only newly created unreferenced objects, and a confirmed save clears staging. Preserve existing content/thumbnail/video URLs and the reference guard.
4. Implement private staging maintenance with dry-run/reporting, configurable approved age, active-upload lease or equivalent concurrency protection, bounded batches, minimal audits, retry/error handling and an explicit enable switch. Use the Storage API, **never DELETE from storage tables directly**. Coordinate actual cleanup with the owner and Phase 19.
5. For long-term public assets, normalize own-project Storage URLs safely (including query/hash and aliases), account for references in all CMS entities, unpublished drafts and cached URLs. Treat uncertain or externally reused assets as retained. A conservative orphan report is acceptable before owner-approved automated deletion. Do not auto-delete existing shared public URLs or overwrite an immutable asset.
6. Validate hosted large/bulk uploads, slow network interruption, resume cancel retry, mobile status and old/shared URLs after replacement. Review poster/image optimization and avoid unnecessary media bandwidth; do not generate or use fake clinic imagery.

**Tests:** Extend `src/lib/cms/__tests__/upload.test.ts`, `supabase/tests/media-safety.test.sql`, `e2e/dashboard-cms.spec.ts`, `e2e/media-safety.spec.ts`. Test small images, >4.5 MB payload using direct upload, videos up to approved limit, oversized/wrong-signature file, 20-file batch, partial failure, concurrent active-job cleanup, reference protection and non-admin access. Test deletion via actual supported Storage API, not direct SQL. Run real hosted staging smoke separately.

**Acceptance:** Authenticated resumable uploads work within the existing size limits; retry does not lose or duplicate saved CMS records; public shared assets stay available; cleanup cannot delete an active/referenced asset; staging maintenance is safely configurable, documented and disabled until approved.

### Phase 19 — Backup, restoration and recovery

**Work:**

1. Confirm owner-controlled staging and production projects, hosting plan, available database backup/PITR options, storage bucket backup/export support, access controls and costs. Review `docs/OPERATIONS.md` and `docs/DEPLOYMENT.md`.
2. Agree RPO/RTO, frequency, retention, encrypted backup destination, access restrictions, responsible operator and recovery escalation. Database backups do not automatically include Storage file bytes; maintain a separately approved strategy for images/videos/private staging as appropriate. Exclude expired private staging where policy permits.
3. Create a repeatable backup and restore checklist or safe tooling with environment guards, no secrets committed, no patient data in logs, checksums/manifest, schema/migration history and integrity checks. If a scheduled backup integration is chosen, use minimal credentials and documented failure alerts.
4. Rehearse database and object restoration to an isolated, explicitly authorized project using test data. Validate schema, migrations, RLS, auth recovery procedures, reference integrity, expected row/object checksums/counts, public URLs and staff access. Verify recovery time and document exceptions.
5. Document release rollback: redeploy previous known-good app separately from database rollback; avoid destructive down migrations and do not restore over live production without incident approval. Align backup retention with patient-data retention/deletion policy.

**Acceptance:** Backup capability and schedule verified for the actual plan, protected database and Storage recovery path demonstrated, measured restore results recorded, owner signs off. No real production backup/restore or transfer without authorized access and approved destination.

### Phase 20 — Appointment/enquiry notifications and reminders

**Current implementation:** Visitor request submission under `src/app/(public)/actions.ts` and `src/lib/forms/submit.ts`; dashboard actions in `src/app/dashboard/(shell)/appointments/actions.ts` and `enquiries/actions.ts`; inbox filter/agenda UI under `src/lib/inbox/` and `src/components/dashboard/inbox/`. A preferred appointment date is not a confirmed available slot. Status changes and realtime counts exist; outbound messaging is not configured.

**Work:**

1. Confirm the clinic's exact notification matrix: channel, recipient, event, template, confirmed appointment time/branch, timezone, reminder offsets, opt-in/out and manual fallback. Decide on email and/or an authorized WhatsApp Business provider. Obtain owner approval, sender/recipient restrictions, templates, costs and credentials; do not send actual messages while testing.
2. Implement an outbox or equivalent transactional workflow: enqueue only when a durable request/status change is saved, with unique event/idempotency key, minimal payload/reference, explicit status, attempts and timestamps. Make retries safe across concurrent workers and provider timeouts. Use an approved server-side provider adapter, feature flags, bounded backoff and failed/dead-letter visibility. Verify current official provider APIs.
3. New request acknowledgment and staff notification, approved confirmation/cancellation/reschedule messages, and reminders should reflect actual confirmed details only. Do not claim that an unconfirmed request is a booked visit. Cancel outdated reminders on status/time changes and validate opt-in. Never include treatment notes, diagnosis, sensitive visit reason or full record in external message payloads unless specifically approved and justified.
4. Use explicit permissions, securely stored env/config, redacted provider logs, verified webhook signature/authentication if receiving delivery callbacks, safe replay handling and restricted access to notification status. Do not let notification failures undo a successfully saved request.
5. Add dashboard delivery/status and retry UX for authorized staff, plus runbook for failures and manual follow-up.

**Tests:** Unit/DB tests for enqueue uniqueness, consent, legal status transitions, timezone, retries, cancellation/reschedule, provider timeout and duplicate callbacks. Use mocks/sandbox/test recipients and test the disabled configuration; no real patient messages. Validate approved SMTP/password reset separately.

**Acceptance:** Owner-approved templates/channel and privacy design, test delivery in staging, duplicate suppression, delivery/failure visibility and manual fallback. Leave production sending disabled until owner authorization.

### Phase 21 — Monitoring, alerts and incident response

**Work:**

1. Agree uptime check targets, alert recipients, monitoring provider, budget and retention with the owner. Implement lightweight health checks or status checks for public page availability and critical dependencies without exposing configuration, secrets or patient data.
2. Establish structured redacted application logs for request failures, auth failures, DB/Storage errors, and notification worker status. Record only permitted metadata, correlation IDs, severity and time; exclude patient content, user contact info, consent payloads, cookies, auth headers, tokens and signed URLs. Sanitize error bodies and third-party request/response data.
3. Create alerts for downtime, failed bookings/uploads, repeated unexpected error rates, worker failure, backup failure, dependency/security audit failure, and provider quota where relevant. Agree thresholds and avoid alert spam. If using an external telemetry service, require authorization and disable any personal-data replay/session capture or unsafe automatic payload collection.
4. Add an incident and rollback runbook with responsible owners, severity/triage, support channel, evidence, recovery criteria, data exposure escalation and alert tests. Review current Next.js generic error UI and dashboard failure handling.
5. Monitor stage and prod separately; do not rely on synthetic successful smoke checks as proof all functional paths work. Do not create paid accounts or enable external data flow without approval.

**Acceptance:** Test alerts reach authorized recipients using harmless synthetic events; alert evidence and redaction tests recorded; approved runbook and monitoring configuration verified. If no provider/access is provided, deliver provider-agnostic redacted hooks/checklist and keep hosted setup pending.

### Phase 22 — Verified clinic content and design approval

**Work:**

1. Collect and obtain approval for clinic name, actual phone/WhatsApp/email, branch address/Google Maps links, opening hours, services, doctors/staff credentials and public descriptions. Confirm brand colors/logo, actual clinic photos/videos and publication rights to each asset and testimonial.
2. Replace seeded placeholders through CMS with verified content, preserving dynamic visibility/contact guards. Never invent reviews, statistics, clinical outcomes, insurance coverage, working hours or professional qualifications. Hide incomplete sections and unconfirmed contact actions rather than publish incorrect website claims.
3. Check responsive light/dark or chosen brand treatment, typography, card spacing, mobile contact/navigation, labels, empty/loading/error states, branch/service links and keyboard interaction with real content. Optimize media alt text, captions, appropriately sized posters and accessible controls; use genuine approved assets.
4. Obtain owner acceptance of home, branch, treatment, doctor, booking, enquiry, privacy and CMS preview pages. Check URL slug changes and redirects where relevant. Maintain a content approval checklist without committing sensitive patient details or private files.

**Acceptance:** Real content and media provided/approved, all displayed claims/contact actions verified, owner design approved, incomplete data stays hidden. Do not mark this phase done with fabricated filler content.

### Phase 23 — Hosted performance, SEO, cross-browser and accessibility

**Current implementation:** Phase 13 already supplied `scripts/check-public-site.mjs`, indexed-only breadcrumbs/metadata protections, opt-in mobile/embed hero media and a booking FAQ. The current CI browser project uses Chromium; real-world checks and live SEO need staging and actual clinic media.

**Work:**

1. Establish an approved HTTPS staging URL with representative Phase 22 assets, separate Supabase DB, no production writes, indexing disabled and valid preview environment. Run `node scripts/check-public-site.mjs https://approved-staging.example` (use the real approved URL) after installing Chromium. It is read-only and checks basic links/metadata/navigation timing; it is not Lighthouse or an appointment submission test.
2. Run reproducible Lighthouse mobile/desktop measurements on key routes (home, branch, treatment, booking). Record median of comparable repeated runs, device/network settings and real media. Review LCP, CLS, lab total blocking time, network/media size and console errors; agree target budgets, diagnose regressions and validate fixes. Real-user Core Web Vitals require real usage after launch; do not fabricate values or substitute lab scores.
3. Run Chromium, Firefox and WebKit public-route and form/navigation smoke tests, with relevant viewports (320, 375, 768, 1024, 1440 px) and real devices where available. Keep data-mutating e2e suites isolated per project or explicitly serial; avoid concurrent test interference.
4. Validate keyboard focus and navigation, skip links, reduced motion/data saver, screen-reader labels, WCAG AA accessibility checks with axe plus manual review, color contrast, safe-area spacing and media behavior. Test long real CMS names/content and load/error state.
5. Check canonical URLs/metadata, robots, sitemap, noindex for dashboard/staging/placeholders, valid structured data without fabricated review/rating or address, real link targets, redirects for intended slug changes and privacy-safe indexing behavior. Verify actual owner-controlled Search Console and branch Business Profiles only when approved. Keep `SITE_INDEXING_ENABLED=false` for staging/preview and defer enabling production indexing until owner launch approval.
6. If analytics are requested, get privacy/consent/provider approval before adding tracking, and explicitly exclude patient form values, identifiers and sensitive URLs.

**Acceptance:** Staging audit report includes URL, version, measurements, failures/fixes, accessibility/browser matrix and indexing verification. No broken critical route, unapproved indexing or material unresolved launch-blocking accessibility/performance regression. Owner signs off on actual production-domain SEO separately.

### Phase 24 — Dependency upgrade compatibility (closed PR #112)

**Verified finding:** [PR #112](https://github.com/The-Estovix/dental-clinic-website/pull/112), TypeScript 5.9.3 to 7.1.2, is **closed, not merged**. [CI run 52948756217](https://github.com/The-Estovix/dental-clinic-website/actions/runs/52948756217) failed dependency installation in both jobs: npm reported that `eslint-config-next@16.5.3` declares an optional TypeScript peer range `>=4.8.4 <6.1.0`. Current `develop` still declares TypeScript `^5`, Next 16.5.3, Supabase JS ^2.121.0, Playwright ^1.66.1 and Supabase CLI ^3.8.0 at handover. Read the actual package/lock again before touching them.

**Work:**

1. Do not reopen or merge the closed incompatible PR blindly; no need to introduce a breaking TypeScript major to ship this site. Check current upstream Next.js, ESLint and TypeScript compatibility, release notes, lockfile and security advisories in official sources.
2. If a compatible and necessary upgrade is available, propose a separate focused dependency PR with matching ESLint/Next/types dependencies, updated lockfile and migration notes. Test `npm ci` without force/legacy peer-deps flags, release checks, typecheck, lint, unit, build, database and e2e. Do not suppress constraints or disable CI.
3. If no supported target exists and no required security fix mandates it, keep the supported version, record the peer conflict, and let ordinary Dependabot updates continue. Configure a narrow ignore rule for a known incompatible version only if owner agrees; do not disable security alerts/updates.
4. Verify Dependabot version updates target develop, Mergify merge method is merge and both required checks are green before any auto-merge. Do not touch main.

**Acceptance:** Compatible dependency PR passes clean installation and all checks, or a documented decision to defer the optional incompatible upgrade with no unsafe workaround.

### Phase 25 — Integrated staging UAT and release readiness

**Work:**

1. Reconcile all preceding PRs and owner decisions. Run git status/diff and audit merge history; confirm main has not moved because of this work and there are no unresolved enhancement PRs. Record which optional enhancements are explicitly waived, not silently omitted.
2. Verify separate owner-controlled Vercel environment and Supabase staging. Review config and migrations in chronological order. Ensure the two most recent security/media migrations and any new migrations are tested and applied to the intended staging project. Regenerate DB types and check RLS after migrations. Never run local reset or destructive commands against linked/production DB. Seed synthetic staging records only, not production patient data.
3. Configure environment variables per `.env.example`: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, server-only `SUPABASE_SERVICE_ROLE_KEY`, `SITE_INDEXING_ENABLED=false`. Put secrets only in the approved deployment secret store; no service-role in public env or browser bundle. Use `npm run release:check` as documented in `docs/DEPLOYMENT.md`; do not print secrets.
4. Run the complete verification matrix below against integrated develop. Use authorized staff/test identities for login/MFA/password reset, create/edit/publish/unpublish media and CMS content, visitor booking/enquiry (consent, duplicate protection and failure modes), request inbox with >100 records, search/filters/pagination/agenda, status transitions, unauthorized access, approved notification test delivery, backups/restore, alerts, public links and accessibility. Check cross-browser and performance evidence. Verify actual request status remains distinct from confirmed appointment availability.
5. Review migration/rollback plans, incident contacts, client handover/training, real content/SEO acceptance, data/privacy approval, branch protection, backups, and vendor costs. Update `docs/RELEASE_READINESS.md`, `docs/PROJECT_PHASES.md` and `docs/OWNER_HANDOVER.md` with final evidence and blockers. Document unresolved optional features rather than marking them complete.
6. **Stop before production.** Present the exact develop commit, green CI links, staging URL/owner sign-off, migration/backup rollback plan and remaining owner-only tasks. Only after Akhil explicitly approves, open the ordered regular merge PR from develop into main and obtain passing CI/required approvals. Do not deploy production or enable public indexing as a side effect of the handover.

**Acceptance:** Verified checklist and recorded evidence for approved launch-blocking phases; no fabricated results, no uncontrolled deletion/external sends, no unauthorized production mutation. Production release is a separate approval-controlled action.

## 4. Verification commands and PR completion template

Run from the repository root with the current dependencies. Inspect `AGENTS.md` and `package.json` for updated commands. The db and E2E commands below are **local isolated stack only**; never use them against a production project.

```sh
npm ci
npm run format:check
npm run lint
npm run typecheck
npm test
npm run test:release
node --test scripts/configure-ci.test.mjs
npm audit --audit-level=high
npm run build

# Local disposable Supabase and local E2E credentials only.
npm run db:start
npm run db:reset
npm run db:test
# Follow docs/DEPLOYMENT.md and .github/workflows/ci.yml to configure local
# env and a synthetic admin; do not put actual secrets in the terminal output.
npx playwright install chromium
npm run test:e2e
npm run db:stop
```

After adding database migrations, regenerate types from the isolated, migrated local database with `npm run db:types`. Verify generated changes. If Docker, browser, provider or staging is unavailable, report the unexecuted verification; GitHub CI remains mandatory. Both CI jobs are `lint-typecheck-build` and `e2e`. Do not weaken tests or skip checks to get green.

For every phase PR body include:

- Phase number, problem and exact scope; what was already implemented and preserved.
- Changed files, schema/migration order, new env variables (names only), external settings or owner decisions.
- Security/privacy implications and rollback approach; disabled defaults for destructive or outbound actions.
- Local test results, CI links, hosted validation evidence (if actually executed).
- Remaining blockers, deferred optional work and acceptance criteria.
- Base branch `develop`; normal merge commit only, after CI. No release to main.

## 5. Known optional scope — obtain explicit approval before expanding

These are plausible future enhancements, not completed features and not automatic production requirements: staff branch-scoped permissions, full role administration/audit, appointment assignment and real slot/availability calendar with collision-safe scheduling, appointment reschedule/cancel self-service, configurable reminders, branch reporting/dashboard statistics and controlled CSV exports, advanced responsive design based on real photos, analytics/consent management, nonce/hash CSP if compatible, and stronger bot prevention beyond the present limited deduplication/rate-limit safeguards. Define the business process and privacy impact before adding them; do not introduce a full medical record system or public patient-data endpoint into a clinic marketing website.

## 6. Copyable brief for the next coding assistant

> Read this handover, the linked runbooks, current `develop`, actual GitHub settings and open PRs. Continue Phases 15–25, starting with an updated gap audit. Do not duplicate Phases 9–14. For each code phase create a separate branch/PR to develop; work independently in parallel where safe, then integrate in dependency order after both CI checks pass. Never squash merge. Do not merge or deploy main until I explicitly approve. Distinguish repo changes from hosted/owner tasks and ask only for essential approvals/access; never fake infrastructure verification, clinic content or patient consent. Use synthetic data, no real outgoing messages/deletions, and keep secrets/private patient information off GitHub and out of logs. At every phase show the PR, implemented work, actual tests and remaining blockers. Finish with a verified staging readiness report and an explicit production approval gate.
