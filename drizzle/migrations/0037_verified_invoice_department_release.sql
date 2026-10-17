CREATE OR REPLACE FUNCTION public.hms_release_paid_invoice_orders() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF NEW.status='paid' AND OLD.status IS DISTINCT FROM 'paid' THEN
 PERFORM set_config('hms.routing','on',true);
 UPDATE public.hospital_diagnostic_orders SET amount_paid_kobo=amount_due_kobo,release_status='released' WHERE invoice_id=NEW.id AND hospital_id=NEW.hospital_id AND release_status='awaiting_payment';
 UPDATE public.hospital_prescriptions SET amount_paid_kobo=amount_due_kobo,release_status='paid' WHERE invoice_id=NEW.id AND hospital_id=NEW.hospital_id AND release_status IN ('awaiting_payment','partial');
 END IF; RETURN NEW; END $$;
CREATE TRIGGER hospital_paid_invoice_release AFTER UPDATE OF status ON public.hospital_invoices FOR EACH ROW EXECUTE FUNCTION public.hms_release_paid_invoice_orders();
CREATE OR REPLACE FUNCTION public.hms_collect_payment(_kind text,_order_id uuid,_amount_kobo integer,_method text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE h uuid; e uuid; due integer; paid integer; inv uuid; st text; collected integer; payer text; BEGIN
 IF _kind NOT IN ('diagnostic','rx') OR _method NOT IN ('cash','transfer','pos') OR _amount_kobo IS NULL OR _amount_kobo<=0 THEN RAISE EXCEPTION 'Record a valid received collection'; END IF;
 IF _kind='diagnostic' THEN SELECT hospital_id,encounter_id,amount_due_kobo,amount_paid_kobo,invoice_id,release_status,payer_type INTO h,e,due,paid,inv,st,payer FROM public.hospital_diagnostic_orders WHERE id=_order_id FOR UPDATE;
 ELSE SELECT hospital_id,encounter_id,amount_due_kobo,amount_paid_kobo,invoice_id,release_status,payer_type INTO h,e,due,paid,inv,st,payer FROM public.hospital_prescriptions WHERE id=_order_id FOR UPDATE; END IF;
 IF h IS NULL OR NOT public.has_hospital_role(h,auth.uid(),ARRAY['hospital_admin','cashier','billing_officer','nhis_billing_officer','receptionist']) THEN RAISE EXCEPTION 'Only authorized hospital billing staff can collect'; END IF;
 IF st NOT IN ('awaiting_payment','partial') OR due<=0 OR _amount_kobo>due-COALESCE(paid,0) THEN RAISE EXCEPTION 'Collection exceeds the outstanding approved charge'; END IF;
 collected:=COALESCE(paid,0)+_amount_kobo;
 IF _kind='diagnostic' AND collected<due THEN RAISE EXCEPTION 'Diagnostics require full payment'; END IF;
 PERFORM set_config('hms.routing','on',true);
 IF inv IS NULL THEN INSERT INTO public.hospital_invoices(hospital_id,encounter_id,payer_type,issued_by,invoice_kind,total_kobo,amount_paid_kobo,status,payment_method,paid_at) VALUES(h,e,payer,auth.uid(),CASE WHEN _kind='diagnostic' THEN 'diagnostics' ELSE 'pharmacy' END,due,collected,CASE WHEN collected=due THEN 'paid' ELSE 'partial' END,_method,now()) RETURNING id INTO inv;
 ELSE PERFORM id FROM public.hospital_invoices WHERE id=inv AND hospital_id=h FOR UPDATE; IF NOT FOUND THEN RAISE EXCEPTION 'Invoice hospital mismatch'; END IF; UPDATE public.hospital_invoices SET amount_paid_kobo=collected,status=CASE WHEN collected=due THEN 'paid' ELSE 'partial' END,payment_method=_method,paid_at=now() WHERE id=inv AND hospital_id=h; END IF;
 IF _kind='diagnostic' THEN UPDATE public.hospital_diagnostic_orders SET amount_paid_kobo=collected,invoice_id=inv,release_status='released' WHERE id=_order_id AND hospital_id=h;
 ELSE UPDATE public.hospital_prescriptions SET amount_paid_kobo=collected,invoice_id=inv,release_status=CASE WHEN collected=due THEN 'paid' ELSE 'partial' END WHERE id=_order_id AND hospital_id=h; END IF; END $$;