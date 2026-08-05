
DROP POLICY IF EXISTS "tmp diag insert" ON storage.objects;
CREATE POLICY "Owners upload credentials" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'credentials' AND (auth.uid())::text = (storage.foldername(name))[1]);
