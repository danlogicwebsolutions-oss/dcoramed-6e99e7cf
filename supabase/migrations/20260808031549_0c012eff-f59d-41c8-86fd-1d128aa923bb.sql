-- 1. Fix mutable search_path on email queue helpers
ALTER FUNCTION public.enqueue_email(text, jsonb) SET search_path = public, pgmq;
ALTER FUNCTION public.read_email_batch(text, integer, integer) SET search_path = public, pgmq;
ALTER FUNCTION public.delete_email(text, bigint) SET search_path = public, pgmq;
ALTER FUNCTION public.move_to_dlq(text, text, bigint, jsonb) SET search_path = public, pgmq;

-- 2. Institution access requests (pharmacy / lab / hmo must be admin-approved)
CREATE TABLE IF NOT EXISTS public.institution_access_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  requested_role public.app_role NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  organisation_name text,
  note text,
  reviewed_by uuid,
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, requested_role)
);

GRANT SELECT, INSERT, UPDATE ON public.institution_access_requests TO authenticated;
GRANT ALL ON public.institution_access_requests TO service_role;

ALTER TABLE public.institution_access_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "own requests read" ON public.institution_access_requests;
CREATE POLICY "own requests read" ON public.institution_access_requests
  FOR SELECT TO authenticated USING (user_id = auth.uid());

DROP POLICY IF EXISTS "admins manage requests" ON public.institution_access_requests;
CREATE POLICY "admins manage requests" ON public.institution_access_requests
  FOR ALL TO authenticated
  USING (public.has_role(auth.uid(), 'platform_admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'platform_admin'::public.app_role));

DROP TRIGGER IF EXISTS trg_institution_requests_updated ON public.institution_access_requests;
CREATE TRIGGER trg_institution_requests_updated
  BEFORE UPDATE ON public.institution_access_requests
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.institution_access_approved(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.institution_access_requests r
    WHERE r.user_id = _user_id AND r.requested_role = _role AND r.status = 'approved'
  );
$$;

GRANT EXECUTE ON FUNCTION public.institution_access_approved(uuid, public.app_role) TO authenticated;

-- Backfill: existing self-granted institutional accounts become pending (no platform-wide access)
INSERT INTO public.institution_access_requests (user_id, requested_role, status, note)
SELECT ur.user_id, ur.role, 'pending', 'Backfilled from self-signup; requires admin verification'
FROM public.user_roles ur
WHERE ur.role IN ('pharmacy_admin','lab_admin','hmo_admin')
ON CONFLICT (user_id, requested_role) DO NOTHING;

-- 3. Tighten platform-wide institutional RLS to require approval
DROP POLICY IF EXISTS "lab reads all orders" ON public.lab_orders;
CREATE POLICY "lab reads all orders" ON public.lab_orders
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'lab_admin'::public.app_role)
         AND public.institution_access_approved(auth.uid(), 'lab_admin'::public.app_role));

DROP POLICY IF EXISTS "lab updates assigned orders" ON public.lab_orders;
CREATE POLICY "lab updates assigned orders" ON public.lab_orders
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'lab_admin'::public.app_role)
         AND public.institution_access_approved(auth.uid(), 'lab_admin'::public.app_role)
         AND EXISTS (SELECT 1 FROM public.bookings b
                     WHERE b.id = lab_orders.booking_id AND b.patient_id = lab_orders.patient_user_id))
  WITH CHECK (public.has_role(auth.uid(), 'lab_admin'::public.app_role)
         AND public.institution_access_approved(auth.uid(), 'lab_admin'::public.app_role)
         AND EXISTS (SELECT 1 FROM public.bookings b
                     WHERE b.id = lab_orders.booking_id AND b.patient_id = lab_orders.patient_user_id));

DROP POLICY IF EXISTS "pharmacy reads all" ON public.pharmacy_orders;
CREATE POLICY "pharmacy reads all" ON public.pharmacy_orders
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'pharmacy_admin'::public.app_role)
         AND public.institution_access_approved(auth.uid(), 'pharmacy_admin'::public.app_role));

