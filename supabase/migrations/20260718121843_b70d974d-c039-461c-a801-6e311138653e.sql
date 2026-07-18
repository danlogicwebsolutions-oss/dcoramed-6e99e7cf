
-- Immutable clinical audit logs
CREATE TABLE public.clinical_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type TEXT NOT NULL,          -- 'prescription' | 'lab_order' | 'consult_message'
  entity_id UUID NOT NULL,
  action TEXT NOT NULL,               -- 'insert' | 'update' | 'delete'
  actor_user_id UUID,                 -- who performed it (auth.uid())
  actor_role TEXT,
  before_data JSONB,
  after_data JSONB,
  booking_id UUID,
  patient_user_id UUID,
  provider_user_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT ON public.clinical_audit_logs TO authenticated;
GRANT ALL ON public.clinical_audit_logs TO service_role;

ALTER TABLE public.clinical_audit_logs ENABLE ROW LEVEL SECURITY;

-- Patients see their own; providers see their own; admins see all. No UPDATE/DELETE from anyone.
CREATE POLICY "audit_select_patient" ON public.clinical_audit_logs
  FOR SELECT TO authenticated
  USING (patient_user_id = auth.uid());

CREATE POLICY "audit_select_provider" ON public.clinical_audit_logs
  FOR SELECT TO authenticated
  USING (provider_user_id = auth.uid());

CREATE POLICY "audit_select_admin" ON public.clinical_audit_logs
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'platform_admin'));

-- Deny UPDATE / DELETE to make rows immutable at the RLS layer
CREATE POLICY "audit_no_update" ON public.clinical_audit_logs FOR UPDATE TO authenticated USING (false);
CREATE POLICY "audit_no_delete" ON public.clinical_audit_logs FOR DELETE TO authenticated USING (false);

-- Also block table owner writes/deletes via revocation for defense-in-depth
REVOKE UPDATE, DELETE ON public.clinical_audit_logs FROM authenticated;

CREATE INDEX idx_audit_entity ON public.clinical_audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_patient ON public.clinical_audit_logs(patient_user_id, created_at DESC);
CREATE INDEX idx_audit_provider ON public.clinical_audit_logs(provider_user_id, created_at DESC);

-- Generic audit trigger function
CREATE OR REPLACE FUNCTION public.write_clinical_audit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_actor UUID := auth.uid();
  v_role TEXT;
  v_booking UUID;
  v_patient UUID;
  v_provider UUID;
  v_before JSONB;
  v_after JSONB;
BEGIN
  SELECT role::text INTO v_role FROM public.user_roles WHERE user_id = v_actor LIMIT 1;

  IF TG_OP = 'DELETE' THEN
    v_before := to_jsonb(OLD);
    v_booking := (v_before->>'booking_id')::uuid;
    v_patient := (v_before->>'patient_user_id')::uuid;
    v_provider := (v_before->>'provider_user_id')::uuid;
  ELSE
    v_after := to_jsonb(NEW);
    IF TG_OP = 'UPDATE' THEN v_before := to_jsonb(OLD); END IF;
    v_booking := (v_after->>'booking_id')::uuid;
    v_patient := (v_after->>'patient_user_id')::uuid;
    v_provider := (v_after->>'provider_user_id')::uuid;
  END IF;

  INSERT INTO public.clinical_audit_logs(
    entity_type, entity_id, action, actor_user_id, actor_role,
    before_data, after_data, booking_id, patient_user_id, provider_user_id
  ) VALUES (
    TG_ARGV[0],
    COALESCE((v_after->>'id')::uuid, (v_before->>'id')::uuid),
    lower(TG_OP),
    v_actor, v_role,
    v_before, v_after,
    v_booking, v_patient, v_provider
  );

  IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
END;
$$;

CREATE TRIGGER trg_audit_prescriptions
AFTER INSERT OR UPDATE OR DELETE ON public.prescriptions
FOR EACH ROW EXECUTE FUNCTION public.write_clinical_audit('prescription');

CREATE TRIGGER trg_audit_lab_orders
AFTER INSERT OR UPDATE OR DELETE ON public.lab_orders
FOR EACH ROW EXECUTE FUNCTION public.write_clinical_audit('lab_order');

CREATE TRIGGER trg_audit_consult_messages
AFTER INSERT OR UPDATE OR DELETE ON public.consult_messages
FOR EACH ROW EXECUTE FUNCTION public.write_clinical_audit('consult_message');

-- Payment attempts / retry tracking
CREATE TABLE public.payment_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL,
  patient_user_id UUID NOT NULL,
  reference TEXT NOT NULL,
  amount_kobo INTEGER NOT NULL,
  status TEXT NOT NULL DEFAULT 'initialized', -- initialized|success|failed|abandoned
  failure_reason TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.payment_attempts TO authenticated;
GRANT ALL ON public.payment_attempts TO service_role;

ALTER TABLE public.payment_attempts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "pa_patient_own" ON public.payment_attempts
  FOR SELECT TO authenticated USING (patient_user_id = auth.uid());
CREATE POLICY "pa_patient_insert" ON public.payment_attempts
  FOR INSERT TO authenticated WITH CHECK (patient_user_id = auth.uid());
CREATE POLICY "pa_patient_update" ON public.payment_attempts
  FOR UPDATE TO authenticated USING (patient_user_id = auth.uid());
CREATE POLICY "pa_admin_all" ON public.payment_attempts
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'platform_admin'));

CREATE TRIGGER trg_payment_attempts_updated
BEFORE UPDATE ON public.payment_attempts
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_pa_booking ON public.payment_attempts(booking_id, created_at DESC);
CREATE INDEX idx_pa_reference ON public.payment_attempts(reference);
