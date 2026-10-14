-- Family Accounts for Hospital Patients
create table if not exists public.hospital_families (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals(id) on delete cascade,
  family_name text not null,
  primary_phone text not null,
  family_code text unique default substr(md5(random()::text),1,8),
  created_by uuid,
  created_at timestamptz default now(),
  unique(hospital_id, primary_phone)
);

create table if not exists public.hospital_family_members (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references public.hospital_families(id) on delete cascade,
  patient_id uuid not null references public.hospital_patients(id) on delete cascade,
  relationship text not null default 'self', -- self, spouse, child, parent, sibling, other
  is_primary boolean default false,
  created_at timestamptz default now(),
  unique(family_id, patient_id)
);

-- Add family_id to patients for quick lookup (optional)
alter table public.hospital_patients add column if not exists family_id uuid references public.hospital_families(id) on delete set null;
alter table public.hospital_patients add column if not exists family_role text default 'self';

-- Allow phone login: store hashed last6 (we use supabase auth fallback)
alter table public.hospital_patients add column if not exists login_phone text;
alter table public.hospital_patients add column if not exists can_login boolean default true;

-- RLS
alter table public.hospital_families enable row level security;
alter table public.hospital_family_members enable row level security;
create policy "allow all for service" on public.hospital_families for all using (true) with check (true);
create policy "allow all for service members" on public.hospital_family_members for all using (true) with check (true);

-- Index
create index if not exists idx_families_phone on public.hospital_families(primary_phone);
create index if not exists idx_families_hospital on public.hospital_families(hospital_id);
