-- weekend_events: the shared list of dated events, filled by the Tuesday and
-- Friday pull (POST /api/v1/jobs/refresh-events). Everyone's plan is picked
-- from this one list, so building a plan never calls an outside calendar.
--
-- Service role only, like provider_cache. People see events through plans.
-- To take a bad event off the site, set `hidden` to true. The pull never
-- changes that column, so it stays hidden.

create table public.weekend_events (
  id text primary key,                  -- `${source}:${source_id}`, same as Suggestion.id
  feed text not null,                   -- which pull it came from, such as 'sports-flyers'
  source text not null,                 -- public_calendar | ai_web
  source_id text not null,
  title text not null,
  category text not null,
  starts_at timestamptz not null,
  ends_at timestamptz,                  -- only for events that run more than a day
  all_day boolean not null default false,
  venue_name text,
  lat double precision check (lat between -90 and 90),
  lng double precision check (lng between -180 and 180),
  price_min_cents int check (price_min_cents >= 0),
  price_max_cents int check (price_max_cents >= 0),
  price_known boolean not null default false,
  url text,
  image_url text,
  verified boolean not null default true,
  hidden boolean not null default false,
  refreshed_at timestamptz not null,    -- last pull that saw this event
  created_at timestamptz not null default now(),
  constraint weekend_events_dates_ordered check (ends_at is null or ends_at >= starts_at)
);

create index weekend_events_starts_idx on public.weekend_events (starts_at);
create index weekend_events_feed_idx on public.weekend_events (feed, refreshed_at);

alter table public.weekend_events enable row level security;

-- No policies on purpose.
revoke all on public.weekend_events from anon, authenticated;
grant all on public.weekend_events to service_role;
