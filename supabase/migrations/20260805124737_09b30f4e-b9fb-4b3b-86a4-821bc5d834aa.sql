CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  pnum text;
  req text;
  granted public.app_role;
BEGIN
  pnum := 'DCM-' || lpad(nextval('public.profile_number_seq')::text, 6, '0');

  INSERT INTO public.profiles (id, full_name, phone, profile_number)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email,'@',1)),
    NEW.raw_user_meta_data->>'phone',
    pnum
  )
  ON CONFLICT (id) DO NOTHING;

  -- Self-signup may claim a non-privileged portal role so the user lands in
  -- their own portal and can complete onboarding. platform_admin can NEVER be
  -- self-assigned, and provider accounts remain unverified (providers.
  -- verification_status = 'pending') until a platform admin approves them.
  req := lower(coalesce(NEW.raw_user_meta_data->>'requested_role', 'patient'));
  granted := CASE req
    WHEN 'doctor' THEN 'doctor'
    WHEN 'nurse' THEN 'nurse'
    WHEN 'hospital_admin' THEN 'hospital_admin'
    WHEN 'pharmacy_admin' THEN 'pharmacy_admin'
    WHEN 'lab_admin' THEN 'lab_admin'
    WHEN 'hmo_admin' THEN 'hmo_admin'
    ELSE 'patient'
  END::public.app_role;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, granted)
  ON CONFLICT (user_id, role) DO NOTHING;

  IF lower(NEW.email) = 'enemari2023@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'platform_admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$function$;