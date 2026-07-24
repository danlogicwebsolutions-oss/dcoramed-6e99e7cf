
-- 1) handle_new_user: force patient role on self-signup; ignore requested clinical/admin roles
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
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

  -- Self-signup ALWAYS gets 'patient'. Clinical and admin roles must be granted
  -- by a platform_admin after credential verification.
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'patient'::public.app_role)
  ON CONFLICT (user_id, role) DO NOTHING;

  -- Bootstrap super admin by email
  IF lower(NEW.email) = 'enemari2023@gmail.com' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'platform_admin')
    ON CONFLICT (user_id, role) DO NOTHING;
  END IF;

  RETURN NEW;
END;
$function$;

-- 2) Patients SELECT: replace blanket doctor/nurse read with relationship-scoped read
DROP POLICY IF EXISTS "Patients readable to admins/owner" ON public.patients;

CREATE POLICY "Patients readable to owner or admin"
ON public.patients
FOR SELECT
TO authenticated
USING (
  auth.uid() = user_id
  OR public.has_role(auth.uid(), 'platform_admin'::public.app_role)
);

CREATE POLICY "Providers read patients with care relationship"
ON public.patients
FOR SELECT
TO authenticated
USING (
  (public.has_role(auth.uid(), 'doctor'::public.app_role)
   OR public.has_role(auth.uid(), 'nurse'::public.app_role))
  AND (
    EXISTS (
      SELECT 1 FROM public.bookings b
      JOIN public.providers pr ON pr.id = b.provider_id
      WHERE b.patient_id = patients.id AND pr.user_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1 FROM public.ehr_records e
      JOIN public.providers pr ON pr.id = e.provider_id
      WHERE e.patient_id = patients.id AND pr.user_id = auth.uid()
    )
  )
);

-- 3) Prescriptions: pharmacy_admin sees only scripts routed to a pharmacy order
DROP POLICY IF EXISTS "pharmacy reads active scripts" ON public.prescriptions;

CREATE POLICY "pharmacy reads routed scripts"
ON public.prescriptions
FOR SELECT
TO authenticated
USING (
  public.has_role(auth.uid(), 'pharmacy_admin'::public.app_role)
  AND EXISTS (
    SELECT 1 FROM public.pharmacy_orders po
    WHERE po.prescription_id = prescriptions.id
  )
);

-- 4) Set fixed search_path on remaining SECURITY DEFINER functions
ALTER FUNCTION public.move_to_dlq(text, text, bigint, jsonb) SET search_path = public;
ALTER FUNCTION public.enqueue_email(text, jsonb) SET search_path = public;
ALTER FUNCTION public.read_email_batch(text, integer, integer) SET search_path = public;
ALTER FUNCTION public.delete_email(text, bigint) SET search_path = public;
ALTER FUNCTION public.set_updated_at() SET search_path = public;

-- 5) Revoke execute on internal-only SECURITY DEFINER helpers so anon/authenticated
--    cannot invoke queue/dispatch/audit helpers directly via PostgREST RPC.
REVOKE ALL ON FUNCTION public.move_to_dlq(text, text, bigint, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.enqueue_email(text, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.read_email_batch(text, integer, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.delete_email(text, bigint) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.email_queue_dispatch() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.email_queue_wake() FROM PUBLIC, anon, authenticated;
