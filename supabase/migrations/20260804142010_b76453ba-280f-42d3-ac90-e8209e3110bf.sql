
-- 1. Admin read access to consult chat
CREATE POLICY "Platform admins read consult msgs"
ON public.consult_messages FOR SELECT TO authenticated
USING (EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role = 'platform_admin'::public.app_role));

-- 2. Consult attachments
CREATE TABLE public.consult_attachments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  uploader_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  uploader_role text NOT NULL DEFAULT 'patient',
  file_path text NOT NULL,
  file_name text NOT NULL,
  content_type text,
  size_bytes integer,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.consult_attachments TO authenticated;
GRANT ALL ON public.consult_attachments TO service_role;
ALTER TABLE public.consult_attachments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Booking parties read attachments"
ON public.consult_attachments FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.bookings b
    LEFT JOIN public.patients pt ON pt.id = b.patient_id
    LEFT JOIN public.providers pv ON pv.id = b.provider_id
    WHERE b.id = consult_attachments.booking_id
      AND (pt.user_id = auth.uid() OR pv.user_id = auth.uid())
  )
  OR EXISTS (SELECT 1 FROM public.user_roles ur WHERE ur.user_id = auth.uid() AND ur.role = 'platform_admin'::public.app_role)
);

CREATE POLICY "Booking parties add attachments"
ON public.consult_attachments FOR INSERT TO authenticated
WITH CHECK (
  uploader_user_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.bookings b
    LEFT JOIN public.patients pt ON pt.id = b.patient_id
    LEFT JOIN public.providers pv ON pv.id = b.provider_id
    WHERE b.id = consult_attachments.booking_id
      AND (pt.user_id = auth.uid() OR pv.user_id = auth.uid())
  )
);

CREATE INDEX idx_consult_attachments_booking ON public.consult_attachments(booking_id);

-- 3. Storage access for consult files (bucket created separately), paths are <booking_id>/<file>
CREATE OR REPLACE FUNCTION public.is_booking_party(_booking_id uuid, _user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.bookings b
    LEFT JOIN public.patients pt ON pt.id = b.patient_id
    LEFT JOIN public.providers pv ON pv.id = b.provider_id
    WHERE b.id = _booking_id AND (pt.user_id = _user_id OR pv.user_id = _user_id)
  ) OR EXISTS (
    SELECT 1 FROM public.user_roles ur WHERE ur.user_id = _user_id AND ur.role = 'platform_admin'::public.app_role
  );
$$;
REVOKE ALL ON FUNCTION public.is_booking_party(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_booking_party(uuid, uuid) TO authenticated, service_role;

-- 4. Doctor blackout dates / unavailable slots
CREATE TABLE public.provider_blackouts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id uuid NOT NULL REFERENCES public.providers(id) ON DELETE CASCADE,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.provider_blackouts TO authenticated;
GRANT ALL ON public.provider_blackouts TO service_role;
ALTER TABLE public.provider_blackouts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Signed-in users read blackouts"
ON public.provider_blackouts FOR SELECT TO authenticated USING (true);

CREATE POLICY "Provider owner manages blackouts"
ON public.provider_blackouts FOR ALL TO authenticated
USING (provider_id IN (SELECT id FROM public.providers WHERE user_id = auth.uid()))
WITH CHECK (provider_id IN (SELECT id FROM public.providers WHERE user_id = auth.uid()));

CREATE INDEX idx_provider_blackouts_provider ON public.provider_blackouts(provider_id, starts_at);

CREATE TRIGGER trg_blackouts_updated BEFORE UPDATE ON public.provider_blackouts
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.validate_blackout_range()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.ends_at <= NEW.starts_at THEN
    RAISE EXCEPTION 'Blackout end must be after start';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER trg_validate_blackout BEFORE INSERT OR UPDATE ON public.provider_blackouts
FOR EACH ROW EXECUTE FUNCTION public.validate_blackout_range();

-- 5. Reminder tracking on bookings
ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS reminder_24h_sent_at timestamptz,
  ADD COLUMN IF NOT EXISTS reminder_1h_sent_at timestamptz;
