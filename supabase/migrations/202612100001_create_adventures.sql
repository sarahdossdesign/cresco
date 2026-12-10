create table public.adventures (
  id uuid primary key default gen_random_uuid(),
  growth_path text not null check (growth_path in ('freedom', 'home', 'explorer')),
  archetype text not null check (archetype in ('architect', 'explorer', 'strategist', 'guardian', 'dreamer', 'alchemist')),
  decisions jsonb not null check (jsonb_typeof(decisions) = 'object'),
  summary jsonb not null check (jsonb_typeof(summary) = 'object'),
  share_id uuid unique,
  created_at timestamptz not null default now()
);

alter table public.adventures enable row level security;
revoke all on table public.adventures from public, anon, authenticated;
grant insert, select on table public.adventures to service_role;
