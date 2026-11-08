# Security checklist (Phase 7A)

Reviewed on 2026-11-01 against the code on `feat/phase-7-hardening-and-launch`. Status values: Pass (checked, with the evidence named), Fixed (found in this review and changed), Open (needs a decision, an account or the deployed site).

## Code and database

| Area                                   | Status | Evidence or change                                                                                                                                                                    |
| -------------------------------------- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Admin check on every dashboard surface | Pass   | `requireAdmin`, `assertAdmin` and `adminGuard` in `src/lib/auth/admin.ts`; `src/app/dashboard/__tests__/authorization.test.ts` covers every page, route handler and server action     |
| Admin check uses a validated session   | Pass   | `getUser()` (validated with Supabase) plus `public.is_admin()`, the same function the RLS policies use. The proxy only redirects as a convenience                                     |
| Row Level Security on every table      | Pass   | `supabase/tests/rls.test.sql`, `storage.test.sql`, `forms.test.sql` (76 database tests at the last run)                                                                               |
| Service-role key                       | Pass   | Never read by the app. Only `scripts/create-owner.mjs` uses it, run by hand                                                                                                           |
| Secrets in the repository              | Pass   | `.env*` is ignored except `.env.example`; no key-like values in `src`                                                                                                                 |
| Uploads                                | Pass   | Size and file signature checked on the server, random file names, admin-only buckets for writes, https-only links (`src/lib/cms/upload.ts`)                                           |
| Public forms                           | Pass   | Server-side Zod validation, honeypot, per-visitor rate limit, consent time stored                                                                                                     |
| Open redirects                         | Pass   | `safeDashboardPath` only allows same-site `/dashboard` paths                                                                                                                          |
| Cross-site scripting                   | Pass   | No `dangerouslySetInnerHTML`, `innerHTML` or `eval` in `src`                                                                                                                          |
| Dependencies                           | Pass   | `npm audit --omit=dev` found 0 vulnerabilities on 2026-11-01                                                                                                                          |
| Security headers                       | Fixed  | `next.config.ts` now sends a Content Security Policy (framing, plugins, base tag, form targets), `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS. Tested  |
| Password reset link host               | Fixed  | In production the link is built only from `NEXT_PUBLIC_SITE_URL`. Before, a missing value fell back to the request's Host header, which a caller can set. Tested                      |
| Public sign-up                         | Fixed  | `supabase/config.toml` now has sign-up off (the owner account is made by script) and a 10 character minimum password, matching the app. The hosted project needs the same (see below) |
| `/design-system` page                  | Fixed  | Removed, with its tests. The route now returns 404                                                                                                                                    |
| `X-Powered-By` header                  | Fixed  | Turned off                                                                                                                                                                            |

## Known limits (accepted for version 1, decision needed)

- **Direct API inserts skip the website's rate limit.** Anyone holding the public key can insert into `appointments` and `enquiries`, or call `take_form_slot` with their own key and limit, without going through the form. The honeypot applies to the form only; the database still enforces field lengths. A real fix needs a server-only key (the form action would insert, and anonymous inserts would be revoked) or a CAPTCHA such as Cloudflare Turnstile. Recommended before launch if the clinic expects spam.
- **The rate limit trusts `x-forwarded-for`.** That is safe on Vercel, which sets the header itself. It is not safe behind a proxy that passes the client's value through.
- **The content policy allows inline scripts.** A nonce-based policy needs every page to render per request, which would lose the static, cached public site. The policy still blocks the framing and injection attacks listed above.

## Open until the hosted project and deployed site exist

- [ ] Hosted Supabase: turn off "Allow new users to sign up" (Authentication, Providers, Email), set the minimum password length to 10, and turn on leaked password protection if the plan offers it
- [ ] Hosted Supabase: set Site URL to the live domain and list only that domain under Redirect URLs
- [ ] Hosted Supabase: use the clinic's own SMTP sender for reset emails (the built-in sender is limited to a few emails an hour)
- [ ] Vercel: set `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; never add the service key
- [ ] Create the real owner account with `scripts/create-owner.mjs`, then confirm the account list holds only that one
- [ ] Re-run the database tests against a fresh hosted-equivalent database (`db:reset`, `db:test`) with Docker on
- [ ] Check the response headers on the live domain (`curl -I`)
- [ ] Owner supplies the real consent wording and a privacy page (Phase 6 left placeholder text)
- [ ] Sign-off by the owner
