-- Enforce intake payment when a visit leaves reception for triage, not on every
-- later stage transition. Doctors may finish an encounter after the intake gate
-- has already been passed; checking all transitions from reception made a stale
-- reception stage block consultation completion with a misleading payment error.
CREATE OR REPLACE FUNCTION public.enforce_intake_payment()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.stage = 'reception'
     AND NEW.stage = 'triage'
     AND COALESCE(NEW.visit_type, '') <> 'emergency'
     AND NOT EXISTS (
       SELECT 1
       FROM public.hospital_patients p
       WHERE p.id = NEW.hospital_patient_id
         AND p.hospital_id = NEW.hospital_id
         AND p.payer_type IN ('hmo', 'nhis')
     )
     AND NOT EXISTS (
       SELECT 1
       FROM public.hospital_invoices i
       WHERE i.encounter_id = NEW.id
         AND i.hospital_id = NEW.hospital_id
         AND i.invoice_kind = 'intake'
         AND i.status = 'paid'
     ) THEN
    RAISE EXCEPTION 'Registration and consultation payment is required before this patient can leave reception';
  END IF;

  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.enforce_intake_payment() FROM PUBLIC, anon, authenticated;
