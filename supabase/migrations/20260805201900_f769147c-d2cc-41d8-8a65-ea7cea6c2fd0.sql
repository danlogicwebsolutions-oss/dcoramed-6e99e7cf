REVOKE ALL ON FUNCTION public.enforce_booking_amounts() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.enforce_booking_amounts() TO service_role;