# Diligent Dental Studio website

Public website and admin dashboard for a dental clinic, built as one Next.js app on one domain. The public site is a single-page homepage; the dashboard is a protected admin area backed by Supabase (PostgreSQL, Auth, Storage).

## Status

The project is built in phases. Phases 0 to 6 are built: foundation, public homepage, database and storage (local Supabase), login and dashboard shell, content management, the public site on live data, and appointments, enquiries and notifications. Phase 7 (hardening and launch) is in progress and waits on the clinic's domain and hosting accounts. Phase 8 (SEO) has not started.

- Phase tracker (features, actions, gates): [docs/PROJECT_PHASES.md](docs/PROJECT_PHASES.md)
- Design spec: [docs/superpowers/specs/2026-10-26-dental-clinic-website-design.md](docs/superpowers/specs/2026-10-26-dental-clinic-website-design.md)

## Tech stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4, Geist through `next/font`
- Supabase (`@supabase/ssr`, `@supabase/supabase-js`) for Auth, PostgreSQL and Storage
- Zod for form and auth validation
- Vitest and Testing Library for unit tests, Playwright and axe for browser and accessibility tests
- ESLint, Prettier, Husky and lint-staged

> This Next.js version has breaking changes from older releases. Read the relevant guide in `node_modules/next/dist/docs/` before writing framework code (see [AGENTS.md](AGENTS.md)).

## How the app works

**Public site** (`src/app/(public)`): a static homepage made of sections in `src/components/home` (hero, highlights, about, treatments, branches, doctors with branch filter, gallery with lightbox, testimonials, appointment form), plus the navbar, footer and sticky call and WhatsApp bar from `src/components/site`. It reads published content from Supabase (`src/lib/site/queries.ts`); dashboard changes reach the site through cache tags. Sections hide when their data is empty. The appointment and enquiry forms validate with shared Zod schemas, are rate limited per visitor and save to the database.

**Dashboard** (`src/app/dashboard`): email and password login, logout and password reset by email (`/dashboard/login`, `/forgot-password`, `/reset-password`, `/auth/callback`). The shell has a sidebar with unread counts, summary cards and empty and loading states. Pages manage appointments, enquiries, website content, branches, treatments, doctors, staff, gallery, testimonials and settings, with a preview of the homepage. The password reset email link is built from `NEXT_PUBLIC_SITE_URL`; without it in production the reset page says reset emails are not set up.

**Route protection:** `src/proxy.ts` refreshes the Supabase session for `/dashboard/*` and `/auth/*` only, so the public site stays static. Every dashboard page, route handler and server action also checks the user server-side (`requireAdmin` and `assertAdmin` in `src/lib/auth/admin.ts`). Admins are the users listed in `public.admins`. Authorization tests cover every page, route handler and server action.

**Database** (`supabase/`): migrations create the content tables, forms and admins tables, storage buckets and row level security policies. `supabase/seed.sql` holds seed data and `supabase/tests` holds pgTAP tests for the schema, RLS, storage and seed.

## Project structure

```
src/
  app/            Routes: (public) site, dashboard, auth callback, error and 404 pages
  components/     home/, site/, dashboard/, ui/ (button, card, field, section, container)
  data/           Typed placeholder data and types
  lib/            Zod schemas, auth helpers, Supabase clients and generated types
  proxy.ts        Session refresh for dashboard and auth routes
supabase/         Config, migrations, seed and database tests
e2e/              Playwright tests
scripts/          create-owner.mjs (first admin account)
docs/             Phase tracker and design spec
```

## Getting started

Requirements: Node.js 22 and Docker (for the local Supabase stack).

1. Install dependencies:

   ```bash
   npm install
   ```

2. Start local Supabase (applies migrations and seed data), then print its URL and keys:

   ```bash
   npm run db:start
   npx supabase status
   ```

3. Copy `.env.example` to `.env.local` and fill in:

   ```
   NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<publishable key from supabase status>
   SUPABASE_SERVICE_ROLE_KEY=<secret key from supabase status>
   ```

   The service-role key is read only by the server, to save the booking and enquiry forms (visitors cannot insert rows directly). Without it the forms show the "please call us" message. It is the local demo key, but still never prefix it with `NEXT_PUBLIC_` or commit it.

4. Create the first owner account (the script reads `SUPABASE_SERVICE_ROLE_KEY` from `.env.local`):

   ```bash
   node --env-file=.env.local scripts/create-owner.mjs <email> <password>
   ```

   The password must be at least 10 characters.

5. Run the dev server and open [http://localhost:3000](http://localhost:3000). The dashboard is at `/dashboard/login`.

   ```bash
   npm run dev
   ```

The public homepage works without Supabase; only the dashboard needs it.

## Scripts

| Command                           | What it does                                                  |
| --------------------------------- | ------------------------------------------------------------- |
| `npm run dev`                     | Start the dev server                                          |
| `npm run build` / `npm start`     | Production build and server                                   |
| `npm run lint`                    | ESLint                                                        |
| `npm run typecheck`               | Generate Next.js types, then `tsc --noEmit`                   |
| `npm test` / `npm run test:watch` | Unit tests (Vitest)                                           |
| `npm run test:e2e`                | Browser and accessibility tests (Playwright)                  |
| `npm run format` / `format:check` | Prettier write and check                                      |
| `npm run db:start` / `db:stop`    | Start and stop local Supabase                                 |
| `npm run db:reset`                | Rebuild the local database from migrations and seed           |
| `npm run db:test`                 | Database tests (RLS, storage, schema, seed); needs Docker     |
| `npm run db:types`                | Regenerate `src/lib/supabase/database.types.ts` from local DB |

## Workflow

- Work happens on feature branches and merges to `main` through pull requests, reviewed by code owners (`.github/CODEOWNERS`).
- A Husky pre-commit hook runs lint-staged (ESLint and Prettier on staged files).
- CI (`.github/workflows/ci.yml`) runs format check, lint, typecheck, unit tests and build, plus Playwright tests in a second job.
- After finishing a phase, update [docs/PROJECT_PHASES.md](docs/PROJECT_PHASES.md).

## Not done yet

- Phase 1F: approval evidence and Lighthouse on the real hero media
- Phase 2: owner approval, then the hosted Supabase project and migration push
- Phase 4: content management in the dashboard
- Phase 5: public site reading live data
- Phase 6: saving appointments and enquiries, notifications
- Phase 7: hardening and launch (security review done, see [docs/SECURITY_CHECKLIST.md](docs/SECURITY_CHECKLIST.md); deployment and handover wait on the owner's domain and accounts)
- Phase 8: SEO
