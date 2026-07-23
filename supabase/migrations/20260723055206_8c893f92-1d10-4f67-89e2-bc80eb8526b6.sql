
DROP POLICY IF EXISTS "settings updatable by all (demo)" ON public.system_settings;
DROP POLICY IF EXISTS "settings updatable by admin" ON public.system_settings;
CREATE POLICY "settings updatable by admin"
  ON public.system_settings FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'platform_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'platform_admin'));

DROP POLICY IF EXISTS "Demo upload credentials" ON storage.objects;
DROP POLICY IF EXISTS "Owners upload credentials" ON storage.objects;
DROP POLICY IF EXISTS "Owners update credentials" ON storage.objects;
DROP POLICY IF EXISTS "Owners read credentials" ON storage.objects;
DROP POLICY IF EXISTS "Admins read credentials" ON storage.objects;
CREATE POLICY "Owners upload credentials" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'credentials' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Owners update credentials" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'credentials' AND auth.uid()::text = (storage.foldername(name))[1])
  WITH CHECK (bucket_id = 'credentials' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Owners read credentials" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'credentials' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Admins read credentials" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'credentials' AND public.has_role(auth.uid(), 'platform_admin'));

DROP POLICY IF EXISTS "Demo upload avatars" ON storage.objects;
DROP POLICY IF EXISTS "Demo update avatars" ON storage.objects;
DROP POLICY IF EXISTS "Owners upload avatars" ON storage.objects;
DROP POLICY IF EXISTS "Owners update avatars" ON storage.objects;
DROP POLICY IF EXISTS "Read avatars" ON storage.objects;
CREATE POLICY "Owners upload avatars" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Owners update avatars" ON storage.objects FOR UPDATE TO authenticated
  USING (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1])
  WITH CHECK (bucket_id = 'avatars' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "Read avatars" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'avatars');

DROP POLICY IF EXISTS "Providers readable by authenticated" ON public.providers;
DROP POLICY IF EXISTS "Providers self read" ON public.providers;
DROP POLICY IF EXISTS "Providers admin read" ON public.providers;
CREATE POLICY "Providers self read" ON public.providers FOR SELECT TO authenticated
  USING (auth.uid() = user_id);
CREATE POLICY "Providers admin read" ON public.providers FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'platform_admin'));

CREATE OR REPLACE VIEW public.provider_directory
WITH (security_invoker = true) AS
SELECT id, user_id, full_name, provider_type, photo_url,
       consultation_fee_kobo, verification_status
FROM public.providers
WHERE verification_status = 'verified';
GRANT SELECT ON public.provider_directory TO anon, authenticated;

CREATE TABLE IF NOT EXISTS public.notification_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  recipient_user_id UUID,
  channel TEXT NOT NULL CHECK (channel IN ('email','sms')),
  provider TEXT NOT NULL,
  template TEXT NOT NULL,
  recipient TEXT NOT NULL,
  status TEXT NOT NULL,
  provider_message_id TEXT,
  error TEXT,
  attempted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  delivered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.notification_log TO authenticated;
GRANT ALL ON public.notification_log TO service_role;
ALTER TABLE public.notification_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Recipients read own notifications" ON public.notification_log FOR SELECT TO authenticated
  USING (recipient_user_id = auth.uid());
CREATE POLICY "Admins read all notifications" ON public.notification_log FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'platform_admin'));
CREATE INDEX IF NOT EXISTS notification_log_booking_idx ON public.notification_log(booking_id);
CREATE INDEX IF NOT EXISTS notification_log_recipient_idx ON public.notification_log(recipient_user_id);
