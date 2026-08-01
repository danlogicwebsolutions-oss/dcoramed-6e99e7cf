DROP POLICY IF EXISTS "patient creates own claims" ON public.hmo_claims;
CREATE POLICY "patient creates own claims" ON public.hmo_claims
FOR INSERT TO authenticated
WITH CHECK (
  patient_user_id = auth.uid()
  AND booking_id IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM public.bookings b
    JOIN public.patients pt ON pt.id = b.patient_id
    WHERE b.id = hmo_claims.booking_id AND pt.user_id = auth.uid()
  )
);

DROP POLICY IF EXISTS "patient creates pharmacy" ON public.pharmacy_orders;
CREATE POLICY "patient creates pharmacy" ON public.pharmacy_orders
FOR INSERT TO authenticated
WITH CHECK (
  patient_user_id = auth.uid()
  AND prescription_id IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM public.prescriptions p
    WHERE p.id = pharmacy_orders.prescription_id AND p.patient_user_id = auth.uid()
  )
);