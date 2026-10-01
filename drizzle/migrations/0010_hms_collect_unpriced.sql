CREATE OR REPLACE FUNCTION public.hms_collect_payment(_kind text, _order_id uuid, _amount_kobo integer, _method text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _h uuid; _enc uuid; _due integer; _paid integer; _inv uuid; _st text; _new integer;
BEGIN
  PERFORM set_config('hms.routing', 'on', true);
  IF _amount_kobo <= 0 THEN RAISE EXCEPTION 'Enter an amount'; END IF;
  IF _kind = 'diagnostic' THEN
    SELECT hospital_id, encounter_id, amount_due_kobo, amount_paid_kobo, invoice_id, release_status INTO _h, _enc, _due, _paid, _inv, _st
      FROM hospital_diagnostic_orders WHERE id = _order_id;
    IF _st IS DISTINCT FROM 'awaiting_payment' THEN RAISE EXCEPTION 'Order is not awaiting payment'; END IF;
  ELSE
    SELECT hospital_id, encounter_id, amount_due_kobo, amount_paid_kobo, invoice_id, release_status INTO _h, _enc, _due, _paid, _inv, _st
      FROM hospital_prescriptions WHERE id = _order_id;
    IF _st NOT IN ('awaiting_payment','partial') THEN RAISE EXCEPTION 'Prescription is not awaiting payment'; END IF;
  END IF;
  IF NOT (public.is_hospital_admin(_h, auth.uid()) OR public.has_hospital_role(_h, auth.uid(), ARRAY['cashier','billing_officer','nhis_billing_officer','receptionist'])) THEN
    RAISE EXCEPTION 'Only the cashier or billing desk can take payments';
  END IF;
  IF _kind = 'diagnostic' AND _due = 0 THEN
    _due := _amount_kobo;
    UPDATE hospital_diagnostic_orders SET amount_due_kobo = _due, price_kobo = _due WHERE id = _order_id;
  END IF;
  _new := LEAST(_paid + _amount_kobo, _due);
  IF _kind = 'diagnostic' AND _new < _due THEN RAISE EXCEPTION 'Lab and scan requests must be paid in full'; END IF;
  IF _inv IS NULL THEN
    INSERT INTO hospital_invoices (hospital_id, encounter_id, issued_by, invoice_kind, total_kobo, amount_paid_kobo, status, payment_method, paid_at)
    VALUES (_h, _enc, auth.uid(), CASE WHEN _kind='diagnostic' THEN 'diagnostics' ELSE 'pharmacy' END, _due, _new,
      CASE WHEN _new >= _due THEN 'paid' ELSE 'partial' END, _method, now()) RETURNING id INTO _inv;
  ELSE
    UPDATE hospital_invoices SET amount_paid_kobo = _new, status = CASE WHEN _new >= _due THEN 'paid' ELSE 'partial' END,
      payment_method = _method, paid_at = now() WHERE id = _inv;
  END IF;
  IF _kind = 'diagnostic' THEN
    UPDATE hospital_diagnostic_orders SET amount_paid_kobo = _new, invoice_id = _inv, release_status = 'released' WHERE id = _order_id;
  ELSE
    UPDATE hospital_prescriptions SET amount_paid_kobo = _new, invoice_id = _inv,
      release_status = CASE WHEN _new >= _due THEN 'paid' ELSE 'partial' END WHERE id = _order_id;
  END IF;
END $$;
REVOKE ALL ON FUNCTION public.hms_collect_payment(text, uuid, integer, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hms_collect_payment(text, uuid, integer, text) TO authenticated;