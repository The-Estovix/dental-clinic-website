-- Seed checks. Run with `npm run db:test` after `npm run db:reset`.
begin;
select plan(8);

select is((select count(*) from public.website_settings), 1::bigint, 'one settings row is seeded');
select is((select count(*) from public.branches), 2::bigint, 'two branches are seeded');
select is((select count(*) from public.services), 6::bigint, 'six services are seeded');
select is((select count(*) from public.doctors), 4::bigint, 'four doctors are seeded');
select is((select count(*) from public.branch_services), 10::bigint, 'branch services are linked');
select is((select count(*) from public.doctor_branches), 5::bigint, 'doctor branches are linked');
select is((select count(*) from public.testimonials), 0::bigint, 'no testimonials are invented');

select is(
  (select count(*) from (
    select is_placeholder from public.website_settings union all
    select is_placeholder from public.branches union all
    select is_placeholder from public.services union all
    select is_placeholder from public.doctors union all
    select is_placeholder from public.website_media
  ) t where not is_placeholder),
  0::bigint, 'every seeded row is flagged unconfirmed'
);

select * from finish();
rollback;
