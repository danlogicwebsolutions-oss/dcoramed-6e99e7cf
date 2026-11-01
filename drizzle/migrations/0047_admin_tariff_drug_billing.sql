CREATE OR REPLACE FUNCTION public.hms_bill_prescription(_rx_id uuid, _unit_price_kobo integer)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE r record; _unit integer; _total integer; _share integer;
BEGIN
  PERFORM set_config('hms.routing', 'on', true);
  SELECT * INTO r FROM hospital_prescriptions WHERE id = _rx_id AND release_status = 'awaiting_bill';
  IF r IS NULL THEN RAISE EXCEPTION 'Prescription is not awaiting a bill'; END IF;
  IF NOT (public.is_hospital_admin(r.hospital_id, auth.uid()) OR public.has_hospital_role(r.hospital_id, auth.uid(), ARRAY['pharmacist'])) THEN
    RAISE EXCEPTION 'Only the pharmacist can bill prescriptions';
  END IF;
  -- Price always comes from the admin-managed tariff; the caller's price is ignored.
  SELECT amount_kobo INTO _unit FROM hospital_service_prices
    WHERE hospital_id = r.hospital_id AND is_active AND lower(trim(name)) = lower(trim(r.medication)) LIMIT 1;
  IF _unit IS NULL THEN
    SELECT unit_price_kobo INTO _unit FROM hospital_drugs
      WHERE hospital_id = r.hospital_id AND is_active AND lower(trim(name)) = lower(trim(r.medication)) AND unit_price_kobo IS NOT NULL LIMIT 1;
  END IF;
  IF _unit IS NULL THEN RAISE EXCEPTION 'No price for % in the hospital tariff. Ask the hospital admin to add it.', r.medication; END IF;
  _total := _unit * GREATEST(COALESCE(r.quantity,1),1);
  _share := round(_total * (CASE WHEN r.payer_type = 'hmo' THEN r.copay_percent ELSE 100 END) / 100.0);
  UPDATE hospital_prescriptions SET unit_price_kobo = _unit, amount_due_kobo = _share,
    release_status = CASE WHEN _share > 0 THEN 'awaiting_payment' ELSE 'released' END WHERE id = _rx_id;
END $function$;