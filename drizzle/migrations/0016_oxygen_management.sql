ALTER TABLE public.hospitals
  ADD COLUMN IF NOT EXISTS oxygen_billing_mode text NOT NULL DEFAULT 'hourly' CHECK (oxygen_billing_mode IN ('hourly','lpm')),
  ADD COLUMN IF NOT EXISTS oxygen_rate_per_hour_kobo integer NOT NULL DEFAULT 200000 CHECK (oxygen_rate_per_hour_kobo >= 0),
  ADD COLUMN IF NOT EXISTS oxygen_rate_per_lpm_hour_kobo integer NOT NULL DEFAULT 50000 CHECK (oxygen_rate_per_lpm_hour_kobo >= 0);

CREATE TABLE public.hospital_oxygen_cylinders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  serial text NOT NULL,
  size text NOT NULL DEFAULT 'E',
  kind text NOT NULL DEFAULT 'cylinder' CHECK (kind IN ('cylinder','manifold','wall_point','liquid_tank')),
  pressure_bar numeric,
  location text,
  status text NOT NULL DEFAULT 'available' CHECK (status IN ('available','in_use','empty')),
  last_checked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (hospital_id, serial)
);
CREATE TABLE public.hospital_oxygen_refills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  cylinder_id uuid REFERENCES public.hospital_oxygen_cylinders(id) ON DELETE SET NULL,
  vendor text,
  cost_kobo integer NOT NULL DEFAULT 0 CHECK (cost_kobo >= 0),
  pressure_after_bar numeric,
  status text NOT NULL DEFAULT 'ordered' CHECK (status IN ('ordered','received')),
  notes text,
  recorded_by uuid DEFAULT auth.uid(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.hospital_oxygen_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  hospital_patient_id uuid NOT NULL REFERENCES public.hospital_patients(id) ON DELETE CASCADE,
  encounter_id uuid REFERENCES public.hospital_encounters(id) ON DELETE SET NULL,
  prescribed_by uuid DEFAULT auth.uid(),
  delivery_mode text NOT NULL CHECK (delivery_mode IN ('nasal_cannula','simple_mask','non_rebreather','venturi','ventilator')),
  target_lpm numeric NOT NULL CHECK (target_lpm > 0 AND target_lpm <= 60),
  target_hours numeric,
  priority text NOT NULL DEFAULT 'routine' CHECK (priority IN ('stat','urgent','routine')),
  notes text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','running','stopped','cancelled')),
  started_at timestamptz,
  stopped_at timestamptz,
  current_lpm numeric,
  current_source text,
  lpm_hours numeric NOT NULL DEFAULT 0,
  hours numeric NOT NULL DEFAULT 0,
  total_kobo integer NOT NULL DEFAULT 0,
  amount_due_kobo integer NOT NULL DEFAULT 0,
  amount_paid_kobo integer NOT NULL DEFAULT 0,
  copay_percent numeric,
  preauth_code text,
  billing_status text NOT NULL DEFAULT 'not_billed' CHECK (billing_status IN ('not_billed','awaiting_vetting','awaiting_payment','paid')),
  invoice_id uuid REFERENCES public.hospital_invoices(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.hospital_oxygen_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.hospital_oxygen_orders(id) ON DELETE CASCADE,
  hospital_id uuid NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  event text NOT NULL CHECK (event IN ('start','flow_change','cylinder_change','stop')),
  lpm numeric,
  source text,
  notes text,
  nurse_user_id uuid DEFAULT auth.uid(),
  at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.hospital_oxygen_cylinders, public.hospital_oxygen_refills TO authenticated;
GRANT SELECT, INSERT ON public.hospital_oxygen_orders, public.hospital_oxygen_logs TO authenticated;
GRANT ALL ON public.hospital_oxygen_cylinders, public.hospital_oxygen_refills, public.hospital_oxygen_orders, public.hospital_oxygen_logs TO service_role;

ALTER TABLE public.hospital_oxygen_cylinders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospital_oxygen_refills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospital_oxygen_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospital_oxygen_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "staff read cylinders" ON public.hospital_oxygen_cylinders FOR SELECT TO authenticated USING (public.is_hospital_staff(hospital_id, auth.uid()));
CREATE POLICY "store manage cylinders" ON public.hospital_oxygen_cylinders FOR ALL TO authenticated
  USING (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['hospital_admin','pharmacist','nurse']))
  WITH CHECK (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['hospital_admin','pharmacist','nurse']) AND public.hospital_has_module(hospital_id,'oxygen_management'));
