-- Plans now save to accounts (PUT /api/v1/plans/:id). Suggestions gained an end
-- and an all-day flag after plan_items was made, so give them columns.
-- Permissions and policies on plan_items are unchanged.

alter table public.plan_items
  add column ends_at timestamptz,                   -- only for events that run more than a day
  add column all_day boolean not null default false; -- true when there is a date but no start time
