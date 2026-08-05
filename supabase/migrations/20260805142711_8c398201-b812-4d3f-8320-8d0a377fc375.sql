ALTER TABLE public.providers ADD COLUMN IF NOT EXISTS specialty text;

DROP VIEW IF EXISTS public.provider_directory;
CREATE VIEW public.provider_directory
WITH (security_invoker = true) AS
SELECT
  p.id,
  p.user_id,
  p.full_name,
  p.provider_type,
  p.verification_status,
  p.consultation_fee_kobo,
  p.photo_url,
  p.specialty
FROM public.providers p;

GRANT SELECT ON public.provider_directory TO authenticated, anon;

DROP POLICY IF EXISTS "Authenticated users can view profile photos" ON storage.objects;
CREATE POLICY "Authenticated users can view profile photos"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'avatars');
