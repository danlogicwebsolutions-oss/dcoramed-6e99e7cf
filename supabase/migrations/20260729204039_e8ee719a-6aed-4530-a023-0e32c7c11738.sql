DROP POLICY IF EXISTS "Patients can only read their own clinical logs" ON public.consultation_logs;
DROP POLICY IF EXISTS "Providers can only read their assigned clinical logs" ON public.consultation_logs;

CREATE POLICY "Patients can only read their own clinical logs"
ON public.consultation_logs FOR SELECT TO authenticated
USING (auth.uid() = patient_id);

CREATE POLICY "Providers can only read their assigned clinical logs"
ON public.consultation_logs FOR SELECT TO authenticated
USING (auth.uid() = provider_id);