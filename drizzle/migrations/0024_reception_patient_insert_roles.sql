DROP POLICY IF EXISTS "Reception registers patients" ON public.hospital_patients;
CREATE POLICY "Reception registers patients" ON public.hospital_patients FOR INSERT TO authenticated
WITH CHECK (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['hospital_admin','receptionist','records_officer','nhis_front_desk','billing_officer','nhis_billing_officer','cashier','nurse']));
DROP POLICY IF EXISTS "Reception updates patients" ON public.hospital_patients;
CREATE POLICY "Reception updates patients" ON public.hospital_patients FOR UPDATE TO authenticated
USING (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['hospital_admin','receptionist','records_officer','nurse','doctor','nhis_front_desk','billing_officer','nhis_billing_officer','cashier']))
WITH CHECK (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['hospital_admin','receptionist','records_officer','nurse','doctor','nhis_front_desk','billing_officer','nhis_billing_officer','cashier']));