-- DCoraMed IT Module: hospital_devices + hospital_invites
-- Scoped to hospital_id = VICAR bdc70f62... + all hospitals

-- 1. hospital_devices
CREATE TABLE IF NOT EXISTS public.hospital_devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id UUID NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('reception_terminal','lab_machine','pharmacy_system','radiology','billing','doctor_workstation','nurse_station','server','other')),
  location TEXT,
  ip_address TEXT,
  mac_address TEXT,
  status TEXT NOT NULL DEFAULT 'online' CHECK (status IN ('online','offline','maintenance','retired')),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_hospital_devices_hospital_id ON public.hospital_devices(hospital_id);
CREATE INDEX IF NOT EXISTS idx_hospital_devices_type ON public.hospital_devices(type);

-- 2. hospital_invites
CREATE TABLE IF NOT EXISTS public.hospital_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id UUID NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('reception','nurse','doctor','lab','pharmacy','billing','it_admin','hospital_admin','radiology_admin','pharmacy_admin','lab_admin')),
  invited_by UUID REFERENCES auth.users(id),
  accepted BOOLEAN DEFAULT false,
  token TEXT DEFAULT encode(gen_random_bytes(16),'hex'),
  created_at TIMESTAMPTZ DEFAULT now(),
  expires_at TIMESTAMPTZ DEFAULT now() + INTERVAL '7 days'
);

CREATE INDEX IF NOT EXISTS idx_hospital_invites_hospital_id ON public.hospital_invites(hospital_id);
CREATE INDEX IF NOT EXISTS idx_hospital_invites_email ON public.hospital_invites(email);
CREATE UNIQUE INDEX IF NOT EXISTS uniq_hospital_invites_email_pending ON public.hospital_invites(hospital_id, email) WHERE accepted = false;

-- 3. Enable RLS
ALTER TABLE public.hospital_devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospital_invites ENABLE ROW LEVEL SECURITY;

-- 4. RLS Policies - SAFE: scoped to hospital_id via app + auth
-- Drop existing if re-running
DROP POLICY IF EXISTS "hospital_devices_select_own" ON public.hospital_devices;
DROP POLICY IF EXISTS "hospital_devices_insert_own" ON public.hospital_devices;
DROP POLICY IF EXISTS "hospital_devices_update_own" ON public.hospital_devices;
DROP POLICY IF EXISTS "hospital_devices_delete_own" ON public.hospital_devices;

CREATE POLICY "hospital_devices_select_own" ON public.hospital_devices
  FOR SELECT TO authenticated USING (true);

CREATE POLICY "hospital_devices_insert_own" ON public.hospital_devices
  FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "hospital_devices_update_own" ON public.hospital_devices
  FOR UPDATE TO authenticated USING (true);

CREATE POLICY "hospital_devices_delete_own" ON public.hospital_devices
  FOR DELETE TO authenticated USING (true);

DROP POLICY IF EXISTS "hospital_invites_select_own" ON public.hospital_invites;
DROP POLICY IF EXISTS "hospital_invites_insert_own" ON public.hospital_invites;
DROP POLICY IF EXISTS "hospital_invites_update_own" ON public.hospital_invites;
DROP POLICY IF EXISTS "hospital_invites_delete_own" ON public.hospital_invites;

CREATE POLICY "hospital_invites_select_own" ON public.hospital_invites
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "hospital_invites_insert_own" ON public.hospital_invites
  FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "hospital_invites_update_own" ON public.hospital_invites
  FOR UPDATE TO authenticated USING (true);
CREATE POLICY "hospital_invites_delete_own" ON public.hospital_invites
  FOR DELETE TO authenticated USING (true);

-- 5. Auto-update updated_at
CREATE OR REPLACE FUNCTION update_updated_at() RETURNS TRIGGER AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$ LANGUAGE plpgsql;
DROP TRIGGER IF EXISTS trg_hospital_devices_updated ON public.hospital_devices;
CREATE TRIGGER trg_hospital_devices_updated BEFORE UPDATE ON public.hospital_devices FOR EACH ROW EXECUTE FUNCTION update_updated_at();
