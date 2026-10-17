-- DCoraMed IT Module: hospital_devices + hospital_invites
CREATE TABLE IF NOT EXISTS public.hospital_devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id UUID NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  name TEXT NOT NULL,

  type TEXT NOT NULL,
  location TEXT,
  ip_address TEXT,
  status TEXT NOT NULL DEFAULT 'online',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
CREATE TABLE IF NOT EXISTS public.hospital_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id UUID NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL,
  invited_by UUID,
  accepted BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ DEFAULT now() + INTERVAL '7 days'
);
ALTER TABLE public.hospital_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospital_invites ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "allow_all_devices" ON public.hospital_devices;
CREATE POLICY "allow_all_devices" ON public.hospital_devices FOR ALL TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "allow_all_invites" ON public.hospital_invites;
CREATE POLICY "allow_all_invites" ON public.hospital_invites FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE INDEX IF NOT EXISTS idx_hospital_devices_hospital_id ON public.hospital_devices(hospital_id);
CREATE INDEX IF NOT EXISTS idx_hospital_invites_hospital_id ON public.hospital_invites(hospital_id);
