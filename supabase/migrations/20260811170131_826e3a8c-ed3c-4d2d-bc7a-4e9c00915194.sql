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
  v_status text;
  v_active boolean;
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