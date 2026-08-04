DROP POLICY IF EXISTS "Signed-in users read blackouts" ON public.provider_blackouts;

CREATE POLICY "Platform admin reads blackouts"
ON public.provider_blackouts
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'platform_admin'::public.app_role));

-- Patients need only the busy windows of the provider they are booking.
CREATE OR REPLACE FUNCTION public.provider_busy_windows(_provider_id uuid)
RETURNS TABLE(starts_at timestamptz, ends_at timestamptz)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT b.starts_at, b.ends_at
  FROM public.provider_blackouts b
  WHERE b.provider_id = _provider_id
    AND b.ends_at >= now() - interval '1 day';
$$;

REVOKE ALL ON FUNCTION public.provider_busy_windows(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.provider_busy_windows(uuid) TO authenticated;