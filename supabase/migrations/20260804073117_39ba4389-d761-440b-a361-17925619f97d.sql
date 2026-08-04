DROP POLICY IF EXISTS "Parties update bookings" ON public.bookings;

CREATE POLICY "Parties update bookings"
ON public.bookings
FOR UPDATE
TO authenticated
USING (
  EXISTS (SELECT 1 FROM public.patients p WHERE p.id = bookings.patient_id AND p.user_id = auth.uid())
  OR EXISTS (SELECT 1 FROM public.providers pr WHERE pr.id = bookings.provider_id AND pr.user_id = auth.uid())
  OR public.has_role(auth.uid(), 'platform_admin'::public.app_role)
)
WITH CHECK (
  EXISTS (SELECT 1 FROM public.patients p WHERE p.id = bookings.patient_id AND p.user_id = auth.uid())
  OR EXISTS (SELECT 1 FROM public.providers pr WHERE pr.id = bookings.provider_id AND pr.user_id = auth.uid())
  OR public.has_role(auth.uid(), 'platform_admin'::public.app_role)
);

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
  IF NEW.consent_agreed IS DISTINCT FROM OLD.consent_agreed THEN
    RAISE EXCEPTION 'Consent record is immutable';
  END IF;
  IF NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Creation timestamp is immutable';
  END IF;

  -- Lifecycle status: parties may only move a booking between safe states,
  -- and may never move an unpaid booking into an active/completed state.
  IF NEW.status IS DISTINCT FROM OLD.status THEN
    IF NEW.status NOT IN ('pending_payment','scheduled','cancelled','completed','in_progress') THEN
      RAISE EXCEPTION 'Invalid booking status';
    END IF;
    IF NEW.status IN ('scheduled','in_progress','completed')
       AND COALESCE(OLD.payment_status,'pending') <> 'paid' THEN
      RAISE EXCEPTION 'Booking cannot be activated before payment is confirmed';
    END IF;
  END IF;

  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS trg_protect_booking_financials ON public.bookings;
CREATE TRIGGER trg_protect_booking_financials
BEFORE UPDATE ON public.bookings
FOR EACH ROW EXECUTE FUNCTION public.protect_booking_financials();