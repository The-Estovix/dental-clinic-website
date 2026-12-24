# Project phases: features, actions and status

Living tracker for the Diligent Dental Studio website. Details and reasoning are in [the design spec](superpowers/specs/2026-10-26-dental-clinic-website-design.md).

**Rule:** update this file when each phase is finished, tick the boxes, set the status and date, and note what changed from the plan.

Development quality follow-up (2026-12-24): route and gallery motion, animated accessible CMS reorder, atomic admin-only database reorder, recoverable CMS transport errors, pre-hydration enquiry guard, duplicate in-flight submission protection, and appointment internal-note retention. Hosted migration application, real clinic media, owner acceptance and production release are separate launch gates.

Status values: Not started, In progress, Development ready (implementation and CI, launch/owner gate pending), Done (gate passed and owner approved).

| Phase | Name                                   | Status            | Finished   |
| ----- | -------------------------------------- | ----------------- | ---------- |
| 0     | Foundation                             | Done              | 2026-10-26 |
| 1     | Public homepage (placeholder data)     | Development ready |            |
| 1F    | Phase 1 follow-ups                     | In progress       |            |
| 2     | Database and storage                   | Development ready |            |
| 3     | Login and dashboard shell              | Done              | 2026-10-28 |
| 4     | Content management                     | Development ready |            |
| 4R    | Design refresh and motion              | Development ready |            |
| 5     | Public site on live data               | Development ready |            |
| 6     | Appointments, enquiries, notifications | Development ready |            |
| 7     | Hardening and launch                   | Development ready |            |
| 8     | SEO                                    | Development ready |            |

Design direction: "calm clinical", refreshed on `feat/design-refresh`. White and neutral surfaces, navy `#052659` for text and primary actions, one teal accent `#0F766E` (tints `#E6F5F2` and `#B9E3DC`), hairline card borders instead of shadows. Font: Geist. The first-visit splash screen was removed.

## Develop validation (2026-12-24)

