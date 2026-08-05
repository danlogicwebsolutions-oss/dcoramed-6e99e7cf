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

REVOKE ALL ON FUNCTION public.enforce_booking_amounts() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.enforce_booking_amounts() TO service_role;