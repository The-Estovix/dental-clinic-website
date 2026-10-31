-- Form protection checks (Phase 6). Run with `npm run db:test`.
begin;
select plan(10);

set local role anon;

select is(public.take_form_slot('t-a', 2, interval '1 hour'), true, 'first submission is allowed');
select is(public.take_form_slot('t-a', 2, interval '1 hour'), true, 'second submission is allowed');
select is(public.take_form_slot('t-a', 2, interval '1 hour'), false, 'third submission in the window is refused');
select is(public.take_form_slot('t-b', 2, interval '1 hour'), true, 'another visitor is not affected');
select is(public.take_form_slot('t-c', 0, interval '1 hour'), false, 'a limit below one is refused');
select is(public.take_form_slot('t-c', 5, interval '2 days'), false, 'a window over a day is refused');

select is((select count(*) from public.form_rate_limits), 0::bigint, 'anon cannot read the rate limit table');
select throws_ok(
  $$insert into public.form_rate_limits (key) values ('x')$$,
  '42501', null, 'anon cannot write the rate limit table directly'
);

reset role;
select is(
  (select count(*) from pg_publication_tables
   where pubname = 'supabase_realtime' and schemaname = 'public' and tablename in ('appointments', 'enquiries')),
  2::bigint,
  'new appointments and enquiries are published to realtime'
);
select is(
  (select count(*) from pg_publication_tables
   where pubname = 'supabase_realtime' and schemaname = 'public' and tablename in ('admins', 'form_rate_limits')),
  0::bigint,
  'nothing else sensitive is published to realtime'
);

select * from finish();
rollback;
