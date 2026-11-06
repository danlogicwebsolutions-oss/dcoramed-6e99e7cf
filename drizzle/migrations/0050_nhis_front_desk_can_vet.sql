DO $$
DECLARE f text; d text;
BEGIN
  FOREACH f IN ARRAY ARRAY['public.hms_vet_order(text,uuid,text,numeric,integer)'] LOOP
    d := pg_get_functiondef(f::regprocedure);
    d := replace(d, 'ARRAY[''hospital_admin'',''nhis_billing_officer'']', 'ARRAY[''hospital_admin'',''nhis_billing_officer'',''nhis_front_desk'']');
    EXECUTE d;
  END LOOP;
  BEGIN
    d := pg_get_functiondef('public.hms_reject_insurance_rx'::regproc);
    IF position('nhis_front_desk' in d) = 0 THEN
      d := replace(d, '''nhis_billing_officer''', '''nhis_billing_officer'',''nhis_front_desk''');
      EXECUTE d;
    END IF;
  EXCEPTION WHEN undefined_function THEN NULL;
  END;
END $$;