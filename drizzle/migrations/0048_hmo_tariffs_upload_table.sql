CREATE TABLE IF NOT EXISTS public.hmo_tariffs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL,
  hmo text NOT NULL,
  code text NOT NULL,
  name text NOT NULL,
  category text,
  price numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (hospital_id, hmo, code)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.hmo_tariffs TO authenticated;
GRANT ALL ON public.hmo_tariffs TO service_role;
ALTER TABLE public.hmo_tariffs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Hospital staff read hmo tariffs" ON public.hmo_tariffs FOR SELECT TO authenticated USING (public.is_hospital_staff(hospital_id, auth.uid()) OR public.is_hospital_admin(hospital_id, auth.uid()));
CREATE POLICY "Hospital admin insert hmo tariffs" ON public.hmo_tariffs FOR INSERT TO authenticated WITH CHECK (public.is_hospital_admin(hospital_id, auth.uid()));
CREATE POLICY "Hospital admin update hmo tariffs" ON public.hmo_tariffs FOR UPDATE TO authenticated USING (public.is_hospital_admin(hospital_id, auth.uid())) WITH CHECK (public.is_hospital_admin(hospital_id, auth.uid()));
CREATE POLICY "Hospital admin delete hmo tariffs" ON public.hmo_tariffs FOR DELETE TO authenticated USING (public.is_hospital_admin(hospital_id, auth.uid()));
CREATE INDEX IF NOT EXISTS hmo_tariffs_lookup ON public.hmo_tariffs (hospital_id, hmo);