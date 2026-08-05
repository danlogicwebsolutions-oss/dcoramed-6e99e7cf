DROP POLICY IF EXISTS ratings_public_read ON public.provider_ratings;

CREATE POLICY ratings_parties_read ON public.provider_ratings
FOR SELECT TO authenticated
USING (
  patient_user_id = auth.uid()
  OR provider_user_id = auth.uid()
  OR public.has_role(auth.uid(), 'platform_admin'::public.app_role)
);

REVOKE SELECT ON public.provider_ratings FROM anon;

CREATE OR REPLACE VIEW public.provider_rating_summary
WITH (security_invoker = off) AS
SELECT provider_user_id,
       round(avg(rating)::numeric, 2) AS average_rating,
       count(*)::int AS rating_count
FROM public.provider_ratings
GROUP BY provider_user_id;

GRANT SELECT ON public.provider_rating_summary TO anon, authenticated;