CREATE OR REPLACE VIEW public.provider_directory
WITH (security_invoker = true) AS
SELECT id, user_id, full_name, provider_type, photo_url,
       consultation_fee_kobo, verification_status
FROM public.providers
WHERE verification_status IN ('verified','active');
GRANT SELECT ON public.provider_directory TO anon, authenticated;