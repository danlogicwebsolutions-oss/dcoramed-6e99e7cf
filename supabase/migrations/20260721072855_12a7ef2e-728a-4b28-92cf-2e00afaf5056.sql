
-- 1. profile_number sequence + column
CREATE SEQUENCE IF NOT EXISTS public.profile_number_seq START 1000;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS profile_number text UNIQUE;

-- Backfill existing profiles
UPDATE public.profiles
SET profile_number = 'DCM-' || lpad(nextval('public.profile_number_seq')::text, 6, '0')
WHERE profile_number IS NULL;

-- 2. provider consultation fee
ALTER TABLE public.providers
  ADD COLUMN IF NOT EXISTS consultation_fee_kobo integer NOT NULL DEFAULT 1500000;

-- 3. Update handle_new_user to assign profile_number and super admin
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  requested_role text;
  role_val public.app_role;
  pnum text;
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

  requested_role := COALESCE(NEW.raw_user_meta_data->>'role', 'patient');
  BEGIN
    role_val := requested_role::public.app_role;
  EXCEPTION WHEN others THEN
    role_val := 'patient';
  END;
  IF role_val = 'platform_admin' THEN role_val := 'patient'; END IF;

  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, role_val)
  ON CONFLICT (user_id, role) DO NOTHING;

  -- Bootstrap super admin by email
  IF lower(NEW.email) = 'enemari2023@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'platform_admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$$;

-- Ensure trigger exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- If super admin account already exists, grant now
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'platform_admin'::public.app_role
FROM auth.users
WHERE lower(email) = 'enemari2023@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;

-- 4. Drop permissive demo policies (security findings)
DROP POLICY IF EXISTS "bookings insertable" ON public.bookings;
DROP POLICY IF EXISTS "bookings readable (demo)" ON public.bookings;
DROP POLICY IF EXISTS "bookings updatable (demo)" ON public.bookings;
DROP POLICY IF EXISTS "patients insertable" ON public.patients;
DROP POLICY IF EXISTS "patients self-service (demo)" ON public.patients;
