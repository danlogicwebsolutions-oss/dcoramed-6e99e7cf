INSERT INTO public.user_roles (user_id, role)
SELECT u.id, (u.raw_user_meta_data->>'requested_role')::public.app_role
FROM auth.users u
WHERE lower(coalesce(u.raw_user_meta_data->>'requested_role','patient')) IN ('doctor','nurse','hospital_admin','pharmacy_admin','lab_admin','hmo_admin')
ON CONFLICT (user_id, role) DO NOTHING;

DELETE FROM public.user_roles ur
USING auth.users u
WHERE ur.user_id = u.id
  AND ur.role = 'patient'
  AND lower(coalesce(u.raw_user_meta_data->>'requested_role','patient')) IN ('doctor','nurse','hospital_admin','pharmacy_admin','lab_admin','hmo_admin');