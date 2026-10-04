ALTER TABLE public.hospital_prescriptions DROP CONSTRAINT hrx_release_chk;
ALTER TABLE public.hospital_prescriptions ADD CONSTRAINT hrx_release_chk CHECK (release_status = ANY (ARRAY['awaiting_vetting','vetted','awaiting_bill','awaiting_payment','partial','paid','released']));

CREATE OR REPLACE FUNCTION public.hms_vet_order(_kind text, _order_id uuid, _preauth text, _copay_percent numeric, _total_kobo integer)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE _h uuid; _share integer; _qty integer;
BEGIN
  IF _copay_percent < 0 OR _copay_percent > 100 OR _total_kobo < 0 THEN RAISE EXCEPTION 'Invalid amounts'; END IF;
  PERFORM set_config('hms.routing', 'on', true);
  IF _kind = 'diagnostic' THEN
    SELECT hospital_id INTO _h FROM hospital_diagnostic_orders WHERE id = _order_id AND release_status = 'awaiting_vetting';
  ELSE
    SELECT hospital_id, GREATEST(COALESCE(quantity,1),1) INTO _h, _qty FROM hospital_prescriptions WHERE id = _order_id AND release_status = 'awaiting_vetting';
  END IF;
  IF _h IS NULL THEN RAISE EXCEPTION 'Order is not awaiting vetting'; END IF;
  IF NOT (public.is_hospital_admin(_h, auth.uid()) OR public.has_hospital_role(_h, auth.uid(), ARRAY['nhis_billing_officer'])) THEN
    RAISE EXCEPTION 'Only the NHIS billing officer can vet HMO orders';
  END IF;
  _share := round(_total_kobo * _copay_percent / 100.0);
  IF _kind = 'diagnostic' THEN
    UPDATE hospital_diagnostic_orders SET preauth_code = NULLIF(trim(_preauth),''), copay_percent = _copay_percent,
      amount_due_kobo = _share, vetted_by = auth.uid(), vetted_at = now(),
      release_status = CASE WHEN _share > 0 THEN 'awaiting_payment' ELSE 'released' END WHERE id = _order_id;
  ELSE
    UPDATE hospital_prescriptions SET preauth_code = NULLIF(trim(_preauth),''), copay_percent = _copay_percent,
      unit_price_kobo = round(_total_kobo::numeric / _qty), amount_due_kobo = _share,
      vetted_by = auth.uid(), vetted_at = now(), release_status = 'vetted' WHERE id = _order_id;
  END IF;
END $function$;

-- Billing officer / front desk forwards an approved HMO prescription:
-- no co-pay -> straight to pharmacy; co-pay -> hospital billing (cashier) first.
CREATE OR REPLACE FUNCTION public.hms_release_vetted_rx(_rx_id uuid)
 RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE r record; _next text;
BEGIN
  PERFORM set_config('hms.routing', 'on', true);
  SELECT * INTO r FROM hospital_prescriptions WHERE id = _rx_id AND release_status = 'vetted';
  IF r IS NULL THEN RAISE EXCEPTION 'Prescription has not been approved by the NHIS billing officer'; END IF;
  IF NOT (public.is_hospital_admin(r.hospital_id, auth.uid()) OR public.has_hospital_role(r.hospital_id, auth.uid(),
      ARRAY['billing_officer','nhis_billing_officer','receptionist','nhis_front_desk','cashier'])) THEN
    RAISE EXCEPTION 'Only the billing officer or front desk can forward approved prescriptions';
  END IF;
  _next := CASE WHEN COALESCE(r.amount_due_kobo,0) > 0 THEN 'awaiting_payment' ELSE 'released' END;
  UPDATE hospital_prescriptions SET release_status = _next WHERE id = _rx_id;
  RETURN _next;
END $function$;
REVOKE EXECUTE ON FUNCTION public.hms_release_vetted_rx(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hms_release_vetted_rx(uuid) TO authenticated;