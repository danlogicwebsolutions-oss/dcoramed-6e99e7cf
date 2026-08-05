DROP VIEW IF EXISTS public.provider_directory;

CREATE OR REPLACE FUNCTION public.list_provider_directory()
RETURNS TABLE (
  id uuid,
  user_id uuid,
  full_name text,
  provider_type text,
  verification_status text,
  consultation_fee_kobo integer,
  photo_url text,
  specialty text,
  availability_set boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.id, p.user_id, p.full_name, p.provider_type, p.verification_status,
         p.consultation_fee_kobo, p.photo_url, p.specialty, true
  FROM public.providers p
  WHERE p.is_active
    AND lower(p.verification_status) IN ('active', 'verified', 'approved')
    AND EXISTS (
      SELECT 1 FROM public.provider_availability a
      WHERE a.provider_id = p.id AND a.active
    );
$$;

REVOKE ALL ON FUNCTION public.list_provider_directory() FROM public;
GRANT EXECUTE ON FUNCTION public.list_provider_directory() TO anon, authenticated, service_role;