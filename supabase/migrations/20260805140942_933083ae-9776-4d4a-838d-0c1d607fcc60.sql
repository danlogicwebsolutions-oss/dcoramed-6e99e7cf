
CREATE POLICY "Consult parties upload consult files" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'consult-files'
  AND EXISTS (
    SELECT 1 FROM public.bookings b
      LEFT JOIN public.patients pt ON pt.id = b.patient_id
      LEFT JOIN public.providers pv ON pv.id = b.provider_id
    WHERE (b.id)::text = (storage.foldername(storage.objects.name))[1]
      AND (pt.user_id = auth.uid() OR pv.user_id = auth.uid())
  )
);

CREATE POLICY "Consult parties read consult files" ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'consult-files'
  AND (
    public.has_role(auth.uid(), 'platform_admin'::public.app_role)
    OR EXISTS (
      SELECT 1 FROM public.bookings b
        LEFT JOIN public.patients pt ON pt.id = b.patient_id
        LEFT JOIN public.providers pv ON pv.id = b.provider_id
      WHERE (b.id)::text = (storage.foldername(storage.objects.name))[1]
        AND (pt.user_id = auth.uid() OR pv.user_id = auth.uid())
    )
  )
);

CREATE POLICY "Parties read lab results" ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'lab-results'
  AND (
    public.has_role(auth.uid(), 'lab_admin'::public.app_role)
    OR public.has_role(auth.uid(), 'platform_admin'::public.app_role)
    OR EXISTS (
      SELECT 1 FROM public.lab_orders lo
      WHERE (lo.id)::text = split_part(storage.objects.name, '/', 1)
        AND (lo.patient_user_id = auth.uid() OR lo.provider_user_id = auth.uid())
    )
  )
);
