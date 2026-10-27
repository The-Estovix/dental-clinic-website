-- Content tables. Shapes follow src/data/types.ts.
-- is_placeholder marks rows the owner has not confirmed yet (seed data from the old site).
-- RLS is enabled with no policies, so nothing is readable through the API until Phase 2D adds them.

create table public.website_settings (
  -- Single row: the primary key can only ever be true.
  id boolean primary key default true check (id),
  clinic_name text not null,
  tagline text not null default '',
  hero_heading text not null default '',
  hero_description text not null default '',
  hero_primary_cta_label text not null default '',
  hero_primary_cta_href text not null default '',
  hero_secondary_cta_label text not null default '',
  hero_secondary_cta_href text not null default '',
  hero_video_url text,
  hero_mobile_video_url text,
  hero_poster_url text,
  hero_poster_alt text not null default '',
  -- [{ "value": "...", "label": "..." }]
  highlights jsonb not null default '[]' check (jsonb_typeof(highlights) = 'array'),
  about_heading text not null default '',
  about_paragraphs text[] not null default '{}',
  email text not null default '',
  whatsapp_number text not null default '',
  instagram_url text not null default '',
  facebook_url text not null default '',
  logo_url text,
  -- Defaults for pages that do not set their own metadata.
  seo_title text not null default '',
  seo_description text not null default '',
  seo_image_url text,
  is_placeholder boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.branches (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  address text not null default '',
  phones text[] not null default '{}',
  email text not null default '',
  map_url text not null default '',
  -- Photo URLs in display order.
  photo_urls text[] not null default '{}',
  -- [{ "days": "Mon - Sat", "hours": "9:00 AM - 6:00 PM" }]
  opening_hours jsonb not null default '[]' check (jsonb_typeof(opening_hours) = 'array'),
  is_published boolean not null default false,
  sort_order integer not null default 0,
  is_placeholder boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  short_description text not null default '',
  long_description text not null default '',
  -- [{ "title": "...", "description": "..." }]
  sub_treatments jsonb not null default '[]' check (jsonb_typeof(sub_treatments) = 'array'),
  image_url text,
  is_published boolean not null default false,
  sort_order integer not null default 0,
  is_placeholder boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.branch_services (
  branch_id uuid not null references public.branches (id) on delete cascade,
  service_id uuid not null references public.services (id) on delete cascade,
  primary key (branch_id, service_id)
);
create index branch_services_service_id_idx on public.branch_services (service_id);

create table public.doctors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  qualifications text not null default '',
  specialization text not null default '',
  bio text not null default '',
  photo_url text,
  -- Staff share the table but are not shown on the homepage.
  type text not null default 'doctor' check (type in ('doctor', 'staff')),
  is_published boolean not null default false,
  sort_order integer not null default 0,
  is_placeholder boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.doctor_branches (
  doctor_id uuid not null references public.doctors (id) on delete cascade,
  branch_id uuid not null references public.branches (id) on delete cascade,
  primary key (doctor_id, branch_id)
);
create index doctor_branches_branch_id_idx on public.doctor_branches (branch_id);

create table public.website_media (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('image', 'video')),
  -- Null until the client supplies the file.
  url text,
  category text not null default '',
  branch_id uuid references public.branches (id) on delete set null,
  caption text not null default '',
  is_published boolean not null default false,
  sort_order integer not null default 0,
  is_placeholder boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index website_media_branch_id_idx on public.website_media (branch_id);

create table public.testimonials (
  id uuid primary key default gen_random_uuid(),
  patient_name text not null,
  text text not null,
  rating smallint not null check (rating between 1 and 5),
  source text not null default '',
  -- Only approved rows are shown.
  is_approved boolean not null default false,
  sort_order integer not null default 0,
  is_placeholder boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array[
    'website_settings', 'branches', 'services', 'branch_services',
    'doctors', 'doctor_branches', 'website_media', 'testimonials'
  ] loop
    execute format('alter table public.%I enable row level security', t);
  end loop;

  foreach t in array array[
    'website_settings', 'branches', 'services', 'doctors', 'website_media', 'testimonials'
  ] loop
    execute format(
      'create trigger set_updated_at before update on public.%I
       for each row execute function public.set_updated_at()', t);
  end loop;
end $$;
