
-- 1. Extend bookings with schedule info
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS scheduled_at timestamptz,
  ADD COLUMN IF NOT EXISTS duration_minutes int NOT NULL DEFAULT 30,
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'scheduled',
  ADD COLUMN IF NOT EXISTS reason text;

-- 2. Provider weekly availability
CREATE TABLE IF NOT EXISTS public.provider_availability (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id uuid NOT NULL REFERENCES public.providers(id) ON DELETE CASCADE,
  day_of_week smallint NOT NULL, -- 0=Sunday .. 6=Saturday
  start_time time NOT NULL,
  end_time time NOT NULL,
  slot_minutes int NOT NULL DEFAULT 30,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (day_of_week BETWEEN 0 AND 6),
  CHECK (end_time > start_time)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.provider_availability TO authenticated;
GRANT ALL ON public.provider_availability TO service_role;

ALTER TABLE public.provider_availability ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Signed-in users can read active availability"
  ON public.provider_availability FOR SELECT TO authenticated
  USING (active = true OR provider_id IN (SELECT id FROM public.providers WHERE user_id = auth.uid()));

CREATE POLICY "Provider owner manages availability"
  ON public.provider_availability FOR ALL TO authenticated
  USING (provider_id IN (SELECT id FROM public.providers WHERE user_id = auth.uid()))
  WITH CHECK (provider_id IN (SELECT id FROM public.providers WHERE user_id = auth.uid()));

-- 3. EHR records
CREATE TABLE IF NOT EXISTS public.ehr_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES public.patients(id) ON DELETE CASCADE,
  provider_id uuid REFERENCES public.providers(id) ON DELETE SET NULL,
  booking_id uuid REFERENCES public.bookings(id) ON DELETE SET NULL,
  kind text NOT NULL, -- 'note' | 'diagnosis' | 'vitals' | 'allergy' | 'medication' | 'attachment'
  title text NOT NULL,
  content jsonb NOT NULL DEFAULT '{}'::jsonb,
  attachment_url text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.ehr_records TO authenticated;
GRANT ALL ON public.ehr_records TO service_role;

ALTER TABLE public.ehr_records ENABLE ROW LEVEL SECURITY;

-- Patient can view + write their own records
CREATE POLICY "Patient reads own EHR"
  ON public.ehr_records FOR SELECT TO authenticated
  USING (patient_id IN (SELECT id FROM public.patients WHERE user_id = auth.uid()));

CREATE POLICY "Patient inserts own EHR"
  ON public.ehr_records FOR INSERT TO authenticated
  WITH CHECK (patient_id IN (SELECT id FROM public.patients WHERE user_id = auth.uid()));

-- Provider can read + write EHR for patients they have a booking with
CREATE POLICY "Provider reads linked EHR"
  ON public.ehr_records FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.bookings b
    JOIN public.providers pr ON pr.id = b.provider_id
    WHERE b.patient_id = ehr_records.patient_id AND pr.user_id = auth.uid()
  ));

CREATE POLICY "Provider inserts linked EHR"
  ON public.ehr_records FOR INSERT TO authenticated
  WITH CHECK (
    provider_id IN (SELECT id FROM public.providers WHERE user_id = auth.uid())
    AND EXISTS (
      SELECT 1 FROM public.bookings b
      JOIN public.providers pr ON pr.id = b.provider_id
      WHERE b.patient_id = ehr_records.patient_id AND pr.user_id = auth.uid()
    )
  );

CREATE INDEX IF NOT EXISTS ehr_records_patient_idx ON public.ehr_records(patient_id, created_at DESC);
CREATE INDEX IF NOT EXISTS bookings_scheduled_idx ON public.bookings(provider_id, scheduled_at);
