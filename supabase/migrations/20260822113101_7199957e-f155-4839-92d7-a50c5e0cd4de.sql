
DROP POLICY IF EXISTS "Authenticated users can view profile photos" ON storage.objects;

CREATE OR REPLACE FUNCTION private.is_public_provider_avatar(_name text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.providers p
    WHERE p.user_id::text = (storage.foldername(_name))[1]
      AND p.is_active
      AND lower(coalesce(p.verification_status,'')) IN ('active','verified','approved')
  );
$$;

REVOKE ALL ON FUNCTION private.is_public_provider_avatar(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION private.is_public_provider_avatar(text) TO authenticated, anon;

CREATE POLICY "Verified provider photos are readable"
ON storage.objects FOR SELECT
TO authenticated, anon
USING (bucket_id = 'avatars' AND private.is_public_provider_avatar(name));
