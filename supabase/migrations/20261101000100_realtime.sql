-- Phase 6D: let the dashboard hear about new and changed requests.
-- Realtime respects RLS, so only admins receive these events; visitors can insert but never read.
alter publication supabase_realtime add table public.appointments, public.enquiries;
