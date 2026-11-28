# Diligent Dental Studio Website: Design and Phase Plan

Status: original plan, approved and mostly built (see the status note below).
Date: 2026-10-26

Legend: **[Decided]** was stated or approved by the owner. **[My call]** is a default chosen by the author and open to change. **[Open]** needs an answer before or during the phase noted.

> **Status note (2026-11-29).** This is the original plan, kept as written. The built site differs in these ways; the live record is [PROJECT_PHASES.md](../../PROJECT_PHASES.md).
>
> - **Look:** the blue palette and DM Serif Display and DM Sans (section 4) were replaced by white and neutral surfaces, navy text, one teal accent (`#0F766E`) and Geist. The arched hero window became a rounded frame beside the text.
> - **Homepage order:** now hero, highlights, help selector, clinic highlights, about, why choose us, treatments, branches, doctors, gallery, testimonials, enquiry.
> - **Booking:** the appointment form has its own page, `/book-appointment`, not a homepage section. The homepage keeps a contact enquiry form.
> - **Hero:** plays up to 5 videos in order (files, YouTube or Instagram links), not one video.
> - **Forms:** bookings and enquiries are saved by the server with a server-only key; visitors cannot insert rows directly.
> - **Libraries:** the list in section 3 was a proposal. The app uses `motion`, `lucide-react`, `zod` and the Supabase libraries; carousels, the lightbox, drag reorder and toasts are built in-house.
> - **Next.js** is 16.4.6.

## 1. Intent

Rebuild the Diligent Dental Studio website from scratch as a premium, simple, classic-feeling site. The current site (built with Lovable, private repo `clinicdiligent/clinic-website`) is a reference for content only, not for design or code.

The most important outcome: **the clinic owner edits everything from an admin dashboard, with no developer and no redeployment.** Branches, services, doctors, hero video, gallery and testimonials are all data, never hardcoded in page components. Patients can request appointments, and the owner sees them in the dashboard in real time.

## 2. Goals, non-goals, anti-goals

**Goals**

- Dynamic, multi-branch site. The clinic has 3 to 4 branches today (the current site lists Kottayam and Kochi), and the owner can add more at any time.
- Video-led hero whose media, heading, description and buttons are editable.
- Services shown per branch; doctors with photos, assigned to branches.
- Appointment requests saved to a database and managed in a dashboard with realtime notifications.
- Fast, accessible, mobile-first, search-engine friendly.

**Non-goals (version 1)**

- Live appointment slot availability or calendar sync **[Decided]**: patients pick a preferred date and time, and reception confirms.
- Multiple languages **[Decided]**: English only.
- Multiple dashboard roles **[Decided]**: a single owner account.
- Online payments, patient portals, blog **[My call]**.
- Email, SMS or WhatsApp notifications **[Decided]**: notifications appear in the dashboard in realtime only.

**Anti-goals (a failure even if it technically works)**

- A site that looks like a generic AI or template site.
- Any hardcoded image or video URL in page components.
- Invented claims, statistics, awards or testimonials. Only client-verified facts appear.
- Secrets or the Supabase service-role key reachable from the browser.

## 3. Technology **[Decided unless noted]**

- Next.js (App Router), TypeScript, Tailwind CSS, ESLint. The repo is already scaffolded on Next.js 16.4.3 and React 19.3.1, with Vitest, Playwright, Prettier, Husky and CI.
- `AGENTS.md` warns this Next.js version differs from older versions. **Before writing code in each phase, read the relevant guide in `node_modules/next/dist/docs/`** (routing, request interception/proxy, server actions, caching and revalidation, images).
- Supabase: PostgreSQL, Auth, Storage, Realtime. Vercel for deployment. Public site, dashboard and API live in one Next.js app on one domain.
- Added libraries **[My call]**: `motion` (restrained animation), `lucide-react` (icons), `embla-carousel-react` (carousels), `yet-another-react-lightbox` (gallery), `react-hook-form` + `zod` (forms and shared validation), `@supabase/supabase-js` + `@supabase/ssr`, `shadcn/ui` primitives (dashboard only), `@dnd-kit` (reordering), `sonner` (toasts). Not used: template kits, GSAP, Three.js, parallax. Each is installed in the phase that needs it, not upfront.

## 4. Visual design: Direction C layout, client blue palette **[Decided]**

Chosen from three mockups (saved in `.superpowers/brainstorm/`, not committed).

