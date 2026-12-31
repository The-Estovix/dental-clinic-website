-- Phase 9: controlled retention/deletion and consent provenance.
begin;
select plan(19);

insert into public.branches (id, name, slug)
values ('91000000-0000-4000-8000-000000000001', 'Privacy Test Branch', 'privacy-test-branch');

insert into public.appointments (id, name, phone, branch_id, status, updated_at)
values
  ('91000000-0000-4000-8000-000000000011','Old completed','9876543210','91000000-0000-4000-8000-000000000001','completed',now() - interval '50 days'),
  ('91000000-0000-4000-8000-000000000012','Still open','9876543210','91000000-0000-4000-8000-000000000001','new',now() - interval '50 days'),
  ('91000000-0000-4000-8000-000000000013','Recently closed','9876543210','91000000-0000-4000-8000-000000000001','cancelled',now() - interval '2 days');

insert into public.enquiries (id, name, phone, message, status, updated_at)
values
  ('91000000-0000-4000-8000-000000000021','Old closed','9876543210','Test','closed',now() - interval '50 days'),
  ('91000000-0000-4000-8000-000000000022','Still replied','9876543210','Test','replied',now() - interval '50 days');

select is((select consent_version from public.appointments where id = '91000000-0000-4000-8000-000000000011'),
  null::text, 'legacy consent wording is not invented');


set local role anon;
select throws_ok($$select public.purge_closed_requests(30, false)$$, '42501', null, 'anon cannot purge');
select throws_ok($$select public.delete_website_request('appointments', '91000000-0000-4000-8000-000000000011', false)$$,
  '42501', null, 'anon cannot erase a specific request');
select throws_ok($$select count(*) from public.request_deletion_runs$$, '42501', null, 'anon cannot inspect audit logs');
reset role;

set local role authenticated;
select throws_ok($$select public.purge_closed_requests(30, false)$$, '42501', null, 'authenticated API cannot purge');
select throws_ok($$select public.delete_website_request('appointments', '91000000-0000-4000-8000-000000000011', false)$$,
  '42501', null, 'authenticated API cannot erase a specific request');
select throws_ok($$delete from public.appointments$$, '42501', null, 'authenticated API cannot directly delete requests');
reset role;

set local role service_role;
insert into public.enquiries (name, phone, message, consented_at, consent_version, request_fingerprint)
values ('Website sender', '9876543210', 'Test', now(), 'request-contact-v1', repeat('a', 64));
select throws_ok($$insert into public.enquiries (name, phone, message, consented_at, consent_version, request_fingerprint)
values ('Website sender', '9876543210', 'Test', now(), 'request-contact-v1', repeat('a', 64))$$,
  '23505', null, 'a duplicate fingerprint cannot create a second request');
select throws_ok($$insert into public.enquiries (name, phone, message, consented_at, request_fingerprint)
values ('Website sender', '9876543210', 'Test', now(), repeat('b', 64))$$,
  '23514', null, 'a website request cannot omit the recorded notice version');
select throws_ok($$select public.purge_closed_requests(0, false)$$, '22023', null, 'invalid policy cutoff rejected');
select throws_ok($$select public.purge_closed_requests(30, null)$$, '22023', null, 'null apply flag rejected');

select is(public.purge_closed_requests(30), '{"appointments":1,"enquiries":1,"dry_run":true}'::jsonb, 'default is a preview');
select is((select count(*) from public.appointments where id = '91000000-0000-4000-8000-000000000011'),
  1::bigint, 'preview does not delete');
select is(public.purge_closed_requests(30, false), '{"appointments":1,"enquiries":1,"dry_run":false}'::jsonb, 'only old terminal requests deleted');
select is((select count(*) from public.appointments where id in ('91000000-0000-4000-8000-000000000012','91000000-0000-4000-8000-000000000013')),
  2::bigint, 'open and recent appointments survive');
select is((select count(*) from public.enquiries where id = '91000000-0000-4000-8000-000000000022'),
  1::bigint, 'replied enquiry survives');
select is(public.delete_website_request('enquiries', '91000000-0000-4000-8000-000000000022'), '{"appointments":0,"enquiries":1,"dry_run":true}'::jsonb,
  'individual deletion defaults to dry run');
select is(public.delete_website_request('enquiries','91000000-0000-4000-8000-000000000022',false), '{"appointments":0,"enquiries":1,"dry_run":false}'::jsonb,
  'authorized individual deletion succeeds');
select is((select count(*) from public.request_deletion_runs), 4::bigint, 'every preview and applied operation audited');
reset role;
select * from finish();
rollback;
