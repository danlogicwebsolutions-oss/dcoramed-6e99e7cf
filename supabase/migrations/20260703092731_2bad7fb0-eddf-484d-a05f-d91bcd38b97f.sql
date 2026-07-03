
ALTER TABLE public.patients ADD COLUMN IF NOT EXISTS avatar_url text;
ALTER TABLE public.providers ADD COLUMN IF NOT EXISTS ndpc_registration_number text;
ALTER TABLE public.providers ADD COLUMN IF NOT EXISTS cac_document_url text;
ALTER TABLE public.providers ADD COLUMN IF NOT EXISTS ndpc_document_url text;

CREATE POLICY "Demo read avatars" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Demo upload avatars" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'avatars');
CREATE POLICY "Demo update avatars" ON storage.objects FOR UPDATE USING (bucket_id = 'avatars');

CREATE POLICY "Demo read credentials" ON storage.objects FOR SELECT USING (bucket_id = 'credentials');
CREATE POLICY "Demo upload credentials" ON storage.objects FOR INSERT WITH CHECK (bucket_id = 'credentials');
