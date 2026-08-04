CREATE TABLE public.admin_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL,
  severity text NOT NULL DEFAULT 'warning',
  title text NOT NULL,
  message text,
  context jsonb NOT NULL DEFAULT '{}'::jsonb,
  actor_user_id uuid,
  booking_id uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  acknowledged_at timestamp with time zone,
  acknowledged_by uuid
);

GRANT SELECT ON public.admin_alerts TO authenticated;
GRANT UPDATE (acknowledged_at, acknowledged_by) ON public.admin_alerts TO authenticated;
GRANT ALL ON public.admin_alerts TO service_role;

ALTER TABLE public.admin_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "admin_alerts_select_admin" ON public.admin_alerts
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'platform_admin'::public.app_role));

CREATE POLICY "admin_alerts_ack_admin" ON public.admin_alerts
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'platform_admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'platform_admin'::public.app_role));

CREATE POLICY "admin_alerts_no_insert" ON public.admin_alerts
  FOR INSERT TO authenticated WITH CHECK (false);

CREATE POLICY "admin_alerts_no_delete" ON public.admin_alerts
  FOR DELETE TO authenticated USING (false);

CREATE INDEX admin_alerts_created_idx ON public.admin_alerts (created_at DESC);
CREATE INDEX admin_alerts_kind_idx ON public.admin_alerts (kind);

CREATE TABLE public.cookie_consent_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  visitor_token text NOT NULL,
  action text NOT NULL DEFAULT 'updated',
  essential boolean NOT NULL DEFAULT true,
  analytics boolean NOT NULL DEFAULT false,
  marketing boolean NOT NULL DEFAULT false,
  policy_version text NOT NULL,
  user_id uuid,
  page_hint text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

GRANT SELECT ON public.cookie_consent_events TO authenticated;
GRANT ALL ON public.cookie_consent_events TO service_role;

ALTER TABLE public.cookie_consent_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "consent_events_select_admin" ON public.cookie_consent_events
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'platform_admin'::public.app_role));

CREATE POLICY "consent_events_no_insert" ON public.cookie_consent_events
  FOR INSERT TO authenticated WITH CHECK (false);

CREATE POLICY "consent_events_no_update" ON public.cookie_consent_events
  FOR UPDATE TO authenticated USING (false);

CREATE POLICY "consent_events_no_delete" ON public.cookie_consent_events
  FOR DELETE TO authenticated USING (false);

CREATE INDEX cookie_consent_events_created_idx ON public.cookie_consent_events (created_at DESC);
CREATE INDEX cookie_consent_events_token_idx ON public.cookie_consent_events (visitor_token);