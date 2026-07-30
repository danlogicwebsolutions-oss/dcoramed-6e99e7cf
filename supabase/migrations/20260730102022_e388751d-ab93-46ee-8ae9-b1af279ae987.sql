-- 1. Pin search_path on email queue helper functions
ALTER FUNCTION public.move_to_dlq(text, text, bigint, jsonb) SET search_path = public, pgmq;
ALTER FUNCTION public.read_email_batch(text, integer, integer) SET search_path = public, pgmq;
ALTER FUNCTION public.delete_email(text, bigint) SET search_path = public, pgmq;
ALTER FUNCTION public.enqueue_email(text, jsonb) SET search_path = public, pgmq;

-- 2. Prevent patients/providers from tampering with payment fields on bookings
CREATE OR REPLACE FUNCTION public.protect_booking_financials()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- service_role / webhook flows bypass (auth.uid() is null for service role)
  IF auth.uid() IS NULL OR public.has_role(auth.uid(), 'platform_admin'::public.app_role) THEN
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
$$;

REVOKE ALL ON FUNCTION public.protect_booking_financials() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_protect_booking_financials ON public.bookings;
CREATE TRIGGER trg_protect_booking_financials
BEFORE UPDATE ON public.bookings
FOR EACH ROW EXECUTE FUNCTION public.protect_booking_financials();