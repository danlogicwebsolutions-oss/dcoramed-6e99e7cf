CREATE POLICY "Admins read avatars"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'avatars' AND public.has_role(auth.uid(), 'platform_admin'::public.app_role));