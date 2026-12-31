begin;
select plan(10);

select is((select public from storage.buckets where id = 'cms-staging'), false, 'staging bucket is private');
select is((select file_size_limit from storage.buckets where id = 'cms-staging'), 52428800::bigint, 'staging supports videos up to 50 MiB');

insert into auth.users (id, aud, role, email) values
  ('00000000-0000-0000-0000-0000000000c1', 'authenticated', 'authenticated', 'stage-admin@test.local'),
  ('00000000-0000-0000-0000-0000000000c2', 'authenticated', 'authenticated', 'stage-other@test.local');
insert into public.admins (user_id) values
  ('00000000-0000-0000-0000-0000000000c1'),
  ('00000000-0000-0000-0000-0000000000c2');

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', true);
select lives_ok(
  $$insert into storage.objects (bucket_id, name) values ('cms-staging', '00000000-0000-0000-0000-0000000000c1/video/11111111-1111-4111-8111-111111111111')$$,
  'admin can stage in their own namespace'
);
select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('cms-staging', '00000000-0000-0000-0000-0000000000c2/video/11111111-1111-4111-8111-111111111111')$$,
  '42501', null, 'admin cannot stage into another admin namespace'
);
select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('cms-staging', '00000000-0000-0000-0000-0000000000c1/video/not-a-uuid')$$,
  '42501', null, 'incorrect stage path rejected'
);
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c2', true);
select is(
  (select count(*) from storage.objects where bucket_id = 'cms-staging' and name like '00000000-0000-0000-0000-0000000000c1/%'),
  0::bigint, 'other admins cannot list another admin staged object'
);
reset role;

insert into storage.objects (bucket_id, name) values ('images', 'test/shared.jpg'), ('images', 'test/unused.jpg');
insert into public.services (title, slug, image_url, is_published) values
  ('Draft image test', 'draft-image-test', 'https://example.test/storage/v1/object/public/images/test/shared.jpg?foo=bar', false);
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000c1', true);
select ok(public.media_object_is_referenced('images', 'test/shared.jpg'), 'draft reference with URL suffix detected');
select ok(not public.media_object_is_referenced('images', 'test/unused.jpg'), 'unused object identified');
-- Storage prevents direct SQL DELETE in recent releases. Check the exact RLS
-- policy and verify actual removal through the supported Storage API in E2E.
reset role;
select is(
  (select count(*) from pg_policies where schemaname = 'storage' and tablename = 'objects'
    and cmd = 'DELETE' and policyname = 'Admins can delete unreferenced images and videos'
    and qual like '%NOT%media_object_is_referenced%'),
  1::bigint, 'public delete policy rejects referenced media'
);
select is(
  (select count(*) from pg_policies where schemaname = 'storage' and tablename = 'objects'
    and policyname in ('Admins can replace images and videos', 'Admins can delete images and videos')),
  0::bigint, 'unsafe public overwrite and delete policies were removed'
);
select * from finish();
rollback;
