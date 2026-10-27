-- Storage buckets for site media.
-- Buckets are public so published files load by URL (next/image, <video>) without signed URLs.
-- No SELECT policy for anon, so nobody can list a bucket; only admins can list, upload, replace and delete.
-- Size and type limits are enforced by Storage itself. Supabase's free plan caps any file at 50 MB.
-- Longer videos use a hosted URL instead (see the design spec, section on media).

-- True when the signed-in user is listed in public.admins.
-- security definer so it works while public.admins has RLS enabled; Phase 2D reuses it for table policies.
create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('images', 'images', true, 5 * 1024 * 1024,
    array['image/jpeg', 'image/png', 'image/webp']),
  ('videos', 'videos', true, 50 * 1024 * 1024,
    array['video/mp4', 'video/webm']);

create policy "Admins can list images and videos"
  on storage.objects for select to authenticated
  using (bucket_id in ('images', 'videos') and public.is_admin());

create policy "Admins can upload images and videos"
  on storage.objects for insert to authenticated
  with check (bucket_id in ('images', 'videos') and public.is_admin());

create policy "Admins can replace images and videos"
  on storage.objects for update to authenticated
  using (bucket_id in ('images', 'videos') and public.is_admin())
  with check (bucket_id in ('images', 'videos') and public.is_admin());

create policy "Admins can delete images and videos"
  on storage.objects for delete to authenticated
  using (bucket_id in ('images', 'videos') and public.is_admin());
