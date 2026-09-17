ALTER TABLE public.hospital_clinical_notes
  ADD COLUMN IF NOT EXISTS diagnoses jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS procedures jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS investigations jsonb NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS medications jsonb NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE public.hospital_drugs
  ADD COLUMN IF NOT EXISTS who_code text,
  ADD COLUMN IF NOT EXISTS who_code_label text;

ALTER TABLE public.hospital_service_prices
  ADD COLUMN IF NOT EXISTS who_code text,
  ADD COLUMN IF NOT EXISTS who_code_label text;