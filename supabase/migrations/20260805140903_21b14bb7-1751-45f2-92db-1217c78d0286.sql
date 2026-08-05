
DROP POLICY IF EXISTS "tmp diag select" ON storage.objects;
CREATE POLICY "Owners read credentials" ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'credentials'
  AND ((auth.uid())::text = (storage.foldername(name))[1] OR public.has_role(auth.uid(), 'platform_admin'::public.app_role))
);
