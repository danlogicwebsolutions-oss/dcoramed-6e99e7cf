DROP POLICY IF EXISTS "Allow authenticated full access" ON public.patient_wallets;
CREATE POLICY "Patients and admins read wallets" ON public.patient_wallets FOR SELECT TO authenticated
USING (patient_id = auth.uid() OR public.patient_belongs_to_user(patient_id, auth.uid()) OR public.has_role(auth.uid(),'platform_admin'));
REVOKE ALL ON public.patient_wallets FROM anon;
REVOKE INSERT, UPDATE, DELETE ON public.patient_wallets FROM authenticated;
GRANT SELECT ON public.patient_wallets TO authenticated;

DROP POLICY IF EXISTS "Owners and admins read paystack transactions" ON public.paystack_transactions;
CREATE POLICY "Owners and admins read paystack transactions" ON public.paystack_transactions FOR SELECT TO authenticated
USING (patient_id = auth.uid() OR public.patient_belongs_to_user(patient_id, auth.uid()) OR public.has_role(auth.uid(),'platform_admin'));

ALTER VIEW public.hospital_transaction_ledger SET (security_invoker = true);
ALTER VIEW public.hospital_wallet_dashboard SET (security_invoker = true);
REVOKE ALL ON public.hospital_transaction_ledger FROM anon;
REVOKE ALL ON public.hospital_wallet_dashboard FROM anon;
GRANT SELECT ON public.hospital_transaction_ledger, public.hospital_wallet_dashboard TO authenticated, service_role;

REVOKE EXECUTE ON FUNCTION public.verify_and_credit_paystack(uuid,text,text,numeric) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.credit_patient_wallet(uuid,numeric,text,text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.debit_patient_wallet(uuid,numeric,text,text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_hospital_wallet_stats() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.verify_and_credit_paystack(uuid,text,text,numeric), public.credit_patient_wallet(uuid,numeric,text,text), public.debit_patient_wallet(uuid,numeric,text,text), public.get_hospital_wallet_stats() TO service_role;