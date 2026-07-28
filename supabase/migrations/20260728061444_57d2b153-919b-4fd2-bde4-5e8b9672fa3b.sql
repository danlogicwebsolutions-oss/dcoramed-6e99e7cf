-- Idempotency table for incoming webhooks
CREATE TABLE public.webhook_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider text NOT NULL,
  event_id text NOT NULL,
  reference text,
  event_type text,
  raw jsonb,
  processed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (provider, event_id)
);
GRANT SELECT ON public.webhook_events TO authenticated;
GRANT ALL ON public.webhook_events TO service_role;
ALTER TABLE public.webhook_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins read webhook_events" ON public.webhook_events
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'platform_admin'::public.app_role));

-- Payment / booking status audit log
CREATE TABLE public.payment_audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid,
  paystack_reference text,
  event_type text NOT NULL,
  previous_status text,
  new_status text,
  amount_kobo integer,
  actor text,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.payment_audit_log TO authenticated;
GRANT ALL ON public.payment_audit_log TO service_role;
ALTER TABLE public.payment_audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admins read payment_audit_log" ON public.payment_audit_log
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'platform_admin'::public.app_role));

CREATE INDEX idx_payment_audit_ref ON public.payment_audit_log (paystack_reference);
CREATE INDEX idx_payment_audit_created ON public.payment_audit_log (created_at DESC);