- **Palette [Decided, supplied by the owner]:** ink `#021024`, navy `#052659`, steel `#5483B3`, mist `#7DA0CA`, ice `#C1E8FF`. Cloud `#F4FAFF` is a very light tint of ice, added by the author as the page background **[My call]**. Navy and ink are used for all text and primary buttons (14:1 and 18:1 on cloud). Steel (3.8:1) and mist (2.6:1) are too light for text and are used only for focus rings, borders and decoration.
- **Type:** DM Serif Display for headings, DM Sans for body.
- **Hero:** the clinic video plays inside an arch-shaped window. The headline sits to the left and the short text and two buttons to the right. On narrow screens it stacks. The hero is the one memorable element, so the rest of the page stays quiet.
- **Hero behavior:** muted, looping, inline video with a poster image. The poster replaces the video on mobile, when the browser reports data-saver, and under reduced-motion preference.
- **Principles:** generous whitespace, few sections, one source of truth for each fact (a service or phone number appears once and is reused), no decoration without purpose, subtle motion only. Avoid duplicated service lists, all-caps label stacks and unsupported statistics, which are weaknesses seen on both reference sites.
- **References:** topmosthealthcare.in (image-led treatment cards, persistent WhatsApp/call CTA, clear per-branch contact details) and kamaladental.com (video hero with two CTAs, doctor strip, on-page booking form). Borrow structure, not appearance.

**Homepage order:** navbar, video hero, slim highlights strip (only verified facts), about, treatments, branches, doctors, gallery, testimonials, appointment form, contact and footer. Staff have their own page, not the homepage **[My call]**.

## 5. Data model (content is data)

All content tables carry `is_published`, `sort_order`, `created_at`, `updated_at`. Names are proposals.

- `website_settings`: single row. Hero heading, description, button labels and links, hero video, poster, clinic name, tagline, logo, social links, SEO defaults.
- `branches`: name, slug, address, phones, email, map embed/directions link, opening hours, photos, publish flag. Each branch gets its own page.
- `services`: master list. Title, slug, short description, long description, image, sub-treatments.
- `branch_services`: which services each branch offers (many to many) **[Decided: services are shown per branch]**.
- `doctors`: name, qualifications, specialization, bio, photo. A `type` column (doctor or staff) lets staff share the table **[My call]**.
- `doctor_branches`: which branches each doctor works at (many to many) **[My call]**.
- `website_media`: gallery images and videos. URL or storage path, type, category, optional branch, caption.
- `testimonials`: patient name (as consented), text, rating, source, approved flag. Only approved rows show.
- `appointments`: name, phone, email, branch, service, preferred date and time, message, status (new, confirmed, completed, cancelled), internal notes.
- `enquiries`: name, phone/email, message, branch, status.
- `admins`: user ids allowed into the dashboard.

## 6. Media strategy

- **Images:** direct upload to Supabase Storage, shown through `next/image` for responsive sizes. Validate type (JPEG, PNG, WebP) and size on the server before accepting.
- **Videos:** short compressed hero loops (about 5 to 10 MB, MP4 or WebM) go in Supabase Storage. Longer or larger videos use a hosted URL (YouTube or Vimeo embed, or a video host such as Mux or Cloudflare Stream) **[Open: decide in Phase 4 once the real video sizes are known; Supabase's free plan caps files at 50 MB]**. Videos are never stored in PostgreSQL.
- Posters for every video. Mobile never downloads the large hero video.

## 7. Security **[Decided]**

- All `/dashboard` routes (except login) and all admin API routes and server actions require an authenticated user **who is in `admins`**. Check on the server every time, not only in the UI.
- Row Level Security on every table. Public can read only published, non-sensitive rows, and can only insert into `appointments` and `enquiries`. Only admins can write content or read appointments and enquiries.
- Service-role key only in server code, never in client bundles.
- Public forms: Zod validation on the server, honeypot field and rate limiting.
- Upload validation (type, size, filename) and admin-only upload endpoints.
- No secrets in the repository. The old site has a form-service key hardcoded in its source and it is not reused.

## 8. Phases and gates

Each phase is built on its own git branch. A phase is finished only when its gate passes and the owner approves. The next phase does not start before that.

**Git rule:** nothing is committed, pushed, merged or opened as a PR without the owner's explicit approval each time (from the owner's global instructions).

### Phase 0: Foundation

Build: design tokens and fonts for Direction C, base components (button, card, input, section wrapper), folder structure (`(public)` and `dashboard` route groups, `components/`, `lib/`), Supabase project connection and environment variable handling.
Gate: lint, typecheck, tests and build pass. A preview page for the design system looks correct at mobile, tablet and desktop widths.

### Phase 1: Public homepage with placeholder data

Build: navbar, arched video hero, highlights, treatments, branches, doctors, gallery with lightbox, testimonials, appointment form (UI and validation only), footer. Data comes from typed placeholder files shaped like the future tables. Anything not supplied by the client is visibly marked as placeholder.
Gate: component tests, Playwright flows, responsive check, keyboard and screen-reader basics, form labels and focus states, Lighthouse performance and accessibility targets.

### Phase 2: Database and storage

Build: migrations for all tables, storage buckets, RLS policies, seed data from the client's real content (see section 9).
Gate: automated security tests prove public read limits, insert-only forms, and admin-only writes. Migrations apply cleanly to a fresh database.

### Phase 3: Login and dashboard shell

Build: `/dashboard/login`, route protection, admin check, sidebar layout, empty and loading states.
Gate: every dashboard route, API route and server action rejects unauthenticated and non-admin requests. Verified by tests, not by eye.

### Phase 4: Content management

