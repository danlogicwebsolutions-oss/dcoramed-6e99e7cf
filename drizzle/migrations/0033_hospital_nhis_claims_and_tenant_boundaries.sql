ALTER TABLE public.hospital_patients ADD COLUMN IF NOT EXISTS nhis_id text, ADD COLUMN IF NOT EXISTS hmo_name text, ADD COLUMN IF NOT EXISTS authorization_code text;
ALTER TABLE public.hospital_encounters ADD COLUMN IF NOT EXISTS payer_type text DEFAULT 'private', ADD COLUMN IF NOT EXISTS total_amount numeric DEFAULT 0, ADD COLUMN IF NOT EXISTS nhis_covered_amount numeric DEFAULT 0, ADD COLUMN IF NOT EXISTS patient_payable numeric DEFAULT 0;
ALTER TABLE public.hospital_invoices ADD COLUMN IF NOT EXISTS payer_type text DEFAULT 'private', ADD COLUMN IF NOT EXISTS nhis_covered_kobo integer DEFAULT 0, ADD COLUMN IF NOT EXISTS claim_batch_id uuid;
UPDATE public.hospital_patients SET payer_type='private', payment_method='wallet' WHERE payer_type='wallet';
UPDATE public.hospital_patients SET hmo_name=hmo_provider WHERE hmo_name IS NULL;
UPDATE public.hospital_encounters e SET payer_type=p.payer_type FROM public.hospital_patients p WHERE p.id=e.hospital_patient_id AND p.hospital_id=e.hospital_id;
UPDATE public.hospital_invoices i SET payer_type=e.payer_type FROM public.hospital_encounters e WHERE e.id=i.encounter_id AND e.hospital_id=i.hospital_id;
CREATE TABLE public.hospital_nhis_price_list (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), hospital_id uuid NOT NULL REFERENCES public.hospitals(id), service_name text NOT NULL, category text NOT NULL, nhis_price numeric NOT NULL CHECK(nhis_price>=0), private_price numeric NOT NULL CHECK(private_price>=0), is_nhis_covered boolean NOT NULL DEFAULT true, requires_approval boolean NOT NULL DEFAULT true, UNIQUE(hospital_id,service_name));
GRANT SELECT,INSERT,UPDATE,DELETE ON public.hospital_nhis_price_list TO authenticated; GRANT ALL ON public.hospital_nhis_price_list TO service_role;
ALTER TABLE public.hospital_nhis_price_list ENABLE ROW LEVEL SECURITY;
CREATE POLICY nhis_prices_read ON public.hospital_nhis_price_list FOR SELECT TO authenticated USING(public.is_hospital_staff(hospital_id,auth.uid()));
CREATE POLICY nhis_prices_admin ON public.hospital_nhis_price_list FOR ALL TO authenticated USING(public.is_hospital_admin(hospital_id,auth.uid())) WITH CHECK(public.is_hospital_admin(hospital_id,auth.uid()));
CREATE TABLE public.hospital_nhis_claim_batches (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), hospital_id uuid NOT NULL REFERENCES public.hospitals(id), batch_number text NOT NULL, total_kobo bigint NOT NULL DEFAULT 0, created_by uuid NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), status text NOT NULL DEFAULT 'pending', UNIQUE(hospital_id,batch_number));
GRANT SELECT,INSERT ON public.hospital_nhis_claim_batches TO authenticated; GRANT ALL ON public.hospital_nhis_claim_batches TO service_role;
ALTER TABLE public.hospital_nhis_claim_batches ENABLE ROW LEVEL SECURITY;
CREATE POLICY nhis_batches_billing ON public.hospital_nhis_claim_batches FOR SELECT TO authenticated USING(public.has_hospital_role(hospital_id,auth.uid(),ARRAY['hospital_admin','nhis_billing_officer','billing_officer','accountant']));
CREATE POLICY nhis_batches_insert ON public.hospital_nhis_claim_batches FOR INSERT TO authenticated WITH CHECK(public.has_hospital_role(hospital_id,auth.uid(),ARRAY['hospital_admin','nhis_billing_officer']) AND created_by=auth.uid());
CREATE OR REPLACE FUNCTION public.hms_seed_nhis_catalog(_hospital_id uuid) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
 INSERT INTO public.hospital_nhis_price_list(hospital_id,service_name,category,nhis_price,private_price,requires_approval)
 SELECT _hospital_id,v.name,v.category,v.nhis,v.private,v.approval FROM (VALUES
 ('Consultation','consultation',750,5000,false),('FBC','lab',500,3000,false),('Malaria','lab',300,2000,false),('Chest X-Ray','radiology',1000,8000,false),
 ('Urinalysis','lab',300,1500,true),('Blood glucose','lab',300,1500,true),('Urea and electrolytes','lab',1000,5000,true),('Liver function test','lab',1200,6000,true),('Lipid profile','lab',1000,5000,true),('Pregnancy test','lab',300,1500,true),('Hepatitis B screen','lab',500,3000,true),('HIV screen','lab',500,3000,true),('Stool microscopy','lab',300,2000,true),('Urine culture','lab',1000,5000,true),('Abdominal ultrasound','radiology',1500,10000,true),('Pelvic ultrasound','radiology',1500,10000,true),('ECG','procedure',1000,5000,true),('Wound dressing','procedure',500,3000,true),('Nebulization','procedure',500,3000,true),('Oxygen per hour','oxygen',500,3000,true)
 ) v(name,category,nhis,private,approval) ON CONFLICT(hospital_id,service_name) DO NOTHING;
 INSERT INTO public.hospital_catalog_items(hospital_id,master_item_id,category,price,is_active)
 SELECT _hospital_id,m.id,m.category,0,true FROM public.master_medical_items m WHERE m.category IN ('lab','radiology','imaging','investigation','laboratory') AND NOT EXISTS(SELECT 1 FROM public.hospital_catalog_items c WHERE c.hospital_id=_hospital_id AND c.master_item_id=m.id);
 INSERT INTO public.hospital_drugs(hospital_id,name,code,unit_price_kobo,stock_on_hand,is_active)
 SELECT _hospital_id,m.name,m.code,0,0,true FROM public.master_medical_items m WHERE m.category IN ('drug','medication','pharmacy') AND NOT EXISTS(SELECT 1 FROM public.hospital_drugs d WHERE d.hospital_id=_hospital_id AND lower(d.name)=lower(m.name));
