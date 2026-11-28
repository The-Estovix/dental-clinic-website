# Project rules

## Large files

- Never read `docs/PROJECT_PHASES.md` whole. It is about 500 lines. Search it with Grep, or read only the lines you need with `offset` and `limit`.

# Project overview (technical)

Diligent Dental Studio: public website and admin dashboard for a multi-branch dental clinic, built as one Next.js app on one domain. The public site is a static homepage plus treatment, branch and booking pages. The dashboard is a protected admin area backed by Supabase (PostgreSQL, Auth, Storage).

Status (checked 2026-11-29): phases 0 to 6 built, design refresh (teal accent, Geist) merged; phase 7 (hardening and launch) waits on the clinic's domain and hosting accounts; phase 8 (SEO) not started. Tracker: [docs/PROJECT_PHASES.md](docs/PROJECT_PHASES.md) (update it after each phase). Design spec: `docs/superpowers/specs/2026-10-26-dental-clinic-website-design.md`.

## Tech stack

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS 4, Geist through `next/font`, `motion` for animation, `lucide-react` icons
- Supabase (`@supabase/ssr`, `@supabase/supabase-js`) for Auth, PostgreSQL and Storage
- Zod for form, auth and CMS validation
- Vitest and Testing Library for unit tests, Playwright and axe for browser and accessibility tests
- ESLint, Prettier, Husky and lint-staged

This Next.js version has breaking changes from older releases. Read the relevant guide in `node_modules/next/dist/docs/` before writing framework code (see [AGENTS.md](AGENTS.md)).

## Project structure

```
src/
  app/
    (public)/       Static site: home page, treatments/[slug], branches/[slug],
                    book-appointment, actions.ts (form server actions), error and loading
    dashboard/      Admin area. login, forgot-password, reset-password are open;
                    (shell)/ holds the protected pages: appointments, enquiries,
                    website-content, branches, services (treatments), doctors, staff,
                    gallery, testimonials, settings, preview
    auth/callback/  Password reset email link handler
  components/
    home/           Homepage sections (hero with hero-media and hero-embed, highlights,
                    help-selector, clinic-highlights, about, why-choose-us, treatments,
                    branches, doctors, gallery and lightbox, testimonials, enquiry form)
                    and the appointment form used by /book-appointment
    site/           Navbar, mobile menu, footer, sticky call and WhatsApp bar
    dashboard/      Dashboard shell; cms/ (edit forms) and inbox/ (appointments, enquiries)
    motion/         Animation helpers (reveal, stagger, count-up, page transition)
    ui/             Shared parts (button, card, field, password input, section, container)
  data/             Typed placeholder data and shared types
  lib/
    auth/           requireAdmin, assertAdmin, route lists
    cms/            Dashboard schemas, mappers, upload and video-link helpers
    inbox/          Appointment and enquiry queries, formatting, unread counts
    forms/          Public form submit logic
    site/           Published-content queries, cache tags, revalidation
    supabase/       Browser, server, public and service clients, env checks,
                    session proxy helper, generated database types
    *-schema.ts     Zod schemas for appointment, enquiry and auth forms
  proxy.ts          Session refresh for /dashboard/* and /auth/* only
supabase/           config.toml, migrations, seed.sql, tests/ (pgTAP)
e2e/                Playwright specs (home, quality, requests, live-site, dashboard-cms)
scripts/            create-owner.mjs (creates the first admin account)
docs/               PROJECT_PHASES, DEPLOYMENT, OWNER_HANDOVER, SECURITY_CHECKLIST, specs
.github/            CI workflow, CODEOWNERS, dependabot, PR template
```

## How it works

- **Public site:** reads published content from Supabase through `src/lib/site/queries.ts`. Dashboard saves revalidate cache tags so changes reach the site. Sections hide when their data is empty. Appointment and enquiry forms validate with shared Zod schemas, are rate limited per visitor, and are saved through server actions using the service-role key (visitors cannot insert rows directly; migration `server_only_form_inserts`).
- **Hero media:** up to 5 videos from `website_settings` (uploaded files, or YouTube and Instagram links parsed by `src/lib/cms/video-embed.ts`); other video page links are rejected.
- **Booking:** `/book-appointment` reads branch, treatment or reason from the link on the client, so the page stays static.
- **Dashboard:** email and password login, logout, password reset by email. The reset link uses `NEXT_PUBLIC_SITE_URL`; without it in production the reset page says reset emails are not set up.
- **Route protection:** `src/proxy.ts` refreshes the session only for `/dashboard/*` and `/auth/*`, so the public site stays static. Every dashboard page, route handler and server action also checks the user server-side (`requireAdmin` / `assertAdmin` in `src/lib/auth/admin.ts`). Admins are the users in `public.admins`. Authorization tests cover every page, route handler and server action.
- **Database:** migrations create content tables, forms and admins tables, storage buckets and row level security policies. `supabase/seed.sql` holds seed data; `supabase/tests` holds pgTAP tests for schema, RLS, storage, forms and seed.

## Getting started

Requirements: Node.js 22 and Docker (for local Supabase).

1. `npm install`
2. `npm run db:start`, then `npx supabase status` to print the URL and keys.
3. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `SUPABASE_SERVICE_ROLE_KEY`. The service-role key is server-only: never prefix it with `NEXT_PUBLIC_` or commit it. Without it the forms show the "please call us" message.
4. Create the first owner: `node --env-file=.env.local scripts/create-owner.mjs <email> <password>` (password at least 10 characters).
5. `npm run dev`, then open http://localhost:3000. The dashboard is at `/dashboard/login`.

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
