ALTER TABLE public.hospital_patients
  ADD COLUMN IF NOT EXISTS payer_type text NOT NULL DEFAULT 'private',
  ADD COLUMN IF NOT EXISTS hmo_provider text,
  ADD COLUMN IF NOT EXISTS hmo_enrollee_id text,
  ADD COLUMN IF NOT EXISTS hmo_plan_type text,
  ADD COLUMN IF NOT EXISTS hmo_employer text,
  ADD COLUMN IF NOT EXISTS hmo_principal_name text,
  ADD COLUMN IF NOT EXISTS hmo_principal_relationship text;
ALTER TABLE public.hospital_patients ADD CONSTRAINT hospital_patients_payer_type_chk CHECK (payer_type IN ('private','hmo'));
ALTER TABLE public.hospital_patients ADD CONSTRAINT hospital_patients_plan_chk CHECK (hmo_plan_type IS NULL OR hmo_plan_type IN ('primary','secondary','tertiary'));
ALTER TABLE public.hospitals ADD COLUMN IF NOT EXISTS consult_validity_days integer NOT NULL DEFAULT 30;

CREATE OR REPLACE FUNCTION public.seed_hospital_extra_prices(_hospital_id uuid)
RETURNS void LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO public.hospital_service_prices (hospital_id, code, name, category, amount_kobo, sort_order)
  SELECT _hospital_id, v.code, v.name, v.cat, v.amt, v.ord FROM (VALUES
    ('immunization_reg','Immunization registration','extra',300000,20),
    ('anc_extra','Antenatal care (ANC) registration','extra',1500000,21),
    ('spec_cardiology','Cardiology consultation','specialist',1000000,30),
    ('spec_neurology','Neurology consultation','specialist',1000000,31),
    ('spec_obgyn','Obstetrics & Gynaecology consultation','specialist',800000,32),
    ('spec_paediatrics','Paediatrics consultation','specialist',700000,33),
    ('spec_orthopaedics','Orthopaedics consultation','specialist',800000,34),
    ('spec_ophthalmology','Ophthalmology consultation','specialist',700000,35),
    ('spec_dermatology','Dermatology consultation','specialist',700000,36),
    ('spec_nephrology','Nephrology consultation','specialist',1000000,37),
    ('spec_general_surgery','General Surgery consultation','specialist',800000,38)
  ) AS v(code,name,cat,amt,ord)
  WHERE NOT EXISTS (SELECT 1 FROM public.hospital_service_prices p WHERE p.hospital_id=_hospital_id AND p.code=v.code);
$$;
REVOKE ALL ON FUNCTION public.seed_hospital_extra_prices(uuid) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.seed_hospital_extra_prices_trg()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN PERFORM public.seed_hospital_extra_prices(NEW.id); RETURN NEW; END $$;
REVOKE ALL ON FUNCTION public.seed_hospital_extra_prices_trg() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER trg_seed_hospital_extra_prices AFTER INSERT ON public.hospitals
FOR EACH ROW EXECUTE FUNCTION public.seed_hospital_extra_prices_trg();

SELECT public.seed_hospital_extra_prices(id) FROM public.hospitals;