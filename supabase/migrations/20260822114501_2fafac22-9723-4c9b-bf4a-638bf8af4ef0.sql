-- 1. Optional nurse add-on on a booking -------------------------------------
alter table public.bookings
  add column if not exists nurse_provider_id uuid references public.providers(id),
  add column if not exists nurse_fee_kobo integer not null default 0,
  add column if not exists nurse_share_kobo integer not null default 0;

create index if not exists bookings_nurse_provider_id_idx on public.bookings(nurse_provider_id);

-- Nurse ownership helper (security definer, no RLS recursion)
create or replace function public.nurse_owns_booking(_booking_id uuid, _nurse_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.bookings b
    join public.providers p on p.id = b.nurse_provider_id
    where b.id = _booking_id and p.user_id = _nurse_user_id
  );
$$;
revoke all on function public.nurse_owns_booking(uuid, uuid) from public, anon;
grant execute on function public.nurse_owns_booking(uuid, uuid) to authenticated, service_role;

-- 2. Server-authoritative nurse pricing --------------------------------------
create or replace function public.enforce_booking_amounts()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
DECLARE
  fee_kobo integer;
  commission_pct integer;
  commission_kobo integer;
  v_status text;
  v_active boolean;
  n_fee integer;
  n_status text;
  n_active boolean;
  n_is_nurse boolean;
BEGIN
  SELECT consultation_fee_kobo, lower(coalesce(verification_status,'')), coalesce(is_active, false)
    INTO fee_kobo, v_status, v_active
  FROM public.providers WHERE id = NEW.provider_id;
  IF fee_kobo IS NULL THEN
    RAISE EXCEPTION 'Provider not found or no fee set';
  END IF;

  IF TG_OP = 'INSERT' THEN
    IF v_status NOT IN ('active','verified','approved') OR NOT v_active THEN
      RAISE EXCEPTION 'This provider has not been verified by a D-Coramed administrator and cannot accept consultations yet.'
        USING ERRCODE = 'check_violation';
    END IF;
  END IF;

  SELECT platform_commission_percent INTO commission_pct
  FROM public.system_settings LIMIT 1;
  IF commission_pct IS NULL THEN commission_pct := 20; END IF;
  commission_pct := GREATEST(0, LEAST(100, commission_pct));
  commission_kobo := round((fee_kobo::numeric * commission_pct) / 100.0);

  NEW.session_fee_kobo := fee_kobo;
  NEW.platform_commission_kobo := commission_kobo;
  NEW.provider_share_kobo := fee_kobo - commission_kobo;

  -- Optional nurse add-on: fee is always re-derived from the nurse's own
  -- published rate, and the nurse must be a verified, active nurse account.
  IF NEW.nurse_provider_id IS NOT NULL THEN
    SELECT p.consultation_fee_kobo,
           lower(coalesce(p.verification_status,'')),
           coalesce(p.is_active, false),
           exists (select 1 from public.user_roles ur
                    where ur.user_id = p.user_id and ur.role = 'nurse'::public.app_role)
      INTO n_fee, n_status, n_active, n_is_nurse
    FROM public.providers p WHERE p.id = NEW.nurse_provider_id;

    IF n_fee IS NULL OR NOT n_is_nurse THEN
      RAISE EXCEPTION 'Selected nurse is not available on D-Coramed.'
        USING ERRCODE = 'check_violation';
    END IF;
    IF n_status NOT IN ('active','verified','approved') OR NOT n_active THEN
      RAISE EXCEPTION 'This nurse has not been verified by a D-Coramed administrator yet.'
        USING ERRCODE = 'check_violation';
    END IF;

    NEW.nurse_fee_kobo := n_fee;
    NEW.nurse_share_kobo := n_fee - round((n_fee::numeric * commission_pct) / 100.0);
  ELSE
    NEW.nurse_fee_kobo := 0;
    NEW.nurse_share_kobo := 0;
  END IF;

  IF NEW.duration_minutes < 5 OR NEW.duration_minutes > 240 THEN
    RAISE EXCEPTION 'Consultation duration must be between 5 and 240 minutes'
      USING ERRCODE = 'check_violation';
  END IF;
  IF TG_OP = 'INSERT' AND NEW.scheduled_at IS NULL THEN
    RAISE EXCEPTION 'A scheduled consultation time is required'
      USING ERRCODE = 'not_null_violation';
  END IF;

  RETURN NEW;
END;
$function$;

-- Lock the new money columns to server paths as well
create or replace function public.protect_booking_financials()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
DECLARE
  jwt_role text := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '');
