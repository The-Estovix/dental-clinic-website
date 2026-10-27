-- Form submissions and dashboard access.
-- Length limits mirror src/lib/appointment-schema.ts; the server validates first, the database is the backstop.
-- RLS is enabled with no policies; Phase 2D adds insert-only access for forms and admin-only reads.

create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  phone text not null check (char_length(phone) between 10 and 30),
  email text not null default '' check (char_length(email) <= 254),
  branch_id uuid not null references public.branches (id) on delete restrict,
  service_id uuid references public.services (id) on delete set null,
  preferred_date date,
  preferred_time text check (preferred_time in ('morning', 'afternoon', 'evening')),
  message text not null default '' check (char_length(message) <= 500),
  status text not null default 'new' check (status in ('new', 'confirmed', 'completed', 'cancelled')),
  internal_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index appointments_branch_id_idx on public.appointments (branch_id);
create index appointments_service_id_idx on public.appointments (service_id);
create index appointments_status_created_idx on public.appointments (status, created_at desc);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 80),
  phone text not null default '' check (char_length(phone) <= 30),
  email text not null default '' check (char_length(email) <= 254),
  message text not null check (char_length(message) between 1 and 1000),
  branch_id uuid references public.branches (id) on delete set null,
  status text not null default 'new' check (status in ('new', 'replied', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- An enquiry needs some way to reach the sender.
  check (phone <> '' or email <> '')
);
create index enquiries_branch_id_idx on public.enquiries (branch_id);
create index enquiries_status_created_idx on public.enquiries (status, created_at desc);

create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.appointments enable row level security;
alter table public.enquiries enable row level security;
alter table public.admins enable row level security;

create trigger set_updated_at before update on public.appointments
  for each row execute function public.set_updated_at();
create trigger set_updated_at before update on public.enquiries
  for each row execute function public.set_updated_at();
