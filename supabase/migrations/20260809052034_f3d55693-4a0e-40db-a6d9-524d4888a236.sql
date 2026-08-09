ALTER TABLE public.providers
  ADD COLUMN IF NOT EXISTS mdcn_license_issue_date date,
  ADD COLUMN IF NOT EXISTS mdcn_license_expiry_date date,
  ADD COLUMN IF NOT EXISTS gov_id_type text,
  ADD COLUMN IF NOT EXISTS gov_id_number text,
  ADD COLUMN IF NOT EXISTS gov_id_document_url text,
  ADD COLUMN IF NOT EXISTS mdcn_full_reg_certificate_url text,
  ADD COLUMN IF NOT EXISTS degree_certificate_url text,
  ADD COLUMN IF NOT EXISTS indemnity_document_url text,
  ADD COLUMN IF NOT EXISTS indemnity_expiry_date date,
  ADD COLUMN IF NOT EXISTS is_consultant boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS fellowship_certificate_url text,
  ADD COLUMN IF NOT EXISTS expiry_alerts_sent jsonb NOT NULL DEFAULT '{}'::jsonb;

-- Keep the legacy licence expiry column in step with the new MDCN-specific one
-- so existing expiry dashboards and sweeps keep working.
UPDATE public.providers
SET mdcn_license_expiry_date = license_expiry_date
WHERE mdcn_license_expiry_date IS NULL AND license_expiry_date IS NOT NULL;