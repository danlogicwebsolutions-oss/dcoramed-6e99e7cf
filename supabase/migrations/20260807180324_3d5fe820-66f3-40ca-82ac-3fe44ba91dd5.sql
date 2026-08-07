DROP POLICY IF EXISTS "Allow authenticated users to read sms_logs" ON public.sms_logs;
REVOKE SELECT ON public.sms_logs FROM authenticated;
GRANT ALL ON public.sms_logs TO service_role;
CREATE POLICY "Platform admins can read sms_logs" ON public.sms_logs FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'platform_admin'));