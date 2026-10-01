DO $$ DECLARE r record; BEGIN
FOR r IN SELECT conrelid::regclass t, conname FROM pg_constraint WHERE conrelid IN ('public.master_medical_items'::regclass,'public.hospital_catalog_items'::regclass) AND contype='c' AND pg_get_constraintdef(oid) LIKE '%DIAGNOSIS%' LOOP
EXECUTE format('ALTER TABLE %s DROP CONSTRAINT %I', r.t, r.conname); END LOOP; END $$;
ALTER TABLE public.master_medical_items ADD CONSTRAINT master_medical_items_category_check CHECK (category IN ('DIAGNOSIS','PROCEDURE','IMAGING','LAB','DRUG'));
ALTER TABLE public.hospital_catalog_items ADD CONSTRAINT hospital_catalog_items_category_check CHECK (category IN ('DIAGNOSIS','PROCEDURE','IMAGING','LAB','DRUG'));