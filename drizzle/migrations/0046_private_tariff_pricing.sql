CREATE OR REPLACE FUNCTION public.hms_route_new_order()
 RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$ DECLARE _payer text; _tariff integer; BEGIN
 SELECT p.payer_type INTO _payer FROM public.hospital_encounters e JOIN public.hospital_patients p ON p.id=e.hospital_patient_id AND p.hospital_id=e.hospital_id WHERE e.id=NEW.encounter_id AND e.hospital_id=NEW.hospital_id;
 IF _payer IS NULL THEN RAISE EXCEPTION 'Visit does not belong to this hospital'; END IF;
 NEW.payer_type:=_payer; NEW.amount_paid_kobo:=0; NEW.preauth_code:=NULL; NEW.vetted_by:=NULL; NEW.vetted_at:=NULL; NEW.invoice_id:=NULL;
 IF TG_TABLE_NAME='hospital_diagnostic_orders' THEN
   IF _payer NOT IN ('nhis','hmo') THEN
     SELECT COALESCE(SUM(sp.amount_kobo),0)::integer INTO _tariff
       FROM unnest(COALESCE(NEW.tests, ARRAY[]::text[])) t(name)
       JOIN LATERAL (SELECT amount_kobo FROM public.hospital_service_prices s
                     WHERE s.hospital_id=NEW.hospital_id AND s.is_active AND lower(trim(s.name))=lower(trim(t.name))
                     ORDER BY (s.category='tariff') DESC LIMIT 1) sp ON true;
     IF _tariff > 0 THEN NEW.price_kobo:=_tariff; END IF;
   END IF;
   NEW.release_status:=CASE WHEN _payer IN ('nhis','hmo') THEN 'awaiting_vetting' ELSE 'awaiting_payment' END; NEW.amount_due_kobo:=COALESCE(NEW.price_kobo,0);
 ELSE NEW.release_status:=CASE WHEN _payer IN ('nhis','hmo') THEN 'awaiting_vetting' ELSE 'awaiting_bill' END; NEW.amount_due_kobo:=0; NEW.copay_percent:=100; END IF; RETURN NEW; END $function$;