-- 1. In-app notifications
CREATE TABLE public.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  booking_id uuid REFERENCES public.bookings(id) ON DELETE SET NULL,
  kind text NOT NULL,
  title text NOT NULL,
  body text,
  read_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_notifications_user ON public.notifications(user_id, created_at DESC);

GRANT SELECT, UPDATE ON public.notifications TO authenticated;
GRANT ALL ON public.notifications TO service_role;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own notifications" ON public.notifications
  FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY "Users mark own notifications read" ON public.notifications
  FOR UPDATE TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

-- 2. Booking lifecycle audit trail
CREATE TABLE public.booking_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  actor_user_id uuid,
  actor_role text,
  action text NOT NULL,
  from_status text,
  to_status text,
  from_payment_status text,
  to_payment_status text,
  note text,
  metadata jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_booking_events_booking ON public.booking_events(booking_id, created_at DESC);

GRANT SELECT ON public.booking_events TO authenticated;
GRANT ALL ON public.booking_events TO service_role;
ALTER TABLE public.booking_events ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Parties read own booking events" ON public.booking_events
  FOR SELECT TO authenticated USING (
    EXISTS (
      SELECT 1 FROM public.bookings b
      LEFT JOIN public.patients pa ON pa.id = b.patient_id
      LEFT JOIN public.providers pr ON pr.id = b.provider_id
      WHERE b.id = booking_events.booking_id
        AND (pa.user_id = auth.uid() OR pr.user_id = auth.uid())
    )
  );
CREATE POLICY "Admins read all booking events" ON public.booking_events
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'platform_admin'::public.app_role));

-- 3. Restrict platform_admin to a single authorised email
DELETE FROM public.user_roles ur
WHERE ur.role = 'platform_admin'::public.app_role
  AND ur.user_id NOT IN (
    SELECT id FROM auth.users WHERE lower(email) = 'enemari2023@gmail.com'
  );

CREATE OR REPLACE FUNCTION public.enforce_single_platform_admin()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email text;
BEGIN
  IF NEW.role = 'platform_admin'::public.app_role THEN
    SELECT lower(email) INTO v_email FROM auth.users WHERE id = NEW.user_id;
    IF v_email IS DISTINCT FROM 'enemari2023@gmail.com' THEN
      RAISE EXCEPTION 'Platform administrator access is restricted to the designated D-Coramed owner account.'
        USING ERRCODE = 'check_violation';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_enforce_single_platform_admin ON public.user_roles;
CREATE TRIGGER trg_enforce_single_platform_admin
  BEFORE INSERT OR UPDATE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.enforce_single_platform_admin();