CREATE POLICY "staff read refills" ON public.hospital_oxygen_refills FOR SELECT TO authenticated USING (public.is_hospital_staff(hospital_id, auth.uid()));
CREATE POLICY "store manage refills" ON public.hospital_oxygen_refills FOR ALL TO authenticated
  USING (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['hospital_admin','pharmacist','accountant']))
  WITH CHECK (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['hospital_admin','pharmacist','accountant']) AND public.hospital_has_module(hospital_id,'oxygen_management'));
CREATE POLICY "staff read oxygen orders" ON public.hospital_oxygen_orders FOR SELECT TO authenticated USING (public.is_hospital_staff(hospital_id, auth.uid()));
CREATE POLICY "doctors prescribe oxygen" ON public.hospital_oxygen_orders FOR INSERT TO authenticated
  WITH CHECK (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['doctor','hospital_admin'])
    AND public.hospital_has_module(hospital_id,'oxygen_management') AND status = 'pending' AND billing_status = 'not_billed'
    AND total_kobo = 0 AND amount_due_kobo = 0 AND amount_paid_kobo = 0);
CREATE POLICY "staff read oxygen logs" ON public.hospital_oxygen_logs FOR SELECT TO authenticated USING (public.is_hospital_staff(hospital_id, auth.uid()));

