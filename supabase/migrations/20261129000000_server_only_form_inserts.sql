-- Audit M2: public form submissions are written by the server only.
-- Before this, anyone holding the public key could insert appointments and enquiries directly and skip the
-- rate limit. Now the Next.js server (service role, which bypasses RLS) does the insert after checking the
-- rate limit, so the anonymous insert policies and the anonymous rate-limit function are removed.

drop policy "Visitors can book appointments" on public.appointments;
drop policy "Visitors can send enquiries" on public.enquiries;

-- Admins keep their existing "Admins have full access" policies. With no insert policy left for anon or
-- non-admin users, row level security denies their inserts.

revoke execute on function public.take_form_slot(text, integer, interval) from public, anon, authenticated;
grant execute on function public.take_form_slot(text, integer, interval) to service_role;
