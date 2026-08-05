
CREATE OR REPLACE FUNCTION public.is_consult_file_party(_object_name text, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.bookings b
    LEFT JOIN public.patients pt ON pt.id = b.patient_id
    LEFT JOIN public.providers pv ON pv.id = b.provider_id
    WHERE (b.id)::text = split_part(_object_name, '/', 1)
      AND (pt.user_id = _user_id OR pv.user_id = _user_id)
  );
$$;

CREATE OR REPLACE FUNCTION public.is_lab_result_party(_object_name text, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.lab_orders lo
    WHERE (lo.id)::text = split_part(_object_name, '/', 1)
      AND (lo.patient_user_id = _user_id OR lo.provider_user_id = _user_id)
  );
$$;

REVOKE ALL ON FUNCTION public.is_consult_file_party(text, uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.is_lab_result_party(text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_consult_file_party(text, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.is_lab_result_party(text, uuid) TO authenticated, service_role;

DROP POLICY IF EXISTS "Consult parties upload consult files" ON storage.objects;
DROP POLICY IF EXISTS "Consult parties read consult files" ON storage.objects;
DROP POLICY IF EXISTS "Parties read lab results" ON storage.objects;

CREATE POLICY "Consult parties upload consult files" ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'consult-files' AND public.is_consult_file_party(name, auth.uid()));

CREATE POLICY "Consult parties read consult files" ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'consult-files'
  AND (public.has_role(auth.uid(), 'platform_admin'::public.app_role) OR public.is_consult_file_party(name, auth.uid()))
);

CREATE POLICY "Parties read lab results" ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'lab-results'
  AND (
    public.has_role(auth.uid(), 'lab_admin'::public.app_role)
    OR public.has_role(auth.uid(), 'platform_admin'::public.app_role)
    OR public.is_lab_result_party(name, auth.uid())
  )
);
