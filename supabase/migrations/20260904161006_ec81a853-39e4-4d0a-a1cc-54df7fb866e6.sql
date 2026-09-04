ALTER TABLE public.hospitals
  ADD COLUMN IF NOT EXISTS bank_name text,
  ADD COLUMN IF NOT EXISTS bank_code text,
  ADD COLUMN IF NOT EXISTS account_number text,
  ADD COLUMN IF NOT EXISTS account_name text,
  ADD COLUMN IF NOT EXISTS paystack_subaccount_code text,
  ADD COLUMN IF NOT EXISTS payouts_ready boolean NOT NULL DEFAULT false;

ALTER TABLE public.hospital_invoices
  ADD COLUMN IF NOT EXISTS paystack_reference text,
  ADD COLUMN IF NOT EXISTS payer_email text,
  ADD COLUMN IF NOT EXISTS paid_online boolean NOT NULL DEFAULT false;

CREATE UNIQUE INDEX IF NOT EXISTS hospital_invoices_paystack_reference_key
  ON public.hospital_invoices (paystack_reference)
  WHERE paystack_reference IS NOT NULL;