-- Row Level Security checks. Run with `npm run db:test` (needs the local stack running).
begin;
select plan(32);

-- Fixtures, created as the postgres owner (bypasses RLS).
-- Clear the seed first so the counts below only see these fixtures (rolled back at the end).
delete from public.website_settings;
delete from public.branches;
delete from public.services;
delete from public.doctors;
delete from public.website_media;
delete from public.testimonials;
insert into auth.users (id, aud, role, email)
values ('00000000-0000-0000-0000-0000000000a1', 'authenticated', 'authenticated', 'admin@test.local'),
       ('00000000-0000-0000-0000-0000000000b2', 'authenticated', 'authenticated', 'user@test.local');
insert into public.admins (user_id) values ('00000000-0000-0000-0000-0000000000a1');

insert into public.website_settings (clinic_name) values ('Test Clinic');

insert into public.branches (id, name, slug, is_published) values
  ('10000000-0000-0000-0000-000000000001', 'Live branch', 'live-branch', true),
  ('10000000-0000-0000-0000-000000000002', 'Draft branch', 'draft-branch', false);
insert into public.services (id, title, slug, is_published) values
  ('20000000-0000-0000-0000-000000000001', 'Live service', 'live-service', true),
  ('20000000-0000-0000-0000-000000000002', 'Draft service', 'draft-service', false);
insert into public.doctors (id, name, is_published) values
  ('30000000-0000-0000-0000-000000000001', 'Live doctor', true),
  ('30000000-0000-0000-0000-000000000002', 'Draft doctor', false);
insert into public.website_media (type, is_published) values ('image', true), ('image', false);
insert into public.testimonials (patient_name, text, rating, is_approved) values
  ('Approved', 'Great', 5, true), ('Pending', 'Fine', 4, false);

insert into public.branch_services (branch_id, service_id) values
  ('10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001'),
  ('10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000002'),
  ('10000000-0000-0000-0000-000000000002', '20000000-0000-0000-0000-000000000001');
insert into public.doctor_branches (doctor_id, branch_id) values
  ('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001'),
  ('30000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001');

insert into public.appointments (id, name, phone, branch_id) values
  ('40000000-0000-0000-0000-000000000001', 'Existing Patient', '9999999999', '10000000-0000-0000-0000-000000000001');
insert into public.enquiries (name, phone, message) values ('Existing Sender', '9999999999', 'Hello');

-- Anonymous visitor ---------------------------------------------------------
set local role anon;

select is((select count(*) from public.website_settings), 1::bigint, 'anon reads site settings');
select is((select count(*) from public.branches), 1::bigint, 'anon reads published branches only');
select is((select count(*) from public.services), 1::bigint, 'anon reads published services only');
select is((select count(*) from public.doctors), 1::bigint, 'anon reads published doctors only');
select is((select count(*) from public.website_media), 1::bigint, 'anon reads published media only');
select is((select count(*) from public.testimonials), 1::bigint, 'anon reads approved testimonials only');
select is((select count(*) from public.branch_services), 1::bigint,
  'anon sees a branch-service link only when both sides are published');
select is((select count(*) from public.doctor_branches), 1::bigint,
  'anon sees a doctor-branch link only when both sides are published');

select is((select count(*) from public.appointments), 0::bigint, 'anon cannot read appointments');
select is((select count(*) from public.enquiries), 0::bigint, 'anon cannot read enquiries');
select is((select count(*) from public.admins), 0::bigint, 'anon cannot read admins');

select lives_ok(
  $$insert into public.appointments (name, phone, branch_id)
    values ('Visitor', '8888888888', '10000000-0000-0000-0000-000000000001')$$,
  'anon can book an appointment at a published branch');
select throws_ok(
  $$insert into public.appointments (name, phone, branch_id)
    values ('Visitor', '8888888888', '10000000-0000-0000-0000-000000000002')$$,
  '42501', null, 'anon cannot book at an unpublished branch');
select throws_ok(
  $$insert into public.appointments (name, phone, branch_id, status)
    values ('Visitor', '8888888888', '10000000-0000-0000-0000-000000000001', 'confirmed')$$,
  '42501', null, 'anon cannot set an appointment status');
select throws_ok(
  $$insert into public.appointments (name, phone, branch_id, internal_notes)
    values ('Visitor', '8888888888', '10000000-0000-0000-0000-000000000001', 'note')$$,
  '42501', null, 'anon cannot write internal notes');
select lives_ok(
  $$insert into public.enquiries (name, email, message) values ('Visitor', 'v@test.local', 'Hi')$$,
  'anon can send an enquiry');
select throws_ok(
  $$insert into public.enquiries (name, email, message, status) values ('Visitor', 'v@test.local', 'Hi', 'closed')$$,
  '42501', null, 'anon cannot set an enquiry status');

select lives_ok($$update public.appointments set status = 'cancelled'$$, 'anon update runs but matches no rows');
select lives_ok($$delete from public.enquiries$$, 'anon delete runs but matches no rows');
select throws_ok(
  $$insert into public.services (title, slug) values ('Sneaky', 'sneaky')$$,
  '42501', null, 'anon cannot write content');

-- Signed-in user who is not an admin -----------------------------------------
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000b2', true);

select is((select count(*) from public.appointments), 0::bigint, 'non-admin cannot read appointments');
select throws_ok(
  $$insert into public.services (title, slug) values ('Sneaky', 'sneaky')$$,
  '42501', null, 'non-admin cannot write content');
select is((select count(*) from public.admins), 0::bigint, 'non-admin cannot read admins');
select lives_ok($$update public.branches set name = 'Hacked'$$, 'non-admin update runs but matches no rows');

-- Visitors' attempted changes had no effect.
reset role;
select is((select count(*) from public.appointments where name = 'Existing Patient' and status = 'new'), 1::bigint,
  'existing appointment was not changed by visitors');
select is((select count(*) from public.enquiries where name = 'Existing Sender'), 1::bigint,
  'existing enquiry was not deleted by visitors');
select is((select count(*) from public.branches where name = 'Hacked'), 0::bigint,
  'branch was not changed by a non-admin');
set local role authenticated;

-- Admin -----------------------------------------------------------------------
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-0000000000a1', true);

select is((select count(*) from public.branches), 2::bigint, 'admin reads unpublished branches too');
select is((select count(*) from public.appointments), 2::bigint, 'admin reads appointments');
select is((select count(*) from public.enquiries), 2::bigint, 'admin reads enquiries');
select lives_ok(
  $$update public.appointments set status = 'confirmed', internal_notes = 'called' where id = '40000000-0000-0000-0000-000000000001'$$,
  'admin can update appointments');
select lives_ok(
  $$insert into public.services (title, slug) values ('New service', 'new-service')$$,
  'admin can write content');

select * from finish();
rollback;
