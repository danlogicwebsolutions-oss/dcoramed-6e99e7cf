CREATE OR REPLACE FUNCTION public.verify_and_credit_paystack(p_patient_id uuid,p_reference text,p_paystack_ref text,p_amount numeric) RETURNS json LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE prior public.paystack_transactions; w json; BEGIN
 IF p_amount IS NULL OR p_amount<=0 OR NULLIF(trim(p_reference),'') IS NULL THEN RAISE EXCEPTION 'Invalid wallet payment'; END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(p_reference,0));
 SELECT * INTO prior FROM public.paystack_transactions WHERE reference=p_reference FOR UPDATE;
 IF prior.id IS NOT NULL AND (prior.patient_id IS DISTINCT FROM p_patient_id OR prior.amount IS DISTINCT FROM p_amount) THEN RAISE EXCEPTION 'Payment reference is already assigned'; END IF;
 IF prior.status='verified' THEN RETURN json_build_object('success',true,'already_verified',true,'reference',p_reference); END IF;
 INSERT INTO public.paystack_transactions(patient_id,reference,paystack_ref,amount,status,verified_at) VALUES(p_patient_id,p_reference,p_paystack_ref,p_amount,'verified',now()) ON CONFLICT(reference) DO UPDATE SET status='verified',verified_at=now(),paystack_ref=EXCLUDED.paystack_ref;
 SELECT public.credit_patient_wallet(p_patient_id,p_amount,p_reference,p_paystack_ref) INTO w;
 RETURN json_build_object('success',true,'reference',p_reference,'wallet',w); END $$;
REVOKE ALL ON FUNCTION public.verify_and_credit_paystack(uuid,text,text,numeric) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.verify_and_credit_paystack(uuid,text,text,numeric) TO service_role;
CREATE OR REPLACE FUNCTION public.hms_settle_verified_invoice(_invoice_id uuid,_reference text,_amount_kobo integer,_method text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE i public.hospital_invoices; BEGIN
 SELECT * INTO i FROM public.hospital_invoices WHERE id=_invoice_id FOR UPDATE;
 IF i.id IS NULL OR i.paystack_reference IS DISTINCT FROM _reference OR i.total_kobo IS DISTINCT FROM _amount_kobo THEN RAISE EXCEPTION 'Invoice payment mismatch'; END IF;
 IF i.status='paid' THEN RETURN true; END IF;
 UPDATE public.hospital_invoices SET status='paid',paid_online=true,amount_paid_kobo=_amount_kobo,payment_method=_method,paid_at=now() WHERE id=i.id AND hospital_id=i.hospital_id;
 IF i.invoice_kind='intake' THEN UPDATE public.hospital_encounters SET stage='triage' WHERE id=i.encounter_id AND hospital_id=i.hospital_id AND stage='reception';
 ELSIF NOT EXISTS(SELECT 1 FROM public.hospital_invoices x WHERE x.encounter_id=i.encounter_id AND x.hospital_id=i.hospital_id AND x.status NOT IN ('paid','cancelled')) AND NOT EXISTS(SELECT 1 FROM public.hospital_diagnostic_orders d WHERE d.encounter_id=i.encounter_id AND d.hospital_id=i.hospital_id AND (d.status<>'completed' OR d.reviewed_at IS NULL)) AND NOT EXISTS(SELECT 1 FROM public.hospital_prescriptions r WHERE r.encounter_id=i.encounter_id AND r.hospital_id=i.hospital_id AND r.status<>'dispensed') THEN
 UPDATE public.hospital_encounters SET stage='completed',status='closed',closed_at=now() WHERE id=i.encounter_id AND hospital_id=i.hospital_id; END IF; RETURN true; END $$;
REVOKE ALL ON FUNCTION public.hms_settle_verified_invoice(uuid,text,integer,text) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.hms_settle_verified_invoice(uuid,text,integer,text) TO service_role;
CREATE OR REPLACE FUNCTION public.hms_confirm_hospital_wallet_topup(_reference text,_amount_kobo integer) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE t public.wallet_transactions; BEGIN
 SELECT * INTO t FROM public.wallet_transactions WHERE paystack_reference=_reference FOR UPDATE;
 IF t.id IS NULL OR t.hospital_id IS NULL OR t.patient_id IS NULL OR round(t.amount*100) IS DISTINCT FROM _amount_kobo OR _amount_kobo<=0 THEN RAISE EXCEPTION 'Wallet payment mismatch'; END IF;
 IF t.status='completed' THEN RETURN true; END IF;
 IF t.type<>'top_up_pending' THEN RAISE EXCEPTION 'Wallet funding is not pending'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.hospital_patients p WHERE p.id=t.patient_id AND p.hospital_id=t.hospital_id) THEN RAISE EXCEPTION 'Patient hospital mismatch'; END IF;
 PERFORM public.topup_wallet(t.patient_id::uuid,t.amount,'paystack','Verified Paystack funding '||_reference);
 UPDATE public.wallet_transactions SET status='completed',type='top_up' WHERE id=t.id; RETURN true; END $$;
REVOKE ALL ON FUNCTION public.hms_confirm_hospital_wallet_topup(text,integer) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.hms_confirm_hospital_wallet_topup(text,integer) TO service_role;