END $$;
REVOKE ALL ON FUNCTION public.hms_seed_nhis_catalog(uuid) FROM PUBLIC,anon,authenticated; GRANT EXECUTE ON FUNCTION public.hms_seed_nhis_catalog(uuid) TO service_role;
CREATE OR REPLACE FUNCTION public.hms_provision_hospital_catalog() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN PERFORM public.hms_seed_nhis_catalog(NEW.id); RETURN NEW; END $$;
CREATE TRIGGER hospital_nhis_catalog_provision AFTER INSERT ON public.hospitals FOR EACH ROW EXECUTE FUNCTION public.hms_provision_hospital_catalog();
CREATE OR REPLACE FUNCTION public.hms_validate_patient_payer() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
 IF NEW.payer_type NOT IN ('nhis','private','hmo') THEN RAISE EXCEPTION 'Choose NHIS, HMO or Private; wallet is a payment method'; END IF;
 IF NEW.payer_type='nhis' AND (NULLIF(trim(NEW.nhis_id),'') IS NULL OR NULLIF(trim(NEW.authorization_code),'') IS NULL) THEN RAISE EXCEPTION 'NHIS ID and authorization code are required'; END IF;
 IF public.has_hospital_role(NEW.hospital_id,auth.uid(),ARRAY['nhis_front_desk']) AND NOT public.has_hospital_role(NEW.hospital_id,auth.uid(),ARRAY['hospital_admin','receptionist']) AND NEW.payer_type<>'nhis' THEN RAISE EXCEPTION 'NHIS front desk registers NHIS patients only'; END IF;
 RETURN NEW; END $$;
