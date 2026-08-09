CREATE OR REPLACE FUNCTION public.sanitize_provider_verification_audit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  jwt_role text := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '');
BEGIN
  IF jwt_role = 'service_role' THEN
    RETURN NEW;
  END IF;
  IF auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'platform_admin'::public.app_role) THEN
    RETURN NEW;
  END IF;

  -- Non-admin (the provider themselves): they may only record that they
  -- uploaded or submitted documents. Verification outcomes and payout codes
  -- are decided by admins/the server, never self-reported.
  IF COALESCE(NEW.action, '') NOT IN ('document_uploaded', 'documents_submitted') THEN
    RAISE EXCEPTION 'Only a platform admin can record verification decisions on the credential audit trail.'
      USING ERRCODE = 'check_violation';
  END IF;

  NEW.actor_user_id := auth.uid();
  NEW.previous_status := NULL;
  NEW.new_status := NULL;
  NEW.paystack_subaccount_code := NULL;
  NEW.checklist := NULL;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.sanitize_provider_verification_audit() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_sanitize_provider_verification_audit ON public.provider_verification_audit;
CREATE TRIGGER trg_sanitize_provider_verification_audit
BEFORE INSERT ON public.provider_verification_audit
FOR EACH ROW EXECUTE FUNCTION public.sanitize_provider_verification_audit();