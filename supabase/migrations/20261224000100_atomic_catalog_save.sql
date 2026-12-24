-- Save a catalog entity and its relationship set in one authorized transaction.
-- Fixed table/column allowlists prevent callers from assigning IDs or protected fields.
create function public.save_catalog_content(
  p_table text, p_id uuid, p_values jsonb, p_related_ids uuid[]
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  cols text;
  join_table text;
  owner_col text;
  related_col text;
  saved_id uuid;
begin
  if not public.is_admin() then
    raise exception 'Admin access required' using errcode = '42501';
  end if;
  if p_table is null or p_table not in ('branches', 'services', 'doctors')
    or p_values is null or jsonb_typeof(p_values) <> 'object'
    or p_related_ids is null or cardinality(p_related_ids) > 500
    or array_position(p_related_ids, null) is not null then
    raise exception 'Invalid catalog request' using errcode = '22023';
  end if;

  -- These small admin-managed tables can be edited from either side of a relationship.
  -- Take locks in a consistent order, also serializing new sort positions with reorder.
  lock table public.branches, public.services, public.doctors,
    public.branch_services, public.doctor_branches in share row exclusive mode;

  case p_table
    when 'branches' then
      cols := 'name, slug, address, phones, email, map_url, opening_hours, photo_urls, is_published';
      join_table := 'branch_services';
      owner_col := 'branch_id';
      related_col := 'service_id';
    when 'services' then
      cols := 'title, slug, short_description, long_description, sub_treatments, image_url, is_published';
      join_table := 'branch_services';
      owner_col := 'service_id';
      related_col := 'branch_id';
    when 'doctors' then
      cols := 'type, name, qualifications, specialization, bio, photo_url, is_published';
      join_table := 'doctor_branches';
      owner_col := 'doctor_id';
      related_col := 'branch_id';
  end case;

  if p_id is null then
    execute format(
      'insert into public.%1$I (%2$s, sort_order, is_placeholder)
       select %2$s, (select coalesce(max(sort_order), -1) + 1 from public.%1$I), false
       from jsonb_populate_record(null::public.%1$I, $1) returning id',
      p_table, cols
    ) into saved_id using p_values;
  else
    -- Editing from the wrong doctor/staff list cannot change the person's type.
    execute format(
      'update public.%1$I set (%2$s, is_placeholder) =
         (select %2$s, false from jsonb_populate_record(null::public.%1$I, $1))
       where id = $2 %3$s returning id',
      p_table, cols,
      case when p_table = 'doctors' then 'and type = ($1->>''type'')' else '' end
    ) into saved_id using p_values, p_id;
  end if;

  if saved_id is null then
    return null;
  end if;

  -- Foreign keys reject a removed/stale selection; that also rolls back the parent change.
  execute format(
    'insert into public.%I (%I, %I)
     select $1, related_id from (select distinct unnest($2) as related_id) desired
     on conflict do nothing',
    join_table, owner_col, related_col
  ) using saved_id, p_related_ids;
  execute format(
    'delete from public.%I where %I = $1 and not (%I = any($2))',
    join_table, owner_col, related_col
  ) using saved_id, p_related_ids;

  return saved_id;
end;
$$;

revoke execute on function public.save_catalog_content(text, uuid, jsonb, uuid[]) from public, anon;
grant execute on function public.save_catalog_content(text, uuid, jsonb, uuid[]) to authenticated;
