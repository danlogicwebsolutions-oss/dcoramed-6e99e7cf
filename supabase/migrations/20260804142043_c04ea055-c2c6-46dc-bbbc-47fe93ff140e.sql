
REVOKE EXECUTE ON FUNCTION public.is_booking_party(uuid, uuid) FROM authenticated;
DROP FUNCTION IF EXISTS public.is_booking_party(uuid, uuid);

CREATE POLICY "Consult parties read consult files"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'consult-files'
  AND (
    EXISTS (
      SELECT 1 FROM public.bookings b
      LEFT JOIN public.patients pt ON pt.id = b.patient_id
      LEFT JOIN public.providers pv ON pv.id = b.provider_id
      WHERE b.id::text = (storage.foldername(name))[1]
        AND (pt.user_id = auth.uid() OR pv.user_id = auth.uid())
    )
    OR EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role = 'platform_admin'::public.app_role)
  )
);

CREATE POLICY "Consult parties upload consult files"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'consult-files'
  AND EXISTS (
    SELECT 1 FROM public.bookings b
    LEFT JOIN public.patients pt ON pt.id = b.patient_id
    LEFT JOIN public.providers pv ON pv.id = b.provider_id
    WHERE b.id::text = (storage.foldername(name))[1]
      AND (pt.user_id = auth.uid() OR pv.user_id = auth.uid())
  )
);
