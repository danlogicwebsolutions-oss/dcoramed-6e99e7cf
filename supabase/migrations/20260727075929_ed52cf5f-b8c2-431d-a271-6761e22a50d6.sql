
-- system_settings: restrict read to authenticated
DROP POLICY IF EXISTS "settings readable by all" ON public.system_settings;
CREATE POLICY "settings readable by authenticated" ON public.system_settings
  FOR SELECT TO authenticated USING (true);

-- institutions: restrict read to authenticated
DROP POLICY IF EXISTS "Institutions readable" ON public.institutions;
CREATE POLICY "Institutions readable by authenticated" ON public.institutions
  FOR SELECT TO authenticated USING (true);

-- avatars bucket: authenticated read only
DROP POLICY IF EXISTS "Demo read avatars" ON storage.objects;
DROP POLICY IF EXISTS "Read avatars" ON storage.objects;
CREATE POLICY "Read avatars authenticated" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'avatars');

-- prescriptions UPDATE: require doctor/nurse role AND active booking relationship
DROP POLICY IF EXISTS "provider updates own scripts" ON public.prescriptions;
CREATE POLICY "provider updates own scripts" ON public.prescriptions
  FOR UPDATE TO authenticated
  USING (
    provider_user_id = auth.uid()
    AND (has_role(auth.uid(), 'doctor'::app_role) OR has_role(auth.uid(), 'nurse'::app_role))
    AND EXISTS (
      SELECT 1 FROM bookings b
      JOIN providers pr ON pr.id = b.provider_id
      JOIN patients pt ON pt.id = b.patient_id
      WHERE pr.user_id = auth.uid()
        AND pt.user_id = prescriptions.patient_user_id
    )
  )
  WITH CHECK (
    provider_user_id = auth.uid()
    AND (has_role(auth.uid(), 'doctor'::app_role) OR has_role(auth.uid(), 'nurse'::app_role))
    AND EXISTS (
      SELECT 1 FROM bookings b
      JOIN providers pr ON pr.id = b.provider_id
      JOIN patients pt ON pt.id = b.patient_id
      WHERE pr.user_id = auth.uid()
        AND pt.user_id = prescriptions.patient_user_id
    )
  );

-- lab_orders UPDATE: same tightening
DROP POLICY IF EXISTS "provider updates own labs" ON public.lab_orders;
CREATE POLICY "provider updates own labs" ON public.lab_orders
  FOR UPDATE TO authenticated
  USING (
    provider_user_id = auth.uid()
    AND (has_role(auth.uid(), 'doctor'::app_role) OR has_role(auth.uid(), 'nurse'::app_role))
    AND EXISTS (
      SELECT 1 FROM bookings b
      JOIN providers pr ON pr.id = b.provider_id
      JOIN patients pt ON pt.id = b.patient_id
      WHERE pr.user_id = auth.uid()
        AND pt.user_id = lab_orders.patient_user_id
    )
  )
  WITH CHECK (
    provider_user_id = auth.uid()
    AND (has_role(auth.uid(), 'doctor'::app_role) OR has_role(auth.uid(), 'nurse'::app_role))
    AND EXISTS (
      SELECT 1 FROM bookings b
      JOIN providers pr ON pr.id = b.provider_id
      JOIN patients pt ON pt.id = b.patient_id
      WHERE pr.user_id = auth.uid()
        AND pt.user_id = lab_orders.patient_user_id
    )
  );

-- consultation_logs UPDATE: same tightening
DROP POLICY IF EXISTS "Only assigned providers can update clinical logs" ON public.consultation_logs;
CREATE POLICY "Only assigned providers can update clinical logs" ON public.consultation_logs
  FOR UPDATE TO authenticated
  USING (
    auth.uid() = provider_id
    AND (has_role(auth.uid(), 'doctor'::app_role) OR has_role(auth.uid(), 'nurse'::app_role))
    AND EXISTS (
      SELECT 1 FROM bookings b
      JOIN providers pr ON pr.id = b.provider_id
      JOIN patients pt ON pt.id = b.patient_id
      WHERE b.id = consultation_logs.booking_id
        AND pr.user_id = auth.uid()
        AND pt.user_id = consultation_logs.patient_id
    )
  )
  WITH CHECK (
    auth.uid() = provider_id
    AND (has_role(auth.uid(), 'doctor'::app_role) OR has_role(auth.uid(), 'nurse'::app_role))
    AND EXISTS (
      SELECT 1 FROM bookings b
      JOIN providers pr ON pr.id = b.provider_id
      JOIN patients pt ON pt.id = b.patient_id
      WHERE b.id = consultation_logs.booking_id
        AND pr.user_id = auth.uid()
        AND pt.user_id = consultation_logs.patient_id
    )
  );

-- Revoke has_role execute from PUBLIC/anon (already so, but explicit); keep authenticated
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, app_role) FROM anon;
