-- Make the per-visitor rate-limit check atomic under concurrent submissions.
-- Serialize requests sharing the same key for the duration of the transaction, so
-- two requests cannot both observe an available slot and then both insert.
create or replace function public.take_form_slot(p_key text, p_limit integer, p_window interval)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  recent integer;
begin
  if p_key is null
     or p_limit is null
     or p_window is null
     or p_limit < 1
     or p_window <= interval '0'
     or p_window > interval '1 day' then
    return false;
  end if;

  -- A transaction-scoped lock is released automatically on commit or rollback.
  -- hashtextextended gives a stable bigint lock key for this visitor/form key.
  perform pg_advisory_xact_lock(hashtextextended(p_key, 0));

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
