-- ============================================================
-- Digital Bouquet — Supabase Schema, Grants & RLS Setup
-- I-paste ito sa Supabase Dashboard -> SQL Editor -> New query
-- tapos i-click ang "Run".
-- ============================================================

-- 1. Table para sa mga sagot ng user (girlfriend / nililigawan)
create table if not exists public.bouquet_records (
  id text primary key,
  created_at timestamptz not null default now(),
  name text not null,
  smile_score integer check (smile_score is null or (smile_score >= 1 and smile_score <= 10)),
  entries jsonb not null
);

create index if not exists bouquet_records_created_at_idx
  on public.bouquet_records (created_at desc);

-- 2. Table para sa custom questions at dedication message
create table if not exists public.bouquet_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- 3. Explicit Data API grants (least privilege)
grant usage on schema public to anon, authenticated;

revoke all on public.bouquet_records from anon, authenticated;
grant insert on public.bouquet_records to anon;
grant select, insert, update, delete on public.bouquet_records to authenticated;

revoke all on public.bouquet_settings from anon, authenticated;
grant select on public.bouquet_settings to anon;
grant select, insert, update, delete on public.bouquet_settings to authenticated;

-- 4. Enable Row Level Security (RLS)
alter table public.bouquet_records enable row level security;
alter table public.bouquet_settings enable row level security;

-- 5. RLS Policies para sa bouquet_records
--    - Public (anon): INSERT only (hindi makakabasa ng sagot ng iba)
--    - Admin (authenticated + app_metadata.role = 'admin'): full CRUD
drop policy if exists "Allow anon all on bouquet_records" on public.bouquet_records;
drop policy if exists "Public can submit bouquet records" on public.bouquet_records;
drop policy if exists "Admin can view bouquet records" on public.bouquet_records;
drop policy if exists "Admin can insert bouquet records" on public.bouquet_records;
drop policy if exists "Admin can update bouquet records" on public.bouquet_records;
drop policy if exists "Admin can delete bouquet records" on public.bouquet_records;

create policy "Public can submit bouquet records"
  on public.bouquet_records
  for insert
  to anon
  with check (true);

create policy "Admin can view bouquet records"
  on public.bouquet_records
  for select
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can insert bouquet records"
  on public.bouquet_records
  for insert
  to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can update bouquet records"
  on public.bouquet_records
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can delete bouquet records"
  on public.bouquet_records
  for delete
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- 6. RLS Policies para sa bouquet_settings
--    - Public (anon): SELECT only (para makita ang questions & dedication)
--    - Admin (authenticated + app_metadata.role = 'admin'): full CRUD
drop policy if exists "Allow anon all on bouquet_settings" on public.bouquet_settings;
drop policy if exists "Public can read bouquet settings" on public.bouquet_settings;
drop policy if exists "Admin can read bouquet settings" on public.bouquet_settings;
drop policy if exists "Admin can insert bouquet settings" on public.bouquet_settings;
drop policy if exists "Admin can update bouquet settings" on public.bouquet_settings;
drop policy if exists "Admin can delete bouquet settings" on public.bouquet_settings;

create policy "Public can read bouquet settings"
  on public.bouquet_settings
  for select
  to anon
  using (true);

create policy "Admin can read bouquet settings"
  on public.bouquet_settings
  for select
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can insert bouquet settings"
  on public.bouquet_settings
  for insert
  to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can update bouquet settings"
  on public.bouquet_settings
  for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

create policy "Admin can delete bouquet settings"
  on public.bouquet_settings
  for delete
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'role') = 'admin');

-- ============================================================
-- 7. GAWING ADMIN ANG ACCOUNT MO
--    Pagkatapos mong gumawa ng user sa:
--    Authentication -> Users -> Add user (Create new user)
--    I-uncomment ang line sa ibaba, palitan ng email mo, at i-Run:
-- ============================================================
-- update auth.users
-- set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
-- where email = 'your-admin-email@example.com';
