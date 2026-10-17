DROP POLICY IF EXISTS "all for all" ON public.paystack_transactions;
REVOKE ALL ON public.paystack_transactions FROM anon;
GRANT SELECT ON public.paystack_transactions TO authenticated;
GRANT ALL ON public.paystack_transactions TO service_role;
CREATE POLICY "Owners and admins read paystack transactions" ON public.paystack_transactions
FOR SELECT TO authenticated
USING (public.patient_belongs_to_user(patient_id, auth.uid()) OR public.has_role(auth.uid(), 'platform_admin'));