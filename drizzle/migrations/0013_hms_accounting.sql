CREATE TABLE public.hospital_expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  category text NOT NULL CHECK (category IN ('salaries','equipment','utilities','vendor_invoice','drug_restock','maintenance','other')),
  department text,
  description text NOT NULL,
  amount_kobo integer NOT NULL CHECK (amount_kobo > 0),
  spent_on date NOT NULL DEFAULT current_date,
  vendor text,
  recorded_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX hospital_expenses_idx ON public.hospital_expenses (hospital_id, spent_on DESC);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.hospital_expenses TO authenticated;
GRANT ALL ON public.hospital_expenses TO service_role;
ALTER TABLE public.hospital_expenses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Finance read expenses" ON public.hospital_expenses FOR SELECT TO authenticated
  USING (public.is_hospital_admin(hospital_id, auth.uid()) OR public.has_hospital_role(hospital_id, auth.uid(), ARRAY['accountant','billing_officer','nhis_billing_officer']));
CREATE POLICY "Finance add expenses" ON public.hospital_expenses FOR INSERT TO authenticated
  WITH CHECK (public.is_hospital_admin(hospital_id, auth.uid()) OR public.has_hospital_role(hospital_id, auth.uid(), ARRAY['accountant']));
CREATE POLICY "Finance edit expenses" ON public.hospital_expenses FOR UPDATE TO authenticated
  USING (public.is_hospital_admin(hospital_id, auth.uid()) OR public.has_hospital_role(hospital_id, auth.uid(), ARRAY['accountant']))
  WITH CHECK (public.is_hospital_admin(hospital_id, auth.uid()) OR public.has_hospital_role(hospital_id, auth.uid(), ARRAY['accountant']));
CREATE POLICY "Admin remove expenses" ON public.hospital_expenses FOR DELETE TO authenticated
  USING (public.is_hospital_admin(hospital_id, auth.uid()) OR public.has_hospital_role(hospital_id, auth.uid(), ARRAY['accountant']));

CREATE TABLE public.hospital_hmo_receivables (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  hmo_name text NOT NULL,
  period_label text NOT NULL,
  amount_kobo integer NOT NULL CHECK (amount_kobo >= 0),
  amount_settled_kobo integer NOT NULL DEFAULT 0 CHECK (amount_settled_kobo >= 0),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','part_settled','settled')),
  notes text,
  settled_at timestamptz,
  recorded_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.hospital_hmo_receivables TO authenticated;
GRANT ALL ON public.hospital_hmo_receivables TO service_role;
ALTER TABLE public.hospital_hmo_receivables ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Finance read receivables" ON public.hospital_hmo_receivables FOR SELECT TO authenticated
  USING (public.is_hospital_admin(hospital_id, auth.uid()) OR public.has_hospital_role(hospital_id, auth.uid(), ARRAY['accountant','billing_officer','nhis_billing_officer']));
CREATE POLICY "Finance add receivables" ON public.hospital_hmo_receivables FOR INSERT TO authenticated
  WITH CHECK (public.is_hospital_admin(hospital_id, auth.uid()) OR public.has_hospital_role(hospital_id, auth.uid(), ARRAY['accountant','nhis_billing_officer']));
CREATE POLICY "Finance edit receivables" ON public.hospital_hmo_receivables FOR UPDATE TO authenticated
  USING (public.is_hospital_admin(hospital_id, auth.uid()) OR public.has_hospital_role(hospital_id, auth.uid(), ARRAY['accountant','nhis_billing_officer']))
  WITH CHECK (public.is_hospital_admin(hospital_id, auth.uid()) OR public.has_hospital_role(hospital_id, auth.uid(), ARRAY['accountant','nhis_billing_officer']));
CREATE POLICY "Finance remove receivables" ON public.hospital_hmo_receivables FOR DELETE TO authenticated
  USING (public.is_hospital_admin(hospital_id, auth.uid()) OR public.has_hospital_role(hospital_id, auth.uid(), ARRAY['accountant']));