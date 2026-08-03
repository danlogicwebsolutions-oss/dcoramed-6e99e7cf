-- 1. Harden booking financial protection: only the verified payment system (service role,
-- which has no JWT user) or a platform admin may change payment fields.
CREATE OR REPLACE FUNCTION public.protect_booking_financials()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  jwt_role text := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '');
BEGIN
  -- Trusted paths: service_role (webhook/server), or direct DB/admin access with no PostgREST JWT.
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
     OR NEW.provider_share_kobo IS DISTINCT FROM OLD.provider_share_kobo THEN
    RAISE EXCEPTION 'Booking amounts are set server-side and cannot be modified';
  END IF;
  IF NEW.patient_id IS DISTINCT FROM OLD.patient_id
     OR NEW.provider_id IS DISTINCT FROM OLD.provider_id THEN
    RAISE EXCEPTION 'Booking parties cannot be reassigned';
  END IF;

  RETURN NEW;
END;
$function$;

-- 2. Protect payment_attempts from patient-side tampering.
CREATE OR REPLACE FUNCTION public.protect_payment_attempt_fields()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  jwt_role text := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '');
BEGIN
  IF jwt_role = 'service_role' OR (jwt_role = '' AND auth.uid() IS NULL) THEN
    RETURN NEW;
  END IF;

  IF auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'platform_admin'::public.app_role) THEN
    RETURN NEW;
  END IF;

  IF NEW.status IS DISTINCT FROM OLD.status THEN
    RAISE EXCEPTION 'Payment attempt status can only be changed by the payment system';
  END IF;
  IF NEW.failure_reason IS DISTINCT FROM OLD.failure_reason THEN
    RAISE EXCEPTION 'Payment attempt failure reason can only be set by the payment system';
  END IF;
  IF NEW.amount_kobo IS DISTINCT FROM OLD.amount_kobo
     OR NEW.reference IS DISTINCT FROM OLD.reference
     OR NEW.booking_id IS DISTINCT FROM OLD.booking_id
     OR NEW.patient_user_id IS DISTINCT FROM OLD.patient_user_id THEN
    RAISE EXCEPTION 'Payment attempt details are immutable';
  END IF;

  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_protect_payment_attempt_fields ON public.payment_attempts;
CREATE TRIGGER trg_protect_payment_attempt_fields
BEFORE UPDATE ON public.payment_attempts
FOR EACH ROW EXECUTE FUNCTION public.protect_payment_attempt_fields();

-- 3. Stop signed-in users from calling the SECURITY DEFINER role helper directly over the API.
-- RLS policy expressions continue to evaluate it as part of the table definition.
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM anon;
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO service_role;