CREATE OR REPLACE FUNCTION public.generate_staff_code()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  abbr text; prefix text; hname text; n int;
BEGIN
  IF NEW.staff_code IS NULL OR NEW.staff_code = '' THEN
    PERFORM pg_advisory_xact_lock(hashtext('staff_code:' || coalesce(NEW.hospital_id::text, '')));
    SELECT name INTO hname FROM public.hospitals WHERE id = NEW.hospital_id;
    SELECT upper(string_agg(left(w, 1), '')) INTO prefix
      FROM (SELECT w FROM regexp_split_to_table(coalesce(hname, 'H'), '\s+') AS w WHERE w <> '' LIMIT 2) t;
    abbr := get_role_abbr(NEW.job_role::text);
    SELECT coalesce(max(nullif(regexp_replace(staff_code, '^.*/', ''), '')::int), 0) + 1 INTO n
      FROM public.hospital_staff
      WHERE hospital_id IS NOT DISTINCT FROM NEW.hospital_id AND staff_code ~ '/[0-9]+$';
    NEW.staff_code := coalesce(prefix, 'H') || '/' || abbr || '/' || lpad(n::text, 4, '0');
  END IF;
  RETURN NEW;
END $$;