
DROP POLICY IF EXISTS "Admins read avatars" ON storage.objects;
DROP POLICY IF EXISTS "Admins read credentials" ON storage.objects;
DROP POLICY IF EXISTS "Consult parties read consult files" ON storage.objects;
DROP POLICY IF EXISTS "Consult parties upload consult files" ON storage.objects;
DROP POLICY IF EXISTS "Credentials delete own or admin" ON storage.objects;
DROP POLICY IF EXISTS "Credentials read own or admin" ON storage.objects;
DROP POLICY IF EXISTS "Credentials update own" ON storage.objects;
DROP POLICY IF EXISTS "Credentials upload own" ON storage.objects;
DROP POLICY IF EXISTS "Lab staff update results" ON storage.objects;
DROP POLICY IF EXISTS "Lab staff upload results" ON storage.objects;
DROP POLICY IF EXISTS "Owners read avatars" ON storage.objects;
DROP POLICY IF EXISTS "Owners read credentials" ON storage.objects;
DROP POLICY IF EXISTS "Owners update avatars" ON storage.objects;
DROP POLICY IF EXISTS "Owners update credentials" ON storage.objects;
DROP POLICY IF EXISTS "Owners upload avatars" ON storage.objects;
DROP POLICY IF EXISTS "Owners upload credentials" ON storage.objects;
DROP POLICY IF EXISTS "Parties read lab results" ON storage.objects;

-- Avatars ---------------------------------------------------------------
CREATE POLICY "Owners upload avatars" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'avatars' AND (auth.uid())::text = (storage.foldername(name))[1]);

CREATE POLICY "Owners read avatars" ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'avatars'
  AND ((auth.uid())::text = (storage.foldername(name))[1] OR public.has_role(auth.uid(), 'platform_admin'::public.app_role))
);

CREATE POLICY "Owners update avatars" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'avatars' AND (auth.uid())::text = (storage.foldername(name))[1])
WITH CHECK (bucket_id = 'avatars' AND (auth.uid())::text = (storage.foldername(name))[1]);

CREATE POLICY "Owners delete avatars" ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'avatars' AND (auth.uid())::text = (storage.foldername(name))[1]);

-- Credentials -----------------------------------------------------------
CREATE POLICY "Owners upload credentials" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'credentials' AND (auth.uid())::text = (storage.foldername(name))[1]);

CREATE POLICY "Owners read credentials" ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'credentials'
  AND ((auth.uid())::text = (storage.foldername(name))[1] OR public.has_role(auth.uid(), 'platform_admin'::public.app_role))
);

CREATE POLICY "Owners update credentials" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'credentials' AND (auth.uid())::text = (storage.foldername(name))[1])
WITH CHECK (bucket_id = 'credentials' AND (auth.uid())::text = (storage.foldername(name))[1]);

CREATE POLICY "Owners delete credentials" ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'credentials'
  AND ((auth.uid())::text = (storage.foldername(name))[1] OR public.has_role(auth.uid(), 'platform_admin'::public.app_role))
);

-- Consult files ---------------------------------------------------------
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
    EXISTS (
      SELECT 1 FROM public.bookings b
        LEFT JOIN public.patients pt ON pt.id = b.patient_id
        LEFT JOIN public.providers pv ON pv.id = b.provider_id
      WHERE (b.id)::text = (storage.foldername(storage.objects.name))[1]
        AND (pt.user_id = auth.uid() OR pv.user_id = auth.uid())
    )
    OR public.has_role(auth.uid(), 'platform_admin'::public.app_role)
  )
);

-- Lab results -----------------------------------------------------------
CREATE POLICY "Lab staff upload results" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'lab-results' AND public.has_role(auth.uid(), 'lab_admin'::public.app_role));

CREATE POLICY "Lab staff update results" ON storage.objects FOR UPDATE TO authenticated
USING (bucket_id = 'lab-results' AND public.has_role(auth.uid(), 'lab_admin'::public.app_role))
WITH CHECK (bucket_id = 'lab-results' AND public.has_role(auth.uid(), 'lab_admin'::public.app_role));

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
