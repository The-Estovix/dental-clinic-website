# Deployment runbook (Phase 7C)

Steps to put the site live once the owner provides the accounts. Hosted Supabase, Vercel and domain setup have not been verified. Last updated 2026-12-24. Tick the boxes as you go and note any change in [PROJECT_PHASES.md](PROJECT_PHASES.md).

## Before you start (from the owner)

- [ ] The clinic's domain, and access to its DNS settings
- [ ] A Vercel account (the client's, not a personal one)
- [ ] A hosted Supabase project in the client's account
- [ ] An email sender (SMTP details) for password reset emails

## 1. Hosted Supabase

1. Link the project: `npx supabase login`, then `npx supabase link --project-ref <ref>`.
2. Apply the migrations: `npx supabase db push`. This creates the tables, policies, storage buckets and realtime setup in `supabase/migrations`.
3. Load the first content. `supabase/seed.sql` only runs on a local `db:reset`, so run it once by hand in the SQL editor (or `psql`). Every row is marked `is_placeholder`; the owner replaces them from the dashboard.
4. Authentication settings (Authentication, Providers, Email):
   - [ ] Turn off "Allow new users to sign up"
   - [ ] Minimum password length 10
   - [ ] Leaked password protection on, if the plan offers it
5. URL settings (Authentication, URL Configuration):
   - [ ] Site URL is the live domain, for example `https://<domain>`
   - [ ] Redirect URLs list only that domain, written as `https://<domain>/**` so the password reset link (`/auth/callback?next=...`) is allowed. A bare domain only matches the home page.
6. Email (Authentication, SMTP settings):
   - [ ] Enter the clinic's SMTP sender. The built-in sender allows only a few emails an hour, and reset emails would fail.
7. Copy the project URL and the publishable key (Project Settings, API) for step 2.

## 2. Vercel

1. Import the GitHub repository and use the default Next.js settings (Node 22, `npm run build`).
2. Set these environment variables for Production:

| Name                                   | Value                                              |
| -------------------------------------- | -------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL`                 | The live domain with `https://`, no trailing slash |
| `NEXT_PUBLIC_SUPABASE_URL`             | The hosted project URL                             |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | The hosted publishable key                         |
| `SUPABASE_SERVICE_ROLE_KEY`            | The hosted secret (service-role) key, server only  |

`SUPABASE_SERVICE_ROLE_KEY` lets the server save booking and enquiry forms, because visitors can no longer insert rows directly (this stops anyone with the public key from skipping the rate limit). It has no `NEXT_PUBLIC_` prefix, so it is never sent to the browser. Mark it Sensitive in Vercel, never print it in logs, and never use it anywhere else in the app. Without it the forms show the "please call us" message.

3. Before a hosted deploy, run the configuration-shape check using environment values supplied securely by the owner (never paste secrets into chat or logs): `node --env-file=.env.local scripts/check-release-env.mjs --mode staging` for an isolated preview project, and `--mode production` for the approved production environment. This does not authenticate to Supabase; validate credentials, migrations and content separately. Do not enable indexing for preview. See [RELEASE_READINESS.md](RELEASE_READINESS.md).
4. Add the domain under Domains and set the DNS records Vercel shows. Wait for the certificate.
5. Deploy, then confirm `NEXT_PUBLIC_SITE_URL` matches the domain exactly. The password reset link and canonical URLs are built only from it in production.
6. Keep `SITE_INDEXING_ENABLED` unset or false during review. After launch approval, confirm Settings and all published branch/treatment content, set `SITE_INDEXING_ENABLED=true` for **Production only**, and redeploy. Check `/robots.txt`, `/sitemap.xml`, canonical tags and branch JSON-LD on the actual domain. Preview deployments remain noindex; submit the sitemap to Search Console only after the check.

## 3. Owner account

Run from a trusted computer once, with the hosted URL already set and the secrets entered in non-echoing prompts rather than in shell history or command arguments:

```bash
(
  export NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
  read -rsp "Service role key: " SUPABASE_SERVICE_ROLE_KEY; echo
  read -rsp "Owner password: " OWNER_PASSWORD; echo
  export SUPABASE_SERVICE_ROLE_KEY OWNER_PASSWORD
  node scripts/create-owner.mjs "owner@example.com"
)
```

Replace the example URL and email before running. The subshell discards the secret environment values when it exits.

- [ ] Open Authentication, Users in Supabase and confirm only the owner account exists
- [ ] Log in at `/dashboard/login` and change the password if it was shared

## 4. End-to-end test on the deployed site

- [ ] Home page loads, all public pages (`/book-appointment`, a branch page and a treatment page) load, no console errors
- [ ] Book an appointment on `/book-appointment` (also try arriving from a branch or treatment page, which should pre-fill the choice) and send an enquiry from the home page; both appear in the dashboard and the sidebar count goes up
- [ ] Rate limit: a sixth form submission within an hour from one visitor is refused
- [ ] Direct insert is refused: a request to the Supabase REST API with only the publishable key cannot insert into `appointments` or `enquiries` (HTTP 401)
- [ ] Log in, edit a treatment, a doctor and the website settings; the public page shows the change
- [ ] Upload a gallery image and a hero image or video; both display (a YouTube link also plays in the hero)
- [ ] Forgot password: the email arrives and the link opens on the live domain, not localhost
- [ ] Sign-up is off: `/dashboard/login` has no sign-up option, and the Supabase sign-up endpoint is refused
- [ ] Response headers: `curl -I https://<domain>` shows the Content Security Policy, `X-Frame-Options`, `nosniff`, HSTS and no `X-Powered-By`
- [ ] Mobile check on a real phone
- [ ] Lighthouse (mobile) 90+ performance, 95+ SEO and accessibility on the deployed site with the real hero media
- [ ] Re-run `npm run db:reset` and `npm run db:test` locally (Docker on) so the database tests still pass against the final migrations

## 5. After the test

- [ ] Remove or replace placeholder rows before launch (the dashboard marks them)
- [ ] Tick the matching rows in [SECURITY_CHECKLIST.md](SECURITY_CHECKLIST.md)
- [ ] Update Phase 7C in [PROJECT_PHASES.md](PROJECT_PHASES.md)

## Rollback

Vercel keeps every deployment: open Deployments and promote the previous one. Database changes are not rolled back by Vercel; take a Supabase backup before any later migration.

CMS catalog saves require migration `20261224000100_atomic_catalog_save.sql` to save an entity and its linked branches or treatments atomically. CMS ordering requires migration `20261224000000_atomic_content_reorder.sql` before deploying the matching frontend; it saves an entire list in one authorized transaction. Apply and verify it in the approved hosted environment as part of the existing migration runbook.
