CREATE OR REPLACE FUNCTION public.enforce_payment_attempt_amount()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  jwt_role text := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '');
  v_fee integer;
  v_patient_user uuid;
BEGIN
  SELECT b.session_fee_kobo, pa.user_id
    INTO v_fee, v_patient_user
  FROM public.bookings b
  LEFT JOIN public.patients pa ON pa.id = b.patient_id
  WHERE b.id = NEW.booking_id;

  IF v_fee IS NULL THEN
    RAISE EXCEPTION 'Booking not found for this payment attempt'
      USING ERRCODE = 'foreign_key_violation';
  END IF;

  -- Trusted server paths (service role / no JWT) still get the authoritative
  -- amount, but are not subject to the end-user ownership check.
  IF jwt_role <> 'service_role' AND auth.uid() IS NOT NULL
     AND NOT public.has_role(auth.uid(), 'platform_admin'::public.app_role) THEN
    IF v_patient_user IS DISTINCT FROM auth.uid() THEN
      RAISE EXCEPTION 'You can only record payment attempts for your own booking'
        USING ERRCODE = 'insufficient_privilege';
    END IF;
    NEW.patient_user_id := auth.uid();
  END IF;

  -- Amount is always server-derived; any client-supplied value is discarded.
  NEW.amount_kobo := v_fee;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.enforce_payment_attempt_amount() FROM PUBLIC, anon;

DROP TRIGGER IF EXISTS trg_enforce_payment_attempt_amount ON public.payment_attempts;
CREATE TRIGGER trg_enforce_payment_attempt_amount
BEFORE INSERT ON public.payment_attempts
FOR EACH ROW EXECUTE FUNCTION public.enforce_payment_attempt_amount();