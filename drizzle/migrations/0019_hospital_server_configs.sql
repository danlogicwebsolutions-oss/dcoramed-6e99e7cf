CREATE TABLE public.hospital_server_configs (
  hospital_id uuid PRIMARY KEY REFERENCES public.hospitals(id) ON DELETE CASCADE,
  api_key text,
  sync_frequency_minutes integer NOT NULL DEFAULT 15 CHECK (sync_frequency_minutes BETWEEN 1 AND 1440),
  last_status text,
  last_latency_ms integer,
  last_checked_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.hospital_server_configs TO authenticated;
GRANT ALL ON public.hospital_server_configs TO service_role;
ALTER TABLE public.hospital_server_configs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "hsc admin or platform manage" ON public.hospital_server_configs FOR ALL TO authenticated
USING (public.is_hospital_admin(hospital_id, auth.uid()) OR public.has_role(auth.uid(), 'platform_admin'))
WITH CHECK (public.is_hospital_admin(hospital_id, auth.uid()) OR public.has_role(auth.uid(), 'platform_admin'));
CREATE POLICY "hsc staff read" ON public.hospital_server_configs FOR SELECT TO authenticated
USING (public.is_hospital_staff(hospital_id, auth.uid()));