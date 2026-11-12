CREATE OR REPLACE FUNCTION public.assign_hospital_mrn()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE v_prefix text; v_seq bigint;
BEGIN
 SELECT upper(trim(mrn_prefix)) INTO v_prefix FROM public.hospitals WHERE id=NEW.hospital_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Hospital not found for this patient record'; END IF;
 IF v_prefix IS NULL OR v_prefix IN ('','MRN','DCM','DCORAMED') THEN RAISE EXCEPTION 'Configure this hospital patient-number prefix before registration'; END IF;
 IF NEW.mrn ~ ('^' || v_prefix || '/[0-9]{5,}$') THEN
  UPDATE public.hospitals SET mrn_seq=greatest(coalesce(mrn_seq,0),split_part(NEW.mrn,'/',2)::integer) WHERE id=NEW.hospital_id;
  RETURN NEW;
 END IF;
 SELECT greatest(coalesce(h.mrn_seq,0),coalesce((SELECT max(substring(p.mrn from '([0-9]+)$')::bigint) FROM public.hospital_patients p WHERE p.hospital_id=h.id),0))+1 INTO v_seq FROM public.hospitals h WHERE h.id=NEW.hospital_id;
 UPDATE public.hospitals SET mrn_seq=v_seq WHERE id=NEW.hospital_id;
 NEW.mrn := v_prefix || '/' || lpad(v_seq::text,greatest(5,length(v_seq::text)), '0');
 RETURN NEW;
END $$;
COMMENT ON FUNCTION public.assign_hospital_mrn() IS 'Allocates hospital-owned patient numbers under a per-hospital row lock; never uses a platform profile identifier.';