DROP POLICY IF EXISTS "pharmacy updates assigned orders" ON public.pharmacy_orders;
CREATE POLICY "pharmacy updates assigned orders" ON public.pharmacy_orders
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'pharmacy_admin'::public.app_role)
         AND public.institution_access_approved(auth.uid(), 'pharmacy_admin'::public.app_role)
         AND EXISTS (SELECT 1 FROM public.prescriptions p
                     WHERE p.id = pharmacy_orders.prescription_id
                       AND p.patient_user_id = pharmacy_orders.patient_user_id))
  WITH CHECK (public.has_role(auth.uid(), 'pharmacy_admin'::public.app_role)
         AND public.institution_access_approved(auth.uid(), 'pharmacy_admin'::public.app_role)
         AND EXISTS (SELECT 1 FROM public.prescriptions p
                     WHERE p.id = pharmacy_orders.prescription_id
                       AND p.patient_user_id = pharmacy_orders.patient_user_id));

DROP POLICY IF EXISTS "pharmacy reads routed scripts" ON public.prescriptions;
CREATE POLICY "pharmacy reads routed scripts" ON public.prescriptions
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'pharmacy_admin'::public.app_role)
         AND public.institution_access_approved(auth.uid(), 'pharmacy_admin'::public.app_role)
         AND EXISTS (SELECT 1 FROM public.pharmacy_orders po WHERE po.prescription_id = prescriptions.id));

DROP POLICY IF EXISTS "hmo admin reads all" ON public.hmo_claims;
CREATE POLICY "hmo admin reads all" ON public.hmo_claims
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'hmo_admin'::public.app_role)
         AND public.institution_access_approved(auth.uid(), 'hmo_admin'::public.app_role));

DROP POLICY IF EXISTS "hmo admin updates assigned claims" ON public.hmo_claims;
CREATE POLICY "hmo admin updates assigned claims" ON public.hmo_claims
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'hmo_admin'::public.app_role)
         AND public.institution_access_approved(auth.uid(), 'hmo_admin'::public.app_role)
         AND EXISTS (SELECT 1 FROM public.bookings b JOIN public.patients pt ON pt.id = b.patient_id
                     WHERE b.id = hmo_claims.booking_id AND pt.user_id = hmo_claims.patient_user_id))
  WITH CHECK (public.has_role(auth.uid(), 'hmo_admin'::public.app_role)
         AND public.institution_access_approved(auth.uid(), 'hmo_admin'::public.app_role)
         AND EXISTS (SELECT 1 FROM public.bookings b JOIN public.patients pt ON pt.id = b.patient_id
                     WHERE b.id = hmo_claims.booking_id AND pt.user_id = hmo_claims.patient_user_id));

-- 4. Signup no longer self-grants institutional roles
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
  institutional public.app_role;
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

  req := lower(coalesce(NEW.raw_user_meta_data->>'requested_role', 'patient'));

  -- Institutional portals (pharmacy / lab / HMO) are NEVER self-granted.
  -- They are recorded as a pending request for platform admin verification,
  -- and the account starts with the non-privileged patient role.
  institutional := CASE req
    WHEN 'pharmacy_admin' THEN 'pharmacy_admin'
    WHEN 'lab_admin' THEN 'lab_admin'
    WHEN 'hmo_admin' THEN 'hmo_admin'
    ELSE NULL
  END::public.app_role;

  IF institutional IS NOT NULL THEN
    INSERT INTO public.institution_access_requests (user_id, requested_role, status, organisation_name)
    VALUES (NEW.id, institutional, 'pending', NEW.raw_user_meta_data->>'full_name')
    ON CONFLICT (user_id, requested_role) DO NOTHING;
    granted := 'patient'::public.app_role;
  ELSE
    granted := CASE req
      WHEN 'doctor' THEN 'doctor'
      WHEN 'nurse' THEN 'nurse'
      WHEN 'hospital_admin' THEN 'hospital_admin'
      ELSE 'patient'
    END::public.app_role;
  END IF;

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

-- 5. Providers: payout identity cannot be self-declared at INSERT time
CREATE OR REPLACE FUNCTION public.providers_sanitize_insert()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  jwt_role text := coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role', '');
BEGIN
  IF jwt_role = 'service_role' THEN
    RETURN NEW;
  END IF;
  IF auth.uid() IS NOT NULL AND public.has_role(auth.uid(), 'platform_admin'::public.app_role) THEN
    RETURN NEW;
  END IF;
  -- A payout code must be produced by the server-side, NUBAN-verified flow.
  NEW.paystack_subaccount_code := NULL;
  NEW.verification_status := 'pending';
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_providers_sanitize_insert ON public.providers;
CREATE TRIGGER trg_providers_sanitize_insert
  BEFORE INSERT ON public.providers
  FOR EACH ROW EXECUTE FUNCTION public.providers_sanitize_insert();