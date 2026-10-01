ALTER TABLE public.hospital_diagnostic_orders
  ADD COLUMN IF NOT EXISTS payer_type text NOT NULL DEFAULT 'private',
  ADD COLUMN IF NOT EXISTS release_status text NOT NULL DEFAULT 'released',
  ADD COLUMN IF NOT EXISTS amount_due_kobo integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS amount_paid_kobo integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS copay_percent numeric NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS preauth_code text,
  ADD COLUMN IF NOT EXISTS vetted_by uuid,
  ADD COLUMN IF NOT EXISTS vetted_at timestamptz,
  ADD COLUMN IF NOT EXISTS invoice_id uuid REFERENCES public.hospital_invoices(id) ON DELETE SET NULL;
ALTER TABLE public.hospital_prescriptions
  ADD COLUMN IF NOT EXISTS payer_type text NOT NULL DEFAULT 'private',
  ADD COLUMN IF NOT EXISTS release_status text NOT NULL DEFAULT 'released',
  ADD COLUMN IF NOT EXISTS amount_due_kobo integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS amount_paid_kobo integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS copay_percent numeric NOT NULL DEFAULT 100,
  ADD COLUMN IF NOT EXISTS preauth_code text,
  ADD COLUMN IF NOT EXISTS vetted_by uuid,
  ADD COLUMN IF NOT EXISTS vetted_at timestamptz,
  ADD COLUMN IF NOT EXISTS invoice_id uuid REFERENCES public.hospital_invoices(id) ON DELETE SET NULL;
ALTER TABLE public.hospital_diagnostic_orders ADD CONSTRAINT hdo_release_chk CHECK (release_status IN ('awaiting_vetting','awaiting_payment','released'));
ALTER TABLE public.hospital_prescriptions ADD CONSTRAINT hrx_release_chk CHECK (release_status IN ('awaiting_vetting','awaiting_bill','awaiting_payment','partial','paid','released'));

-- Route every new order on insert by the patient's payer type.
CREATE OR REPLACE FUNCTION public.hms_route_new_order()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _payer text;
BEGIN
  SELECT p.payer_type INTO _payer FROM public.hospital_encounters e
    JOIN public.hospital_patients p ON p.id = e.hospital_patient_id WHERE e.id = NEW.encounter_id;
  NEW.payer_type := COALESCE(_payer, 'private');
  NEW.amount_paid_kobo := 0; NEW.preauth_code := NULL; NEW.vetted_by := NULL; NEW.vetted_at := NULL; NEW.invoice_id := NULL;
  IF TG_TABLE_NAME = 'hospital_diagnostic_orders' THEN
    NEW.release_status := CASE WHEN NEW.payer_type = 'hmo' THEN 'awaiting_vetting' ELSE 'awaiting_payment' END;
    NEW.amount_due_kobo := COALESCE(NEW.price_kobo, 0);
  ELSE
    NEW.release_status := CASE WHEN NEW.payer_type = 'hmo' THEN 'awaiting_vetting' ELSE 'awaiting_bill' END;
    NEW.amount_due_kobo := 0;
    NEW.copay_percent := 100;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_hms_route_dx BEFORE INSERT ON public.hospital_diagnostic_orders FOR EACH ROW EXECUTE FUNCTION public.hms_route_new_order();
CREATE TRIGGER trg_hms_route_rx BEFORE INSERT ON public.hospital_prescriptions FOR EACH ROW EXECUTE FUNCTION public.hms_route_new_order();

