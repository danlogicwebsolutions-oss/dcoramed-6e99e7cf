DROP POLICY IF EXISTS "Reception registers patients" ON public.hospital_patients;
CREATE POLICY "Reception registers patients" ON public.hospital_patients FOR INSERT TO authenticated
WITH CHECK (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['hospital_admin','receptionist','records_officer','nhis_front_desk','billing_officer','nhis_billing_officer']));
DROP POLICY IF EXISTS "Reception updates patients" ON public.hospital_patients;
CREATE POLICY "Reception updates patients" ON public.hospital_patients FOR UPDATE TO authenticated
USING (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['hospital_admin','receptionist','records_officer','nurse','doctor','nhis_front_desk','billing_officer','nhis_billing_officer']))
WITH CHECK (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['hospital_admin','receptionist','records_officer','nurse','doctor','nhis_front_desk','billing_officer','nhis_billing_officer']));
DROP POLICY IF EXISTS "Reception opens encounters" ON public.hospital_encounters;
CREATE POLICY "Reception opens encounters" ON public.hospital_encounters FOR INSERT TO authenticated
WITH CHECK (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['hospital_admin','receptionist','nhis_front_desk','billing_officer','nhis_billing_officer','records_officer']));
DROP POLICY IF EXISTS "Billing creates invoices" ON public.hospital_invoices;
CREATE POLICY "Billing creates invoices" ON public.hospital_invoices FOR INSERT TO authenticated
WITH CHECK (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['hospital_admin','cashier','receptionist','nhis_front_desk','billing_officer','nhis_billing_officer']));
DROP POLICY IF EXISTS "Billing updates invoices" ON public.hospital_invoices;
CREATE POLICY "Billing updates invoices" ON public.hospital_invoices FOR UPDATE TO authenticated
USING (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['hospital_admin','cashier','receptionist','nhis_front_desk','billing_officer','nhis_billing_officer']))
WITH CHECK (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['hospital_admin','cashier','receptionist','nhis_front_desk','billing_officer','nhis_billing_officer']));
DROP POLICY IF EXISTS "Billing manages invoice items" ON public.hospital_invoice_items;
CREATE POLICY "Billing manages invoice items" ON public.hospital_invoice_items FOR INSERT TO authenticated
WITH CHECK (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['hospital_admin','cashier','receptionist','nhis_front_desk','billing_officer','nhis_billing_officer']));
DROP POLICY IF EXISTS "Billing updates invoice items" ON public.hospital_invoice_items;
CREATE POLICY "Billing updates invoice items" ON public.hospital_invoice_items FOR UPDATE TO authenticated
USING (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['hospital_admin','cashier','receptionist','nhis_front_desk','billing_officer','nhis_billing_officer']))
WITH CHECK (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['hospital_admin','cashier','receptionist','nhis_front_desk','billing_officer','nhis_billing_officer']));
DROP POLICY IF EXISTS "Billing deletes invoice items" ON public.hospital_invoice_items;
CREATE POLICY "Billing deletes invoice items" ON public.hospital_invoice_items FOR DELETE TO authenticated
USING (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['hospital_admin','cashier','receptionist','nhis_front_desk','billing_officer','nhis_billing_officer']));
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND tablename='hospital_oxygen_orders') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.hospital_oxygen_orders;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND tablename='hospital_prescriptions') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.hospital_prescriptions;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname='supabase_realtime' AND tablename='hospital_diagnostic_orders') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.hospital_diagnostic_orders;
  END IF;
END $$;