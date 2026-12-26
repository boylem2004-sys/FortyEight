-- Table permissions, spelled out.
--
-- RLS decides which rows a person can touch, but they also need permission on
-- the table itself. Supabase projects differ on whether new tables get that by
-- default (ours has it turned off), so set it here and depend on nothing.
-- provider_cache is left out on purpose: service role only.

revoke all on all tables in schema public from anon, authenticated;

grant usage on schema public to anon, authenticated, service_role;
grant all on all tables in schema public to service_role;

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.preferences to authenticated;
grant select, insert, delete on public.plans to authenticated;
grant select on public.plan_items to authenticated;
grant select, insert, delete on public.saved_items to authenticated;

-- Billing and usage: read only for users.
grant select on public.entitlements to authenticated;
grant select on public.usage_counters to authenticated;
