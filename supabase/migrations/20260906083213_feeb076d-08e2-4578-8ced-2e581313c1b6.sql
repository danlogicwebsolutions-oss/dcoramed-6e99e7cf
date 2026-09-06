DROP FUNCTION IF EXISTS public.list_provider_directory();

CREATE OR REPLACE FUNCTION public.list_provider_directory()
RETURNS TABLE(
  id uuid,
  user_id uuid,
  full_name text,
  provider_type text,
  account_role text,
  verification_status text,
  consultation_fee_kobo integer,
  photo_url text,
  specialty text,
  availability_set boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT p.id,
         p.user_id,
         p.full_name,
         p.provider_type,
         COALESCE((
           SELECT ur.role::text
           FROM public.user_roles ur
           WHERE ur.user_id = p.user_id AND ur.role <> 'patient'::public.app_role
           LIMIT 1
         ), CASE WHEN p.provider_type = 'hospital_facility' THEN 'hospital_admin' ELSE 'doctor' END),
         p.verification_status,
         p.consultation_fee_kobo,
         p.photo_url,
         p.specialty,
         EXISTS (
           SELECT 1 FROM public.provider_availability a
           WHERE a.provider_id = p.id AND a.active
         )
  FROM public.providers p
  WHERE p.is_active
    AND lower(p.verification_status) IN ('active', 'verified', 'approved');
$function$;

REVOKE ALL ON FUNCTION public.list_provider_directory() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.list_provider_directory() TO authenticated, service_role;