-- Nurse actions: start, change flow/cylinder, stop (stop computes usage + bill and routes it)
CREATE OR REPLACE FUNCTION public.hms_oxygen_event(_order_id uuid, _event text, _lpm numeric, _source text, _notes text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o public.hospital_oxygen_orders; h public.hospitals; _last timestamptz; _seg numeric; _hrs numeric; _total integer; _hmo boolean;
BEGIN
  SELECT * INTO o FROM hospital_oxygen_orders WHERE id = _order_id FOR UPDATE;
  IF o.id IS NULL THEN RAISE EXCEPTION 'Order not found'; END IF;
  IF NOT public.has_hospital_role(o.hospital_id, auth.uid(), ARRAY['nurse','doctor','hospital_admin']) THEN RAISE EXCEPTION 'Only nurses can administer oxygen'; END IF;
  IF NOT public.hospital_has_module(o.hospital_id,'oxygen_management') THEN RAISE EXCEPTION 'Oxygen module is not active'; END IF;
  IF _lpm IS NOT NULL AND (_lpm <= 0 OR _lpm > 60) THEN RAISE EXCEPTION 'Flow rate must be between 0 and 60 L/min'; END IF;
  SELECT * INTO h FROM hospitals WHERE id = o.hospital_id;

  IF _event = 'start' THEN
    IF o.status <> 'pending' THEN RAISE EXCEPTION 'Oxygen already started'; END IF;
    UPDATE hospital_oxygen_orders SET status='running', started_at=now(), current_lpm=COALESCE(_lpm,o.target_lpm),
      current_source=_source, updated_at=now() WHERE id=o.id;
    UPDATE hospital_oxygen_cylinders SET status='in_use', updated_at=now() WHERE hospital_id=o.hospital_id AND serial=_source;
  ELSIF _event IN ('flow_change','cylinder_change','stop') THEN
    IF o.status <> 'running' THEN RAISE EXCEPTION 'Oxygen is not running'; END IF;
    SELECT max(at) INTO _last FROM hospital_oxygen_logs WHERE order_id=o.id AND event IN ('start','flow_change','cylinder_change');
    _seg := GREATEST(EXTRACT(EPOCH FROM (now() - COALESCE(_last,o.started_at)))/3600.0, 0);
    UPDATE hospital_oxygen_orders SET lpm_hours = lpm_hours + _seg * COALESCE(current_lpm,0), updated_at=now() WHERE id=o.id;
    IF _event = 'cylinder_change' THEN
      UPDATE hospital_oxygen_cylinders SET status='empty', updated_at=now() WHERE hospital_id=o.hospital_id AND serial=o.current_source;
      UPDATE hospital_oxygen_cylinders SET status='in_use', updated_at=now() WHERE hospital_id=o.hospital_id AND serial=_source;
      UPDATE hospital_oxygen_orders SET current_source=_source WHERE id=o.id;
    ELSIF _event = 'flow_change' THEN
      UPDATE hospital_oxygen_orders SET current_lpm=_lpm WHERE id=o.id;
    ELSE
      _hrs := EXTRACT(EPOCH FROM (now() - o.started_at))/3600.0;
      SELECT * INTO o FROM hospital_oxygen_orders WHERE id=o.id;
      _total := CASE WHEN h.oxygen_billing_mode='lpm' THEN round(o.lpm_hours * h.oxygen_rate_per_lpm_hour_kobo)
                     ELSE round(CEIL(GREATEST(_hrs,0.0001)) * h.oxygen_rate_per_hour_kobo) END;
      SELECT payer_type IS NOT NULL AND payer_type <> 'private' INTO _hmo FROM hospital_patients WHERE id=o.hospital_patient_id;
      UPDATE hospital_oxygen_orders SET status='stopped', stopped_at=now(), hours=round(_hrs::numeric,2),
        lpm_hours=round(lpm_hours,2), total_kobo=_total,
        amount_due_kobo = CASE WHEN COALESCE(_hmo,false) THEN 0 ELSE _total END,
        billing_status = CASE WHEN COALESCE(_hmo,false) THEN 'awaiting_vetting' WHEN _total > 0 THEN 'awaiting_payment' ELSE 'paid' END
        WHERE id=o.id;
      UPDATE hospital_oxygen_cylinders SET status='available', updated_at=now() WHERE hospital_id=o.hospital_id AND serial=o.current_source AND status='in_use';
    END IF;
  ELSE RAISE EXCEPTION 'Unknown event';
  END IF;
  INSERT INTO hospital_oxygen_logs (order_id, hospital_id, event, lpm, source, notes) VALUES (o.id, o.hospital_id, _event, _lpm, _source, NULLIF(trim(_notes),''));
END $$;

CREATE OR REPLACE FUNCTION public.hms_oxygen_vet(_order_id uuid, _preauth text, _copay_percent numeric)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o public.hospital_oxygen_orders; _share integer;
BEGIN
  IF _copay_percent < 0 OR _copay_percent > 100 THEN RAISE EXCEPTION 'Invalid co-pay'; END IF;
  SELECT * INTO o FROM hospital_oxygen_orders WHERE id=_order_id AND billing_status='awaiting_vetting' FOR UPDATE;
  IF o.id IS NULL THEN RAISE EXCEPTION 'Not awaiting vetting'; END IF;
  IF NOT public.has_hospital_role(o.hospital_id, auth.uid(), ARRAY['nhis_billing_officer','hospital_admin']) THEN RAISE EXCEPTION 'Only the NHIS billing officer can vet'; END IF;
  _share := round(o.total_kobo * _copay_percent / 100.0);
  UPDATE hospital_oxygen_orders SET preauth_code=NULLIF(trim(_preauth),''), copay_percent=_copay_percent, amount_due_kobo=_share,
    billing_status = CASE WHEN _share > 0 THEN 'awaiting_payment' ELSE 'paid' END, updated_at=now() WHERE id=o.id;
END $$;

CREATE OR REPLACE FUNCTION public.hms_oxygen_pay(_order_id uuid, _method text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE o public.hospital_oxygen_orders; _inv uuid;
BEGIN
  SELECT * INTO o FROM hospital_oxygen_orders WHERE id=_order_id AND billing_status='awaiting_payment' FOR UPDATE;
  IF o.id IS NULL THEN RAISE EXCEPTION 'Not awaiting payment'; END IF;
  IF NOT public.has_hospital_role(o.hospital_id, auth.uid(), ARRAY['cashier','billing_officer','nhis_billing_officer','receptionist','hospital_admin']) THEN
    RAISE EXCEPTION 'Only the cashier can take payments'; END IF;
  INSERT INTO hospital_invoices (hospital_id, encounter_id, issued_by, invoice_kind, total_kobo, amount_paid_kobo, status, payment_method, paid_at)
  VALUES (o.hospital_id, o.encounter_id, auth.uid(), 'oxygen', o.amount_due_kobo, o.amount_due_kobo, 'paid', _method, now()) RETURNING id INTO _inv;
  UPDATE hospital_oxygen_orders SET amount_paid_kobo=o.amount_due_kobo, invoice_id=_inv, billing_status='paid', updated_at=now() WHERE id=o.id;
END $$;

REVOKE EXECUTE ON FUNCTION public.hms_oxygen_event(uuid,text,numeric,text,text), public.hms_oxygen_vet(uuid,text,numeric), public.hms_oxygen_pay(uuid,text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.hms_oxygen_event(uuid,text,numeric,text,text), public.hms_oxygen_vet(uuid,text,numeric), public.hms_oxygen_pay(uuid,text) TO authenticated;