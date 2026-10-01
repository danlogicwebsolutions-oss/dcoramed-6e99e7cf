ALTER TABLE public.hospitals
  ADD COLUMN IF NOT EXISTS has_private_emr boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS has_hmo_emr boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS has_telemedicine boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS has_oxygen_management boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS has_injection_portal boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS has_accounting_suite boolean NOT NULL DEFAULT true;

CREATE OR REPLACE FUNCTION public.protect_hospital_modules()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.has_role(auth.uid(), 'platform_admin') THEN
    NEW.has_private_emr := OLD.has_private_emr;
    NEW.has_hmo_emr := OLD.has_hmo_emr;
    NEW.has_telemedicine := OLD.has_telemedicine;
    NEW.has_oxygen_management := OLD.has_oxygen_management;
    NEW.has_injection_portal := OLD.has_injection_portal;
    NEW.has_accounting_suite := OLD.has_accounting_suite;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.protect_hospital_modules() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_protect_hospital_modules ON public.hospitals;
CREATE TRIGGER trg_protect_hospital_modules BEFORE UPDATE ON public.hospitals
FOR EACH ROW EXECUTE FUNCTION public.protect_hospital_modules();

CREATE OR REPLACE FUNCTION public.hospital_has_module(_hospital_id uuid, _module text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT COALESCE((SELECT CASE _module
    WHEN 'private_emr' THEN has_private_emr WHEN 'hmo_emr' THEN has_hmo_emr
    WHEN 'telemedicine' THEN has_telemedicine WHEN 'oxygen_management' THEN has_oxygen_management
    WHEN 'injection_portal' THEN has_injection_portal WHEN 'accounting_suite' THEN has_accounting_suite
    ELSE false END FROM public.hospitals WHERE id = _hospital_id AND is_active), false)
$$;
REVOKE EXECUTE ON FUNCTION public.hospital_has_module(uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hospital_has_module(uuid, text) TO authenticated;

-- Database-level enforcement: no injection doses or HMO expenses/claims when the module is off
DROP POLICY IF EXISTS "module gate injection doses" ON public.hospital_injection_doses;
CREATE POLICY "module gate injection doses" ON public.hospital_injection_doses AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (public.hospital_has_module(hospital_id, 'injection_portal'));
DROP POLICY IF EXISTS "module gate expenses" ON public.hospital_expenses;
CREATE POLICY "module gate expenses" ON public.hospital_expenses AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (public.hospital_has_module(hospital_id, 'accounting_suite'));
DROP POLICY IF EXISTS "module gate hmo receivables" ON public.hospital_hmo_receivables;
CREATE POLICY "module gate hmo receivables" ON public.hospital_hmo_receivables AS RESTRICTIVE FOR INSERT TO authenticated
  WITH CHECK (public.hospital_has_module(hospital_id, 'hmo_emr'));