-- Routing fields can only change through the hms_* functions; departments
-- cannot act on an order until it is released.
CREATE OR REPLACE FUNCTION public.hms_guard_order()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF current_setting('hms.routing', true) IS DISTINCT FROM 'on' THEN
    IF NEW.release_status IS DISTINCT FROM OLD.release_status OR NEW.amount_due_kobo IS DISTINCT FROM OLD.amount_due_kobo
       OR NEW.amount_paid_kobo IS DISTINCT FROM OLD.amount_paid_kobo OR NEW.copay_percent IS DISTINCT FROM OLD.copay_percent
       OR NEW.preauth_code IS DISTINCT FROM OLD.preauth_code OR NEW.payer_type IS DISTINCT FROM OLD.payer_type
       OR NEW.invoice_id IS DISTINCT FROM OLD.invoice_id THEN
      RAISE EXCEPTION 'Billing and vetting fields can only be changed from the billing desk';
    END IF;
  END IF;
  IF TG_TABLE_NAME = 'hospital_diagnostic_orders' THEN
    IF NEW.status IS DISTINCT FROM OLD.status AND NEW.release_status <> 'released' THEN
      RAISE EXCEPTION 'This request has not been paid for or vetted yet';
    END IF;
  ELSE
    IF NEW.status = 'dispensed' AND OLD.status IS DISTINCT FROM 'dispensed' AND NEW.release_status NOT IN ('paid','partial','released') THEN
      RAISE EXCEPTION 'Collect payment at the cashier before dispensing';
    END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER trg_hms_guard_dx BEFORE UPDATE ON public.hospital_diagnostic_orders FOR EACH ROW EXECUTE FUNCTION public.hms_guard_order();
CREATE TRIGGER trg_hms_guard_rx BEFORE UPDATE ON public.hospital_prescriptions FOR EACH ROW EXECUTE FUNCTION public.hms_guard_order();

-- NHIS billing officer vets an HMO order: pre-authorization + co-pay.
CREATE OR REPLACE FUNCTION public.hms_vet_order(_kind text, _order_id uuid, _preauth text, _copay_percent numeric, _total_kobo integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _h uuid; _share integer;
BEGIN
  IF _copay_percent < 0 OR _copay_percent > 100 OR _total_kobo < 0 THEN RAISE EXCEPTION 'Invalid amounts'; END IF;
  PERFORM set_config('hms.routing', 'on', true);
  IF _kind = 'diagnostic' THEN
    SELECT hospital_id INTO _h FROM hospital_diagnostic_orders WHERE id = _order_id AND release_status = 'awaiting_vetting';
  ELSE
    SELECT hospital_id INTO _h FROM hospital_prescriptions WHERE id = _order_id AND release_status = 'awaiting_vetting';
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
      vetted_by = auth.uid(), vetted_at = now(), release_status = 'awaiting_bill' WHERE id = _order_id;
  END IF;
END $$;

-- Pharmacist prepares the bill; patient share follows the co-pay %.
CREATE OR REPLACE FUNCTION public.hms_bill_prescription(_rx_id uuid, _unit_price_kobo integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r record; _total integer; _share integer;
BEGIN
  PERFORM set_config('hms.routing', 'on', true);
  SELECT * INTO r FROM hospital_prescriptions WHERE id = _rx_id AND release_status = 'awaiting_bill';
  IF r IS NULL THEN RAISE EXCEPTION 'Prescription is not awaiting a bill'; END IF;
  IF NOT (public.is_hospital_admin(r.hospital_id, auth.uid()) OR public.has_hospital_role(r.hospital_id, auth.uid(), ARRAY['pharmacist'])) THEN
    RAISE EXCEPTION 'Only the pharmacist can bill prescriptions';
  END IF;
  IF _unit_price_kobo < 0 THEN RAISE EXCEPTION 'Invalid price'; END IF;
  _total := _unit_price_kobo * GREATEST(COALESCE(r.quantity,1),1);
  _share := round(_total * (CASE WHEN r.payer_type = 'hmo' THEN r.copay_percent ELSE 100 END) / 100.0);
  UPDATE hospital_prescriptions SET unit_price_kobo = _unit_price_kobo, amount_due_kobo = _share,
    release_status = CASE WHEN _share > 0 THEN 'awaiting_payment' ELSE 'released' END WHERE id = _rx_id;
END $$;

-- Cashier collects payment (diagnostics must be paid in full; drugs may be part-paid).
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

REVOKE ALL ON FUNCTION public.hms_route_new_order() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.hms_guard_order() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.hms_vet_order(text, uuid, text, numeric, integer) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.hms_bill_prescription(uuid, integer) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.hms_collect_payment(text, uuid, integer, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hms_vet_order(text, uuid, text, numeric, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.hms_bill_prescription(uuid, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.hms_collect_payment(text, uuid, integer, text) TO authenticated;