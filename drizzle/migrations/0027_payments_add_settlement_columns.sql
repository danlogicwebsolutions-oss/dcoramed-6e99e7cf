ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS patient_user_id uuid;
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS channel text;
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS paid_at timestamptz;
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS platform_amount_ngn numeric;
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS provider_amount_ngn numeric;
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS raw_event jsonb;