-- ============ ENUMS ============
create type public.hospital_job_role as enum (
  'hospital_admin','receptionist','nurse','doctor','lab_scientist','radiographer','pharmacist','cashier','records_officer'
);

create type public.hospital_encounter_stage as enum (
  'reception','triage','doctor','diagnostics','review','pharmacy','billing','completed'
);

-- ============ HOSPITALS ============
create table public.hospitals (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  slug text unique,
  address text,
  phone text,
  email text,
  cac_rc_number text,
  mrn_prefix text not null default 'MRN',
  mrn_seq integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

grant select, insert, update, delete on public.hospitals to authenticated;
grant all on public.hospitals to service_role;
alter table public.hospitals enable row level security;

-- ============ DEPARTMENTS ============
create table public.hospital_departments (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals(id) on delete cascade,
  name text not null,
  code text,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (hospital_id, name)
);
grant select, insert, update, delete on public.hospital_departments to authenticated;
grant all on public.hospital_departments to service_role;
alter table public.hospital_departments enable row level security;

-- ============ STAFF ============
create table public.hospital_staff (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  department_id uuid references public.hospital_departments(id) on delete set null,
  job_role public.hospital_job_role not null,
  full_name text not null,
  email text not null,
  phone text,
  staff_number text,
  license_number text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (hospital_id, user_id, job_role)
);
create index idx_hospital_staff_user on public.hospital_staff(user_id);
create index idx_hospital_staff_hospital on public.hospital_staff(hospital_id);
grant select, insert, update, delete on public.hospital_staff to authenticated;
grant all on public.hospital_staff to service_role;
alter table public.hospital_staff enable row level security;

-- ============ HELPER FUNCTIONS ============
create or replace function public.is_hospital_staff(_hospital_id uuid, _user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.hospital_staff s
    where s.hospital_id = _hospital_id and s.user_id = _user_id and s.is_active
  ) or exists (
    select 1 from public.hospitals h
    where h.id = _hospital_id and h.owner_user_id = _user_id
  );
$$;

create or replace function public.has_hospital_role(_hospital_id uuid, _user_id uuid, _roles text[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.hospital_staff s
    where s.hospital_id = _hospital_id and s.user_id = _user_id and s.is_active
      and s.job_role::text = any(_roles)
  ) or exists (
    select 1 from public.hospitals h
    where h.id = _hospital_id and h.owner_user_id = _user_id
  );
$$;

-- ============ STAFF INVITES ============
create table public.hospital_staff_invites (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals(id) on delete cascade,
  department_id uuid references public.hospital_departments(id) on delete set null,
  email text not null,
  full_name text,
  job_role public.hospital_job_role not null,
  token text not null unique default encode(gen_random_bytes(24), 'hex'),
  status text not null default 'pending',
  invited_by uuid references auth.users(id) on delete set null,
  accepted_by uuid references auth.users(id) on delete set null,
  accepted_at timestamptz,
  expires_at timestamptz not null default (now() + interval '14 days'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_hospital_invites_email on public.hospital_staff_invites(lower(email));
grant select, insert, update, delete on public.hospital_staff_invites to authenticated;
grant all on public.hospital_staff_invites to service_role;
alter table public.hospital_staff_invites enable row level security;

-- ============ PATIENT REGISTER ============
create table public.hospital_patients (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals(id) on delete cascade,
  mrn text not null,
  user_id uuid references auth.users(id) on delete set null,
  platform_patient_id uuid references public.patients(id) on delete set null,
  full_name text not null,
  phone text,
  email text,
  date_of_birth date,
  gender text,
  address text,
  next_of_kin_name text,
  next_of_kin_phone text,
  blood_group text,
  allergies text,
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (hospital_id, mrn)
);
create index idx_hospital_patients_hospital on public.hospital_patients(hospital_id);
grant select, insert, update, delete on public.hospital_patients to authenticated;
grant all on public.hospital_patients to service_role;
alter table public.hospital_patients enable row level security;

create or replace function public.assign_hospital_mrn()
returns trigger language plpgsql security definer set search_path = public as $$
declare
  v_prefix text;
  v_seq integer;
begin
  if NEW.mrn is not null and length(trim(NEW.mrn)) > 0 then
    return NEW;
  end if;
  update public.hospitals
    set mrn_seq = mrn_seq + 1
    where id = NEW.hospital_id
    returning mrn_prefix, mrn_seq into v_prefix, v_seq;
  if v_seq is null then
    raise exception 'Hospital not found for this patient record';
  end if;
  NEW.mrn := coalesce(v_prefix, 'MRN') || '-' || lpad(v_seq::text, 6, '0');
  return NEW;
end;
$$;

create trigger trg_assign_hospital_mrn
before insert on public.hospital_patients
for each row execute function public.assign_hospital_mrn();

-- ============ ENCOUNTERS ============
create table public.hospital_encounters (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals(id) on delete cascade,
  hospital_patient_id uuid not null references public.hospital_patients(id) on delete cascade,
  encounter_number text,
  stage public.hospital_encounter_stage not null default 'reception',
  status text not null default 'open',
  visit_type text not null default 'walk_in',
  chief_complaint text,
  assigned_doctor_staff_id uuid references public.hospital_staff(id) on delete set null,
  department_id uuid references public.hospital_departments(id) on delete set null,
  opened_by uuid references auth.users(id) on delete set null,
  closed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_hospital_encounters_hospital_stage on public.hospital_encounters(hospital_id, stage);
grant select, insert, update, delete on public.hospital_encounters to authenticated;
grant all on public.hospital_encounters to service_role;
alter table public.hospital_encounters enable row level security;

create table public.hospital_encounter_stage_history (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals(id) on delete cascade,
  encounter_id uuid not null references public.hospital_encounters(id) on delete cascade,
  from_stage public.hospital_encounter_stage,
  to_stage public.hospital_encounter_stage not null,
  actor_user_id uuid references auth.users(id) on delete set null,
  actor_role public.hospital_job_role,
  note text,
  created_at timestamptz not null default now()
);
create index idx_stage_history_encounter on public.hospital_encounter_stage_history(encounter_id);
grant select, insert on public.hospital_encounter_stage_history to authenticated;
grant all on public.hospital_encounter_stage_history to service_role;
alter table public.hospital_encounter_stage_history enable row level security;

create or replace function public.log_hospital_stage_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if TG_OP = 'INSERT' then
    insert into public.hospital_encounter_stage_history (hospital_id, encounter_id, from_stage, to_stage, actor_user_id, note)
    values (NEW.hospital_id, NEW.id, null, NEW.stage, auth.uid(), 'Encounter opened');
  elsif NEW.stage is distinct from OLD.stage then
    insert into public.hospital_encounter_stage_history (hospital_id, encounter_id, from_stage, to_stage, actor_user_id)
    values (NEW.hospital_id, NEW.id, OLD.stage, NEW.stage, auth.uid());
  end if;
  return NEW;
end;
$$;

create trigger trg_log_hospital_stage_change
after insert or update on public.hospital_encounters
for each row execute function public.log_hospital_stage_change();

-- ============ VITALS ============
create table public.hospital_vitals (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals(id) on delete cascade,
  encounter_id uuid not null references public.hospital_encounters(id) on delete cascade,
  recorded_by uuid references auth.users(id) on delete set null,
  recorded_at timestamptz not null default now(),
  height_cm numeric,
  weight_kg numeric,
  temperature_c numeric,
  pulse_bpm integer,
  respiratory_rate integer,
  systolic_bp integer,
  diastolic_bp integer,
  spo2_percent integer,
  blood_glucose_mmol numeric,
  pain_score integer,
  muac_cm numeric,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_hospital_vitals_encounter on public.hospital_vitals(encounter_id);
grant select, insert, update on public.hospital_vitals to authenticated;
grant all on public.hospital_vitals to service_role;
alter table public.hospital_vitals enable row level security;

-- ============ CLINICAL NOTES ============
create table public.hospital_clinical_notes (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals(id) on delete cascade,
  encounter_id uuid not null references public.hospital_encounters(id) on delete cascade,
  author_user_id uuid references auth.users(id) on delete set null,
  presenting_complaint text,
  history text,
  examination_findings text,
  assessment text,
  diagnosis text,
  plan text,
  finalized_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_hospital_notes_encounter on public.hospital_clinical_notes(encounter_id);
grant select, insert, update on public.hospital_clinical_notes to authenticated;
grant all on public.hospital_clinical_notes to service_role;
alter table public.hospital_clinical_notes enable row level security;

-- ============ DIAGNOSTIC ORDERS ============
create table public.hospital_diagnostic_orders (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals(id) on delete cascade,
  encounter_id uuid not null references public.hospital_encounters(id) on delete cascade,
  order_kind text not null default 'lab',
  tests text[] not null default '{}',
  clinical_notes text,
  status text not null default 'requested',
  ordered_by uuid references auth.users(id) on delete set null,
  handled_by uuid references auth.users(id) on delete set null,
  sample_collected_at timestamptz,
  result_notes text,
  result_path text,
  result_uploaded_at timestamptz,
  doctor_review_note text,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  price_kobo integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_hospital_orders_encounter on public.hospital_diagnostic_orders(encounter_id);
create index idx_hospital_orders_status on public.hospital_diagnostic_orders(hospital_id, status);
grant select, insert, update on public.hospital_diagnostic_orders to authenticated;
grant all on public.hospital_diagnostic_orders to service_role;
alter table public.hospital_diagnostic_orders enable row level security;

-- ============ PRESCRIPTIONS / DISPENSING ============
create table public.hospital_prescriptions (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals(id) on delete cascade,
  encounter_id uuid not null references public.hospital_encounters(id) on delete cascade,
  prescribed_by uuid references auth.users(id) on delete set null,
  medication text not null,
  dosage text not null,
  frequency text not null,
  duration text not null,
  quantity integer,
  instructions text,
  status text not null default 'pending',
  dispensed_by uuid references auth.users(id) on delete set null,
  dispensed_at timestamptz,
  pharmacy_note text,
  unit_price_kobo integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_hospital_rx_encounter on public.hospital_prescriptions(encounter_id);
grant select, insert, update on public.hospital_prescriptions to authenticated;
grant all on public.hospital_prescriptions to service_role;
alter table public.hospital_prescriptions enable row level security;

-- ============ INVOICES ============
create table public.hospital_invoices (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals(id) on delete cascade,
  encounter_id uuid not null references public.hospital_encounters(id) on delete cascade,
  invoice_number text,
  status text not null default 'draft',
  total_kobo integer not null default 0,
  amount_paid_kobo integer not null default 0,
  payment_method text,
  issued_by uuid references auth.users(id) on delete set null,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index idx_hospital_invoices_encounter on public.hospital_invoices(encounter_id);
grant select, insert, update on public.hospital_invoices to authenticated;
grant all on public.hospital_invoices to service_role;
alter table public.hospital_invoices enable row level security;

create table public.hospital_invoice_items (
  id uuid primary key default gen_random_uuid(),
  hospital_id uuid not null references public.hospitals(id) on delete cascade,
  invoice_id uuid not null references public.hospital_invoices(id) on delete cascade,
  description text not null,
  category text not null default 'service',
  quantity integer not null default 1,
  unit_price_kobo integer not null default 0,
  created_at timestamptz not null default now()
);
create index idx_hospital_invoice_items_invoice on public.hospital_invoice_items(invoice_id);
grant select, insert, update, delete on public.hospital_invoice_items to authenticated;
grant all on public.hospital_invoice_items to service_role;
alter table public.hospital_invoice_items enable row level security;

-- ============ UPDATED_AT TRIGGERS ============
create trigger trg_hospitals_updated before update on public.hospitals for each row execute function public.set_updated_at();
create trigger trg_hospital_departments_updated before update on public.hospital_departments for each row execute function public.set_updated_at();
create trigger trg_hospital_staff_updated before update on public.hospital_staff for each row execute function public.set_updated_at();
create trigger trg_hospital_invites_updated before update on public.hospital_staff_invites for each row execute function public.set_updated_at();
create trigger trg_hospital_patients_updated before update on public.hospital_patients for each row execute function public.set_updated_at();
create trigger trg_hospital_encounters_updated before update on public.hospital_encounters for each row execute function public.set_updated_at();
create trigger trg_hospital_vitals_updated before update on public.hospital_vitals for each row execute function public.set_updated_at();
create trigger trg_hospital_notes_updated before update on public.hospital_clinical_notes for each row execute function public.set_updated_at();
create trigger trg_hospital_orders_updated before update on public.hospital_diagnostic_orders for each row execute function public.set_updated_at();
create trigger trg_hospital_rx_updated before update on public.hospital_prescriptions for each row execute function public.set_updated_at();
create trigger trg_hospital_invoices_updated before update on public.hospital_invoices for each row execute function public.set_updated_at();

-- ============ RLS POLICIES ============
-- Hospitals
create policy "Hospital staff can view their hospital" on public.hospitals for select to authenticated
using (owner_user_id = auth.uid() or public.is_hospital_staff(id, auth.uid()) or public.has_role(auth.uid(), 'platform_admin'::public.app_role));

create policy "Hospital admins can create a hospital" on public.hospitals for insert to authenticated
with check (owner_user_id = auth.uid() and (public.has_role(auth.uid(), 'hospital_admin'::public.app_role) or public.has_role(auth.uid(), 'platform_admin'::public.app_role)));

create policy "Hospital owner can update their hospital" on public.hospitals for update to authenticated
using (owner_user_id = auth.uid() or public.has_role(auth.uid(), 'platform_admin'::public.app_role))
with check (owner_user_id = auth.uid() or public.has_role(auth.uid(), 'platform_admin'::public.app_role));

-- Departments
create policy "Staff read departments" on public.hospital_departments for select to authenticated
using (public.is_hospital_staff(hospital_id, auth.uid()) or public.has_role(auth.uid(), 'platform_admin'::public.app_role));
create policy "Hospital admins manage departments" on public.hospital_departments for insert to authenticated
with check (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin']));
create policy "Hospital admins update departments" on public.hospital_departments for update to authenticated
using (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin']))
with check (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin']));
create policy "Hospital admins delete departments" on public.hospital_departments for delete to authenticated
using (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin']));

-- Staff
create policy "Staff read colleagues" on public.hospital_staff for select to authenticated
using (user_id = auth.uid() or public.is_hospital_staff(hospital_id, auth.uid()) or public.has_role(auth.uid(), 'platform_admin'::public.app_role));
create policy "Hospital admins add staff" on public.hospital_staff for insert to authenticated
with check (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin']));
create policy "Hospital admins update staff" on public.hospital_staff for update to authenticated
using (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin']))
with check (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin']));
create policy "Hospital admins remove staff" on public.hospital_staff for delete to authenticated
using (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin']));

-- Invites
create policy "Invites visible to hospital admins and invitee" on public.hospital_staff_invites for select to authenticated
using (
  public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin'])
  or lower(email) = lower(coalesce((current_setting('request.jwt.claims', true)::jsonb ->> 'email'), ''))
  or public.has_role(auth.uid(), 'platform_admin'::public.app_role)
);
create policy "Hospital admins create invites" on public.hospital_staff_invites for insert to authenticated
with check (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin']));
create policy "Hospital admins update invites" on public.hospital_staff_invites for update to authenticated
using (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin']))
with check (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin']));
create policy "Hospital admins delete invites" on public.hospital_staff_invites for delete to authenticated
using (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin']));

-- Patients
create policy "Staff read hospital patients" on public.hospital_patients for select to authenticated
using (public.is_hospital_staff(hospital_id, auth.uid()) or public.has_role(auth.uid(), 'platform_admin'::public.app_role));
create policy "Reception registers patients" on public.hospital_patients for insert to authenticated
with check (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','receptionist','records_officer']));
create policy "Reception updates patients" on public.hospital_patients for update to authenticated
using (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','receptionist','records_officer','nurse','doctor']))
with check (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','receptionist','records_officer','nurse','doctor']));

-- Encounters
create policy "Staff read encounters" on public.hospital_encounters for select to authenticated
using (public.is_hospital_staff(hospital_id, auth.uid()) or public.has_role(auth.uid(), 'platform_admin'::public.app_role));
create policy "Reception opens encounters" on public.hospital_encounters for insert to authenticated
with check (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','receptionist']));
create policy "Clinical staff move encounters" on public.hospital_encounters for update to authenticated
using (public.is_hospital_staff(hospital_id, auth.uid()))
with check (public.is_hospital_staff(hospital_id, auth.uid()));

-- Stage history
create policy "Staff read stage history" on public.hospital_encounter_stage_history for select to authenticated
using (public.is_hospital_staff(hospital_id, auth.uid()) or public.has_role(auth.uid(), 'platform_admin'::public.app_role));
create policy "Staff write stage history" on public.hospital_encounter_stage_history for insert to authenticated
with check (public.is_hospital_staff(hospital_id, auth.uid()));

-- Vitals
create policy "Staff read vitals" on public.hospital_vitals for select to authenticated
using (public.is_hospital_staff(hospital_id, auth.uid()) or public.has_role(auth.uid(), 'platform_admin'::public.app_role));
create policy "Nurses record vitals" on public.hospital_vitals for insert to authenticated
with check (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','nurse','doctor']));
create policy "Nurses update vitals" on public.hospital_vitals for update to authenticated
using (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','nurse','doctor']))
with check (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','nurse','doctor']));

-- Clinical notes
create policy "Staff read clinical notes" on public.hospital_clinical_notes for select to authenticated
using (public.is_hospital_staff(hospital_id, auth.uid()) or public.has_role(auth.uid(), 'platform_admin'::public.app_role));
create policy "Doctors write clinical notes" on public.hospital_clinical_notes for insert to authenticated
with check (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','doctor']));
create policy "Doctors update clinical notes" on public.hospital_clinical_notes for update to authenticated
using (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','doctor']))
with check (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','doctor']));

-- Diagnostic orders
create policy "Staff read diagnostic orders" on public.hospital_diagnostic_orders for select to authenticated
using (public.is_hospital_staff(hospital_id, auth.uid()) or public.has_role(auth.uid(), 'platform_admin'::public.app_role));
create policy "Doctors order diagnostics" on public.hospital_diagnostic_orders for insert to authenticated
with check (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','doctor']));
create policy "Diagnostics staff update orders" on public.hospital_diagnostic_orders for update to authenticated
using (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','doctor','lab_scientist','radiographer']))
with check (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','doctor','lab_scientist','radiographer']));

-- Prescriptions
create policy "Staff read hospital prescriptions" on public.hospital_prescriptions for select to authenticated
using (public.is_hospital_staff(hospital_id, auth.uid()) or public.has_role(auth.uid(), 'platform_admin'::public.app_role));
create policy "Doctors prescribe" on public.hospital_prescriptions for insert to authenticated
with check (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','doctor']));
create policy "Pharmacists dispense" on public.hospital_prescriptions for update to authenticated
using (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','doctor','pharmacist']))
with check (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','doctor','pharmacist']));

-- Invoices
create policy "Staff read invoices" on public.hospital_invoices for select to authenticated
using (public.is_hospital_staff(hospital_id, auth.uid()) or public.has_role(auth.uid(), 'platform_admin'::public.app_role));
create policy "Billing creates invoices" on public.hospital_invoices for insert to authenticated
with check (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','cashier','receptionist']));
create policy "Billing updates invoices" on public.hospital_invoices for update to authenticated
using (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','cashier','receptionist']))
with check (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','cashier','receptionist']));

-- Invoice items
create policy "Staff read invoice items" on public.hospital_invoice_items for select to authenticated
using (public.is_hospital_staff(hospital_id, auth.uid()) or public.has_role(auth.uid(), 'platform_admin'::public.app_role));
create policy "Billing manages invoice items" on public.hospital_invoice_items for insert to authenticated
with check (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','cashier','receptionist']));
create policy "Billing updates invoice items" on public.hospital_invoice_items for update to authenticated
using (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','cashier','receptionist']))
with check (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','cashier','receptionist']));
create policy "Billing deletes invoice items" on public.hospital_invoice_items for delete to authenticated
using (public.has_hospital_role(hospital_id, auth.uid(), array['hospital_admin','cashier','receptionist']));

revoke all on function public.is_hospital_staff(uuid, uuid) from public, anon;
revoke all on function public.has_hospital_role(uuid, uuid, text[]) from public, anon;
grant execute on function public.is_hospital_staff(uuid, uuid) to authenticated, service_role;
grant execute on function public.has_hospital_role(uuid, uuid, text[]) to authenticated, service_role;