CREATE TRIGGER hospital_patient_payer_validation BEFORE INSERT OR UPDATE OF payer_type,nhis_id,authorization_code ON public.hospital_patients FOR EACH ROW EXECUTE FUNCTION public.hms_validate_patient_payer();
CREATE OR REPLACE FUNCTION public.hms_inherit_encounter_payer() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
 SELECT payer_type INTO NEW.payer_type FROM public.hospital_patients WHERE id=NEW.hospital_patient_id AND hospital_id=NEW.hospital_id;
 IF NEW.payer_type IS NULL THEN RAISE EXCEPTION 'Patient does not belong to this hospital'; END IF; RETURN NEW; END $$;
CREATE TRIGGER hospital_encounter_payer BEFORE INSERT ON public.hospital_encounters FOR EACH ROW EXECUTE FUNCTION public.hms_inherit_encounter_payer();
CREATE OR REPLACE FUNCTION public.enforce_intake_payment() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
 IF OLD.stage='reception' AND NEW.stage<>'reception' AND COALESCE(NEW.visit_type,'')<>'emergency' AND NOT EXISTS(SELECT 1 FROM public.hospital_patients p WHERE p.id=NEW.hospital_patient_id AND p.hospital_id=NEW.hospital_id AND p.payer_type IN ('hmo','nhis')) AND NOT EXISTS(SELECT 1 FROM public.hospital_invoices i WHERE i.encounter_id=NEW.id AND i.hospital_id=NEW.hospital_id AND i.invoice_kind='intake' AND i.status='paid') THEN RAISE EXCEPTION 'Registration and consultation payment is required before this patient can leave reception'; END IF; RETURN NEW; END $$;
CREATE OR REPLACE FUNCTION public.hms_route_new_order() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ DECLARE _payer text; BEGIN
 SELECT p.payer_type INTO _payer FROM public.hospital_encounters e JOIN public.hospital_patients p ON p.id=e.hospital_patient_id AND p.hospital_id=e.hospital_id WHERE e.id=NEW.encounter_id AND e.hospital_id=NEW.hospital_id;
 IF _payer IS NULL THEN RAISE EXCEPTION 'Visit does not belong to this hospital'; END IF;
 NEW.payer_type:=_payer; NEW.amount_paid_kobo:=0; NEW.preauth_code:=NULL; NEW.vetted_by:=NULL; NEW.vetted_at:=NULL; NEW.invoice_id:=NULL;
 IF TG_TABLE_NAME='hospital_diagnostic_orders' THEN NEW.release_status:=CASE WHEN _payer IN ('nhis','hmo') THEN 'awaiting_vetting' ELSE 'awaiting_payment' END; NEW.amount_due_kobo:=COALESCE(NEW.price_kobo,0);
 ELSE NEW.release_status:=CASE WHEN _payer IN ('nhis','hmo') THEN 'awaiting_vetting' ELSE 'awaiting_bill' END; NEW.amount_due_kobo:=0; NEW.copay_percent:=100; END IF; RETURN NEW; END $$;
