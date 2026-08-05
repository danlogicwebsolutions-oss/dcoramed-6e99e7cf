DROP VIEW IF EXISTS public.provider_directory;

CREATE VIEW public.provider_directory AS
SELECT
  p.id,
  p.user_id,
  p.full_name,
  p.provider_type,
  p.verification_status,
  p.consultation_fee_kobo,
  p.photo_url,
  p.specialty,
  EXISTS (
    SELECT 1 FROM public.provider_availability a
    WHERE a.provider_id = p.id AND a.active
  ) AS availability_set
FROM public.providers p
WHERE p.is_active
  AND lower(p.verification_status) IN ('active', 'verified', 'approved')
  AND EXISTS (
    SELECT 1 FROM public.provider_availability a
    WHERE a.provider_id = p.id AND a.active
  );

GRANT SELECT ON public.provider_directory TO anon, authenticated;
GRANT SELECT ON public.provider_directory TO service_role;