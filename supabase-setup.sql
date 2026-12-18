-- ============================================================
-- Digital Bouquet — Supabase Table Setup
-- I-paste ito sa Supabase Dashboard -> SQL Editor -> New query
-- tapos i-click ang "Run".
-- ============================================================

-- 1. Table para sa mga sagot ng user
create table if not exists public.bouquet_records (
  id text primary key,
  created_at timestamptz not null default now(),
  name text not null,
  smile_score integer,
  entries jsonb not null
);

-- 2. Table para sa custom questions at dedication message
create table if not exists public.bouquet_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- 3. Enable Row Level Security (RLS)
alter table public.bouquet_records enable row level security;
alter table public.bouquet_settings enable row level security;

-- 4. Access policies para makapag-save at makapag-read ang website
drop policy if exists "Allow anon all on bouquet_records" on public.bouquet_records;
create policy "Allow anon all on bouquet_records"
  on public.bouquet_records
  for all
  to anon
  using (true)
  with check (true);

drop policy if exists "Allow anon all on bouquet_settings" on public.bouquet_settings;
create policy "Allow anon all on bouquet_settings"
  on public.bouquet_settings
  for all
  to anon
  using (true)
  with check (true);
