-- Defence in depth for booking payment tampering.
-- The protect_booking_financials() trigger already rejects these writes, but the
-- UPDATE policy still granted table-wide column access. Replace the blanket
-- UPDATE grant with an explicit, narrow column grant so PostgREST rejects a
-- write to payment_status/status/amount columns before it ever reaches a trigger.

REVOKE UPDATE ON public.bookings FROM authenticated;
REVOKE UPDATE ON public.bookings FROM anon;

-- Only the non-financial, party-editable columns remain writable by end users.
GRANT UPDATE (scheduled_at, reason, duration_minutes) ON public.bookings TO authenticated;

-- Trusted server paths (payment verification, lifecycle ops, webhooks) keep full access.
GRANT ALL ON public.bookings TO service_role;

-- Keep the policy row-scoped as before; column privileges now do the field-level work.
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