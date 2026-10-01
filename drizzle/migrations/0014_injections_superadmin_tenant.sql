ALTER TABLE public.hospital_prescriptions
  ADD COLUMN IF NOT EXISTS route text NOT NULL DEFAULT 'oral',
  ADD COLUMN IF NOT EXISTS injection_status text,
  ADD COLUMN IF NOT EXISTS start_date date,
  ADD COLUMN IF NOT EXISTS end_date date;

CREATE OR REPLACE FUNCTION public.hms_flag_injection() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.route IN ('iv','im','sc','infusion') THEN
    IF NEW.injection_status IS NULL THEN NEW.injection_status := 'pending'; END IF;
    IF NEW.start_date IS NULL THEN NEW.start_date := current_date; END IF;
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_hms_flag_injection ON public.hospital_prescriptions;
CREATE TRIGGER trg_hms_flag_injection BEFORE INSERT ON public.hospital_prescriptions
  FOR EACH ROW EXECUTE FUNCTION public.hms_flag_injection();

CREATE TABLE public.hospital_injection_doses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  prescription_id uuid NOT NULL REFERENCES public.hospital_prescriptions(id) ON DELETE CASCADE,
  administered_at timestamptz NOT NULL DEFAULT now(),
  dose text NOT NULL,
  administered_by uuid NOT NULL DEFAULT auth.uid(),
  nurse_name text,
  prescriber_name text,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.hospital_injection_doses TO authenticated;
GRANT ALL ON public.hospital_injection_doses TO service_role;
ALTER TABLE public.hospital_injection_doses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Hospital staff view injection doses" ON public.hospital_injection_doses FOR SELECT TO authenticated
  USING (public.is_hospital_staff(hospital_id, auth.uid()));
CREATE POLICY "Nurses log injection doses" ON public.hospital_injection_doses FOR INSERT TO authenticated
  WITH CHECK (administered_by = auth.uid() AND public.has_hospital_role(hospital_id, auth.uid(), ARRAY['nurse','doctor','hospital_admin'])
    AND EXISTS (SELECT 1 FROM public.hospital_prescriptions p WHERE p.id = prescription_id AND p.hospital_id = hospital_injection_doses.hospital_id));
CREATE INDEX ON public.hospital_injection_doses(prescription_id);

CREATE OR REPLACE FUNCTION public.hms_complete_injection(_rx_id uuid) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _h uuid;
BEGIN
  SELECT hospital_id INTO _h FROM hospital_prescriptions WHERE id = _rx_id AND injection_status = 'pending';
  IF _h IS NULL THEN RAISE EXCEPTION 'Injection not found or already completed'; END IF;
  IF NOT has_hospital_role(_h, auth.uid(), ARRAY['nurse','doctor','hospital_admin']) THEN RAISE EXCEPTION 'Not allowed'; END IF;
  UPDATE hospital_prescriptions SET injection_status = 'completed', end_date = coalesce(end_date, current_date) WHERE id = _rx_id;
END $$;
REVOKE ALL ON FUNCTION public.hms_complete_injection(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hms_complete_injection(uuid) TO authenticated;

-- Tenant server configuration
ALTER TABLE public.hospitals
  ADD COLUMN IF NOT EXISTS db_mode text NOT NULL DEFAULT 'cloud' CHECK (db_mode IN ('cloud','local')),
  ADD COLUMN IF NOT EXISTS local_server_url text CHECK (local_server_url IS NULL OR local_server_url ~* '^https?://[^\s]+$');

-- Super admin access to hospitals
CREATE POLICY "Platform admin views all hospitals" ON public.hospitals FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'platform_admin'));
CREATE POLICY "Platform admin updates all hospitals" ON public.hospitals FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'platform_admin')) WITH CHECK (public.has_role(auth.uid(), 'platform_admin'));

-- System-wide broadcasts
CREATE TABLE public.system_announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message text NOT NULL CHECK (length(message) BETWEEN 1 AND 500),
  kind text NOT NULL DEFAULT 'notice' CHECK (kind IN ('notice','maintenance','urgent','update')),
  starts_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz,
  created_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.system_announcements TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.system_announcements TO authenticated;
GRANT ALL ON public.system_announcements TO service_role;
ALTER TABLE public.system_announcements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Signed-in users read system announcements" ON public.system_announcements FOR SELECT TO authenticated USING (true);
CREATE POLICY "Platform admin manages system announcements" ON public.system_announcements FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'platform_admin')) WITH CHECK (public.has_role(auth.uid(), 'platform_admin'));