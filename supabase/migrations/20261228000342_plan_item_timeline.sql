-- The weekend timeline. A pick the person added has the times they plan to be
-- there. Both are null for the options they haven't added.
-- Permissions and policies on plan_items are unchanged.

alter table public.plan_items
  add column planned_start timestamptz,
  add column planned_end timestamptz,
  add constraint plan_items_planned_times check (
    (planned_start is null and planned_end is null) or planned_start < planned_end
  );
