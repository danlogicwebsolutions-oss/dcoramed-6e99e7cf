
CREATE POLICY "Owners update credentials" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'credentials' AND (auth.uid())::text = (storage.foldername(name))[1])
WITH CHECK (bucket_id = 'credentials' AND (auth.uid())::text = (storage.foldername(name))[1]);

CREATE POLICY "Owners delete credentials" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'credentials' AND ((auth.uid())::text = (storage.foldername(name))[1] OR public.has_role(auth.uid(), 'platform_admin'::public.app_role)));

CREATE POLICY "Owners upload avatars" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'avatars' AND (auth.uid())::text = (storage.foldername(name))[1]);

CREATE POLICY "Owners read avatars" ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'avatars' AND ((auth.uid())::text = (storage.foldername(name))[1] OR public.has_role(auth.uid(), 'platform_admin'::public.app_role)));

CREATE POLICY "Owners update avatars" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'avatars' AND (auth.uid())::text = (storage.foldername(name))[1])
WITH CHECK (bucket_id = 'avatars' AND (auth.uid())::text = (storage.foldername(name))[1]);

CREATE POLICY "Owners delete avatars" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'avatars' AND (auth.uid())::text = (storage.foldername(name))[1]);

CREATE POLICY "Lab staff upload results" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'lab-results' AND public.has_role(auth.uid(), 'lab_admin'::public.app_role));

CREATE POLICY "Lab staff update results" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'lab-results' AND public.has_role(auth.uid(), 'lab_admin'::public.app_role))
WITH CHECK (bucket_id = 'lab-results' AND public.has_role(auth.uid(), 'lab_admin'::public.app_role));
