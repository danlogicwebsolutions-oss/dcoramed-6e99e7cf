
-- 1. Avatars: restrict read to owner (folder name = auth.uid())
DROP POLICY IF EXISTS "Read avatars authenticated" ON storage.objects;
CREATE POLICY "Owners read avatars"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'avatars' AND (auth.uid())::text = (storage.foldername(name))[1]);

-- 2. Institutions: restrict contact reads to platform admins
DROP POLICY IF EXISTS "Institutions readable by authenticated" ON public.institutions;
CREATE POLICY "Institutions readable by admin"
ON public.institutions FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'platform_admin'::public.app_role));

-- 3. System settings: restrict read to platform admins
DROP POLICY IF EXISTS "settings readable by authenticated" ON public.system_settings;
CREATE POLICY "settings readable by admin"
ON public.system_settings FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'platform_admin'::public.app_role));

-- 4. Lab admin updates must relate to a real booking with matching parties
DROP POLICY IF EXISTS "lab updates orders" ON public.lab_orders;
CREATE POLICY "lab updates assigned orders"
ON public.lab_orders FOR UPDATE TO authenticated
USING (
  public.has_role(auth.uid(), 'lab_admin'::public.app_role)
  AND EXISTS (
    SELECT 1 FROM public.bookings b
    WHERE b.id = lab_orders.booking_id
      AND b.patient_id = lab_orders.patient_user_id
  )
)
WITH CHECK (
  public.has_role(auth.uid(), 'lab_admin'::public.app_role)
  AND EXISTS (
    SELECT 1 FROM public.bookings b
    WHERE b.id = lab_orders.booking_id
      AND b.patient_id = lab_orders.patient_user_id
  )
);

-- 5. Pharmacy admin updates must relate to a real prescription
DROP POLICY IF EXISTS "pharmacy updates all" ON public.pharmacy_orders;
CREATE POLICY "pharmacy updates assigned orders"
ON public.pharmacy_orders FOR UPDATE TO authenticated
USING (
  public.has_role(auth.uid(), 'pharmacy_admin'::public.app_role)
  AND EXISTS (
    SELECT 1 FROM public.prescriptions p
    WHERE p.id = pharmacy_orders.prescription_id
      AND p.patient_user_id = pharmacy_orders.patient_user_id
  )
)
WITH CHECK (
  public.has_role(auth.uid(), 'pharmacy_admin'::public.app_role)
  AND EXISTS (
    SELECT 1 FROM public.prescriptions p
    WHERE p.id = pharmacy_orders.prescription_id
      AND p.patient_user_id = pharmacy_orders.patient_user_id
  )
);

-- 6. HMO admin updates must relate to a real booking with matching patient
DROP POLICY IF EXISTS "hmo admin updates" ON public.hmo_claims;
CREATE POLICY "hmo admin updates assigned claims"
ON public.hmo_claims FOR UPDATE TO authenticated
USING (
  public.has_role(auth.uid(), 'hmo_admin'::public.app_role)
  AND EXISTS (
    SELECT 1 FROM public.bookings b
    JOIN public.patients pt ON pt.id = b.patient_id
    WHERE b.id = hmo_claims.booking_id
      AND pt.user_id = hmo_claims.patient_user_id
  )
)
WITH CHECK (
  public.has_role(auth.uid(), 'hmo_admin'::public.app_role)
  AND EXISTS (
    SELECT 1 FROM public.bookings b
    JOIN public.patients pt ON pt.id = b.patient_id
    WHERE b.id = hmo_claims.booking_id
      AND pt.user_id = hmo_claims.patient_user_id
  )
);

-- 7. Server-side controlled-substance guard on prescriptions
CREATE OR REPLACE FUNCTION public.block_controlled_prescriptions()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  med text := lower(coalesce(NEW.medication, ''));
BEGIN
  IF med ~ '(tramadol|codeine|morphine|oxycodone|hydrocodone|fentanyl|pethidine|meperidine|diazepam|alprazolam|lorazepam|clonazepam|midazolam|ketamine|pentazocine|methadone|buprenorphine|amphetamine|methylphenidate|barbiturate|phenobarbital)'
  THEN
    RAISE EXCEPTION 'Controlled/narcotic medications cannot be prescribed via telemedicine (MDCN rule). Refer patient to an in-person visit.'
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.block_controlled_prescriptions() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_block_controlled_rx ON public.prescriptions;
CREATE TRIGGER trg_block_controlled_rx
BEFORE INSERT OR UPDATE OF medication ON public.prescriptions
FOR EACH ROW EXECUTE FUNCTION public.block_controlled_prescriptions();

-- 8. HMO claim amounts must match the linked booking's session fee
CREATE OR REPLACE FUNCTION public.enforce_hmo_claim_amount()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  fee_kobo integer;
BEGIN
  IF NEW.booking_id IS NOT NULL THEN
    SELECT session_fee_kobo INTO fee_kobo
    FROM public.bookings WHERE id = NEW.booking_id;
    IF fee_kobo IS NULL THEN
      RAISE EXCEPTION 'Booking not found for HMO claim';
    END IF;
    -- Force amount_ngn to the authoritative booking fee (kobo -> naira)
    NEW.amount_ngn := round(fee_kobo::numeric / 100.0, 2);
  END IF;
  RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.enforce_hmo_claim_amount() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_enforce_hmo_claim_amount ON public.hmo_claims;
CREATE TRIGGER trg_enforce_hmo_claim_amount
BEFORE INSERT OR UPDATE OF amount_ngn, booking_id ON public.hmo_claims
FOR EACH ROW EXECUTE FUNCTION public.enforce_hmo_claim_amount();
