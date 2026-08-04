-- Remove client-writable UPDATE path on bookings. All legitimate state changes
-- (cancel, reschedule, confirm, payment status) already run through trusted
-- server functions using the service role, which bypasses RLS and grants.
DROP POLICY IF EXISTS "Parties update bookings" ON public.bookings;

REVOKE UPDATE ON public.bookings FROM authenticated;
REVOKE UPDATE ON public.bookings FROM anon;

CREATE POLICY "Platform admins update bookings"
ON public.bookings
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'platform_admin'::public.app_role))
WITH CHECK (public.has_role(auth.uid(), 'platform_admin'::public.app_role));

-- Column-level grant so an admin correction still works, while the financial
-- and payment columns remain writable only by the server payment path.
GRANT UPDATE (scheduled_at, duration_minutes, reason, status) ON public.bookings TO authenticated;