CREATE OR REPLACE FUNCTION public.hms_add_nhis_invoice_service(_hospital_id uuid,_encounter_id uuid,_price_id uuid,_quantity integer DEFAULT 1) RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$
DECLARE p public.hospital_nhis_price_list; e public.hospital_encounters; i uuid; payable integer; covered integer; fullcost integer; BEGIN
 IF NOT public.has_hospital_role(_hospital_id,auth.uid(),ARRAY['hospital_admin','billing_officer','nhis_billing_officer','cashier']) THEN RAISE EXCEPTION 'Only billing staff can create charges'; END IF;
 IF _quantity<1 OR _quantity>10000 THEN RAISE EXCEPTION 'Invalid quantity'; END IF;
 SELECT * INTO e FROM public.hospital_encounters WHERE id=_encounter_id AND hospital_id=_hospital_id FOR UPDATE;
 IF e.id IS NULL OR e.status='closed' THEN RAISE EXCEPTION 'An open visit in this hospital is required'; END IF;
 SELECT * INTO p FROM public.hospital_nhis_price_list WHERE id=_price_id AND hospital_id=_hospital_id;
 IF p.id IS NULL OR p.requires_approval THEN RAISE EXCEPTION 'Hospital administrator must approve this service price'; END IF;
 fullcost:=round((CASE WHEN e.payer_type='nhis' AND p.is_nhis_covered THEN p.nhis_price ELSE p.private_price END)*100)*_quantity;
 payable:=CASE WHEN e.payer_type='nhis' AND p.is_nhis_covered THEN round(fullcost*0.1) ELSE fullcost END; covered:=fullcost-payable;
 SELECT id INTO i FROM public.hospital_invoices WHERE encounter_id=e.id AND hospital_id=_hospital_id AND invoice_kind='nhis_services' AND status<>'paid' AND claim_batch_id IS NULL ORDER BY created_at LIMIT 1 FOR UPDATE;
 IF i IS NULL THEN INSERT INTO public.hospital_invoices(hospital_id,encounter_id,payer_type,issued_by,invoice_kind,total_kobo) VALUES(_hospital_id,e.id,e.payer_type,auth.uid(),'nhis_services',0) RETURNING id INTO i; END IF;
 INSERT INTO public.hospital_invoice_items(hospital_id,invoice_id,description,category,quantity,unit_price_kobo) VALUES(_hospital_id,i,p.service_name,p.category,_quantity,round(payable::numeric/_quantity));
 UPDATE public.hospital_invoices SET total_kobo=total_kobo+payable,nhis_covered_kobo=nhis_covered_kobo+covered WHERE id=i AND hospital_id=_hospital_id;
 UPDATE public.hospital_encounters SET total_amount=total_amount+fullcost/100.0,nhis_covered_amount=nhis_covered_amount+covered/100.0,patient_payable=patient_payable+payable/100.0 WHERE id=e.id AND hospital_id=_hospital_id;
 RETURN i; END $$;
REVOKE ALL ON FUNCTION public.hms_add_nhis_invoice_service(uuid,uuid,uuid,integer) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.hms_add_nhis_invoice_service(uuid,uuid,uuid,integer) TO authenticated,service_role;
CREATE OR REPLACE FUNCTION public.hms_generate_nhis_claim_batch(_hospital_id uuid,_invoice_ids uuid[]) RETURNS uuid LANGUAGE plpgsql SECURITY INVOKER SET search_path=public AS $$ DECLARE b uuid; total bigint; n integer; BEGIN
 IF NOT public.has_hospital_role(_hospital_id,auth.uid(),ARRAY['hospital_admin','nhis_billing_officer']) THEN RAISE EXCEPTION 'Only NHIS billing can generate claims'; END IF;
 IF cardinality(_invoice_ids) IS NULL OR cardinality(_invoice_ids)=0 THEN RAISE EXCEPTION 'Select invoices'; END IF;
 PERFORM id FROM public.hospital_invoices WHERE id=ANY(_invoice_ids) AND hospital_id=_hospital_id FOR UPDATE;
 SELECT count(*),sum(nhis_covered_kobo) INTO n,total FROM public.hospital_invoices WHERE id=ANY(_invoice_ids) AND hospital_id=_hospital_id AND payer_type='nhis' AND claim_batch_id IS NULL AND nhis_covered_kobo>0;
 IF n<>cardinality(_invoice_ids) THEN RAISE EXCEPTION 'Select only unclaimed NHIS invoices from this hospital'; END IF;
 b:=gen_random_uuid(); INSERT INTO public.hospital_nhis_claim_batches(id,hospital_id,batch_number,total_kobo,created_by) VALUES(b,_hospital_id,'NHIS-'||to_char(now(),'YYYYMM')||'-'||substr(b::text,1,8),total,auth.uid());
 UPDATE public.hospital_invoices SET claim_batch_id=b WHERE id=ANY(_invoice_ids) AND hospital_id=_hospital_id; RETURN b; END $$;
