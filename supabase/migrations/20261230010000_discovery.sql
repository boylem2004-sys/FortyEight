create table public.discovery_rounds (
  id uuid primary key,
  revision integer not null default 0,
  payload jsonb not null,
  expires_at timestamptz not null default (now() + interval '7 days')
);
alter table public.discovery_rounds enable row level security;
revoke all on public.discovery_rounds from public, anon, authenticated;
grant select, insert, update, delete on public.discovery_rounds to service_role;
create index discovery_expiry on public.discovery_rounds (expires_at);
