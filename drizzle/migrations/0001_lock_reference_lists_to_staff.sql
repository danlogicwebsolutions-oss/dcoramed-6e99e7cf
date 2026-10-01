ALTER FUNCTION public.is_clinical_staff(uuid) SET search_path = public;

CREATE OR REPLACE FUNCTION public.is_care_staff(_uid uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _uid
    AND role IN ('doctor','nurse','pharmacy_admin','lab_admin','hospital_admin','hospital_staff','hmo_admin','platform_admin'));
$$;
REVOKE EXECUTE ON FUNCTION public.is_care_staff(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_care_staff(uuid) TO authenticated;

DROP POLICY IF EXISTS "Authenticated users can read diagnoses" ON public.diagnoses;
DROP POLICY IF EXISTS "Authenticated users can read medications" ON public.medications;
CREATE POLICY "Care staff can read diagnoses" ON public.diagnoses FOR SELECT TO authenticated USING (public.is_care_staff(auth.uid()));
CREATE POLICY "Care staff can read medications" ON public.medications FOR SELECT TO authenticated USING (public.is_care_staff(auth.uid()));