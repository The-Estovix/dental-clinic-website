-- Phase 6A: consent record and a per-visitor rate limit for the public forms.

alter table public.appointments add column consented_at timestamptz;
alter table public.enquiries add column consented_at timestamptz;

-- One row per accepted submission. Keys are hashed visitor addresses built by the server, never raw IPs.
-- RLS is on with no policies, so only the function below can touch it.
create table public.form_rate_limits (
  id bigint generated always as identity primary key,
  key text not null check (char_length(key) between 1 and 100),
  created_at timestamptz not null default now()
);
create index form_rate_limits_key_created_idx on public.form_rate_limits (key, created_at desc);
alter table public.form_rate_limits enable row level security;

-- Returns true and records the submission when the key is under the limit for the window, false otherwise.
create function public.take_form_slot(p_key text, p_limit integer, p_window interval)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  recent integer;
begin
  if p_key is null or p_limit < 1 or p_window <= interval '0' or p_window > interval '1 day' then
    return false;
  end if;

  -- Keep the table small: nothing older than a day matters.
  delete from public.form_rate_limits where created_at < now() - interval '1 day';

  select count(*) into recent
  from public.form_rate_limits
  where key = p_key and created_at > now() - p_window;
  if recent >= p_limit then
    return false;
  end if;

  insert into public.form_rate_limits (key) values (p_key);
  return true;
end;
$$;

revoke all on function public.take_form_slot(text, integer, interval) from public;
grant execute on function public.take_form_slot(text, integer, interval) to anon, authenticated;
