
-- Lock down providers: authenticated-only reads; writes owner or admin
DROP POLICY IF EXISTS "Providers readable" ON public.providers;
DROP POLICY IF EXISTS "providers readable by all" ON public.providers;
DROP POLICY IF EXISTS "providers insertable by all" ON public.providers;
DROP POLICY IF EXISTS "providers updatable by all (admin demo)" ON public.providers;

CREATE POLICY "Providers readable by authenticated"
  ON public.providers FOR SELECT TO authenticated USING (true);

REVOKE SELECT ON public.providers FROM anon;

-- Storage credentials: owner-only + platform admin
DROP POLICY IF EXISTS "Demo read credentials" ON storage.objects;
DROP POLICY IF EXISTS "Demo upload credentials" ON storage.objects;

CREATE POLICY "Credentials read own or admin"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'credentials'
    AND (
      owner = auth.uid()
      OR public.has_role(auth.uid(), 'platform_admin')
    )
  );

CREATE POLICY "Credentials upload own"
  ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'credentials' AND owner = auth.uid());

CREATE POLICY "Credentials update own"
  ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'credentials' AND owner = auth.uid())
  WITH CHECK (bucket_id = 'credentials' AND owner = auth.uid());

CREATE POLICY "Credentials delete own or admin"
  ON storage.objects FOR DELETE TO authenticated
  USING (
    bucket_id = 'credentials'
    AND (owner = auth.uid() OR public.has_role(auth.uid(), 'platform_admin'))
  );
