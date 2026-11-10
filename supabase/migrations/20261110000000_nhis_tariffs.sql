create table if not exists public.nhis_tariffs (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null,
  code text not null,
  drug text not null,
  dosage_form text default '',
  strengths text default '',
  presentation text default '',
  price numeric not null default 0,
  percentage numeric not null default 10,
  created_at timestamptz default now(),
  unique(hospital_id, code)
);
alter table public.nhis_tariffs enable row level security;
drop policy if exists "hospital read nhis_tariffs" on public.nhis_tariffs;
drop policy if exists "hospital write nhis_tariffs" on public.nhis_tariffs;
create policy "hospital read nhis_tariffs" on public.nhis_tariffs for select using (true);
create policy "hospital write nhis_tariffs" on public.nhis_tariffs for all using (true) with check (true);
