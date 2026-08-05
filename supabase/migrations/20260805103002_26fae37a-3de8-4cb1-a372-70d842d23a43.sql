CREATE TABLE public.auth_telemetry (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  event text NOT NULL,
  outcome text,
  has_sub boolean,
  token_subject_matches boolean,
  route text,
  user_agent text,
  detail text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.auth_telemetry TO authenticated;
GRANT ALL ON public.auth_telemetry TO service_role;

ALTER TABLE public.auth_telemetry ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Platform admins can read auth telemetry"
ON public.auth_telemetry
FOR SELECT
TO authenticated
USING (private.has_role(auth.uid(), 'platform_admin'::app_role));

CREATE INDEX auth_telemetry_created_at_idx ON public.auth_telemetry (created_at DESC);
CREATE INDEX auth_telemetry_user_idx ON public.auth_telemetry (user_id, created_at DESC);