BEGIN
  IF jwt_role = 'service_role' OR (jwt_role = '' AND auth.uid() IS NULL) THEN
    RETURN NEW;
  END IF;

  IF auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'platform_admin'::public.app_role) THEN
    RETURN NEW;
  END IF;

  IF NEW.payment_status IS DISTINCT FROM OLD.payment_status THEN
    RAISE EXCEPTION 'Payment status can only be changed by the payment system';
  END IF;
  IF NEW.paystack_reference IS DISTINCT FROM OLD.paystack_reference THEN
    RAISE EXCEPTION 'Payment reference can only be set by the payment system';
  END IF;
  IF NEW.session_fee_kobo IS DISTINCT FROM OLD.session_fee_kobo
     OR NEW.platform_commission_kobo IS DISTINCT FROM OLD.platform_commission_kobo
     OR NEW.provider_share_kobo IS DISTINCT FROM OLD.provider_share_kobo
     OR NEW.nurse_fee_kobo IS DISTINCT FROM OLD.nurse_fee_kobo
     OR NEW.nurse_share_kobo IS DISTINCT FROM OLD.nurse_share_kobo THEN
    RAISE EXCEPTION 'Booking amounts are set server-side and cannot be modified';
  END IF;
  IF NEW.patient_id IS DISTINCT FROM OLD.patient_id
     OR NEW.provider_id IS DISTINCT FROM OLD.provider_id
     OR NEW.nurse_provider_id IS DISTINCT FROM OLD.nurse_provider_id THEN
    RAISE EXCEPTION 'Booking parties cannot be reassigned';
  END IF;
  IF NEW.consent_agreed IS DISTINCT FROM OLD.consent_agreed THEN
    RAISE EXCEPTION 'Consent record is immutable';
  END IF;
  IF NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Creation timestamp is immutable';
  END IF;

  IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF NEW.status NOT IN ('pending_payment','scheduled','cancelled','completed','in_progress') THEN
      RAISE EXCEPTION 'Invalid booking status';
    END IF;
    IF NEW.status IN ('scheduled','in_progress','completed')
       AND COALESCE(OLD.payment_status,'pending') NOT IN ('paid','successful') THEN
      RAISE EXCEPTION 'Booking cannot be activated before payment is confirmed';
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;

-- Payment attempts must reflect the full amount (consult + nurse add-on)
create or replace function public.enforce_payment_attempt_amount()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
DECLARE
  jwt_role text := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '');
  v_fee integer;
  v_patient_user uuid;
BEGIN
  SELECT b.session_fee_kobo + coalesce(b.nurse_fee_kobo, 0), pa.user_id
    INTO v_fee, v_patient_user
  FROM public.bookings b
  LEFT JOIN public.patients pa ON pa.id = b.patient_id
  WHERE b.id = NEW.booking_id;

  IF v_fee IS NULL THEN
    RAISE EXCEPTION 'Booking not found for this payment attempt'
      USING ERRCODE = 'foreign_key_violation';
  END IF;

  IF jwt_role <> 'service_role' AND auth.uid() IS NOT NULL
     AND NOT public.has_role(auth.uid(), 'platform_admin'::public.app_role) THEN
    IF v_patient_user IS DISTINCT FROM auth.uid() THEN
      RAISE EXCEPTION 'You can only record payment attempts for your own booking'
        USING ERRCODE = 'insufficient_privilege';
    END IF;
    NEW.patient_user_id := auth.uid();
  END IF;

  NEW.amount_kobo := v_fee;
  RETURN NEW;
END;
$function$;

-- 3. Public nurse directory ---------------------------------------------------
create or replace function public.list_nurse_directory()
returns table(id uuid, user_id uuid, full_name text, verification_status text,
              consultation_fee_kobo integer, photo_url text, specialty text)
language sql
stable
security definer
set search_path to 'public'
as $$
  select p.id, p.user_id, p.full_name, p.verification_status,
         coalesce(p.consultation_fee_kobo, 0), p.photo_url, p.specialty
  from public.providers p
  where p.is_active
    and lower(p.verification_status) in ('active','verified','approved')
    and exists (
      select 1 from public.user_roles ur
      where ur.user_id = p.user_id and ur.role = 'nurse'::public.app_role
    );
$$;
revoke all on function public.list_nurse_directory() from public;
grant execute on function public.list_nurse_directory() to anon, authenticated, service_role;

-- 4. Clinical vitals recorded for a booking -----------------------------------
create table if not exists public.booking_vitals (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  patient_id uuid references public.patients(id),
  recorded_by uuid references auth.users(id),
  recorder_role text,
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
  blood_group text,
  muac_cm numeric,
  head_circumference_cm numeric,
  urinalysis text,
  allergies text,
  current_medications text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

grant select, insert, update on public.booking_vitals to authenticated;
grant all on public.booking_vitals to service_role;

alter table public.booking_vitals enable row level security;

create policy "Vitals readable by care team"
on public.booking_vitals for select to authenticated
using (
  public.has_role(auth.uid(), 'platform_admin'::public.app_role)
  or public.patient_belongs_to_user(patient_id, auth.uid())
  or public.provider_owns_booking(booking_id, auth.uid())
  or public.nurse_owns_booking(booking_id, auth.uid())
);

create policy "Care team can record vitals"
on public.booking_vitals for insert to authenticated
with check (
  recorded_by = auth.uid()
  and (
    public.has_role(auth.uid(), 'platform_admin'::public.app_role)
    or public.provider_owns_booking(booking_id, auth.uid())
    or public.nurse_owns_booking(booking_id, auth.uid())
  )
);

create policy "Care team can update vitals"
on public.booking_vitals for update to authenticated
using (
  public.has_role(auth.uid(), 'platform_admin'::public.app_role)
  or public.provider_owns_booking(booking_id, auth.uid())
  or public.nurse_owns_booking(booking_id, auth.uid())
)
with check (
  public.has_role(auth.uid(), 'platform_admin'::public.app_role)
  or public.provider_owns_booking(booking_id, auth.uid())
  or public.nurse_owns_booking(booking_id, auth.uid())
);

create trigger booking_vitals_set_updated_at
before update on public.booking_vitals
for each row execute function public.set_updated_at();