UPDATE public.bookings b
SET status = 'scheduled'
WHERE b.status = 'pending_payment'
  AND lower(b.payment_status) IN ('paid','successful');

UPDATE public.bookings b
SET status = 'completed'
WHERE lower(b.payment_status) IN ('paid','successful')
  AND b.status IN ('scheduled','in_progress')
  AND b.scheduled_at IS NOT NULL
  AND b.scheduled_at + make_interval(mins => COALESCE(b.duration_minutes, 30)) < now();