ALTER TABLE public.prescriptions
  ADD COLUMN IF NOT EXISTS rx_group_id uuid,
  ADD COLUMN IF NOT EXISTS rx_version integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS line_order integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS superseded_at timestamp with time zone;

UPDATE public.prescriptions SET rx_group_id = COALESCE(rx_group_id, booking_id, id) WHERE rx_group_id IS NULL;

CREATE INDEX IF NOT EXISTS prescriptions_rx_group_idx ON public.prescriptions (rx_group_id, rx_version, line_order);
CREATE INDEX IF NOT EXISTS prescriptions_booking_version_idx ON public.prescriptions (booking_id, rx_version);