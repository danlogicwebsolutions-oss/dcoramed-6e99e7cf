
-- ================= ENUMS =================
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM (
    'patient','doctor','nurse','hospital_admin','pharmacy_admin','lab_admin','hmo_admin','platform_admin'
  );
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE public.institution_kind AS ENUM ('hospital','clinic','pharmacy','lab','hmo');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ================= INSTITUTIONS =================
CREATE TABLE IF NOT EXISTS public.institutions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  kind public.institution_kind NOT NULL,
  verification_status text NOT NULL DEFAULT 'pending',
  contact_email text,
  contact_phone text,
  address text,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.institutions TO anon, authenticated;
GRANT ALL ON public.institutions TO service_role;
ALTER TABLE public.institutions ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Institutions readable" ON public.institutions;
CREATE POLICY "Institutions readable" ON public.institutions FOR SELECT USING (true);

-- ================= PROFILES =================
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text,
  phone text,
  avatar_url text,
  institution_id uuid REFERENCES public.institutions(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Own profile read" ON public.profiles;
CREATE POLICY "Own profile read" ON public.profiles FOR SELECT TO authenticated
  USING (auth.uid() = id);
DROP POLICY IF EXISTS "Own profile update" ON public.profiles;
CREATE POLICY "Own profile update" ON public.profiles FOR UPDATE TO authenticated
  USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "Own profile insert" ON public.profiles;
CREATE POLICY "Own profile insert" ON public.profiles FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

-- ================= USER ROLES =================
CREATE TABLE IF NOT EXISTS public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Own roles read" ON public.user_roles;
CREATE POLICY "Own roles read" ON public.user_roles FOR SELECT TO authenticated
  USING (auth.uid() = user_id);

-- Security-definer role check
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role);
$$;

-- Admin-manage policy for user_roles (platform admins only)
DROP POLICY IF EXISTS "Admins manage roles" ON public.user_roles;
CREATE POLICY "Admins manage roles" ON public.user_roles FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'platform_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'platform_admin'));

-- Admin-read profiles
DROP POLICY IF EXISTS "Admins read profiles" ON public.profiles;
CREATE POLICY "Admins read profiles" ON public.profiles FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'platform_admin'));

-- ================= AUTO-CREATE PROFILE + DEFAULT ROLE =================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  requested_role text;
  role_val public.app_role;
BEGIN
  INSERT INTO public.profiles (id, full_name, phone)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', split_part(NEW.email,'@',1)),
    NEW.raw_user_meta_data->>'phone'
  )
  ON CONFLICT (id) DO NOTHING;

  requested_role := COALESCE(NEW.raw_user_meta_data->>'role', 'patient');
  BEGIN
    role_val := requested_role::public.app_role;
  EXCEPTION WHEN others THEN
    role_val := 'patient';
  END;
  -- Never allow self-assignment of platform_admin at signup
  IF role_val = 'platform_admin' THEN role_val := 'patient'; END IF;

  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, role_val)
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ================= LINK EXISTING TABLES TO auth.users =================
ALTER TABLE public.patients   ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public.providers  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_patients_user_id ON public.patients(user_id);
CREATE INDEX IF NOT EXISTS idx_providers_user_id ON public.providers(user_id);

-- Tighten patients RLS
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can insert patient" ON public.patients;
DROP POLICY IF EXISTS "Anyone can read patient" ON public.patients;
DROP POLICY IF EXISTS "Patients readable to admins/owner" ON public.patients;
DROP POLICY IF EXISTS "Patients insert own" ON public.patients;
DROP POLICY IF EXISTS "Patients update own" ON public.patients;
CREATE POLICY "Patients readable to admins/owner" ON public.patients FOR SELECT TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(),'platform_admin')
      OR public.has_role(auth.uid(),'doctor') OR public.has_role(auth.uid(),'nurse'));
CREATE POLICY "Patients insert own" ON public.patients FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Patients update own" ON public.patients FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Tighten providers RLS
ALTER TABLE public.providers ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can insert provider" ON public.providers;
DROP POLICY IF EXISTS "Anyone can read provider" ON public.providers;
DROP POLICY IF EXISTS "Anyone can update provider" ON public.providers;
DROP POLICY IF EXISTS "Providers readable" ON public.providers;
DROP POLICY IF EXISTS "Providers insert own" ON public.providers;
DROP POLICY IF EXISTS "Providers update own or admin" ON public.providers;
CREATE POLICY "Providers readable" ON public.providers FOR SELECT USING (true);
CREATE POLICY "Providers insert own" ON public.providers FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Providers update own or admin" ON public.providers FOR UPDATE TO authenticated
  USING (auth.uid() = user_id OR public.has_role(auth.uid(),'platform_admin'))
  WITH CHECK (auth.uid() = user_id OR public.has_role(auth.uid(),'platform_admin'));

-- Tighten bookings RLS
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Anyone can insert booking" ON public.bookings;
DROP POLICY IF EXISTS "Anyone can read booking" ON public.bookings;
DROP POLICY IF EXISTS "Anyone can update booking" ON public.bookings;
DROP POLICY IF EXISTS "Bookings visible to parties" ON public.bookings;
DROP POLICY IF EXISTS "Patients create own bookings" ON public.bookings;
DROP POLICY IF EXISTS "Parties update bookings" ON public.bookings;
CREATE POLICY "Bookings visible to parties" ON public.bookings FOR SELECT TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.patients p  WHERE p.id = bookings.patient_id  AND p.user_id = auth.uid())
 OR EXISTS (SELECT 1 FROM public.providers pr WHERE pr.id = bookings.provider_id AND pr.user_id = auth.uid())
 OR public.has_role(auth.uid(),'platform_admin')
  );
CREATE POLICY "Patients create own bookings" ON public.bookings FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.patients p WHERE p.id = bookings.patient_id AND p.user_id = auth.uid()));
CREATE POLICY "Parties update bookings" ON public.bookings FOR UPDATE TO authenticated
  USING (
    EXISTS (SELECT 1 FROM public.patients p  WHERE p.id = bookings.patient_id  AND p.user_id = auth.uid())
 OR EXISTS (SELECT 1 FROM public.providers pr WHERE pr.id = bookings.provider_id AND pr.user_id = auth.uid())
 OR public.has_role(auth.uid(),'platform_admin')
  );

-- Consultation logs: keep existing owner-only policies; add admin read
DROP POLICY IF EXISTS "Admins read logs" ON public.consultation_logs;
CREATE POLICY "Admins read logs" ON public.consultation_logs FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(),'platform_admin'));

-- Updated_at trigger for profiles
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;
DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
