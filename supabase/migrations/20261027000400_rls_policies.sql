-- Row Level Security policies.
-- Visitors (anon and signed-in non-admins) read published content only and can only insert form submissions.
-- Admins (rows in public.admins, checked with public.is_admin()) have full access to every table.
-- public.admins itself has no policies: nobody reaches it through the API; it is managed with SQL or the Supabase dashboard.

-- Public reads -------------------------------------------------------------

create policy "Anyone can read site settings"
  on public.website_settings for select to anon, authenticated
  using (true);

create policy "Anyone can read published branches"
  on public.branches for select to anon, authenticated
  using (is_published);

create policy "Anyone can read published services"
  on public.services for select to anon, authenticated
  using (is_published);

create policy "Anyone can read published doctors"
  on public.doctors for select to anon, authenticated
  using (is_published);

create policy "Anyone can read published media"
  on public.website_media for select to anon, authenticated
  using (is_published);

create policy "Anyone can read approved testimonials"
  on public.testimonials for select to anon, authenticated
  using (is_approved);

-- A link row is visible only when both sides are published. The subqueries run under the caller's RLS,
-- so they already see published rows only.
create policy "Anyone can read links between published branches and services"
  on public.branch_services for select to anon, authenticated
  using (
    exists (select 1 from public.branches where id = branch_id)
    and exists (select 1 from public.services where id = service_id)
  );

create policy "Anyone can read links between published doctors and branches"
  on public.doctor_branches for select to anon, authenticated
  using (
    exists (select 1 from public.doctors where id = doctor_id)
    and exists (select 1 from public.branches where id = branch_id)
  );

-- Form submissions: insert only -------------------------------------------
-- Visitors cannot choose the workflow fields; those start at their defaults and only admins change them.
-- An appointment must target a published branch, and a service if given must be published too.

create policy "Visitors can book appointments"
  on public.appointments for insert to anon, authenticated
  with check (
    status = 'new'
    and internal_notes = ''
    and exists (select 1 from public.branches where id = branch_id)
    and (service_id is null or exists (select 1 from public.services where id = service_id))
  );

create policy "Visitors can send enquiries"
  on public.enquiries for insert to anon, authenticated
  with check (
    status = 'new'
    and (branch_id is null or exists (select 1 from public.branches where id = branch_id))
  );

-- Admin access --------------------------------------------------------------

do $$
declare t text;
begin
  foreach t in array array[
    'website_settings', 'branches', 'services', 'branch_services',
    'doctors', 'doctor_branches', 'website_media', 'testimonials',
    'appointments', 'enquiries'
  ] loop
    execute format(
      'create policy "Admins have full access" on public.%I for all to authenticated
       using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;
