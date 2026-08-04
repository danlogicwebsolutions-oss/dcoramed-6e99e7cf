ALTER TABLE public.lab_orders
  ADD COLUMN IF NOT EXISTS lab_user_id uuid,
  ADD COLUMN IF NOT EXISTS accepted_at timestamptz,
  ADD COLUMN IF NOT EXISTS rejection_reason text,
  ADD COLUMN IF NOT EXISTS sample_collected_at timestamptz,
  ADD COLUMN IF NOT EXISTS result_path text,
  ADD COLUMN IF NOT EXISTS result_uploaded_at timestamptz;

DROP POLICY IF EXISTS "Lab staff upload results" ON storage.objects;
CREATE POLICY "Lab staff upload results" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'lab-results' AND public.has_role(auth.uid(), 'lab_admin'::public.app_role));

DROP POLICY IF EXISTS "Lab staff update results" ON storage.objects;
CREATE POLICY "Lab staff update results" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'lab-results' AND public.has_role(auth.uid(), 'lab_admin'::public.app_role));

DROP POLICY IF EXISTS "Parties read lab results" ON storage.objects;
CREATE POLICY "Parties read lab results" ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'lab-results' AND (
    public.has_role(auth.uid(), 'lab_admin'::public.app_role)
    OR public.has_role(auth.uid(), 'platform_admin'::public.app_role)
    OR EXISTS (
      SELECT 1 FROM public.lab_orders lo
      WHERE lo.id::text = split_part(storage.objects.name, '/', 1)
        AND (lo.patient_user_id = auth.uid() OR lo.provider_user_id = auth.uid())
    )
  )
);