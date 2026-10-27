-- Schema checks. Run with `npm run db:test` (needs the local stack running).
begin;
select plan(18);

select has_table('public', t, t || ' exists')
from unnest(array[
  'website_settings', 'branches', 'services', 'branch_services', 'doctors',
  'doctor_branches', 'website_media', 'testimonials', 'appointments',
  'enquiries', 'admins'
]) as t;

select is(
  (select count(*) from pg_tables where schemaname = 'public' and not rowsecurity),
  0::bigint,
  'row level security is on for every public table'
);

select throws_ok(
  $$insert into public.enquiries (name, message) values ('Test', 'hello')$$,
  '23514', null, 'an enquiry needs a phone or an email'
);

select throws_ok(
  $$insert into public.branches (name, slug) values ('Bad', 'Not A Slug')$$,
  '23514', null, 'branch slugs must be lowercase and hyphenated'
);

select throws_ok(
  $$insert into public.testimonials (patient_name, text, rating) values ('A', 'b', 6)$$,
  '23514', null, 'testimonial rating is 1 to 5'
);

select throws_ok(
  $$insert into public.website_settings (id, clinic_name) values (false, 'x')$$,
  '23514', null, 'website_settings holds a single row'
);

insert into public.branches (name, slug) values ('Test', 'test');
select throws_ok(
  format($f$insert into public.appointments (name, phone, branch_id, status)
    values ('Test Name', '9876543210', %L, 'maybe')$f$,
    (select id from public.branches where slug = 'test')),
  '23514', null, 'appointment status must be a known value'
);

-- updated_at moves forward on update.
insert into public.services (title, slug) values ('Svc', 'svc');
update public.services set updated_at = '2000-01-01' where slug = 'svc';
update public.services set title = 'Svc 2' where slug = 'svc';
select ok(
  (select updated_at > '2000-01-01' from public.services where slug = 'svc'),
  'updated_at is refreshed by the trigger'
);

select * from finish();
rollback;
