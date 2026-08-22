
DROP POLICY IF EXISTS "Verified provider photos are readable" ON storage.objects;
REVOKE ALL ON FUNCTION private.is_public_provider_avatar(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.is_public_provider_avatar(text) TO authenticated, service_role;

CREATE POLICY "Verified provider photos are readable"
ON storage.objects FOR SELECT
TO authenticated
USING (bucket_id = 'avatars' AND private.is_public_provider_avatar(name));
