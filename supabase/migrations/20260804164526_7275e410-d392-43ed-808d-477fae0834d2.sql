CREATE OR REPLACE FUNCTION public.provider_owns_consult_booking(_booking_id uuid, _provider_user_id uuid, _patient_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.bookings b
    JOIN public.providers pr ON pr.id = b.provider_id
    LEFT JOIN public.patients pa ON pa.id = b.patient_id
    WHERE b.id = _booking_id
      AND pr.user_id = _provider_user_id
      AND (_patient_user_id IS NULL OR pa.user_id = _patient_user_id)
  );
$$;

REVOKE ALL ON FUNCTION public.provider_owns_consult_booking(uuid, uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.provider_owns_consult_booking(uuid, uuid, uuid) TO authenticated, service_role;

DROP POLICY IF EXISTS "Provider writes own consult notes" ON public.consultation_notes;
CREATE POLICY "Provider writes own consult notes"
ON public.consultation_notes
FOR INSERT
TO authenticated
WITH CHECK (
  provider_user_id = auth.uid()
  AND public.provider_owns_consult_booking(booking_id, auth.uid(), patient_user_id)
);

DROP POLICY IF EXISTS "Provider updates own consult notes" ON public.consultation_notes;
CREATE POLICY "Provider updates own consult notes"
ON public.consultation_notes
FOR UPDATE
TO authenticated
USING (
  provider_user_id = auth.uid()
  AND finalized_at IS NULL
  AND public.provider_owns_consult_booking(booking_id, auth.uid(), patient_user_id)
)
WITH CHECK (
  provider_user_id = auth.uid()
  AND public.provider_owns_consult_booking(booking_id, auth.uid(), patient_user_id)
);