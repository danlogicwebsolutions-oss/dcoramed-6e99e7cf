CREATE TABLE public.hospital_service_prices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  code text NOT NULL,
  name text NOT NULL,
  category text NOT NULL DEFAULT 'consultation',
  amount_kobo integer NOT NULL DEFAULT 0 CHECK (amount_kobo >= 0),
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (hospital_id, code)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.hospital_service_prices TO authenticated;
GRANT ALL ON public.hospital_service_prices TO service_role;

ALTER TABLE public.hospital_service_prices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Hospital staff can read service prices"
ON public.hospital_service_prices FOR SELECT TO authenticated
USING (public.is_hospital_staff(hospital_id, auth.uid()));

CREATE POLICY "Hospital admins can add service prices"
ON public.hospital_service_prices FOR INSERT TO authenticated
WITH CHECK (public.is_hospital_admin(hospital_id, auth.uid()));

CREATE POLICY "Hospital admins can update service prices"
ON public.hospital_service_prices FOR UPDATE TO authenticated
USING (public.is_hospital_admin(hospital_id, auth.uid()))
WITH CHECK (public.is_hospital_admin(hospital_id, auth.uid()));

CREATE POLICY "Hospital admins can remove service prices"
ON public.hospital_service_prices FOR DELETE TO authenticated
USING (public.is_hospital_admin(hospital_id, auth.uid()));

CREATE TRIGGER trg_hospital_service_prices_updated_at
BEFORE UPDATE ON public.hospital_service_prices
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.seed_hospital_service_prices()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.hospital_service_prices (hospital_id, code, name, category, amount_kobo, sort_order)
  VALUES
    (NEW.id, 'registration', 'New patient registration', 'registration', 200000, 1),
    (NEW.id, 'consultation', 'General consultation', 'consultation', 300000, 2),
    (NEW.id, 'specialist_consultation', 'Specialist consultation', 'consultation', 750000, 3),
    (NEW.id, 'antenatal_registration', 'Antenatal registration', 'registration', 1500000, 4),
    (NEW.id, 'follow_up', 'Follow-up review', 'consultation', 150000, 5),
    (NEW.id, 'emergency', 'Emergency consultation', 'consultation', 1000000, 6)
  ON CONFLICT (hospital_id, code) DO NOTHING;
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION public.seed_hospital_service_prices() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER trg_seed_hospital_service_prices
AFTER INSERT ON public.hospitals
FOR EACH ROW EXECUTE FUNCTION public.seed_hospital_service_prices();

CREATE OR REPLACE FUNCTION public.enforce_intake_payment()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF OLD.stage = 'reception' AND NEW.stage <> 'reception' THEN
    IF EXISTS (
      SELECT 1 FROM public.hospital_invoices i
      WHERE i.encounter_id = NEW.id
        AND i.invoice_kind = 'intake'
        AND i.status <> 'paid'
    ) THEN
      RAISE EXCEPTION 'Registration and consultation payment is required before this patient can leave reception';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

ALTER TABLE public.hospital_invoices ADD COLUMN IF NOT EXISTS invoice_kind text NOT NULL DEFAULT 'visit';

REVOKE ALL ON FUNCTION public.enforce_intake_payment() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER trg_enforce_intake_payment
BEFORE UPDATE ON public.hospital_encounters
FOR EACH ROW EXECUTE FUNCTION public.enforce_intake_payment();