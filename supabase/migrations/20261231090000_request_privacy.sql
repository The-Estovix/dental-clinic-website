-- Record the actual consent/notice shown to new website users; never backfill
-- historical consent with wording we cannot verify. Dedupe exact form retries.
alter table public.appointments
  add column consent_version text check (char_length(consent_version) between 1 and 64),
  add column request_fingerprint text unique check (request_fingerprint ~ '^[a-f0-9]{64}$'),
  add constraint appointments_website_consent_check check (
    request_fingerprint is null or (consent_version is not null and consented_at is not null)
  );
alter table public.enquiries
  add column consent_version text check (char_length(consent_version) between 1 and 64),
  add column request_fingerprint text unique check (request_fingerprint ~ '^[a-f0-9]{64}$'),
  add constraint enquiries_website_consent_check check (
    request_fingerprint is null or (consent_version is not null and consented_at is not null)
  );

create index appointments_retention_idx on public.appointments (updated_at)
  where status in ('completed', 'cancelled');
create index enquiries_retention_idx on public.enquiries (updated_at)
  where status = 'closed';

-- Audit only the operation, internal reference, counts, parameters and time,
-- never the person's name, contact details, notes or message.
create table public.request_deletion_runs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  action text not null check (action in ('retention', 'individual')),
  dry_run boolean not null,
  retention_days integer,
  request_type text check (request_type in ('appointments', 'enquiries')),
  request_id uuid,
  appointment_count integer not null check (appointment_count >= 0),
  enquiry_count integer not null check (enquiry_count >= 0)
);
alter table public.request_deletion_runs enable row level security;
revoke all on public.request_deletion_runs from public, anon, authenticated, service_role;
grant select, insert on public.request_deletion_runs to service_role;

-- The app has no inbox delete UI. Require the controlled operator workflow
-- instead of permitting direct authenticated API deletion using the admin policy.
-- The service role and database owner remain privileged.
revoke delete on public.appointments, public.enquiries from authenticated;

-- No automatic scheduler or default policy: the owner must approve the cutoff
-- and explicitly set p_dry_run=false to apply it. Open/replied requests survive.
create function public.purge_closed_requests(p_retention_days integer, p_dry_run boolean default true)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  cutoff timestamptz;
  appointments_count integer;
  enquiries_count integer;
begin
  if p_retention_days is null or p_retention_days not between 1 and 36500 or p_dry_run is null then
    raise exception 'Explicit valid retention days and dry-run flag required' using errcode = '22023';
  end if;
  cutoff := now() - make_interval(days => p_retention_days);
  perform pg_advisory_xact_lock(hashtextextended('request-deletion-runs', 0));

  if p_dry_run then
    select count(*) into appointments_count from public.appointments
      where status in ('completed', 'cancelled') and updated_at < cutoff;
    select count(*) into enquiries_count from public.enquiries
      where status = 'closed' and updated_at < cutoff;
  else
    delete from public.appointments
      where status in ('completed', 'cancelled') and updated_at < cutoff;
    get diagnostics appointments_count = row_count;
    delete from public.enquiries where status = 'closed' and updated_at < cutoff;
    get diagnostics enquiries_count = row_count;
  end if;

  insert into public.request_deletion_runs
    (action, dry_run, retention_days, appointment_count, enquiry_count)
    values ('retention', p_dry_run, p_retention_days, appointments_count, enquiries_count);
  return jsonb_build_object('appointments', appointments_count, 'enquiries', enquiries_count, 'dry_run', p_dry_run);
end;
$$;

-- Case-by-case erasure. The operator must verify the requesting person and
-- any restriction on erasure before execution; the RPC is not public or an
-- authenticated admin endpoint.
create function public.delete_website_request(p_request_type text, p_request_id uuid, p_dry_run boolean default true)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  appointments_count integer := 0;
  enquiries_count integer := 0;
begin
  if p_request_type is null or p_request_type not in ('appointments', 'enquiries')
    or p_request_id is null or p_dry_run is null then
    raise exception 'Explicit valid request type, ID and dry-run flag required' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended('request-deletion-runs', 0));

  if p_request_type = 'appointments' then
    if p_dry_run then
      select count(*) into appointments_count from public.appointments where id = p_request_id;
    else
      delete from public.appointments where id = p_request_id;
      get diagnostics appointments_count = row_count;
    end if;
  else
    if p_dry_run then
      select count(*) into enquiries_count from public.enquiries where id = p_request_id;
    else
      delete from public.enquiries where id = p_request_id;
      get diagnostics enquiries_count = row_count;
    end if;
  end if;

  insert into public.request_deletion_runs
    (action, dry_run, request_type, request_id, appointment_count, enquiry_count)
    values ('individual', p_dry_run, p_request_type, p_request_id, appointments_count, enquiries_count);
  return jsonb_build_object('appointments', appointments_count, 'enquiries', enquiries_count, 'dry_run', p_dry_run);
end;
$$;

revoke execute on function public.purge_closed_requests(integer, boolean) from public, anon, authenticated;
revoke execute on function public.delete_website_request(text, uuid, boolean) from public, anon, authenticated;
grant execute on function public.purge_closed_requests(integer, boolean) to service_role;
grant execute on function public.delete_website_request(text, uuid, boolean) to service_role;
