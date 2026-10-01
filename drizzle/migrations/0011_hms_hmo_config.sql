CREATE TABLE public.hospital_hmos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  name text NOT NULL,
  default_copay_percent numeric NOT NULL DEFAULT 10 CHECK (default_copay_percent BETWEEN 0 AND 100),
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (hospital_id, name)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.hospital_hmos TO authenticated;
GRANT ALL ON public.hospital_hmos TO service_role;
ALTER TABLE public.hospital_hmos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read HMOs" ON public.hospital_hmos FOR SELECT TO authenticated USING (public.is_hospital_staff(hospital_id, auth.uid()));
CREATE POLICY "Admins add HMOs" ON public.hospital_hmos FOR INSERT TO authenticated WITH CHECK (public.is_hospital_admin(hospital_id, auth.uid()));
CREATE POLICY "Admins edit HMOs" ON public.hospital_hmos FOR UPDATE TO authenticated USING (public.is_hospital_admin(hospital_id, auth.uid())) WITH CHECK (public.is_hospital_admin(hospital_id, auth.uid()));
CREATE POLICY "Admins remove HMOs" ON public.hospital_hmos FOR DELETE TO authenticated USING (public.is_hospital_admin(hospital_id, auth.uid()));

CREATE TABLE public.hospital_hmo_tariffs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  hmo_id uuid NOT NULL REFERENCES public.hospital_hmos(id) ON DELETE CASCADE,
  item_name text NOT NULL,
  category text NOT NULL DEFAULT 'service',
  amount_kobo integer NOT NULL DEFAULT 0 CHECK (amount_kobo >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (hmo_id, item_name)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.hospital_hmo_tariffs TO authenticated;
GRANT ALL ON public.hospital_hmo_tariffs TO service_role;
ALTER TABLE public.hospital_hmo_tariffs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Staff read tariffs" ON public.hospital_hmo_tariffs FOR SELECT TO authenticated USING (public.is_hospital_staff(hospital_id, auth.uid()));
CREATE POLICY "Admins add tariffs" ON public.hospital_hmo_tariffs FOR INSERT TO authenticated WITH CHECK (public.is_hospital_admin(hospital_id, auth.uid()));
CREATE POLICY "Admins edit tariffs" ON public.hospital_hmo_tariffs FOR UPDATE TO authenticated USING (public.is_hospital_admin(hospital_id, auth.uid())) WITH CHECK (public.is_hospital_admin(hospital_id, auth.uid()));
CREATE POLICY "Admins remove tariffs" ON public.hospital_hmo_tariffs FOR DELETE TO authenticated USING (public.is_hospital_admin(hospital_id, auth.uid()));

-- Admin-only setter for the consultation validity window.
CREATE OR REPLACE FUNCTION public.set_consult_validity_days(_hospital_id uuid, _days integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.is_hospital_admin(_hospital_id, auth.uid()) THEN RAISE EXCEPTION 'Only the hospital admin can change this'; END IF;
  IF _days < 0 OR _days > 365 THEN RAISE EXCEPTION 'Choose between 0 and 365 days'; END IF;
  UPDATE public.hospitals SET consult_validity_days = _days WHERE id = _hospital_id;
END $$;
REVOKE ALL ON FUNCTION public.set_consult_validity_days(uuid, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_consult_validity_days(uuid, integer) TO authenticated;