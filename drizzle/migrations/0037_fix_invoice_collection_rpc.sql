-- Fix the duplicate invoice collection RPC overloads so Postgres can resolve a single unambiguous function.
-- This removes the conflict between integer and bigint versions of hms_record_invoice_collection.
DROP FUNCTION IF EXISTS public.hms_record_invoice_collection(uuid, uuid, bigint, text);
DROP FUNCTION IF EXISTS public.hms_record_invoice_collection(uuid, uuid, integer, text);

CREATE OR REPLACE FUNCTION public.hms_record_invoice_collection(
  _hospital_id uuid,
  _invoice_id uuid,
  _amount_kobo integer,
  _method text
) RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  i public.hospital_invoices;
BEGIN
  IF NOT public.has_hospital_role(_hospital_id, auth.uid(), ARRAY['hospital_admin','cashier','billing_officer','nhis_billing_officer','receptionist']) THEN
    RAISE EXCEPTION 'Only billing staff can record collections';
  END IF;

  IF _method NOT IN ('cash', 'transfer', 'pos') OR _amount_kobo IS NULL OR _amount_kobo <= 0 THEN
    RAISE EXCEPTION 'Record a valid received cash, transfer or POS amount';
  END IF;

  SELECT * INTO i
  FROM public.hospital_invoices
  WHERE id = _invoice_id AND hospital_id = _hospital_id
  FOR UPDATE;

  IF i.id IS NULL OR i.status IN ('paid', 'cancelled') OR _amount_kobo > i.total_kobo - i.amount_paid_kobo THEN
    RAISE EXCEPTION 'Invoice is not payable or amount exceeds balance';
  END IF;

  PERFORM set_config('hms.invoice_collection', 'on', true);

  UPDATE public.hospital_invoices
  SET amount_paid_kobo = amount_paid_kobo + _amount_kobo,
      status = CASE WHEN amount_paid_kobo + _amount_kobo = total_kobo THEN 'paid' ELSE 'partial' END,
      payment_method = _method,
      paid_at = now()
  WHERE id = i.id AND hospital_id = _hospital_id;

  IF i.invoice_kind = 'intake' AND i.amount_paid_kobo + _amount_kobo = i.total_kobo THEN
    UPDATE public.hospital_encounters
    SET stage = 'triage'
    WHERE id = i.encounter_id
      AND hospital_id = _hospital_id
      AND stage = 'reception';
  END IF;

  IF i.invoice_kind <> 'intake'
     AND NOT EXISTS (
       SELECT 1
       FROM public.hospital_invoices x
       WHERE x.encounter_id = i.encounter_id
         AND x.hospital_id = _hospital_id
         AND x.status NOT IN ('paid', 'cancelled')
     )
     AND NOT EXISTS (
       SELECT 1
       FROM public.hospital_diagnostic_orders d
       WHERE d.encounter_id = i.encounter_id
         AND d.hospital_id = _hospital_id
         AND (d.status <> 'completed' OR d.reviewed_at IS NULL)
     )
     AND NOT EXISTS (
       SELECT 1
       FROM public.hospital_prescriptions r
       WHERE r.encounter_id = i.encounter_id
         AND r.hospital_id = _hospital_id
         AND r.status <> 'dispensed'
     ) THEN
    UPDATE public.hospital_encounters
    SET stage = 'completed',
        status = 'closed',
        closed_at = now()
    WHERE id = i.encounter_id AND hospital_id = _hospital_id;
  END IF;

  RETURN true;
END $$;

REVOKE ALL ON FUNCTION public.hms_record_invoice_collection(uuid, uuid, integer, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hms_record_invoice_collection(uuid, uuid, integer, text) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.hms_guard_invoice_paid_fields() RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF auth.role() = 'authenticated'
     AND current_setting('hms.invoice_collection', true) IS DISTINCT FROM 'on'
     AND current_setting('hms.routing', true) IS DISTINCT FROM 'on'
     AND (
       NEW.amount_paid_kobo IS DISTINCT FROM OLD.amount_paid_kobo
       OR NEW.status IS DISTINCT FROM OLD.status
       OR NEW.paid_online IS DISTINCT FROM OLD.paid_online
       OR NEW.paid_at IS DISTINCT FROM OLD.paid_at
     ) THEN
    RAISE EXCEPTION 'Record payment through the authorized collection or verified online payment service';
  END IF;
  RETURN NEW;
END $$;

DROP TRIGGER IF EXISTS hospital_invoice_paid_guard ON public.hospital_invoices;
CREATE TRIGGER hospital_invoice_paid_guard
BEFORE UPDATE ON public.hospital_invoices
FOR EACH ROW
EXECUTE FUNCTION public.hms_guard_invoice_paid_fields();
