begin;
select plan(13);

insert into auth.users (id, aud, role, email) values
  ('00000000-0000-0000-0000-0000000000f1', 'authenticated', 'authenticated', 'catalog-admin@test.local'),
  ('00000000-0000-0000-0000-0000000000f2', 'authenticated', 'authenticated', 'catalog-user@test.local');
insert into public.admins (user_id) values ('00000000-0000-0000-0000-0000000000f1');
insert into public.branches (id, name, slug) values
  ('11111111-1111-4111-8111-111111111111', 'Catalog A', 'catalog-a'),
  ('22222222-2222-4222-8222-222222222222', 'Catalog B', 'catalog-b');
insert into public.services (id, title, slug) values
  ('33333333-3333-4333-8333-333333333333', 'Catalog Service', 'catalog-service');
insert into public.branch_services values
  ('11111111-1111-4111-8111-111111111111', '33333333-3333-4333-8333-333333333333');
insert into public.doctors (id, name, type) values
  ('44444444-4444-4444-8444-444444444444', 'Catalog Doctor', 'doctor');
insert into public.doctor_branches values
  ('44444444-4444-4444-8444-444444444444', '11111111-1111-4111-8111-111111111111');

select ok(not has_function_privilege('anon', 'public.save_catalog_content(text,uuid,jsonb,uuid[])', 'execute'), 'anonymous callers are denied');
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f2', true);
select throws_ok(
  $$select public.save_catalog_content('branches', null, '{}'::jsonb, '{}'::uuid[])$$,
  '42501', 'Admin access required', 'non-admin callers are denied'
);
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000f1', true);
select throws_ok(
  $$select public.save_catalog_content('appointments', null, '{}'::jsonb, '{}'::uuid[])$$,
  '22023', 'Invalid catalog request', 'arbitrary tables cannot be written'
);
select throws_ok(
  $$select public.save_catalog_content('services', '33333333-3333-4333-8333-333333333333',
    (select to_jsonb(s) || '{"title":"Changed"}' from public.services s where s.slug='catalog-service'),
    array['99999999-9999-4999-8999-999999999999']::uuid[])$$,
  '23503', null, 'invalid relationship rolls back the update'
);
select is((select title from public.services where slug='catalog-service'), 'Catalog Service', 'old row remains');
select is((select count(*) from public.branch_services where service_id='33333333-3333-4333-8333-333333333333'), 1::bigint, 'old relationship remains');

select is(public.save_catalog_content('services', '33333333-3333-4333-8333-333333333333',
  (select to_jsonb(s) || '{"title":"Updated Service","sort_order":-900}' from public.services s where s.slug='catalog-service'),
  array['22222222-2222-4222-8222-222222222222']::uuid[]),
  '33333333-3333-4333-8333-333333333333'::uuid, 'admin can edit a treatment and replace the relationship');
select results_eq(
  $$select title, sort_order from public.services where slug='catalog-service'$$,
  $$values ('Updated Service'::text, 0)$$, 'allowed fields save but caller-supplied sort order is ignored'
);
select results_eq(
  $$select branch_id::text from public.branch_services where service_id='33333333-3333-4333-8333-333333333333'$$,
  $$values ('22222222-2222-4222-8222-222222222222'::text)$$, 'exactly the requested branch remains'
);

select is(public.save_catalog_content('doctors', '44444444-4444-4444-8444-444444444444',
  (select to_jsonb(d) || '{"type":"staff"}' from public.doctors d where d.id='44444444-4444-4444-8444-444444444444'),
  '{}'::uuid[]), null::uuid, 'doctor cannot be edited through staff form');
select is(public.save_catalog_content('doctors', '44444444-4444-4444-8444-444444444444',
  (select to_jsonb(d) from public.doctors d where d.id='44444444-4444-4444-8444-444444444444'),
  '{}'::uuid[]), '44444444-4444-4444-8444-444444444444'::uuid, 'doctor can be saved with no branches');
select is((select count(*) from public.doctor_branches where doctor_id='44444444-4444-4444-8444-444444444444'), 0::bigint, 'empty selection clears associations');
select ok(public.save_catalog_content('branches', null,
  (select to_jsonb(b) || '{"slug":"catalog-new","name":"New branch","id":"11111111-1111-4111-8111-111111111111"}' from public.branches b where b.slug='catalog-a'),
  array['33333333-3333-4333-8333-333333333333']::uuid[]) is not null,
  'branch inserts with generated id and related treatment');

select * from finish();
rollback;
