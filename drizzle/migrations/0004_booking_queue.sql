ALTER TABLE public.bookings
  ADD COLUMN IF NOT EXISTS consultation_mode text NOT NULL DEFAULT 'online' CHECK (consultation_mode IN ('physical','online')),
  ADD COLUMN IF NOT EXISTS queue_date date,
  ADD COLUMN IF NOT EXISTS queue_seq integer,
  ADD COLUMN IF NOT EXISTS queue_number text,
  ADD COLUMN IF NOT EXISTS called_at timestamptz;

CREATE INDEX IF NOT EXISTS bookings_queue_idx ON public.bookings(provider_id, queue_date, queue_seq);

CREATE OR REPLACE FUNCTION public.assign_booking_queue()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _d date; _n integer;
BEGIN
  _d := (COALESCE(NEW.scheduled_at, now()) AT TIME ZONE 'Africa/Lagos')::date;
  PERFORM pg_advisory_xact_lock(hashtext(NEW.provider_id::text || _d::text));
  SELECT COALESCE(max(queue_seq), 0) + 1 INTO _n FROM public.bookings WHERE provider_id = NEW.provider_id AND queue_date = _d;
  NEW.queue_date := _d;
  NEW.queue_seq := _n;
  NEW.queue_number := 'VIC-Q-' || lpad(_n::text, 3, '0');
  NEW.called_at := NULL;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.assign_booking_queue() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER trg_assign_booking_queue BEFORE INSERT ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.assign_booking_queue();

CREATE OR REPLACE FUNCTION public.protect_booking_queue()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;
  IF NEW.queue_seq IS DISTINCT FROM OLD.queue_seq OR NEW.queue_number IS DISTINCT FROM OLD.queue_number OR NEW.queue_date IS DISTINCT FROM OLD.queue_date THEN
    RAISE EXCEPTION 'Queue numbers cannot be changed';
  END IF;
  IF NEW.called_at IS DISTINCT FROM OLD.called_at AND NOT public.provider_owns_booking(NEW.id, auth.uid()) THEN
    RAISE EXCEPTION 'Only the doctor can call a patient';
  END IF;
  RETURN NEW;
END $$;
REVOKE ALL ON FUNCTION public.protect_booking_queue() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER trg_protect_booking_queue BEFORE UPDATE ON public.bookings
  FOR EACH ROW EXECUTE FUNCTION public.protect_booking_queue();

CREATE OR REPLACE FUNCTION public.booking_queue_status(_booking_id uuid)
RETURNS TABLE(queue_number text, queue_seq integer, now_serving text, ahead integer, est_wait_minutes integer, called boolean)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE b public.bookings%ROWTYPE; _serving integer;
BEGIN
  SELECT * INTO b FROM public.bookings WHERE id = _booking_id;
  IF NOT FOUND THEN RETURN; END IF;
  IF NOT (public.patient_belongs_to_user(b.patient_id, auth.uid()) OR public.provider_owns_booking(b.id, auth.uid()) OR public.has_role(auth.uid(), 'platform_admin')) THEN
    RETURN;
  END IF;
  SELECT max(x.queue_seq) INTO _serving FROM public.bookings x
    WHERE x.provider_id = b.provider_id AND x.queue_date = b.queue_date AND x.called_at IS NOT NULL;
  RETURN QUERY SELECT b.queue_number, b.queue_seq,
    CASE WHEN _serving IS NULL THEN NULL ELSE 'VIC-Q-' || lpad(_serving::text, 3, '0') END,
    (SELECT count(*)::int FROM public.bookings x WHERE x.provider_id = b.provider_id AND x.queue_date = b.queue_date
       AND x.called_at IS NULL AND x.queue_seq < b.queue_seq AND x.status NOT IN ('cancelled','completed')),
    GREATEST(0, (SELECT count(*)::int FROM public.bookings x WHERE x.provider_id = b.provider_id AND x.queue_date = b.queue_date
       AND x.called_at IS NULL AND x.queue_seq < b.queue_seq AND x.status NOT IN ('cancelled','completed')) * COALESCE(b.duration_minutes, 15)),
    b.called_at IS NOT NULL;
END $$;
REVOKE ALL ON FUNCTION public.booking_queue_status(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.booking_queue_status(uuid) TO authenticated;