REVOKE ALL ON FUNCTION public.hms_generate_nhis_claim_batch(uuid,uuid[]) FROM PUBLIC,anon; GRANT EXECUTE ON FUNCTION public.hms_generate_nhis_claim_batch(uuid,uuid[]) TO authenticated,service_role;
DO $$ DECLARE t text; BEGIN
 FOR t IN SELECT table_name FROM information_schema.columns WHERE table_schema='public' AND column_name='hospital_id' AND table_name LIKE 'hospital_%' AND table_name NOT IN ('hospital_patients','hospital_staff','hospital_invoices','hospital_invoice_items','hospital_nhis_price_list','hospital_nhis_claim_batches') LOOP
 EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);
 EXECUTE format('CREATE POLICY hospital_tenant_boundary ON public.%I AS RESTRICTIVE FOR ALL TO authenticated USING(public.is_hospital_staff(hospital_id,auth.uid()) OR public.has_role(auth.uid(),''platform_admin'')) WITH CHECK(public.is_hospital_staff(hospital_id,auth.uid()) OR public.has_role(auth.uid(),''platform_admin''))',t);
 EXECUTE format('CREATE POLICY hospital_no_anonymous_access ON public.%I AS RESTRICTIVE FOR ALL TO anon USING(false) WITH CHECK(false)',t);
 END LOOP; END $$;
CREATE POLICY hospital_patient_boundary ON public.hospital_patients AS RESTRICTIVE FOR ALL TO authenticated USING((user_id=auth.uid() OR public.is_hospital_staff(hospital_id,auth.uid())) AND (payer_type='nhis' OR NOT public.has_hospital_role(hospital_id,auth.uid(),ARRAY['nhis_front_desk']) OR public.is_hospital_admin(hospital_id,auth.uid()))) WITH CHECK(public.is_hospital_staff(hospital_id,auth.uid()));
CREATE POLICY hospital_patient_no_anon ON public.hospital_patients AS RESTRICTIVE FOR ALL TO anon USING(false) WITH CHECK(false);
CREATE POLICY hospital_staff_tenant_read ON public.hospital_staff AS RESTRICTIVE FOR SELECT TO authenticated USING(user_id=auth.uid() OR public.is_hospital_staff(hospital_id,auth.uid()));
CREATE POLICY hospital_staff_admin_insert ON public.hospital_staff AS RESTRICTIVE FOR INSERT TO authenticated WITH CHECK(public.is_hospital_admin(hospital_id,auth.uid()));
CREATE POLICY hospital_staff_admin_update ON public.hospital_staff AS RESTRICTIVE FOR UPDATE TO authenticated USING(public.is_hospital_admin(hospital_id,auth.uid())) WITH CHECK(public.is_hospital_admin(hospital_id,auth.uid()));
CREATE POLICY hospital_staff_admin_delete ON public.hospital_staff AS RESTRICTIVE FOR DELETE TO authenticated USING(public.is_hospital_admin(hospital_id,auth.uid()));
CREATE POLICY hospital_staff_no_anon ON public.hospital_staff AS RESTRICTIVE FOR ALL TO anon USING(false) WITH CHECK(false);
CREATE POLICY hospital_invoice_billing_boundary ON public.hospital_invoices AS RESTRICTIVE FOR ALL TO authenticated USING(public.has_hospital_role(hospital_id,auth.uid(),ARRAY['hospital_admin','cashier','billing_officer','nhis_billing_officer','receptionist','nhis_front_desk','accountant']) OR EXISTS(SELECT 1 FROM public.hospital_encounters e JOIN public.hospital_patients p ON p.id=e.hospital_patient_id AND p.hospital_id=e.hospital_id WHERE e.id=encounter_id AND e.hospital_id=hospital_invoices.hospital_id AND p.user_id=auth.uid())) WITH CHECK(public.has_hospital_role(hospital_id,auth.uid(),ARRAY['hospital_admin','cashier','billing_officer','nhis_billing_officer','receptionist','nhis_front_desk']));
CREATE POLICY hospital_invoice_no_anon ON public.hospital_invoices AS RESTRICTIVE FOR ALL TO anon USING(false) WITH CHECK(false);
CREATE POLICY hospital_invoice_items_boundary ON public.hospital_invoice_items AS RESTRICTIVE FOR ALL TO authenticated USING(EXISTS(SELECT 1 FROM public.hospital_invoices i WHERE i.id=invoice_id AND i.hospital_id=hospital_invoice_items.hospital_id)) WITH CHECK(public.has_hospital_role(hospital_id,auth.uid(),ARRAY['hospital_admin','cashier','billing_officer','nhis_billing_officer','receptionist']));
CREATE POLICY hospital_invoice_items_no_anon ON public.hospital_invoice_items AS RESTRICTIVE FOR ALL TO anon USING(false) WITH CHECK(false);