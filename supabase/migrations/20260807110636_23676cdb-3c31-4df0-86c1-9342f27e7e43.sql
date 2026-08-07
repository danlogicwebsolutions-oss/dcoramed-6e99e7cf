CREATE OR REPLACE FUNCTION public.provider_owns_booking(_booking_id uuid, _provider_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.bookings b
    JOIN public.providers pr ON pr.id = b.provider_id
    WHERE b.id = _booking_id AND pr.user_id = _provider_user_id
  );
$$;

REVOKE ALL ON FUNCTION public.provider_owns_booking(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.provider_owns_booking(uuid, uuid) TO authenticated, service_role;

DROP POLICY IF EXISTS "provider reads payments for own bookings" ON public.payments;
CREATE POLICY "provider reads payments for own bookings"
ON public.payments FOR SELECT TO authenticated
USING (booking_id IS NOT NULL AND public.provider_owns_booking(booking_id, auth.uid()));