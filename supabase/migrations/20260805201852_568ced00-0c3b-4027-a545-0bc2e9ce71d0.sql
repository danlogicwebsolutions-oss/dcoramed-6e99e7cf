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
  IF NEW.scheduled_at IS NULL THEN
    RAISE EXCEPTION 'A scheduled consultation time is required'
      USING ERRCODE = 'not_null_violation';
  END IF;

  RETURN NEW;
END;
$function$;

UPDATE public.payments p
SET platform_amount_ngn = b.platform_commission_kobo::numeric / 100,
    provider_amount_ngn = b.provider_share_kobo::numeric / 100,
    status = CASE WHEN b.payment_status IN ('paid', 'successful') THEN 'successful' ELSE p.status END
FROM public.bookings b
WHERE p.booking_id = b.id
  AND (p.platform_amount_ngn IS NULL
       OR p.provider_amount_ngn IS NULL
       OR (b.payment_status IN ('paid', 'successful') AND p.status <> 'successful'));

INSERT INTO public.payments (
  booking_id,
  patient_user_id,
  paystack_reference,
  amount_ngn,
  platform_amount_ngn,
  provider_amount_ngn,
  status,
  paid_at,
  raw_event
)
SELECT
  b.id,
  pa.user_id,
  b.paystack_reference,
  b.session_fee_kobo::numeric / 100,
  b.platform_commission_kobo::numeric / 100,
  b.provider_share_kobo::numeric / 100,
  'successful',
  COALESCE(a.created_at, b.created_at),
  jsonb_build_object('source', 'ledger_repair', 'audit_event', a.event_type)
FROM public.bookings b
JOIN public.patients pa ON pa.id = b.patient_id
LEFT JOIN LATERAL (
  SELECT pal.created_at, pal.event_type
  FROM public.payment_audit_log pal
  WHERE pal.booking_id = b.id AND pal.new_status = 'successful'
  ORDER BY pal.created_at DESC
  LIMIT 1
) a ON true
WHERE b.payment_status IN ('paid', 'successful')
  AND b.paystack_reference IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM public.payments p
    WHERE p.booking_id = b.id OR p.paystack_reference = b.paystack_reference
  );