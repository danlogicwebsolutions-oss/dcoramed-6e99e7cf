CREATE OR REPLACE FUNCTION public.hms_confirm_hospital_wallet_topup(_reference text,_amount_kobo integer) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE t public.wallet_transactions; w public.wallets; BEGIN
 SELECT * INTO t FROM public.wallet_transactions WHERE paystack_reference=_reference FOR UPDATE;
 IF t.id IS NULL OR t.hospital_id IS NULL OR t.patient_id IS NULL OR round(t.amount*100) IS DISTINCT FROM _amount_kobo OR _amount_kobo<=0 THEN RAISE EXCEPTION 'Wallet payment mismatch'; END IF;
 IF t.status='completed' THEN RETURN true; END IF;
 IF t.type<>'top_up_pending' THEN RAISE EXCEPTION 'Wallet funding is not pending'; END IF;
 IF NOT EXISTS(SELECT 1 FROM public.hospital_patients p WHERE p.id=t.patient_id::uuid AND p.hospital_id=t.hospital_id) THEN RAISE EXCEPTION 'Patient hospital mismatch'; END IF;
 INSERT INTO public.wallets(patient_id,balance,total_topped_up) VALUES(t.patient_id,t.amount,t.amount) ON CONFLICT(patient_id) DO UPDATE SET balance=wallets.balance+EXCLUDED.balance,total_topped_up=wallets.total_topped_up+EXCLUDED.total_topped_up,updated_at=now() RETURNING * INTO w;
 UPDATE public.wallet_transactions SET wallet_id=w.id,status='completed',type='top_up',previous_balance=w.balance-t.amount,new_balance=w.balance,amount_kobo=_amount_kobo WHERE id=t.id; RETURN true; END $$;
CREATE OR REPLACE FUNCTION public.hms_add_nhis_invoice_service(_hospital_id uuid,_encounter_id uuid,_price_id uuid,_quantity integer DEFAULT 1) RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$ DECLARE p public.hospital_nhis_price_list; e public.hospital_encounters; i uuid; payable integer; covered integer; fullcost integer; BEGIN
 IF NOT public.has_hospital_role(_hospital_id,auth.uid(),ARRAY['hospital_admin','billing_officer','nhis_billing_officer','cashier']) THEN RAISE EXCEPTION 'Only billing staff can create charges'; END IF;
 IF _quantity IS NULL OR _quantity<1 OR _quantity>10000 THEN RAISE EXCEPTION 'Invalid quantity'; END IF;
 SELECT * INTO e FROM public.hospital_encounters WHERE id=_encounter_id AND hospital_id=_hospital_id FOR UPDATE;
 IF e.id IS NULL OR e.status='closed' THEN RAISE EXCEPTION 'An open visit in this hospital is required'; END IF;
 SELECT * INTO p FROM public.hospital_nhis_price_list WHERE id=_price_id AND hospital_id=_hospital_id;
 IF p.id IS NULL OR p.requires_approval THEN RAISE EXCEPTION 'Hospital administrator must approve this service price'; END IF;
 fullcost:=round((CASE WHEN e.payer_type='nhis' AND p.is_nhis_covered THEN p.nhis_price ELSE p.private_price END)*100)*_quantity;
 payable:=CASE WHEN e.payer_type='nhis' AND p.is_nhis_covered THEN round(fullcost*0.1) ELSE fullcost END; covered:=fullcost-payable;
 SELECT id INTO i FROM public.hospital_invoices WHERE encounter_id=e.id AND hospital_id=_hospital_id AND invoice_kind='nhis_services' AND status='unpaid' AND claim_batch_id IS NULL ORDER BY created_at LIMIT 1 FOR UPDATE;
 IF i IS NULL THEN INSERT INTO public.hospital_invoices(hospital_id,encounter_id,payer_type,issued_by,invoice_kind,total_kobo) VALUES(_hospital_id,e.id,e.payer_type,auth.uid(),'nhis_services',0) RETURNING id INTO i; END IF;
 INSERT INTO public.hospital_invoice_items(hospital_id,invoice_id,description,category,quantity,unit_price_kobo) VALUES(_hospital_id,i,p.service_name||' × '||_quantity::text,p.category,1,payable);
 UPDATE public.hospital_invoices SET total_kobo=total_kobo+payable,nhis_covered_kobo=nhis_covered_kobo+covered WHERE id=i AND hospital_id=_hospital_id;
 UPDATE public.hospital_encounters SET total_amount=total_amount+fullcost/100.0,nhis_covered_amount=nhis_covered_amount+covered/100.0,patient_payable=patient_payable+payable/100.0 WHERE id=e.id AND hospital_id=_hospital_id; RETURN i; END $$;