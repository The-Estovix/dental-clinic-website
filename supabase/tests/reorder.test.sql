begin;
select plan(10);

delete from public.testimonials;
insert into auth.users (id, aud, role, email) values
  ('00000000-0000-0000-0000-0000000000e1', 'authenticated', 'authenticated', 'reorder-admin@test.local'),
  ('00000000-0000-0000-0000-0000000000e2', 'authenticated', 'authenticated', 'reorder-user@test.local');
insert into public.admins (user_id) values ('00000000-0000-0000-0000-0000000000e1');
insert into public.testimonials (id, patient_name, text, rating, sort_order, is_approved) values
  ('11111111-1111-4111-8111-111111111111', 'First', 'Fixture', 5, 3, true),
  ('22222222-2222-4222-8222-222222222222', 'Second', 'Fixture', 5, 4, false),
  ('33333333-3333-4333-8333-333333333333', 'New', 'Fixture', 5, 0, false);

select ok(not has_function_privilege('anon', 'public.reorder_content(text,uuid[])', 'execute'), 'anonymous users cannot execute reorder');
select ok(has_function_privilege('authenticated', 'public.reorder_content(text,uuid[])', 'execute'), 'authenticated callers have execute subject to admin check');

set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e2', true);
select throws_ok(
  $$select public.reorder_content('testimonials', array['11111111-1111-4111-8111-111111111111']::uuid[])$$,
  '42501', 'Admin access required', 'non-admin cannot reorder content'
);
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000e1', true);
select is(public.reorder_content('appointments', array['11111111-1111-4111-8111-111111111111']::uuid[]),
  false, 'only managed content tables are allowed');
select is(public.reorder_content('testimonials', array[]::uuid[]), false, 'empty list rejected');
select is(public.reorder_content('testimonials', array['11111111-1111-4111-8111-111111111111', '11111111-1111-4111-8111-111111111111']::uuid[]),
  false, 'duplicate IDs rejected');
select is(public.reorder_content('testimonials', array['22222222-2222-4222-8222-222222222222','44444444-4444-4444-8444-444444444444']::uuid[]),
  false, 'missing ID rejects the whole request');
select results_eq(
  $$select patient_name::text, sort_order from public.testimonials order by patient_name$$,
  $$values ('First'::text, 3), ('New'::text, 0), ('Second'::text, 4)$$,
  'failed requests did not change any rows'
);
select is(public.reorder_content('testimonials', array['22222222-2222-4222-8222-222222222222','11111111-1111-4111-8111-111111111111']::uuid[]),
  true, 'admin can commit a reorder');
select results_eq(
  $$select patient_name::text, sort_order from public.testimonials order by sort_order$$,
  $$values ('Second'::text, 0), ('First'::text, 1), ('New'::text, 2)$$,
  'the requested order persists and a newly added row gets a unique trailing position'
);

select * from finish();
rollback;
