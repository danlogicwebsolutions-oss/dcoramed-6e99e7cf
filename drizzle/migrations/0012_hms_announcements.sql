CREATE TABLE public.hospital_announcements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 500),
  kind text NOT NULL DEFAULT 'notice' CHECK (kind IN ('notice','birthday','update','urgent')),
  audience text NOT NULL DEFAULT 'all' CHECK (audience IN ('staff','patients','all')),
  starts_at timestamptz NOT NULL DEFAULT now(),
  ends_at timestamptz,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX hospital_announcements_live_idx ON public.hospital_announcements (hospital_id, starts_at DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.hospital_announcements TO authenticated;
GRANT ALL ON public.hospital_announcements TO service_role;
ALTER TABLE public.hospital_announcements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read announcements" ON public.hospital_announcements FOR SELECT TO authenticated
  USING (public.is_hospital_staff(hospital_id, auth.uid()));
CREATE POLICY "Patients read their hospital announcements" ON public.hospital_announcements FOR SELECT TO authenticated
  USING (audience IN ('patients','all') AND EXISTS (SELECT 1 FROM public.hospital_patients hp WHERE hp.hospital_id = hospital_announcements.hospital_id AND hp.user_id = auth.uid()));
CREATE POLICY "Admins add announcements" ON public.hospital_announcements FOR INSERT TO authenticated WITH CHECK (public.is_hospital_admin(hospital_id, auth.uid()));
CREATE POLICY "Admins edit announcements" ON public.hospital_announcements FOR UPDATE TO authenticated USING (public.is_hospital_admin(hospital_id, auth.uid())) WITH CHECK (public.is_hospital_admin(hospital_id, auth.uid()));
CREATE POLICY "Admins remove announcements" ON public.hospital_announcements FOR DELETE TO authenticated USING (public.is_hospital_admin(hospital_id, auth.uid()));