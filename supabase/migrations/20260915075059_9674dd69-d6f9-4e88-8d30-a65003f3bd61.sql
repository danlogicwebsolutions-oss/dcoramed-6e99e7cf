ALTER TYPE public.hospital_job_role ADD VALUE IF NOT EXISTS 'accountant';

CREATE TABLE public.hospital_drugs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  name text NOT NULL,
  code text,
  form text,
  strength text,
  pack_unit text NOT NULL DEFAULT 'unit',
  unit_price_kobo integer NOT NULL DEFAULT 0 CHECK (unit_price_kobo >= 0),
  cost_price_kobo integer NOT NULL DEFAULT 0 CHECK (cost_price_kobo >= 0),
  stock_on_hand integer NOT NULL DEFAULT 0,
  reorder_level integer NOT NULL DEFAULT 0 CHECK (reorder_level >= 0),
  batch_number text,
  expiry_date date,
  is_active boolean NOT NULL DEFAULT true,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_hospital_drugs_hospital ON public.hospital_drugs(hospital_id);
CREATE UNIQUE INDEX idx_hospital_drugs_unique_name ON public.hospital_drugs(hospital_id, lower(name), coalesce(lower(strength), ''), coalesce(lower(batch_number), ''));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.hospital_drugs TO authenticated;
GRANT ALL ON public.hospital_drugs TO service_role;
ALTER TABLE public.hospital_drugs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Hospital staff can view drugs"
ON public.hospital_drugs FOR SELECT TO authenticated
USING (public.is_hospital_staff(hospital_id, auth.uid()));

CREATE POLICY "Hospital admin can add drugs"
ON public.hospital_drugs FOR INSERT TO authenticated
WITH CHECK (public.is_hospital_admin(hospital_id, auth.uid()));

CREATE POLICY "Hospital admin can edit drugs and prices"
ON public.hospital_drugs FOR UPDATE TO authenticated
USING (public.is_hospital_admin(hospital_id, auth.uid()))
WITH CHECK (public.is_hospital_admin(hospital_id, auth.uid()));

CREATE POLICY "Hospital admin can remove drugs"
ON public.hospital_drugs FOR DELETE TO authenticated
USING (public.is_hospital_admin(hospital_id, auth.uid()));

CREATE TRIGGER trg_hospital_drugs_updated
BEFORE UPDATE ON public.hospital_drugs
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.hospital_stock_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  drug_id uuid NOT NULL REFERENCES public.hospital_drugs(id) ON DELETE CASCADE,
  direction text NOT NULL CHECK (direction IN ('in', 'out')),
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_value_kobo integer NOT NULL DEFAULT 0 CHECK (unit_value_kobo >= 0),
  reason text NOT NULL DEFAULT 'adjustment',
  reference text,
  encounter_id uuid REFERENCES public.hospital_encounters(id) ON DELETE SET NULL,
  prescription_id uuid REFERENCES public.hospital_prescriptions(id) ON DELETE SET NULL,
  note text,
  recorded_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_hospital_stock_movements_hospital ON public.hospital_stock_movements(hospital_id, created_at DESC);
CREATE INDEX idx_hospital_stock_movements_drug ON public.hospital_stock_movements(drug_id, created_at DESC);

GRANT SELECT, INSERT ON public.hospital_stock_movements TO authenticated;
GRANT ALL ON public.hospital_stock_movements TO service_role;
ALTER TABLE public.hospital_stock_movements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Hospital staff can view stock movements"
ON public.hospital_stock_movements FOR SELECT TO authenticated
USING (public.is_hospital_staff(hospital_id, auth.uid()));

CREATE POLICY "Store staff can record stock movements"
ON public.hospital_stock_movements FOR INSERT TO authenticated
WITH CHECK (
  public.has_hospital_role(hospital_id, auth.uid(), ARRAY['hospital_admin','pharmacist','accountant','cashier','records_officer'])
  AND EXISTS (SELECT 1 FROM public.hospital_drugs d WHERE d.id = drug_id AND d.hospital_id = hospital_stock_movements.hospital_id)
);

CREATE OR REPLACE FUNCTION public.apply_stock_movement()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_stock integer;
BEGIN
  IF NEW.recorded_by IS NULL THEN
    NEW.recorded_by := auth.uid();
  END IF;

  SELECT stock_on_hand INTO v_stock FROM public.hospital_drugs
  WHERE id = NEW.drug_id AND hospital_id = NEW.hospital_id FOR UPDATE;

  IF v_stock IS NULL THEN
    RAISE EXCEPTION 'Drug not found in this hospital store' USING ERRCODE = 'foreign_key_violation';
  END IF;

  IF NEW.direction = 'out' AND NEW.quantity > v_stock THEN
    RAISE EXCEPTION 'Only % unit(s) left in stock for this drug.', v_stock USING ERRCODE = 'check_violation';
  END IF;

  UPDATE public.hospital_drugs
  SET stock_on_hand = v_stock + CASE WHEN NEW.direction = 'in' THEN NEW.quantity ELSE -NEW.quantity END,
      updated_at = now()
  WHERE id = NEW.drug_id;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_apply_stock_movement
BEFORE INSERT ON public.hospital_stock_movements
FOR EACH ROW EXECUTE FUNCTION public.apply_stock_movement();