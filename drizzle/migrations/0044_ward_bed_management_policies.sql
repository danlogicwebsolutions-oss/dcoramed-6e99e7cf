DROP POLICY IF EXISTS "Allow public read" ON public.hospital_wards;
DROP POLICY IF EXISTS allow_all_wards ON public.hospital_wards;
DROP POLICY IF EXISTS allow_anon_wards ON public.hospital_wards;
ALTER TABLE public.hospital_wards ALTER COLUMN total_beds SET DEFAULT 0;
CREATE OR REPLACE FUNCTION public.hms_guard_ward_totals()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF (TG_OP = 'INSERT' OR NEW.total_beds IS DISTINCT FROM OLD.total_beds OR NEW.ward_name IS DISTINCT FROM OLD.ward_name)
     AND NOT (public.is_hospital_admin(NEW.hospital_id, auth.uid()) OR public.has_role(auth.uid(), 'platform_admin'::app_role)) THEN
    RAISE EXCEPTION 'Only the hospital administrator can set up wards and bed numbers';
  END IF;
  IF NEW.occupied_beds < 0 OR NEW.total_beds < 0 OR NEW.occupied_beds > NEW.total_beds THEN
    RAISE EXCEPTION 'Occupied beds must be between 0 and the ward total';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_guard_ward_totals ON public.hospital_wards;
CREATE TRIGGER trg_guard_ward_totals BEFORE INSERT OR UPDATE ON public.hospital_wards
FOR EACH ROW EXECUTE FUNCTION public.hms_guard_ward_totals();