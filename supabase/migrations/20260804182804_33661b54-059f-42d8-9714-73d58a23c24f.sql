CREATE OR REPLACE FUNCTION public.enforce_booking_amounts()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  fee_kobo integer;
  commission_pct integer;
  commission_kobo integer;
BEGIN
  SELECT consultation_fee_kobo INTO fee_kobo
  FROM public.providers WHERE id = NEW.provider_id;
  IF fee_kobo IS NULL THEN
    RAISE EXCEPTION 'Provider not found or no fee set';
  END IF;

  SELECT platform_commission_percent INTO commission_pct
  FROM public.system_settings LIMIT 1;
  IF commission_pct IS NULL THEN commission_pct := 20; END IF;
  commission_pct := GREATEST(0, LEAST(100, commission_pct));

  commission_kobo := round((fee_kobo::numeric * commission_pct) / 100.0);

  NEW.session_fee_kobo := fee_kobo;
  NEW.platform_commission_kobo := commission_kobo;
  NEW.provider_share_kobo := fee_kobo - commission_kobo;
  RETURN NEW;
END;
$function$;

CREATE OR REPLACE FUNCTION public.protect_booking_financials()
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

UPDATE public.providers
SET paystack_subaccount_code = NULL
WHERE paystack_subaccount_code IN ('ACCT_SEKDNMRN6A','ACCT_934F76HZI3');