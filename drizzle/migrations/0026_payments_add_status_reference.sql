ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS status text;
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS booking_id uuid;
ALTER TABLE public.payments ADD COLUMN IF NOT EXISTS paystack_reference text;
CREATE INDEX IF NOT EXISTS payments_paystack_reference_idx ON public.payments (paystack_reference);