CREATE OR REPLACE FUNCTION public.dcoramed_push_to_doctor()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'completed' THEN
    UPDATE public.hospital_encounters SET stage = 'review', status = 'open', updated_at = now()
    WHERE id = NEW.encounter_id AND hospital_id = NEW.hospital_id AND status IN ('open','pending_review') AND stage IN ('doctor','diagnostics','review');
  END IF;
  RETURN NEW;
END;
$$;
CREATE OR REPLACE FUNCTION public.auto_lab_to_doctor()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'completed' THEN
    UPDATE public.hospital_encounters SET stage = 'review', status = 'open', updated_at = now()
    WHERE id = NEW.encounter_id AND hospital_id = NEW.hospital_id AND status IN ('open','pending_review') AND stage IN ('doctor','diagnostics','review');
  END IF;
  RETURN NEW;
END;
$$;
CREATE OR REPLACE FUNCTION public.lab_to_doctor_general()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  IF NEW.status = 'completed' THEN
    UPDATE public.hospital_encounters SET stage = 'review', status = 'open', updated_at = now()
    WHERE id = NEW.encounter_id AND hospital_id = NEW.hospital_id AND status IN ('open','pending_review') AND stage IN ('doctor','diagnostics','review');
  END IF;
  RETURN NEW;
END;
$$;
CREATE OR REPLACE FUNCTION public.hms_guard_pharmacy_review()
RETURNS trigger LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
BEGIN
  IF NEW.stage = 'pharmacy' AND OLD.stage IS DISTINCT FROM 'pharmacy' AND EXISTS (
    SELECT 1 FROM public.hospital_diagnostic_orders WHERE encounter_id = NEW.id AND hospital_id = NEW.hospital_id
      AND (status IS DISTINCT FROM 'completed' OR reviewed_at IS NULL)
  ) THEN
    RAISE EXCEPTION 'Complete and review all requested test results before sending this patient to pharmacy';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER trg_hms_guard_pharmacy_review BEFORE UPDATE OF stage ON public.hospital_encounters
FOR EACH ROW EXECUTE FUNCTION public.hms_guard_pharmacy_review();
CREATE OR REPLACE FUNCTION public.hms_review_diagnostic_order(_order_id uuid, _hospital_id uuid, _review_note text)
RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path = public AS $$
DECLARE
  order_row public.hospital_diagnostic_orders%ROWTYPE;
  encounter_row public.hospital_encounters%ROWTYPE;
  ready boolean;
  next_stage text;
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_hospital_role(_hospital_id, auth.uid(), ARRAY['hospital_admin','doctor']) THEN
    RAISE EXCEPTION 'Only a hospital doctor can review test results';
  END IF;
  SELECT * INTO order_row FROM public.hospital_diagnostic_orders WHERE id = _order_id AND hospital_id = _hospital_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Test order not found in this hospital'; END IF;
  SELECT * INTO encounter_row FROM public.hospital_encounters WHERE id = order_row.encounter_id AND hospital_id = _hospital_id FOR UPDATE;
  IF NOT FOUND OR encounter_row.status NOT IN ('open','pending_review') THEN RAISE EXCEPTION 'This visit is not open for review'; END IF;
  SELECT * INTO order_row FROM public.hospital_diagnostic_orders WHERE id = _order_id AND hospital_id = _hospital_id FOR UPDATE;
  IF order_row.status IS DISTINCT FROM 'completed' THEN RAISE EXCEPTION 'Wait for the completed test result before reviewing'; END IF;
  UPDATE public.hospital_diagnostic_orders SET doctor_review_note = btrim(COALESCE(_review_note,'')), reviewed_by = auth.uid(), reviewed_at = now()
    WHERE id = _order_id AND hospital_id = _hospital_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Test result could not be reviewed'; END IF;
  ready := NOT EXISTS (SELECT 1 FROM public.hospital_diagnostic_orders WHERE encounter_id = encounter_row.id AND hospital_id = _hospital_id
    AND (status IS DISTINCT FROM 'completed' OR reviewed_at IS NULL));
  next_stage := encounter_row.stage::text;
  IF ready AND encounter_row.stage IN ('doctor','diagnostics','review') AND EXISTS (
    SELECT 1 FROM public.hospital_prescriptions WHERE encounter_id = encounter_row.id AND hospital_id = _hospital_id AND status <> 'dispensed'
  ) THEN
    UPDATE public.hospital_encounters SET stage = 'pharmacy', status = 'open' WHERE id = encounter_row.id AND hospital_id = _hospital_id;
    next_stage := 'pharmacy';
  END IF;
  RETURN jsonb_build_object('all_reviewed', ready, 'stage', next_stage);
END;
$$;
REVOKE ALL ON FUNCTION public.hms_review_diagnostic_order(uuid, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hms_review_diagnostic_order(uuid, uuid, text) TO authenticated;
REVOKE ALL ON FUNCTION public.hms_guard_pharmacy_review() FROM PUBLIC, anon;
COMMENT ON FUNCTION public.hms_review_diagnostic_order(uuid, uuid, text) IS 'Doctor-authorized result review and pharmacy handoff only after all requested diagnostics are complete and reviewed; payment/vetting fields remain unchanged.';