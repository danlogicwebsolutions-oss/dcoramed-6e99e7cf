CREATE OR REPLACE FUNCTION public.hms_dispense_prescription(_rx_id uuid, _hospital_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  rx public.hospital_prescriptions%ROWTYPE;
  drug public.hospital_drugs%ROWTYPE;
  qty integer;
  matched_count integer;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_hospital_role(_hospital_id, auth.uid(), ARRAY['hospital_admin','pharmacist']) THEN
    RAISE EXCEPTION 'Only the hospital pharmacy team can dispense medication';
  END IF;
  SELECT * INTO rx FROM public.hospital_prescriptions
    WHERE id = _rx_id AND hospital_id = _hospital_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Prescription not found in this hospital'; END IF;
  IF rx.status = 'dispensed' THEN
    RETURN jsonb_build_object('already_dispensed', true, 'stock_deducted', false);
  END IF;
  IF rx.release_status NOT IN ('paid','partial','released') OR rx.release_status IS NULL THEN
    RAISE EXCEPTION 'Collect payment or complete NHIS approval before dispensing';
  END IF;
  qty := COALESCE(rx.quantity, 1);
  IF qty <= 0 THEN RAISE EXCEPTION 'Prescription quantity must be positive'; END IF;
  SELECT count(*) INTO matched_count FROM public.hospital_drugs
    WHERE hospital_id = _hospital_id AND is_active = true AND lower(btrim(name)) = lower(btrim(rx.medication));
  IF matched_count > 1 THEN RAISE EXCEPTION 'More than one active stock item matches this medication; ask the administrator to resolve it'; END IF;
  SELECT * INTO drug FROM public.hospital_drugs
    WHERE hospital_id = _hospital_id AND is_active = true AND lower(btrim(name)) = lower(btrim(rx.medication));
  IF drug.id IS NOT NULL THEN
    INSERT INTO public.hospital_stock_movements
      (hospital_id, drug_id, direction, quantity, unit_value_kobo, reason, reference, encounter_id, prescription_id, recorded_by)
    VALUES (_hospital_id, drug.id, 'out', qty, COALESCE(rx.unit_price_kobo, drug.unit_price_kobo), 'dispensed',
      'RX-' || rx.id::text, rx.encounter_id, rx.id, auth.uid());
  END IF;
  UPDATE public.hospital_prescriptions
    SET status = 'dispensed', dispensed_by = auth.uid(), dispensed_at = now()
    WHERE id = rx.id AND hospital_id = _hospital_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Prescription could not be dispensed'; END IF;
  RETURN jsonb_build_object('already_dispensed', false, 'stock_deducted', drug.id IS NOT NULL, 'quantity', qty);
END;
$$;
REVOKE ALL ON FUNCTION public.hms_dispense_prescription(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hms_dispense_prescription(uuid, uuid) TO authenticated;
COMMENT ON FUNCTION public.hms_dispense_prescription(uuid, uuid) IS 'Atomic pharmacy dispensing and linked stock movement; caller RLS and existing payment/vetting triggers remain active.';