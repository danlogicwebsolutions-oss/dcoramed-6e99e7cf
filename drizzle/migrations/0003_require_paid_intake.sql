CREATE OR REPLACE FUNCTION public.enforce_intake_payment()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.stage = 'reception' AND NEW.stage <> 'reception' AND COALESCE(NEW.visit_type, '') <> 'emergency' THEN
    IF NOT EXISTS (
      SELECT 1 FROM public.hospital_invoices i
      WHERE i.encounter_id = NEW.id
        AND i.invoice_kind = 'intake'
        AND i.status = 'paid'
    ) THEN
      RAISE EXCEPTION 'Registration and consultation payment is required before this patient can leave reception';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.enforce_intake_payment() FROM PUBLIC, anon, authenticated;