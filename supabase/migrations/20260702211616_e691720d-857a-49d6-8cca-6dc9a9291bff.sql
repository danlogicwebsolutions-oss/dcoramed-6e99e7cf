
create extension if not exists "uuid-ossp";

-- system_settings
create table public.system_settings (
  id uuid primary key default uuid_generate_v4(),
  platform_commission_percent integer not null default 20 check (platform_commission_percent between 5 and 40),
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);
grant select, insert, update on public.system_settings to anon, authenticated;
grant all on public.system_settings to service_role;
alter table public.system_settings enable row level security;
create policy "settings readable by all" on public.system_settings for select using (true);
create policy "settings updatable by all (demo)" on public.system_settings for update using (true);
insert into public.system_settings (platform_commission_percent) values (20);

-- providers
create table public.providers (
  id uuid primary key default uuid_generate_v4(),
  provider_type text not null check (provider_type in ('independent_doctor','hospital_facility')),
  email text unique not null,
  full_name text not null,
  verification_status text not null default 'pending' check (verification_status in ('pending','active','suspended')),
  mdcn_folio text unique,
  smoh_license_number text unique,
  cac_rc_number text,
  medical_director_name text,
  medical_director_mdcn text,
  license_document_url text,
  photo_url text,
  signature_url text,
  bank_code text not null,
  bank_name text,
  nuban_account_number text not null,
  paystack_subaccount_code text unique,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
grant select, insert, update on public.providers to anon, authenticated;
grant all on public.providers to service_role;
alter table public.providers enable row level security;
create policy "providers readable by all" on public.providers for select using (true);
create policy "providers insertable by all" on public.providers for insert with check (true);
create policy "providers updatable by all (admin demo)" on public.providers for update using (true);

-- patients
create table public.patients (
  id uuid primary key default uuid_generate_v4(),
  email text unique not null,
  full_name text not null,
  phone text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
grant select, insert on public.patients to anon, authenticated;
grant all on public.patients to service_role;
alter table public.patients enable row level security;
create policy "patients self-service (demo)" on public.patients for select using (true);
create policy "patients insertable" on public.patients for insert with check (true);

-- bookings
create table public.bookings (
  id uuid primary key default uuid_generate_v4(),
  patient_id uuid references public.patients(id) on delete cascade not null,
  provider_id uuid references public.providers(id) on delete cascade not null,
  session_fee_kobo integer not null,
  platform_commission_kobo integer not null,
  provider_share_kobo integer not null,
  payment_status text not null default 'pending' check (payment_status in ('pending','successful','failed')),
  paystack_reference text unique,
  consent_agreed boolean not null check (consent_agreed = true),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
grant select, insert, update on public.bookings to anon, authenticated;
grant all on public.bookings to service_role;
alter table public.bookings enable row level security;
create policy "bookings readable (demo)" on public.bookings for select using (true);
create policy "bookings insertable" on public.bookings for insert with check (true);
create policy "bookings updatable (demo)" on public.bookings for update using (true);

-- consultation_logs (protected - NDPA)
create table public.consultation_logs (
  id uuid primary key default uuid_generate_v4(),
  booking_id uuid references public.bookings(id) on delete cascade not null,
  patient_id uuid references public.patients(id) not null,
  provider_id uuid references public.providers(id) not null,
  chat_history jsonb not null default '[]'::jsonb,
  clinical_notes text,
  prescribed_medications text[],
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
grant select, insert, update on public.consultation_logs to authenticated;
grant all on public.consultation_logs to service_role;
alter table public.consultation_logs enable row level security;
create policy "Patients can only read their own clinical logs"
  on public.consultation_logs for select using (auth.uid() = patient_id);
create policy "Providers can only read their assigned clinical logs"
  on public.consultation_logs for select using (auth.uid() = provider_id);
create policy "Only assigned providers can update clinical logs"
  on public.consultation_logs for update using (auth.uid() = provider_id);
create policy "Providers can insert their consultation logs"
  on public.consultation_logs for insert with check (auth.uid() = provider_id);