Build: dashboard pages for hero and settings, branches, services (including per-branch assignment), doctors and staff (with photo upload and branch assignment), gallery (upload, categories, reorder, hide), testimonials. Draft versus published, and a preview where practical.
Gate: create, edit, delete and reorder work for each entity. Invalid files and oversize uploads are rejected on the server.

### Phase 5: Public site on live data

Build: replace placeholder data with database reads, add branch pages, revalidate cached pages when the dashboard saves.
Gate: an edit made in the dashboard appears on the public site without a rebuild or redeploy. Hidden items do not appear.

### Phase 6: Appointments, enquiries and notifications

Build: real booking form (branch, service, preferred date and time) and enquiry form saved to the database, dashboard tables with search, filters and status changes, realtime notification when a new request arrives.
Gate: submit a booking, see it appear in the dashboard immediately, change status. Validation, spam protection and RLS tests pass.

### Phase 7: Hardening and launch

Build: security review, performance and image/video tuning, Vercel deployment, short owner handover guide.
Gate: full end-to-end run on the deployed site, security checklist signed off, performance and accessibility targets met.

### Phase 8: SEO

Build: metadata and Open Graph per page, sitemap and robots, local business structured data per branch, Search Console and Google Business Profile setup, analytics.
Gate: structured data validates, every public page is indexed, Lighthouse SEO 95 or higher on every page type.

## 9. Known real content (from the current site)

Safe to reuse after the client confirms:

- Name: Diligent Dental Studio. Tagline: "Counting smiles ahead!"
- Branches: Kaipuzha, Kottayam (near Town Hall, 686001) and Kakkanad, Kochi (Gold Souk Grande, 682030), with phone numbers and map links in the old repo.
- Hours: Mon to Sat 10:00 am to 7:30 pm, Sundays by appointment.
- Ten service categories with sub-treatments, and a doctor list with qualifications. Only three doctor photos exist; the rest were placeholders.
- Social: Instagram and Facebook links. Email in the old footer.

Do not reuse without client confirmation: the "achievements" (Best Dental Practice Award 2023, Patient Choice Award 2022 to 2024 and others), which look like generated filler.

## 10. Open items for the owner

1. Which branches exist today (the old site shows two, the client says 3 to 4), and each branch's address, phone, hours and map link.
2. Which services each branch offers, and which doctors work at which branch.
3. The hero video files, clinic photos, logo and doctor photos, and permission to use them.
4. Verified highlight facts (years of practice and so on), or confirmation to omit the strip.
5. Real, consented testimonials, or confirmation to ship without that section at first.
6. Supabase and Vercel accounts, domain name, and who owns them.
7. Whether a privacy policy and form consent text are needed at launch, since appointment data is health-adjacent.
8. Video hosting choice (Phase 4), based on real file sizes.

## 10a. Owner answers and deferred decisions

- **Accounts and cost [Decided]:** every platform (Supabase, Vercel, domain) runs on free plans. The client owns and manages the accounts, and we provide training. Design for free-plan limits: 50 MB per file on Supabase Storage, so long videos use a hosted URL; no paid add-on services.
- **Privacy and consent [Deferred]:** privacy policy, form consent text and data region are to be discussed later. Ask the owner at the start of Phase 1 (form design) and again in Phase 6, and record the answer here.
- **Content confirmation [Deferred]:** who approves content and whether old-site data may be loaded as provisional is to be discussed later. Ask at the start of Phase 2 (seed data), and record the answer here.
- Open items 5 to 8 in section 10 are asked in their phases: testimonials in Phase 1, the video host in Phase 4, domain and accounts in Phase 7.

## 11. Calls made after the builder review **[My call, change any]**

- **Seed content:** Phase 2 may seed from the old site's content, flagged `unconfirmed` in the dashboard until the owner confirms each item. The old repo is readable with the owner's GitHub login. Branches are fully dynamic: the two known branches are seeded and the owner adds the rest in the dashboard.
- **Routes:** the homepage is global. It shows the master list of treatments and a branches section. `/branches/[slug]` shows that branch's services, doctors, hours and map. `/treatments/[slug]` is a treatment detail page that lists the branches offering it. Doctors appear on the homepage with a branch filter. There are no individual doctor pages in version 1.
- **Booking before Phase 6:** the form is not shown on a live site until Phase 6 is done (launch is Phase 7). The dashboard keeps new requests as unread with a count badge, so a missed realtime notification is not lost. The public site has a sticky call and WhatsApp button on mobile as a fallback.
- **Rate limiting:** a per-IP counter stored in Postgres plus the honeypot field. No extra paid service in version 1.
- **Admin account:** email and password through Supabase Auth. The first owner is created by a seed script or the Supabase dashboard, and password reset uses Supabase's email flow.
- **Quality targets:** Lighthouse mobile performance 90 or higher, and 95 or higher for accessibility, best practices and SEO. The pages meet WCAG 2.2 AA.
- **Hero on mobile:** phones show the poster by default. The owner can optionally upload a small mobile video (about 2 MB or less), which plays unless data-saver or reduced motion is on.
