DROP POLICY IF EXISTS "consult parties can broadcast" ON realtime.messages;
DROP POLICY IF EXISTS "consult parties can join channel" ON realtime.messages;
CREATE POLICY "consult parties can broadcast" ON realtime.messages FOR INSERT TO authenticated
WITH CHECK ((realtime.topic() ~~ 'consult:%') AND EXISTS (
  SELECT 1 FROM public.bookings b
  LEFT JOIN public.patients p ON p.id = b.patient_id
  LEFT JOIN public.providers pr ON pr.id = b.provider_id
  WHERE b.id::text = substring(realtime.topic() FROM 9)
    AND b.payment_status = 'successful'
    AND (p.user_id = auth.uid() OR pr.user_id = auth.uid())));
CREATE POLICY "consult parties can join channel" ON realtime.messages FOR SELECT TO authenticated
USING ((realtime.topic() ~~ 'consult:%') AND EXISTS (
  SELECT 1 FROM public.bookings b
  LEFT JOIN public.patients p ON p.id = b.patient_id
  LEFT JOIN public.providers pr ON pr.id = b.provider_id
  WHERE b.id::text = substring(realtime.topic() FROM 9)
    AND b.payment_status = 'successful'
    AND (p.user_id = auth.uid() OR pr.user_id = auth.uid())));