See [Release readiness](RELEASE_READINESS.md) for the remaining owner, staging and launch gates. Phase 5 [CI](https://github.com/The-Estovix/dental-clinic-website/actions/runs/51590498373) passed and PR #97 was merged.

PR #86 merged into `develop` following [passing CI](https://github.com/The-Estovix/dental-clinic-website/actions/runs/51576134540): 364 unit tests, 77 local Supabase database tests and 43 Playwright tests (with a real local admin account), formatting, lint, typecheck and production build. This supersedes the older "browser tests not yet run" notes below for the tested flows. In particular, CMS browser coverage, published/hidden treatments, appointment/enquiry status changes and realtime notification now run in CI. Hosted-project validation, owner sign-off, real-media Lighthouse checks and full coverage of any untested flows remain open. Security hardening adds atomic rate limiting, keyed visitor identifiers and origin-restricted storage deletion. `main` remains unchanged.

- PR #88 implemented Phase 8A and 8B and refreshed vulnerable development dependencies; [CI](https://github.com/The-Estovix/dental-clinic-website/actions/runs/51577454303) passed 380 unit and 77 database tests, with 43 Playwright tests passing and one pre-existing reorder test succeeding on retry. The follow-up makes reorder persistence visible and prevents concurrent drag operations.

- PR #89 connected uploaded branch media to the public site, improved dashboard layout and certified the tested desktop/mobile accessibility, keyboard and responsive flows. [CI](https://github.com/The-Estovix/dental-clinic-website/actions/runs/51578490483) passed 385 unit tests, 77 database tests and 49 Playwright tests (one oversized-file test required a retry; the gallery follow-up disables file inputs until hydration). The reorder persistence regression passed.

- Gallery media follow-up PR #90 added playable videos, external image rendering and hydration-safe upload controls. [CI](https://github.com/The-Estovix/dental-clinic-website/actions/runs/51579433162) passed 397 unit tests, 77 database tests and 49 Playwright tests (one realtime booking test passed on retry).
- Development readiness follow-up: authenticated connection status in the dashboard, visible-tab unread-count fallback when Realtime is disconnected, stale-response protection, independently dismissible stacked alerts for concurrent bookings/enquiries and a booking regression that waits for the subscribed channel. Hero videos can be stopped and restarted, broken playlists fall back to the poster, and a change to reduced-motion or data-saver preferences stops automatic playback. Responsive poster sizes reduce unnecessary desktop downloads; the desktop hero media has a small scroll-linked scale effect with a static fallback for reduced motion or unsupported browsers. Real clinic media, hosted configuration and final Lighthouse verification remain launch gates. PR #91 [CI](https://github.com/The-Estovix/dental-clinic-website/actions/runs/51581461173) passed 404 unit tests, 77 database tests and 50 Playwright tests; 2 save-confirmation tests required retries when other live alerts were also visible. A local Lighthouse mobile run of the placeholder homepage (Chromium, Lighthouse 13.9.1) scored performance 99, accessibility 100, best practices 100 and SEO 63 (intentional noindex); LCP 0.9 s, CLS 0 and TBT 130 ms. The public booking, branch and treatment pages also passed local mobile axe and overflow checks. The follow-up separates live alerts from save confirmations, identifies save status explicitly in browser tests and adds public-detail and signed-out login accessibility checks.

- PR #92 [CI](https://github.com/The-Estovix/dental-clinic-website/actions/runs/51582553358) passed 405 unit, 77 database and 54 Playwright tests without retries, including the new mobile accessibility checks.
- Booking-page performance follow-up: Lighthouse found CLS 0.921 because the previous empty Suspense boundary around the query-dependent entire form displaced the footer when JavaScript loaded. The booking route now reads its query on the server and renders the form with preselected published branch/treatment data. This route is rendered per request while public site data stays cached. Submission remains disabled until hydration and the fallback method is POST rather than GET. The pre-hydration regression checks the heading, selected options, reason and disabled submit without client bundles. Local mobile Lighthouse before/after: performance 66/100 to 100/100, CLS 0.921 to 0, LCP 2.9 s to 0.8 s; accessibility and best practices 100/100. The local branch and treatment pages measured 100/100 performance as well. These are placeholder-content lab results, not production or real-media measurements; SEO 63 remains intentional noindex.

- PR #93 [CI](https://github.com/The-Estovix/dental-clinic-website/actions/runs/51583467032) passed 405 unit, 77 database and 55 Playwright tests without retries.

- PR #94 [CI](https://github.com/The-Estovix/dental-clinic-website/actions/runs/51586042495) passed 410 unit, 87 database and 59 Playwright tests without retries.

- PR #95 [CI](https://github.com/The-Estovix/dental-clinic-website/actions/runs/51589631480) passed 412 unit, 100 database and 60 Playwright tests. The catalog row and its relationships now save atomically.
- Ordered development follow-ups: [Phase 5 PR #97](https://github.com/The-Estovix/dental-clinic-website/pull/97) (real data guard, contact links and branch publication) and [Phase 6 PR #96](https://github.com/The-Estovix/dental-clinic-website/pull/96) (branch-aware treatments, clinic-local date validation) are integrated in dependency order; green CI is required before each merge. Phase 7 adds release preflight, a dependency audit and link-target hardening; owner and hosted release gates remain open.
- [Release readiness checklist](RELEASE_READINESS.md): separates all development verification from owner acceptance, hosted setup, production launch and external SEO work.

## Changes since 2026-11-08 (checked 2026-11-29)

All of this is merged to `main`. Where a phase section below still describes the earlier state, this list wins.

- **Booking has its own page** (2026-11-28, `/book-appointment`). It used to sit at the bottom of the homepage. The navbar, mobile menu, help cards, hero default button, treatment pages and branch pages link to it. The form starts from the branch, treatment or reason in the link, shows the chosen branch's address and hours, and offers call and WhatsApp. A migration repoints a hero link saved with the old address. The enquiry form stays on the homepage (`#enquiry`).
- **New homepage sections** (content taken from the client's current site): help selector ("What do you need help with?"), clinic highlights and Why Choose Us. The doctors heading is now "Meet Our Team". Current order: hero, highlights, help selector, clinic highlights, about, why choose us, treatments, branches, doctors, gallery, testimonials, enquiry.
- **Hero videos** (2026-11-08): the hero plays a list of up to 5 videos in order, tap or the Next video button skips ahead. YouTube and Instagram links play in the hero; links to other video pages (Vimeo, Drive) are rejected.
- **Dashboard** (2026-11-08): several gallery files can be added at once, new items are shown on the website by default ("Show on the website" is ticked), the branches grid adapts to the branch count, service images show on the treatments section and detail page, the logo from Settings is used in the navbar, footer and browser tab.
- **Fixes** (2026-11-28): appointment and enquiry status forms keep the saved status, dashboard live notifications join Realtime with the admin's session (they were hidden by row level security before), the forgot-password page says reset emails are not set up when `NEXT_PUBLIC_SITE_URL` is missing in production, and the local Supabase config keeps the email provider on.
- **Design refresh** (2026-11-29, PRs #50 and #51): teal accent, Geist, hairline cards, split hero and treatment page layouts, navbar active state, new footer with branch columns, and a restyled dashboard (grouped sidebar, icon summary cards, quick actions, latest requests). This replaces the blue palette and DM fonts of Phase 4R.
- **Audit fix M2** (2026-11-29): public forms save through the server only, with the server-only `SUPABASE_SERVICE_ROLE_KEY`. Details under Phase 6 and in [SECURITY_CHECKLIST.md](SECURITY_CHECKLIST.md).
- **Environment note:** the 76 database tests are unchanged (12 forms, 30 RLS, 18 schema, 8 seed, 8 storage). Unit test and browser test counts quoted in the phases below are from earlier runs. On 2026-11-29 the unit test run could not start because the installed `@vitejs/plugin-react` (6.1.2) was older than `package.json` asks for (^6.3.0); run `npm install` and re-record the counts.

---

## Completion check: Phases 0 to 3 (feature by feature, 2026-10-31)

Checked against the code in the repo. Lint, typecheck and 109 unit tests pass. Browser tests and database tests were not re-run on this date (the database tests need Docker, which was off); their last recorded results are in each phase below.

| Phase | Feature                                                                                         | Built | Note                                                                                              |
| ----- | ----------------------------------------------------------------------------------------------- | ----- | ------------------------------------------------------------------------------------------------- |
| 0     | Design tokens, Geist font (was DM Serif Display and DM Sans)                                    | Yes   |                                                                                                   |
| 0     | Base components (button, link, card, input, textarea, select, section, container)               | Yes   | Link is `ButtonLink`; no separate text-link component                                             |
| 0     | `(public)` and `dashboard` route groups, `/design-system` preview                               | Yes   | `/design-system` was removed in Phase 7A                                                          |
| 1     | Navbar with mobile menu, footer, sticky call and WhatsApp bar                                   | Yes   |                                                                                                   |
| 1     | Hero, highlights, about, treatments, branches, doctors with filter                              | Yes   | Running on placeholder data until Phase 5                                                         |
| 1     | Gallery with lightbox, testimonials (hidden while empty)                                        | Yes   | Placeholder data until Phase 5                                                                    |
| 1     | Appointment form                                                                                | UI    | Validation and success state only; saving to the database is Phase 6                              |
| 1     | Loading, error and 404 pages, motion, accessibility and responsive tests                        | Yes   | 1F still open: approval evidence and Lighthouse on real hero media                                |
| 2     | 11 tables, RLS policies, storage buckets, seed data                                             | Yes   | Local Supabase only; hosted project and migration push come at approval                           |
| 2     | Security tests (RLS, storage, seed, schema)                                                     | Yes   | Last recorded result: 66 passing                                                                  |
| 3     | Login, logout, password reset by email                                                          | Yes   | Pages, server actions and auth callback present                                                   |
| 3     | Route protection and server-side admin check                                                    | Yes   | `requireAdmin`, `assertAdmin` and the session proxy                                               |
| 3     | Sidebar, summary cards, empty and loading states                                                | Yes   |                                                                                                   |
| 3     | Placeholder pages (appointments, enquiries, website content, doctors, staff, gallery, settings) | Yes   | Empty shells by design; real tables and forms arrive in Phases 4 and 6                            |
| 3     | First owner account                                                                             | Tool  | `scripts/create-owner.mjs` exists; creating the real account on the hosted project is still to do |
| 3     | Authorization tests                                                                             | Yes   | Cover every page, route handler and server action                                                 |

**Open before Phases 0 to 3 are fully closed**

- Phase 1F (approval evidence for Phase 1, Lighthouse on real hero media)
- Phase 2 owner approval, then the hosted Supabase project and migration push
- The real owner account on the hosted project

---

## Phase 0: Foundation

Status: Done (2026-10-26)

**Changes from the plan**

- The Supabase connection moved to Phase 2, by the owner's decision.
- The owner supplied a blue palette, which replaced the sage and pearl one. Page background `#F4FAFF` is a derived tint of ice.
- Steel and mist are too light for text (3.8:1 and 2.6:1), so they are used only for focus rings, borders and decoration.

**Features**

- Design tokens (colors, type scale, spacing, radius, shadows)
- Fonts loaded with `next/font`
- Base components: button, link (`ButtonLink`), card, input, textarea, select, section wrapper, container
- Project structure with `(public)` and `dashboard` route groups, `components/`, `lib/`

**Actions**

- [x] Read the relevant Next.js guides in `node_modules/next/dist/docs/`
- [x] Set up Tailwind theme from the palette and fonts
- [x] Build the base components
- [x] Create the route groups and folder structure
- [x] Build a design-system preview page at `/design-system` (temporary, hidden from search engines, remove before launch)

**Gate**

- [x] Lint, typecheck, tests and build pass (9 unit tests, 3 browser tests)
- [x] Preview page checked at 320, 375, 768, 1024 and 1440px widths, no sideways scrolling
- [x] Owner approves

---

## Phase 1: Public homepage (placeholder data)

Status: Development ready (1A to 1E implemented; see the Phase 1F gate for owner approval evidence and real-media Lighthouse).

Ask the owner at the start: privacy policy and form consent text, and whether testimonials exist. (Answered: consent text waits for Phase 6, testimonials are still to be confirmed so the section hides when empty.)

**Sub-phases** (one branch each, reviewed before the next starts)

- [x] 1A Shell and data (`feat/phase-1a-shell-and-data`): typed placeholder data (settings, branches), navbar with mobile menu, contact and footer, sticky call and WhatsApp bar. Lint, typecheck, 16 unit tests, build and 6 browser tests pass; checked at 375px and 1280px.
- [x] 1B First screen and trust (`feat/phase-1b-hero-and-trust`): hero with arched media window, highlights strip (hidden while empty), about. Video plays only on desktop, phones get a small mobile file or the poster, and reduced-motion or data-saver gets the poster. Lint, typecheck, 25 unit tests, build and 6 browser tests pass; checked at 375px and 1280px. Awaiting owner review.
- [x] 1C Services and people (`feat/phase-1c-services-and-people`, stacked on 1B): treatments cards, branches section with the treatments each branch offers, doctors with a branch filter. Typed placeholder services, doctors and join tables shaped like the future tables; each section hides when empty and the filter shows an empty message. Lint, typecheck, 35 unit tests, build and 9 browser tests pass; checked at 320px, 375px and 1280px. Awaiting owner review.
- [x] 1D Gallery, testimonials and form (`feat/phase-1d-gallery-and-form`, merged after 1C): gallery with category filter and a native-dialog lightbox (arrow keys, Escape, focus return), testimonials (hidden while empty, none invented), appointment form with a shared Zod schema, accessible errors, focus handling, honeypot and a success state that says nothing has been sent. The treatment dropdown lists the 1C services. Lint, typecheck, 41 unit tests, build and 10 browser tests pass; checked at 320px, 375px and 1280px. Awaiting owner review.
- [x] 1E Polish and gate (`feat/phase-1e-polish-and-gate`): slide-up section motion (CSS only, no fade, off under reduced motion), loading, error and 404 pages, axe accessibility, keyboard, responsive and Lighthouse checks.

**Features**

- Navbar with logo, Home, About, Treatments, Doctors, Gallery, Contact, Book Appointment button, mobile menu
- Hero with arched video window, heading, short text, two buttons, poster and mobile fallback
- Highlights strip (verified facts only, or hidden)
- About section
- Treatments cards
- Branches section
- Doctors section with branch filter
- Gallery with categories and lightbox
- Testimonials section
- Appointment form (UI and validation only)
- Contact and footer
- Sticky call and WhatsApp button on mobile
- Placeholder data files shaped like the future tables, clearly marked as placeholders

**Actions**

- [x] Build each section as its own component
- [x] Add typed placeholder data
- [x] Add form validation with Zod and accessible labels, errors and success state
- [x] Add loading, empty and error states
- [x] Add restrained motion that respects reduced-motion
- [x] Write component tests and Playwright flows

**Gate**

- [x] Tests pass (54 unit, 24 browser; axe finds no WCAG A/AA violations at 375px and 1280px; no sideways scroll at 320, 375, 768, 1024, 1440px)
- [x] Responsive check (mobile, tablet, desktop)
- [x] Keyboard and accessibility check
- [x] Lighthouse: mobile performance 90+, accessibility, best practices and SEO 95+ (measured 94, 100, 100, 100 on the placeholder page; re-check once the real hero media is added)
- [ ] Owner approval evidence: see Phase 1F gate (previously recorded as 2026-10-27, not independently verified).

---

## Phase 1F: Phase 1 follow-ups

Status: In progress (owner approval and real media pending)

Open items found in the Phase 1 review that must be closed before Phase 1 counts as fully done.

**Actions**

- [ ] Confirm the owner's Phase 1 approval is real, and record when and how it was given (the previous tracker recorded 2026-10-27 but the repo holds no evidence)
- [ ] Re-run Lighthouse once the real hero media is added; mobile performance must stay at 90+ (the 94, 100, 100, 100 scores are from the placeholder page)
- [x] Keep Phase 1 approval in one place (the Phase 1F gate); the Phase 1 status and top table now refer to development readiness.

**Gate**

- [ ] Approval evidence recorded
- [ ] Lighthouse re-check passes on the real hero media
- [ ] Owner approves

---

## Phase 2: Database and storage

Status: Development ready (2A to 2E done; waiting on owner approval and the hosted Supabase project)

Pending sub-phases: none. Remaining: owner approval of the Phase 2 gate, then creating the hosted project and pushing the migrations.

Content is approved by the owner (answered at the start of Phase 2). 2E seeded from the repo's placeholder data (current-site name, tagline and addresses), all flagged `is_placeholder`. Loading further old-site content as provisional is still the owner's call.

Development runs on the local Supabase stack (Docker, `npm run db:start`). The client's hosted project is created at approval and receives the same migrations with `supabase link` and `supabase db push`.

**Sub-phases** (one branch each, reviewed before the next starts)

- [x] 2A Supabase local setup and clients (`feat/phase-2a-supabase-setup`): run Supabase locally in Docker (the client's hosted project comes at approval), add environment variables with no secrets committed (`.env.example` only), add browser and server Supabase client helpers, set up the local Supabase CLI and migrations folder.
- [x] 2B Schema migrations (`feat/phase-2b-schema`): content tables (`website_settings`, `branches`, `services`, `branch_services`, `doctors`, `doctor_branches`, `website_media`, `testimonials`) with `is_published`, `sort_order` and timestamps, plus form tables (`appointments`, `enquiries`) and `admins`. Shaped to match the Phase 1 placeholder data types. Migrations apply cleanly to a fresh database.
- [x] 2C Storage buckets (`feat/phase-2c-storage`): public `images` (5 MB; JPEG, PNG, WebP) and `videos` (50 MB; MP4, WebM) buckets, admin-only list, upload, replace and delete through `public.is_admin()`, no anonymous listing. Tests in `supabase/tests/storage.test.sql`.
- [x] 2D Row Level Security and security tests (`feat/phase-2d-rls`): public reads published rows only, forms are insert-only, admin writes via the `admins` table; automated tests that prove each rule, including that anonymous users cannot read appointments or enquiries. Policies in `20261027000400_rls_policies.sql`, tests in `supabase/tests/rls.test.sql`.
- [x] 2E Seed data and gate (`feat/phase-2e-seed-and-gate`): seed script loading current-site data flagged unconfirmed, fresh-database run of migrations plus seed, gate checks and owner review. Seed in `supabase/seed.sql`, tests in `supabase/tests/seed.test.sql`; `db:reset` then `db:test` passes (66 tests). No testimonials seeded.

**Features**

- Tables: `website_settings`, `branches`, `services`, `branch_services`, `doctors`, `doctor_branches`, `website_media`, `testimonials`, `appointments`, `enquiries`, `admins`
- Every content table has `is_published`, `sort_order`, timestamps
- Storage buckets for images and videos
- Row Level Security policies
- Seed data from the current site, flagged unconfirmed

**Actions**

- [ ] Create the hosted Supabase project (client's account) at approval; the local stack, environment variables and browser and server client helpers are done (2A)
- [x] Write migrations
- [x] Create storage buckets with size and type rules
- [x] Write RLS policies (public reads published only, forms insert only, admin writes)
- [x] Write seed script
- [x] Write automated security tests

**Gate**

- [x] Migrations apply cleanly to a fresh database (`db:reset`, recorded in 2E)
- [x] Security tests prove public read limits, insert-only forms, admin-only writes (`db:test`, 66 tests, recorded in 2E)
- [ ] Owner approves

---

## Phase 3: Login and dashboard shell

Status: Done (2026-10-28; 3A to 3D complete and owner approved)

**Sub-phases** (one shared branch `feat/phase-3-login-and-dashboard`, one commit per sub-phase)

- [x] 3A Login and session: `/dashboard/login` with email and password, logout, password reset by email, first owner account via seed script or Supabase dashboard.
- [x] 3B Route protection and admin check: server-side admin check shared by every dashboard page, API route and server action; unauthenticated and non-admin requests rejected.
- [x] 3C Dashboard layout and placeholder pages: sidebar, page headings, summary cards, empty and loading states, placeholder pages for appointments, enquiries, website content, doctors, staff, gallery and settings.
- [x] 3D Authorization tests and gate: tests that every dashboard route, API route and server action rejects unauthenticated and non-admin requests, gate checks and owner review.

**Features**

- `/dashboard/login` with email and password
- Route protection for all dashboard pages
- Admin check on the server for every admin route, API and server action
- Sidebar layout, page headings, summary cards
- Empty and loading states
- Password reset by email
- First owner account created by seed script or Supabase dashboard

**Actions**

- [x] Build login and logout
- [x] Add route protection and the admin check
- [x] Build dashboard layout and placeholder pages: appointments, enquiries, website content, doctors, staff, gallery, settings
- [x] Write authorization tests

**Gate**

- [x] Every dashboard route, API route and server action rejects unauthenticated and non-admin requests (tested)
- [x] Owner approves (2026-10-28)

---

## Phase 4: Content management

Status: Development ready (4A to 4F implemented; local Supabase browser coverage runs in CI, owner acceptance remains). The catalog save follow-up makes entity plus relationship writes atomic and preserves multiple selections on failed validation.

Ask the owner at the start: video hosting choice, based on real file sizes. Not answered yet, so both are supported: upload to the `videos` bucket (50 MB) or paste an https link to a hosted video.

**Changes from the plan**

- One branch for the whole phase instead of one per sub-phase, following the Phase 3 way of working.
- Added dashboard pages for Branches, Treatments and Testimonials (the Phase 3 shells had no page for them). Doctors and Staff share the `doctors` table.
- Hero, highlights and about are on Website content; clinic name, contact, social links and search defaults are on Settings.
- Draft preview is a dashboard page (`/dashboard/preview`) that renders the real homepage sections from the database with or without drafts, because the public site stays on placeholder data until Phase 5.
- Uploads are checked on the server by file signature as well as size, not by the browser-sent type. Server actions accept bodies up to 55 MB. `next/image` is allowed to load from the Supabase storage host.
- Browser tests need an admin account and the local database, so they skip unless `E2E_ADMIN_EMAIL` and `E2E_ADMIN_PASSWORD` are set.

**Sub-phases** (one branch each, reviewed before the next starts)

- [x] 4A Shared building blocks (`feat/phase-4a-cms-foundation`): reusable form and table components, server-side upload with type and size validation, drag-to-reorder, success, error and confirm-delete states, draft versus published toggle.
- [x] 4B Hero and settings (`feat/phase-4b-settings`): hero video or image, poster, optional mobile video, heading, description, button text and links, contact details, social links.
- [x] 4C Branches and services (`feat/phase-4c-branches-and-services`): branch details, hours, map link and photos; services with images, sub-treatments and which branches offer each one.
- [x] 4D Doctors and staff (`feat/phase-4d-doctors-and-staff`): photo upload, qualifications, bio, which branches.
- [x] 4E Gallery and testimonials (`feat/phase-4e-gallery-and-testimonials`): image and video upload or hosted link, categories, reorder; testimonials with approve and hide.
- [x] 4F Preview and gate (`feat/phase-4f-preview-and-gate`): preview of drafts where practical, end-to-end tests of create, edit, delete and reorder per entity, rejection of invalid and oversize files. Owner review is still to do.

**Features (each with add, edit, delete, reorder, show or hide unless noted)**

- Hero and settings: change video or image, poster, optional mobile video, heading, description, button text and links, contact details, social links
- Branches: address, phones, hours, map link, photos
- Services: details, images, sub-treatments, and which branches offer each one
- Doctors and staff: photo upload, qualifications, bio, which branches
- Gallery: image and video upload or hosted link, categories, reorder; published videos open in a click-to-play lightbox (native player or supported embeds), and hosted images load directly rather than through the storage-only optimizer.
- Testimonials: add, edit, delete, approve, hide
- Draft versus published, and preview where practical

**Actions**

- [x] Build forms and tables for each entity
- [x] Build upload with type and size validation on the server
- [x] Build drag-to-reorder (drag, or Move up and Move down buttons)
- [x] Add success, error and confirm-delete states
- [x] Write tests for each create, edit, delete and reorder (browser tests in `e2e/dashboard-cms.spec.ts` run in CI against local Supabase; see current results above)

**Gate**

- [x] Tested CMS flows work end to end (authenticated browser tests against local Supabase and database tests; full owner acceptance remains).
- [x] Invalid and oversize files are rejected on the server (tested: oversize, wrong type, disguised files, non-https links)
- [ ] Owner approves

---

## Phase 4R: Design refresh and motion

Status: Development ready (4R-A to 4R-D and the follow-up motion and accessibility work implemented; waiting on Lighthouse with real media and owner approval). The look described here (blue palette, DM fonts) was replaced on 2026-11-29 by the teal and Geist refresh; see "Changes since 2026-11-08" at the top.

Runs after Phase 4 and before Phase 5, so the live-data work lands on the final look. Goal: the public site and the dashboard should feel modern and polished, not like a basic template. No content or database changes.

Ask the owner at the start: a reference site or two they like, and whether the blue palette stays as it is or can get richer tones.

**Tools (chosen to match what is already in the project)**

- Motion for React (`motion`) for JavaScript-driven transitions: scroll-linked effects, staggered reveals, layout animation, drag-reorder.
- The View Transitions API for page-to-page transitions (Next.js has a guide in `node_modules/next/dist/docs/01-app/02-guides/view-transitions.md`).
- Tailwind CSS v4 features already in use: `@theme` tokens, container queries, `@starting-style`, modern colour functions.
- `lucide-react` for icons.
- Every animation switches off or simplifies under `prefers-reduced-motion`.

**Sub-phases** (one branch, one commit per sub-phase, as in Phases 3 and 4)

- [x] 4R-A Foundation: refined design tokens (type scale, shadows, gradients, radius, richer blue tones), motion primitives (`Reveal`, `Stagger`, page transition wrapper, count-up), icon set, reduced-motion handling, motion tests.
- [x] 4R-B Public site: hero with scroll-linked media and text reveal, navbar that changes on scroll, staggered section reveals, treatment cards with hover depth, animated highlight counters, doctors and branches layout polish, gallery lightbox with shared-element transition, better empty-image treatment while photos are placeholders.
- [x] 4R-C Dashboard: collapsible sidebar with icons and active indicator, animated page transitions, overview cards with count-up and shortcuts, animated list rows and smooth drag-reorder (Motion `Reorder`), toast messages, form sections with a sticky save bar, skeleton loading states, mobile navigation.
- [x] 4R-D Gate (partly): reduced-motion check, keyboard and axe accessibility checks, Lighthouse mobile performance 90+ with animation on, bundle size check, tests for the motion primitives, owner review of the new look.

**Built, and what changed from the plan**

- Added `motion` and `lucide-react`. Motion primitives live in `src/components/motion/` (`MotionProvider`, `Reveal`, `Stagger`, `CountUp`, `PageTransition`). Reveals slide but never fade, so text keeps full contrast.
- Reduced motion: `MotionProvider` plus a CSS rule that removes the reveal offset. Checked by a browser test.
- Public site: staggered treatment cards with hover lift, count-up highlights, hero text reveal, navbar that gains a shadow on scroll. The old CSS-only `.reveal` was replaced by `Reveal`.
- Dashboard: icon sidebar with a sliding active indicator, collapse to icons, phone menu button, page transitions, count-up overview cards, toast for saves, sticky save bar, pulsing skeleton.
- Development follow-up: native React View Transitions wrap public and dashboard routes, with no first-paint animation and a reduced-motion fallback. Gallery opens its native modal with an origin-based animation (rather than a shared-element snapshot), retaining keyboard controls and focus restoration. CMS lists animate row position on drag/drop and Move button changes, with desktop drag and touch/keyboard buttons retained. The richer palette still awaits owner review.
- Gate evidence so far: lint, typecheck, format, build, 278 unit tests and 24 browser tests pass (axe clean at 375px and 1280px on the public page). The subsequent CI runs listed above include authenticated dashboard axe and browser checks; hosted real-media Lighthouse and bundle-size review remain release considerations.

**Features**

- Modern typography, spacing, depth and colour across the public site and dashboard
- JavaScript transitions: scroll reveals, staggered lists, layout and shared-element animation, page transitions
- Icons in the dashboard sidebar and on summary cards
- Toasts, skeletons and sticky save bar in the dashboard
- Everything respects reduced motion

**Actions**

- [ ] Agree the look with the owner (reference sites, palette)
- [x] Build tokens and motion primitives
- [x] Restyle the public sections
- [x] Restyle the dashboard
- [ ] Re-run accessibility, performance and responsive checks (dashboard desktop/mobile axe, responsive navigation and keyboard skip-link checks are now included in Playwright; real-media Lighthouse remains a launch gate)

**Gate**

- [ ] No accessibility regressions (axe clean at 375px and 1280px, full keyboard use)
- [ ] Lighthouse mobile performance 90+, accessibility 95+
- [x] Reduced-motion users get a calm, working site (browser tests).
- [ ] Owner approves the new look

---

## Phase 5: Public site on live data

Status: Development ready (5A to 5D and Phase 5 follow-up implemented and CI-tested; real-media Lighthouse and owner approval remain).

Decisions

- One branch for the whole phase, one commit per sub-phase, following Phases 3 and 4.
- Public reads use a cookie-free Supabase client (`src/lib/supabase/public.ts`) wrapped in `unstable_cache` with one tag, `site-content`. Every dashboard save calls `updateTag` on it, so edits show at once and no rebuild is needed. A one-hour timer is only a safety net.
- Same published-only rules as the dashboard preview (`buildPreview`), so the preview and the site agree.
- Without Supabase environment variables (fresh clone, CI) the site falls back to the typed placeholder content. A failed database read throws and is never cached as "no content".
- Branch and treatment pages use `generateStaticParams` returning nothing, so they build on first visit and unknown or hidden slugs return a real 404 status.

**Sub-phases**

- [x] 5A Homepage on live data: database reads for settings, branches, treatments, doctors, gallery and testimonials, published rows only, hide-when-empty kept, unit tests for the read layer.
- [x] 5B Branch and treatment pages: `/branches/[slug]` and `/treatments/[slug]` with details, related treatments or branches, metadata and not-found handling; homepage cards link to them. Uploaded branch photos now appear on the homepage card and branch detail page, with optimized lazy-loaded images and no empty placeholders.
- [x] 5C Cache revalidation: every dashboard save, show or hide, delete and reorder expires the site cache tag.
- [x] 5D End-to-end tests and gate (partly): `e2e/live-site.spec.ts` (publish, hide, 404, not-found page; needs an admin account). Checked by hand against the local database on a production build: pages return 200, unknown slugs return 404. Lighthouse re-check and owner review still to do.

**Features**

- Homepage reads from the database
- Branch pages at `/branches/[slug]`
- Treatment pages at `/treatments/[slug]`
- Dashboard saves update the public site without a rebuild
- Hidden items never appear

**Actions**

- [x] Replace placeholder data with database reads
- [x] Build branch and treatment pages
- [x] Add cache revalidation on dashboard saves
- [x] Write end-to-end tests: edit in the dashboard, see it on the site (written, not yet run with an admin account)

**Gate**

- [x] Treatment publishing/hiding appears on the site with no redeploy (authenticated CI, 2026-12-24)
- [x] Hidden items stay hidden (unit tests for the read layer; unknown slugs return 404)
- [ ] Lighthouse mobile performance 90+ re-check on live data
- [ ] Owner approves

---

## Phase 6: Appointments, enquiries, notifications

Status: Development ready (6A to 6E and booking follow-up implemented; owner acceptance, hosted validation and actual consent wording remain).

The owner was asked about privacy and consent at the start and did not choose an option, so the default was built: a required consent tick with placeholder wording (`CONSENT_TEXT` in `src/lib/appointment-schema.ts`) and the time it was given stored on each request. The owner still needs to supply the real wording and a privacy page.

**Changes from the plan**

- One branch for the whole phase, branched from `main`, one commit per sub-phase and one PR, instead of one branch per sub-phase (the owner's rule for every phase from here on).
- Added a contact enquiry form on the homepage (`#enquiry`), since the page only had contact details.
- The booking form first sat on the homepage; since 2026-11-28 it is on its own page, `/book-appointment`.
- The per-visitor rate limit lives in the database (`form_rate_limits` and `take_form_slot`), and limits the website's forms (5 an hour per visitor per form). Keys are hashed addresses. Since 2026-11-29 (audit M2, migration `20261129000000_server_only_form_inserts.sql`) the form actions insert with a server-only `SUPABASE_SERVICE_ROLE_KEY` after the rate-limit check and a published-branch and service check. The anonymous insert policies and anonymous access to `take_form_slot` were removed, so a direct API insert with the public key is refused (confirmed locally: HTTP 401). The key must be set in Vercel (see DEPLOYMENT.md); without it the forms show the call-us message.
- A filled honeypot fails validation, so bots get no success message and nothing is stored.
- "Nothing lost if the dashboard was closed": the unread count is the number of rows with status `new`, so it is read from the database on every page load, on reconnect and when the tab becomes visible again. Realtime only makes it instant.

**Sub-phases** (one branch, one commit per sub-phase, as in Phases 3 to 5)

- [x] 6A Form submissions and spam protection: booking and enquiry saved through server actions (`src/app/(public)/actions.ts`), honeypot, per-visitor rate limit, consent tick and consent time. Migration `20261101000000_form_protection.sql`, tests in `supabase/tests/forms.test.sql`.
- [x] 6B Appointments in the dashboard: table with search, filter by branch and status, detail view, status changes (new, confirmed, completed, cancelled) and internal notes.
- [x] 6C Enquiries in the dashboard: table with search, filter by branch and status, detail view, status changes (new, replied, closed).
- [x] 6D Realtime notifications: toast for each new request, unread badge in the sidebar. Migration `20261101000100_realtime.sql` adds the two tables to the realtime publication (admins only receive events, through RLS).
- [x] 6E Tests and gate (partly): `e2e/requests.spec.ts` (booking appears and its status changes, an open dashboard is told at once, enquiry flow, signed-out redirect). Written, not yet run: the server on port 3000 was a stale build and could not be restarted from this session.

**Features**

- Booking form: name, phone, email, branch, service, preferred date and time, message, consent
- Contact enquiry form
- Dashboard appointments table: search, filter by branch and status, view details, change status, internal notes
- Dashboard enquiries table: search, filter, status
- Realtime notification in the dashboard, unread badge, nothing lost if the dashboard was closed
- Spam protection: honeypot and per-visitor rate limit

**Actions**

- [x] Save form submissions to the database through server actions
- [x] Build the dashboard tables and detail views
- [x] Add realtime notifications and unread count
- [x] Add spam protection
- [x] Write tests for validation, rate limit and RLS (unit tests with a faked database, 76 database tests including the rate limit and the realtime publication)

**Gate**

- [x] Submit a booking and see it in the dashboard immediately (authenticated CI, 2026-12-24)
- [x] Appointment and enquiry status changes work (authenticated CI, 2026-12-24)
- [x] Validation, spam and security tests pass (333 unit tests, 76 database tests, lint, typecheck)
- [ ] Owner approves, and gives the real consent wording

---

## Phase 7: Hardening and launch

Status: Development ready (7A and local 7B implemented; 7C and 7D are blocked on the owner's domain and accounts). Status checked 2026-11-08: PR #30 is open with 7A, 7B and a show/hide toggle on the dashboard password fields; CI passes. The deployment runbook ([DEPLOYMENT.md](DEPLOYMENT.md)) and a draft owner guide ([OWNER_HANDOVER.md](OWNER_HANDOVER.md)) are written ahead of the owner's accounts; nothing in them has been run on a live site. Updated 2026-11-29: PR #30 was merged; audit finding M2 (form inserts through the server only) is fixed, so the hosted project and Vercel both need `SUPABASE_SERVICE_ROLE_KEY`; the guides were brought in line with the booking page, hero videos and new design.

Ask the owner: domain and accounts. Not answered yet. Needed before 7C: the clinic's domain, a Vercel account, a hosted Supabase project (client's account) and a sender for reset emails.

**Changes from the plan**

- One branch for the whole phase, branched from `main`, one commit per sub-phase and one PR, instead of one branch per sub-phase (the owner's rule for every phase from Phase 6).
- 7A findings and the open launch checks are in [SECURITY_CHECKLIST.md](SECURITY_CHECKLIST.md).
- A nonce-based Content Security Policy was not used: it makes every page render per request and loses the static public site. The policy sent blocks framing, plugins, base-tag injection and cross-site form posts only.
- Tried loading the animation code lazily (`LazyMotion` with `m` components). It saved 8 KiB of 244 KiB of script and added requests, so it was reverted.

**Sub-phases** (one branch, one commit per sub-phase, as in Phases 3 to 6)

- [x] 7A Security review: reviewed auth, forms, uploads, policies and dependencies; added security headers, stopped the reset link trusting the Host header, switched off public sign-up and raised the minimum password length in `supabase/config.toml`, turned off `X-Powered-By`, removed the `/design-system` page. Lint, typecheck, format check, build and 337 unit tests pass.
- [x] 7B Performance (local work done, 2026-11-08): the first paint was held up by the render-blocking stylesheet (about 740 ms under Lighthouse's phone throttling), so `experimental.inlineCss` is now on in `next.config.ts`. On the placeholder homepage (production build, 7 Lighthouse runs) LCP fell from about 2.1 s to 1.4 s and performance went from a median of 86 (range 53 to 95) to 88 to 90 on every warm run (one cold first run scored 70). What is left is total blocking time of about 400 ms, mostly React hydrating the page, and it is the only thing between the local score and 90. Looked at and not done: loading Zod only when a form is submitted (saves about 24 KiB of unused script, but changes form validation timing and its tests for a small gain), and replacing the Motion reveals with CSS (a visual change for the owner to approve). Lint, typecheck, format check and 24 public browser tests pass. The 90+ target still has to be confirmed on the deployed site with the real hero media (7C), so that check stays open.
- [ ] 7C Deployment: Vercel project on the clinic's domain with environment variables, full end-to-end test on the deployed site. Blocked on the owner's domain and accounts. The runbook with the step-by-step list and test checklist is ready in [DEPLOYMENT.md](DEPLOYMENT.md).
- [ ] 7D Handover and launch: handover guide, owner training, security checklist sign-off, owner approves launch. A draft handover guide with a training checklist is in [OWNER_HANDOVER.md](OWNER_HANDOVER.md); its website address, accounts and support contact are still TBD.

**Features**

- Security review
- Performance tuning of images and video
- Vercel deployment on the clinic's domain
- Owner handover guide and training

**Actions**

- [x] Run security review and fix findings
- [x] Tune performance (CSS inlined; the 90+ Lighthouse check on the deployed site is still open, see 7B)
- [ ] Deploy to Vercel with environment variables
- [ ] Run a full end-to-end test on the deployed site
- [ ] Write the handover guide and train the owner

**Gate**

- [ ] Security checklist signed off
- [ ] Performance and accessibility targets met
- [ ] Owner approves launch

---

## Phase 8: SEO

Status: Development ready (technical and local SEO implemented; launch verification and owner approval pending)

Technical implementation runs on `develop` ahead of launch; indexing and external SEO verification require the deployed site and real content. Basic page metadata and Lighthouse SEO 95+ were covered earlier.

Ask the owner: Google Business Profile access, Search Console access, target keywords and areas (Kottayam, Kochi and later branches).

**Sub-phases** (one branch each, reviewed before the next starts)

- [x] 8A Technical SEO: public metadata and Open Graph/Twitter cards per page using the existing SEO Settings, `sitemap.xml`, `robots.txt`, canonical URLs from the configured domain, clean slugs and descriptive image alt text (including gallery captions). Placeholder pages and previews stay noindex; sitemap includes verified published content only.
- [x] 8B Local SEO: branch-specific titles/descriptions and safely serialized `Dentist` structured data from verified clinic name, branch address, phone and map URL. No unconfirmed branch data is emitted. Validate the schema on the deployed domain before closing the gate.
- [ ] 8C Launch and tracking (`feat/phase-8c-search-console`): submit sitemap to Google Search Console, set up the Google Business Profile for each branch, add analytics, check indexing and Core Web Vitals.

**Launch decision:** search indexing requires `SITE_INDEXING_ENABLED=true` on the approved HTTPS production domain and confirmed website Settings. See [DEPLOYMENT.md](DEPLOYMENT.md). No sitemap submission, analytics or ranking claims before the owner supplies access and approves launch.

**Gate**

- [ ] Structured data validates with no errors
- [ ] Every public page is indexed and in the sitemap
- [ ] Lighthouse SEO 95+ on every page type
- [ ] Owner approves
