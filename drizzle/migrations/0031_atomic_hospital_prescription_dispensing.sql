-- 1. CREATE TABLE FOR UNAVAILABLE SERVICE ALERTS (Doctor raises when service not in HMO tariff)
CREATE TABLE IF NOT EXISTS public.hmo_unavailable_service_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  patient_id uuid,
  encounter_id uuid,
  hmo_name text NOT NULL,
  service_name text NOT NULL,
  service_code text,
  category text, -- DRUG, LAB, CONSULTATION, RADIOLOGY
  reason text,
  status text DEFAULT 'pending', -- pending, approved, rejected, added_to_tariff
  requested_by uuid DEFAULT auth.uid(),
  requested_role text DEFAULT 'doctor',
  created_at timestamptz DEFAULT now(),
  resolved_at timestamptz,
  resolved_by uuid
);

ALTER TABLE public.hmo_unavailable_service_requests ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "allow all for authenticated" ON public.hmo_unavailable_service_requests;
CREATE POLICY "allow all for authenticated" ON public.hmo_unavailable_service_requests FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 2. FUNCTION: Check if service is covered by patient's HMO tariff (NO PRICE FOR DOCTOR)
CREATE OR REPLACE FUNCTION public.hms_check_hmo_coverage(
  _hospital_id uuid,
  _hmo_name text,
  _service_name text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  matched_count int;
  matched_tariff public.hmo_tariffs%ROWTYPE;
BEGIN
  IF _hmo_name IS NULL OR _hmo_name = 'none' OR _hmo_name = 'PRIVATE' OR lower(_hmo_name) = 'private' THEN
    RETURN jsonb_build_object('covered', true, 'reason', 'Private patient - all services available', 'hmo', 'PRIVATE');
  END IF;

  SELECT COUNT(*) INTO matched_count FROM public.hmo_tariffs
    WHERE hospital_id = _hospital_id
    AND upper(hmo) = upper(btrim(_hmo_name))
    AND (
      lower(name) = lower(btrim(_service_name))
      OR lower(code) = lower(btrim(_service_name))
      OR lower(btrim(_service_name)) LIKE '%' || lower(name) || '%'
      OR lower(name) LIKE '%' || lower(btrim(_service_name)) || '%'
    );

  IF matched_count > 0 THEN
    SELECT * INTO matched_tariff FROM public.hmo_tariffs
      WHERE hospital_id = _hospital_id AND upper(hmo) = upper(btrim(_hmo_name))
      AND (lower(name) = lower(btrim(_service_name)) OR lower(code) = lower(btrim(_service_name)))
      LIMIT 1;
    
    RETURN jsonb_build_object(
      'covered', true,
      'hmo', _hmo_name,
      'service_found', COALESCE(matched_tariff.name, _service_name),
      'category', COALESCE(matched_tariff.category, 'UNKNOWN'),
      'code', COALESCE(matched_tariff.code, '')
    );
  ELSE
    RETURN jsonb_build_object(
      'covered', false,
      'hmo', _hmo_name,
      'reason', 'Service not found in ' || _hmo_name || ' tariff list',
      'action', 'Doctor can raise unavailable service alert'
    );
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.hms_check_hmo_coverage(uuid, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hms_check_hmo_coverage(uuid, text, text) TO authenticated;

-- 3. FUNCTION: Doctor raises unavailable service alert (NO PRICE)
CREATE OR REPLACE FUNCTION public.hms_raise_unavailable_service(
  _hospital_id uuid,
  _encounter_id uuid,
  _service_name text,
  _category text DEFAULT 'DRUG',
  _reason text DEFAULT ''
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  enc RECORD;
  pat RECORD;
  hmo_name_val text;
  new_id uuid;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Not authenticated'; END IF;

  -- Get encounter + patient HMO
  SELECT * INTO enc FROM public.hospital_encounters WHERE id = _encounter_id AND hospital_id = _hospital_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Encounter not found'; END IF;

  SELECT hmo_name, hmo_provider INTO pat FROM public.hospital_patients WHERE id = enc.hospital_patient_id;
  hmo_name_val := COALESCE(pat.hmo_name, pat.hmo_provider, 'UNKNOWN');

  INSERT INTO public.hmo_unavailable_service_requests
    (hospital_id, patient_id, encounter_id, hmo_name, service_name, category, reason, requested_by, requested_role)
  VALUES
    (_hospital_id, enc.hospital_patient_id, _encounter_id, hmo_name_val, btrim(_service_name), _category, _reason, auth.uid(), 'doctor')
  RETURNING id INTO new_id;

  -- Also create notification for HMO desk / Billing
  INSERT INTO public.hospital_notifications (hospital_id, type, title, message, metadata)
  VALUES (
    _hospital_id,
    'hmo_unavailable_service',
    'Unavailable: ' || _service_name || ' for ' || hmo_name_val,
    'Doctor requested ' || _service_name || ' (' || _category || ') for ' || hmo_name_val || ' patient. Reason: ' || COALESCE(_reason, 'Clinically needed') || '. Encounter: ' || _encounter_id::text,
    jsonb_build_object('hmo', hmo_name_val, 'service', _service_name, 'encounter_id', _encounter_id, 'request_id', new_id)
  );

  RETURN jsonb_build_object('success', true, 'request_id', new_id, 'hmo', hmo_name_val, 'service', _service_name);
END;
$$;

REVOKE ALL ON FUNCTION public.hms_raise_unavailable_service(uuid, uuid, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hms_raise_unavailable_service(uuid, uuid, text, text, text) TO authenticated;

-- 4. UPDATE YOUR DISPENSE FUNCTION - Now checks HMO coverage (but doesn't show price to doctor)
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
  coverage_check jsonb;
  patient_hmo text;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_hospital_role(_hospital_id, auth.uid(), ARRAY['hospital_admin','pharmacist','hospital_it']) THEN
    RAISE EXCEPTION 'Only pharmacy team can dispense';
  END IF;

  SELECT * INTO rx FROM public.hospital_prescriptions WHERE id = _rx_id AND hospital_id = _hospital_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Prescription not found'; END IF;
  IF rx.status = 'dispensed' THEN RETURN jsonb_build_object('already_dispensed', true, 'stock_deducted', false); END IF;
  IF rx.release_status NOT IN ('paid','partial','released') OR rx.release_status IS NULL THEN
    RAISE EXCEPTION 'Collect payment or complete NHIS approval before dispensing';
  END IF;

  -- OPTIONAL: Log HMO coverage status at dispense time (for audit, not for doctor)
  BEGIN
    SELECT COALESCE(hp.hmo_name, hp.hmo_provider, 'PRIVATE') INTO patient_hmo
    FROM public.hospital_encounters he
    JOIN public.hospital_patients hp ON hp.id = he.hospital_patient_id
    WHERE he.id = rx.encounter_id;
    
    coverage_check := public.hms_check_hmo_coverage(_hospital_id, patient_hmo, rx.medication);
  EXCEPTION WHEN OTHERS THEN
    coverage_check := jsonb_build_object('covered', true);
  END;

  qty := COALESCE(rx.quantity, 1);
  IF qty <= 0 THEN RAISE EXCEPTION 'Quantity must be positive'; END IF;

  SELECT count(*) INTO matched_count FROM public.hospital_drugs WHERE hospital_id = _hospital_id AND is_active = true AND lower(btrim(name)) = lower(btrim(rx.medication));
  IF matched_count > 1 THEN RAISE EXCEPTION 'Multiple stock items match; resolve duplicate'; END IF;

  SELECT * INTO drug FROM public.hospital_drugs WHERE hospital_id = _hospital_id AND is_active = true AND lower(btrim(name)) = lower(btrim(rx.medication));
  
  IF drug.id IS NOT NULL THEN
    INSERT INTO public.hospital_stock_movements (hospital_id, drug_id, direction, quantity, unit_value_kobo, reason, reference, encounter_id, prescription_id, recorded_by)
    VALUES (_hospital_id, drug.id, 'out', qty, COALESCE(rx.unit_price_kobo, drug.unit_price_kobo), 'dispensed', 'RX-' || rx.id::text, rx.encounter_id, rx.id, auth.uid());
  END IF;

  UPDATE public.hospital_prescriptions SET status = 'dispensed', dispensed_by = auth.uid(), dispensed_at = now() WHERE id = rx.id AND hospital_id = _hospital_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Could not dispense'; END IF;

  RETURN jsonb_build_object('already_dispensed', false, 'stock_deducted', drug.id IS NOT NULL, 'quantity', qty, 'hmo_coverage', coverage_check);
END;
$$;

REVOKE ALL ON FUNCTION public.hms_dispense_prescription(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hms_dispense_prescription(uuid, uuid) TO authenticated;

-- 5. CREATE INDEXES FOR FAST HMO CHECK
CREATE INDEX IF NOT EXISTS idx_hmo_tariffs_hospital_hmo_name ON public.hmo_tariffs(hospital_id, hmo, lower(name));
CREATE INDEX IF NOT EXISTS idx_hmo_unavailable_hospital_status ON public.hmo_unavailable_service_requests(hospital_id, status);
