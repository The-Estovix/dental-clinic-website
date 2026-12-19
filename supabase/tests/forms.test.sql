-- Form protection checks (Phase 6). Run with `npm run db:test`.
begin;
select plan(13);

-- Only the server (service role) may take a slot; visitors cannot call the function themselves.
set local role anon;
select throws_ok(
  $$select public.take_form_slot('t-x', 5, interval '1 hour')$$,
  '42501', null, 'anon cannot call the rate limit function');
reset role;
set local role authenticated;
select throws_ok(
  $$select public.take_form_slot('t-x', 5, interval '1 hour')$$,
  '42501', null, 'a signed-in user cannot call the rate limit function');
reset role;

set local role service_role;
select is(public.take_form_slot('t-a', 2, interval '1 hour'), true, 'first submission is allowed');
select is(public.take_form_slot('t-a', 2, interval '1 hour'), true, 'second submission is allowed');
select is(public.take_form_slot('t-a', 2, interval '1 hour'), false, 'third submission in the window is refused');
select is(public.take_form_slot('t-b', 2, interval '1 hour'), true, 'another visitor is not affected');
select is(public.take_form_slot('t-c', 0, interval '1 hour'), false, 'a limit below one is refused');
select is(public.take_form_slot('t-c', 5, interval '2 days'), false, 'a window over a day is refused');
reset role;

set local role anon;
select is((select count(*) from public.form_rate_limits), 0::bigint, 'anon cannot read the rate limit table');
select throws_ok(
  $$insert into public.form_rate_limits (key) values ('x')$$,
  '42501', null, 'anon cannot write the rate limit table directly'
);

reset role;
select ok(
  position(
    'pg_advisory_xact_lock'
    in pg_get_functiondef('public.take_form_slot(text,integer,interval)'::regprocedure)
  ) > 0,
  'rate-limit checks serialize concurrent requests for the same visitor'
);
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
