CREATE TABLE IF NOT EXISTS public.diagnoses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL,
  title text NOT NULL,
  category text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS diagnoses_code_title_key ON public.diagnoses (code, title);
CREATE INDEX IF NOT EXISTS diagnoses_title_idx ON public.diagnoses (lower(title));
CREATE INDEX IF NOT EXISTS diagnoses_category_idx ON public.diagnoses (category);
GRANT SELECT ON public.diagnoses TO authenticated;
GRANT ALL ON public.diagnoses TO service_role;
ALTER TABLE public.diagnoses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can read diagnoses"
  ON public.diagnoses FOR SELECT TO authenticated USING (true);

CREATE TABLE IF NOT EXISTS public.medications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  drug_name text NOT NULL,
  generic_name text NOT NULL,
  form text NOT NULL,
  category text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS medications_name_form_key ON public.medications (drug_name, form);
CREATE INDEX IF NOT EXISTS medications_drug_idx ON public.medications (lower(drug_name));
CREATE INDEX IF NOT EXISTS medications_generic_idx ON public.medications (lower(generic_name));
CREATE INDEX IF NOT EXISTS medications_category_idx ON public.medications (category);
GRANT SELECT ON public.medications TO authenticated;
GRANT ALL ON public.medications TO service_role;
ALTER TABLE public.medications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated users can read medications"
  ON public.medications FOR SELECT TO authenticated USING (true);