
-- Fix: clinical_write_no_relationship — require provider role + real booking relationship

DROP POLICY IF EXISTS "provider writes scripts" ON public.prescriptions;
CREATE POLICY "provider writes scripts" ON public.prescriptions
  FOR INSERT TO authenticated
  WITH CHECK (
    provider_user_id = auth.uid()
    AND (public.has_role(auth.uid(),'doctor'::public.app_role) OR public.has_role(auth.uid(),'nurse'::public.app_role))
    AND EXISTS (
      SELECT 1 FROM public.bookings b
      JOIN public.providers pr ON pr.id = b.provider_id
      JOIN public.patients pt ON pt.id = b.patient_id
      WHERE pr.user_id = auth.uid()
        AND pt.user_id = prescriptions.patient_user_id
    )
  );

DROP POLICY IF EXISTS "provider writes labs" ON public.lab_orders;
CREATE POLICY "provider writes labs" ON public.lab_orders
  FOR INSERT TO authenticated
  WITH CHECK (
    provider_user_id = auth.uid()
    AND (public.has_role(auth.uid(),'doctor'::public.app_role) OR public.has_role(auth.uid(),'nurse'::public.app_role))
    AND EXISTS (
      SELECT 1 FROM public.bookings b
      JOIN public.providers pr ON pr.id = b.provider_id
      JOIN public.patients pt ON pt.id = b.patient_id
      WHERE pr.user_id = auth.uid()
        AND pt.user_id = lab_orders.patient_user_id
    )
  );

DROP POLICY IF EXISTS "Providers can insert their consultation logs" ON public.consultation_logs;
CREATE POLICY "Providers can insert their consultation logs" ON public.consultation_logs
  FOR INSERT TO authenticated
  WITH CHECK (
    auth.uid() = provider_id
    AND (public.has_role(auth.uid(),'doctor'::public.app_role) OR public.has_role(auth.uid(),'nurse'::public.app_role))
    AND EXISTS (
      SELECT 1 FROM public.bookings b
      JOIN public.providers pr ON pr.id = b.provider_id
      JOIN public.patients pt ON pt.id = b.patient_id
      WHERE b.id = consultation_logs.booking_id
        AND pr.user_id = auth.uid()
        AND pt.user_id = consultation_logs.patient_id
    )
  );

-- Fix: provider_self_verify — trigger prevents providers from changing verification_status
-- or paystack_subaccount_code unless they are a platform_admin.
CREATE OR REPLACE FUNCTION public.providers_prevent_self_verify()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'platform_admin'::public.app_role) THEN
    IF NEW.verification_status IS DISTINCT FROM OLD.verification_status THEN
      NEW.verification_status := OLD.verification_status;
    END IF;
    IF NEW.paystack_subaccount_code IS DISTINCT FROM OLD.paystack_subaccount_code THEN
      NEW.paystack_subaccount_code := OLD.paystack_subaccount_code;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.providers_prevent_self_verify() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS providers_prevent_self_verify_trg ON public.providers;
CREATE TRIGGER providers_prevent_self_verify_trg
  BEFORE UPDATE ON public.providers
  FOR EACH ROW EXECUTE FUNCTION public.providers_prevent_self_verify();

-- Fix: SUPA SECURITY DEFINER executable warnings — revoke EXECUTE on trigger-only
-- functions from anon/authenticated/public. has_role must remain executable by
-- authenticated because RLS policies invoke it. Revoke it from anon/public.
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.write_clinical_audit() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;
