
CREATE OR REPLACE FUNCTION public.patient_belongs_to_user(_patient_id uuid, _user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.patients p WHERE p.id = _patient_id AND p.user_id = _user_id);
$$;

CREATE OR REPLACE FUNCTION public.provider_cares_for_patient(_patient_id uuid, _provider_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.bookings b JOIN public.providers pr ON pr.id = b.provider_id
    WHERE b.patient_id = _patient_id AND pr.user_id = _provider_user_id
  ) OR EXISTS (
    SELECT 1 FROM public.ehr_records e JOIN public.providers pr ON pr.id = e.provider_id
    WHERE e.patient_id = _patient_id AND pr.user_id = _provider_user_id
  );
$$;

REVOKE ALL ON FUNCTION public.patient_belongs_to_user(uuid, uuid) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.provider_cares_for_patient(uuid, uuid) FROM PUBLIC, anon, authenticated;

DROP POLICY IF EXISTS "Providers read patients with care relationship" ON public.patients;
CREATE POLICY "Providers read patients with care relationship" ON public.patients
FOR SELECT TO authenticated
USING (
  (public.has_role(auth.uid(), 'doctor'::public.app_role) OR public.has_role(auth.uid(), 'nurse'::public.app_role))
  AND public.provider_cares_for_patient(patients.id, auth.uid())
);

DROP POLICY IF EXISTS "Bookings visible to parties" ON public.bookings;
CREATE POLICY "Bookings visible to parties" ON public.bookings
FOR SELECT TO authenticated
USING (
  public.patient_belongs_to_user(bookings.patient_id, auth.uid())
  OR EXISTS (SELECT 1 FROM public.providers pr WHERE pr.id = bookings.provider_id AND pr.user_id = auth.uid())
  OR public.has_role(auth.uid(), 'platform_admin'::public.app_role)
);

DROP POLICY IF EXISTS "Patients create own bookings" ON public.bookings;
CREATE POLICY "Patients create own bookings" ON public.bookings
FOR INSERT TO authenticated
WITH CHECK (public.patient_belongs_to_user(bookings.patient_id, auth.uid()));
