-- Save a content list in a single transaction, never as independent REST writes.
-- Invoker privileges and all RLS policies remain in force.
create function public.reorder_content(p_table text, p_ids uuid[])
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  matched bigint;
begin
  if not public.is_admin() then
    raise exception 'Admin access required' using errcode = '42501';
  end if;

  if p_table is null or p_table not in ('branches', 'services', 'doctors', 'website_media', 'testimonials')
    or p_ids is null or cardinality(p_ids) not between 1 and 500 then
    return false;
  end if;

  if cardinality(p_ids) <> (select count(distinct id) from unnest(p_ids) as ids(id)) then
    return false;
  end if;

  -- Serializes ordering and concurrent content writes for this small managed table.
  execute format('lock table public.%I in share row exclusive mode', p_table);
  execute format('select count(*) from public.%I where id = any($1)', p_table)
    into matched using p_ids;
  if matched <> cardinality(p_ids) then
    return false;
  end if;

  -- New rows created while the list was open must not disappear or acquire colliding positions.
  -- They follow the submitted rows in their existing stable order.
  execute format(
    'with desired_rows as (
       select id, ordinality - 1 as sort_index from unnest($1) with ordinality as ordered(id, ordinality)
     ), remaining_rows as (
       select id, cardinality($1) + row_number() over (order by sort_order, created_at, id) - 1 as sort_index
       from public.%I where not (id = any($1))
     ), ordered_rows as (
       select * from desired_rows union all select * from remaining_rows
     )
     update public.%I as item set sort_order = ordered_rows.sort_index::integer
     from ordered_rows where item.id = ordered_rows.id and item.sort_order is distinct from ordered_rows.sort_index',
    p_table, p_table
  ) using p_ids;

  return true;
end;
$$;

revoke execute on function public.reorder_content(text, uuid[]) from public, anon;
grant execute on function public.reorder_content(text, uuid[]) to authenticated;
