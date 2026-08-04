
-- 1. Medical record access logs -------------------------------------------
CREATE TABLE public.medical_access_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_user_id uuid,
  patient_id uuid REFERENCES public.patients(id) ON DELETE SET NULL,
  accessor_user_id uuid NOT NULL,
  accessor_role text,
  resource text NOT NULL,
  resource_id uuid,
  booking_id uuid REFERENCES public.bookings(id) ON DELETE SET NULL,
  purpose text,
  ip_hint text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_mal_patient ON public.medical_access_logs(patient_user_id, created_at DESC);
CREATE INDEX idx_mal_accessor ON public.medical_access_logs(accessor_user_id, created_at DESC);

GRANT SELECT ON public.medical_access_logs TO authenticated;
GRANT ALL ON public.medical_access_logs TO service_role;
ALTER TABLE public.medical_access_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Patients read own access log" ON public.medical_access_logs
  FOR SELECT TO authenticated USING (patient_user_id = auth.uid());
CREATE POLICY "Accessors read their own entries" ON public.medical_access_logs
  FOR SELECT TO authenticated USING (accessor_user_id = auth.uid());
CREATE POLICY "Admins read all access logs" ON public.medical_access_logs
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'platform_admin'::public.app_role));

-- 2. AI triage sessions ----------------------------------------------------
CREATE TABLE public.triage_sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  transcript jsonb NOT NULL DEFAULT '[]'::jsonb,
  summary text,
  urgency text NOT NULL DEFAULT 'routine',
  suggested_specialty text,
  red_flags text[],
  booking_id uuid REFERENCES public.bookings(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_triage_patient ON public.triage_sessions(patient_user_id, created_at DESC);

GRANT SELECT, INSERT, UPDATE ON public.triage_sessions TO authenticated;
GRANT ALL ON public.triage_sessions TO service_role;
ALTER TABLE public.triage_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Patients manage own triage" ON public.triage_sessions
  FOR SELECT TO authenticated USING (patient_user_id = auth.uid());
CREATE POLICY "Patients create own triage" ON public.triage_sessions
  FOR INSERT TO authenticated WITH CHECK (patient_user_id = auth.uid());
CREATE POLICY "Patients update own triage" ON public.triage_sessions
  FOR UPDATE TO authenticated USING (patient_user_id = auth.uid()) WITH CHECK (patient_user_id = auth.uid());
CREATE POLICY "Admins read triage" ON public.triage_sessions
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'platform_admin'::public.app_role));

CREATE TRIGGER trg_triage_updated BEFORE UPDATE ON public.triage_sessions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- 3. Consultation notes ----------------------------------------------------
CREATE TABLE public.consultation_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  provider_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  patient_user_id uuid,
  presenting_complaint text,
  examination_findings text,
  assessment text,
  plan text,
  follow_up text,
  finalized_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (booking_id)
);
CREATE INDEX idx_notes_patient ON public.consultation_notes(patient_user_id, created_at DESC);

GRANT SELECT, INSERT, UPDATE ON public.consultation_notes TO authenticated;
GRANT ALL ON public.consultation_notes TO service_role;
ALTER TABLE public.consultation_notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Provider writes own consult notes" ON public.consultation_notes
  FOR INSERT TO authenticated WITH CHECK (provider_user_id = auth.uid());
CREATE POLICY "Provider updates own consult notes" ON public.consultation_notes
  FOR UPDATE TO authenticated USING (provider_user_id = auth.uid() AND finalized_at IS NULL)
  WITH CHECK (provider_user_id = auth.uid());
CREATE POLICY "Parties read consult notes" ON public.consultation_notes
  FOR SELECT TO authenticated
  USING (provider_user_id = auth.uid() OR patient_user_id = auth.uid()
         OR public.has_role(auth.uid(), 'platform_admin'::public.app_role));

CREATE TRIGGER trg_notes_updated BEFORE UPDATE ON public.consultation_notes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_audit_consult_notes
  AFTER INSERT OR UPDATE OR DELETE ON public.consultation_notes
  FOR EACH ROW EXECUTE FUNCTION public.write_clinical_audit('consultation_note');

-- 4. Prescription validity + dispensing -----------------------------------
ALTER TABLE public.prescriptions
  ADD COLUMN IF NOT EXISTS valid_until timestamptz NOT NULL DEFAULT (now() + interval '30 days'),
  ADD COLUMN IF NOT EXISTS dispensed_at timestamptz,
  ADD COLUMN IF NOT EXISTS pharmacy_note text;

-- 5. Pharmacy order routing ------------------------------------------------
ALTER TABLE public.pharmacy_orders
  ADD COLUMN IF NOT EXISTS pharmacy_user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS rejection_reason text,
  ADD COLUMN IF NOT EXISTS accepted_at timestamptz,
  ADD COLUMN IF NOT EXISTS dispatched_at timestamptz,
  ADD COLUMN IF NOT EXISTS delivered_at timestamptz,
  ADD COLUMN IF NOT EXISTS courier_note text;

-- 6. Notification fallback tagging ----------------------------------------
ALTER TABLE public.notification_log
  ADD COLUMN IF NOT EXISTS is_fallback boolean NOT NULL DEFAULT false;
