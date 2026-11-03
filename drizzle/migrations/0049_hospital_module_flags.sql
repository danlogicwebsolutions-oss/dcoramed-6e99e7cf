ALTER TABLE public.hospitals
  ADD COLUMN IF NOT EXISTS has_private_emr boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS has_hmo_emr boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS has_telemedicine boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS has_oxygen_management boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS has_injection_portal boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS has_accounting_suite boolean NOT NULL DEFAULT true;