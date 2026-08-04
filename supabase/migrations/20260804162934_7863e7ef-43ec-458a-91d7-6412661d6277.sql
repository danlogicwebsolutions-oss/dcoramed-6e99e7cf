CREATE TABLE public.email_preferences (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  booking_updates boolean NOT NULL DEFAULT true,
  appointment_reminders boolean NOT NULL DEFAULT true,
  clinical_updates boolean NOT NULL DEFAULT true,
  account_security boolean NOT NULL DEFAULT true,
  platform_announcements boolean NOT NULL DEFAULT false,
  policy_version text NOT NULL DEFAULT 'v1',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE ON public.email_preferences TO authenticated;
GRANT ALL ON public.email_preferences TO service_role;
ALTER TABLE public.email_preferences ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own prefs select" ON public.email_preferences
  FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'platform_admin'::public.app_role));
CREATE POLICY "own prefs insert" ON public.email_preferences
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());
CREATE POLICY "own prefs update" ON public.email_preferences
  FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

CREATE TRIGGER trg_email_prefs_updated
  BEFORE UPDATE ON public.email_preferences
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.email_preference_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  action text NOT NULL,
  before_data jsonb,
  after_data jsonb NOT NULL,
  policy_version text NOT NULL DEFAULT 'v1',
  source_hint text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_email_pref_events_user ON public.email_preference_events (user_id, created_at DESC);

GRANT SELECT, INSERT ON public.email_preference_events TO authenticated;
GRANT ALL ON public.email_preference_events TO service_role;
ALTER TABLE public.email_preference_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own pref events select" ON public.email_preference_events
  FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'platform_admin'::public.app_role));
CREATE POLICY "own pref events insert" ON public.email_preference_events
  FOR INSERT TO authenticated WITH CHECK (user_id = auth.uid());