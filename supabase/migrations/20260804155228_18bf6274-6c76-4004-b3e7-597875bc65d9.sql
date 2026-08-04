ALTER TABLE public.admin_alerts
  ADD COLUMN IF NOT EXISTS fingerprint text,
  ADD COLUMN IF NOT EXISTS occurrences integer NOT NULL DEFAULT 1,
  ADD COLUMN IF NOT EXISTS last_seen_at timestamp with time zone NOT NULL DEFAULT now();

-- One open (unacknowledged) row per fingerprint: repeats fold into it.
CREATE UNIQUE INDEX IF NOT EXISTS admin_alerts_open_fingerprint_idx
  ON public.admin_alerts (fingerprint)
  WHERE acknowledged_at IS NULL AND fingerprint IS NOT NULL;

CREATE OR REPLACE FUNCTION public.record_admin_alert(
  _kind text,
  _severity text,
  _title text,
  _message text,
  _context jsonb,
  _fingerprint text DEFAULT NULL,
  _actor_user_id uuid DEFAULT NULL,
  _booking_id uuid DEFAULT NULL
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id uuid;
BEGIN
  IF _fingerprint IS NULL THEN
    INSERT INTO public.admin_alerts (kind, severity, title, message, context, actor_user_id, booking_id)
    VALUES (_kind, COALESCE(_severity, 'warning'), _title, _message, COALESCE(_context, '{}'::jsonb), _actor_user_id, _booking_id)
    RETURNING id INTO v_id;
    RETURN v_id;
  END IF;

  INSERT INTO public.admin_alerts (kind, severity, title, message, context, actor_user_id, booking_id, fingerprint)
  VALUES (_kind, COALESCE(_severity, 'warning'), _title, _message, COALESCE(_context, '{}'::jsonb), _actor_user_id, _booking_id, _fingerprint)
  ON CONFLICT (fingerprint) WHERE acknowledged_at IS NULL AND fingerprint IS NOT NULL
  DO UPDATE SET
    occurrences  = public.admin_alerts.occurrences + 1,
    last_seen_at = now(),
    -- Keep the most severe classification seen for this fingerprint.
    severity     = CASE
                     WHEN EXCLUDED.severity = 'critical' THEN 'critical'
                     WHEN public.admin_alerts.severity = 'critical' THEN 'critical'
                     WHEN EXCLUDED.severity = 'warning' OR public.admin_alerts.severity = 'warning' THEN 'warning'
                     ELSE 'info'
                   END,
    context      = public.admin_alerts.context || COALESCE(EXCLUDED.context, '{}'::jsonb)
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.record_admin_alert(text, text, text, text, jsonb, text, uuid, uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_admin_alert(text, text, text, text, jsonb, text, uuid, uuid) TO service_role;

CREATE INDEX IF NOT EXISTS admin_alerts_last_seen_idx ON public.admin_alerts (last_seen_at DESC);