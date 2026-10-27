-- Storage bucket checks. Run with `npm run db:test` (needs the local stack running).
begin;
select plan(8);

select is(
  (select count(*) from storage.buckets where id in ('images', 'videos') and public),
  2::bigint, 'images and videos buckets exist and are public'
);
select is(
  (select file_size_limit from storage.buckets where id = 'images'),
  5242880::bigint, 'images are limited to 5 MB'
);
select is(
  (select file_size_limit from storage.buckets where id = 'videos'),
  52428800::bigint, 'videos are limited to 50 MB'
);
select is(
  (select allowed_mime_types from storage.buckets where id = 'images'),
  array['image/jpeg', 'image/png', 'image/webp'],
  'images accept JPEG, PNG and WebP only'
);
select is(
  (select allowed_mime_types from storage.buckets where id = 'videos'),
  array['video/mp4', 'video/webm'],
  'videos accept MP4 and WebM only'
);

insert into auth.users (id, aud, role, email)
values ('00000000-0000-0000-0000-0000000000a1', 'authenticated', 'authenticated', 'admin@test.local'),
       ('00000000-0000-0000-0000-0000000000b2', 'authenticated', 'authenticated', 'user@test.local');
insert into public.admins (user_id) values ('00000000-0000-0000-0000-0000000000a1');

-- Anonymous visitors cannot write.
set local role anon;
select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('images', 'anon.jpg')$$,
  '42501', null, 'anonymous users cannot upload'
);

-- A signed-in user who is not an admin cannot write.
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b2', true);
select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('images', 'user.jpg')$$,
  '42501', null, 'non-admin users cannot upload'
);

-- An admin can upload.
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', true);
select lives_ok(
  $$insert into storage.objects (bucket_id, name) values ('images', 'admin.jpg')$$,
  'admins can upload'
);

select * from finish();
rollback;
