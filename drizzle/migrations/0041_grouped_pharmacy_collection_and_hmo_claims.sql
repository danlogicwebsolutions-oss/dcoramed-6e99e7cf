CREATE OR REPLACE FUNCTION public.hms_collect_payment(_kind text,_order_id uuid,_amount_kobo integer,_method text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE h uuid; e uuid; due integer; paid integer; inv uuid; st text; collected integer; payer text; i public.hospital_invoices; BEGIN
 IF _kind NOT IN ('diagnostic','rx') OR _method NOT IN ('cash','transfer','pos') OR _amount_kobo IS NULL OR _amount_kobo<=0 THEN RAISE EXCEPTION 'Record a valid received collection'; END IF;
 IF _kind='diagnostic' THEN SELECT hospital_id,encounter_id,amount_due_kobo,amount_paid_kobo,invoice_id,release_status,payer_type INTO h,e,due,paid,inv,st,payer FROM public.hospital_diagnostic_orders WHERE id=_order_id;
 ELSE SELECT hospital_id,encounter_id,amount_due_kobo,amount_paid_kobo,invoice_id,release_status,payer_type INTO h,e,due,paid,inv,st,payer FROM public.hospital_prescriptions WHERE id=_order_id; END IF;
 IF h IS NULL OR NOT public.has_hospital_role(h,auth.uid(),ARRAY['hospital_admin','cashier','billing_officer','nhis_billing_officer','receptionist']) THEN RAISE EXCEPTION 'Only authorized hospital billing staff can collect'; END IF;
 PERFORM id FROM public.hospital_encounters WHERE id=e AND hospital_id=h FOR UPDATE;
 IF inv IS NOT NULL THEN SELECT * INTO i FROM public.hospital_invoices WHERE id=inv AND hospital_id=h FOR UPDATE; IF i.id IS NULL THEN RAISE EXCEPTION 'Invoice hospital mismatch'; END IF; END IF;
 IF _kind='diagnostic' THEN SELECT amount_due_kobo,amount_paid_kobo,release_status INTO due,paid,st FROM public.hospital_diagnostic_orders WHERE id=_order_id AND hospital_id=h FOR UPDATE;
 ELSE SELECT amount_due_kobo,amount_paid_kobo,release_status INTO due,paid,st FROM public.hospital_prescriptions WHERE id=_order_id AND hospital_id=h FOR UPDATE; END IF;
 IF st NOT IN ('awaiting_payment','partial') OR due<=0 OR _amount_kobo>due-COALESCE(paid,0) THEN RAISE EXCEPTION 'Collection exceeds the outstanding approved charge'; END IF;
 collected:=COALESCE(paid,0)+_amount_kobo;
 IF _kind='diagnostic' AND collected<due THEN RAISE EXCEPTION 'Diagnostics require full payment'; END IF;
 PERFORM set_config('hms.routing','on',true);
 IF inv IS NULL THEN INSERT INTO public.hospital_invoices(hospital_id,encounter_id,payer_type,issued_by,invoice_kind,total_kobo,amount_paid_kobo,status,payment_method,paid_at) VALUES(h,e,payer,auth.uid(),CASE WHEN _kind='diagnostic' THEN 'diagnostics' ELSE 'pharmacy' END,due,collected,CASE WHEN collected=due THEN 'paid' ELSE 'partial' END,_method,now()) RETURNING id INTO inv;
 ELSE IF i.status IN ('paid','cancelled') OR _amount_kobo>i.total_kobo-i.amount_paid_kobo THEN RAISE EXCEPTION 'Invoice collection exceeds balance'; END IF;
 UPDATE public.hospital_invoices SET amount_paid_kobo=amount_paid_kobo+_amount_kobo,status=CASE WHEN amount_paid_kobo+_amount_kobo=total_kobo THEN 'paid' ELSE 'partial' END,payment_method=_method,paid_at=now() WHERE id=inv AND hospital_id=h; END IF;
 IF _kind='diagnostic' THEN UPDATE public.hospital_diagnostic_orders SET amount_paid_kobo=collected,invoice_id=inv,release_status='released' WHERE id=_order_id AND hospital_id=h;
 ELSE UPDATE public.hospital_prescriptions SET amount_paid_kobo=collected,invoice_id=inv,release_status=CASE WHEN collected=due THEN 'paid' ELSE 'partial' END WHERE id=_order_id AND hospital_id=h; END IF; END $$;
CREATE OR REPLACE FUNCTION public.hms_generate_nhis_claim_batch(_hospital_id uuid,_invoice_ids uuid[]) RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$ DECLARE b uuid; total bigint; n integer; hmo text; names integer; BEGIN
 IF NOT public.has_hospital_role(_hospital_id,auth.uid(),ARRAY['hospital_admin','nhis_billing_officer']) THEN RAISE EXCEPTION 'Only NHIS billing can generate claims'; END IF;
 IF cardinality(_invoice_ids) IS NULL OR cardinality(_invoice_ids)=0 THEN RAISE EXCEPTION 'Select invoices'; END IF;
 PERFORM id FROM public.hospital_invoices WHERE id=ANY(_invoice_ids) AND hospital_id=_hospital_id FOR UPDATE;
 SELECT count(*),sum(i.nhis_covered_kobo),count(DISTINCT COALESCE(NULLIF(trim(p.hmo_name),''),NULLIF(trim(p.hmo_provider),''),CASE WHEN i.payer_type='nhis' THEN 'NHIS' ELSE 'Unspecified HMO' END)),min(COALESCE(NULLIF(trim(p.hmo_name),''),NULLIF(trim(p.hmo_provider),''),CASE WHEN i.payer_type='nhis' THEN 'NHIS' ELSE 'Unspecified HMO' END)) INTO n,total,names,hmo
 FROM public.hospital_invoices i JOIN public.hospital_encounters e ON e.id=i.encounter_id AND e.hospital_id=i.hospital_id JOIN public.hospital_patients p ON p.id=e.hospital_patient_id AND p.hospital_id=e.hospital_id
 WHERE i.id=ANY(_invoice_ids) AND i.hospital_id=_hospital_id AND i.payer_type IN ('nhis','hmo') AND i.claim_batch_id IS NULL AND i.nhis_covered_kobo>0 AND i.status<>'cancelled';
 IF n<>cardinality(_invoice_ids) THEN RAISE EXCEPTION 'Select only unclaimed insurance invoices from this hospital'; END IF;
 IF names<>1 OR hmo='Unspecified HMO' THEN RAISE EXCEPTION 'Select invoices for one named HMO only'; END IF;
 b:=gen_random_uuid(); INSERT INTO public.hospital_nhis_claim_batches(id,hospital_id,batch_number,total_kobo,created_by,status) VALUES(b,_hospital_id,regexp_replace(upper(hmo),'[^A-Z0-9]+','-','g')||'-'||to_char(now(),'YYYYMM')||'-'||substr(b::text,1,8),total,auth.uid(),'pending');
 UPDATE public.hospital_invoices SET claim_batch_id=b WHERE id=ANY(_invoice_ids) AND hospital_id=_hospital_id; RETURN b; END $$;