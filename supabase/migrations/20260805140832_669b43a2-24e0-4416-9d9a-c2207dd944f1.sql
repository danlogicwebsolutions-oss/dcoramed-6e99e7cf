
DROP POLICY IF EXISTS "Owners upload avatars" ON storage.objects;
DROP POLICY IF EXISTS "Owners read avatars" ON storage.objects;
DROP POLICY IF EXISTS "Owners update avatars" ON storage.objects;
DROP POLICY IF EXISTS "Owners delete avatars" ON storage.objects;
DROP POLICY IF EXISTS "Owners upload credentials" ON storage.objects;
DROP POLICY IF EXISTS "Owners read credentials" ON storage.objects;
DROP POLICY IF EXISTS "Owners update credentials" ON storage.objects;
DROP POLICY IF EXISTS "Owners delete credentials" ON storage.objects;
DROP POLICY IF EXISTS "Consult parties upload consult files" ON storage.objects;
DROP POLICY IF EXISTS "Consult parties read consult files" ON storage.objects;
DROP POLICY IF EXISTS "Lab staff upload results" ON storage.objects;
DROP POLICY IF EXISTS "Lab staff update results" ON storage.objects;
DROP POLICY IF EXISTS "Parties read lab results" ON storage.objects;
CREATE POLICY "tmp diag insert" ON storage.objects FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "tmp diag select" ON storage.objects FOR SELECT TO authenticated USING (true);
