-- One authoritative NHIS tariff feeds doctor selection, vetting and billing.
ALTER TABLE public.hospital_nhis_price_list
  ADD COLUMN IF NOT EXISTS code text,
  ADD COLUMN IF NOT EXISTS dosage_form text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS strengths text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS presentation text NOT NULL DEFAULT '';

WITH numbered AS (
  SELECT id, 'NHIS-' || lpad((row_number() OVER (PARTITION BY hospital_id ORDER BY service_name, id))::text, 4, '0') AS new_code
  FROM public.hospital_nhis_price_list
  WHERE code IS NULL OR btrim(code) = ''
)
UPDATE public.hospital_nhis_price_list p
SET code = n.new_code
FROM numbered n
WHERE n.id = p.id;

ALTER TABLE public.hospital_nhis_price_list ALTER COLUMN code SET NOT NULL;
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'hospital_nhis_price_list_hospital_id_code_key') THEN
    ALTER TABLE public.hospital_nhis_price_list
      ADD CONSTRAINT hospital_nhis_price_list_hospital_id_code_key UNIQUE (hospital_id, code);
  END IF;
END $$;

DROP POLICY IF EXISTS "Allow public read" ON public.hospital_nhis_price_list;

DO $$
BEGIN
  IF to_regclass('public.nhis_tariffs') IS NOT NULL THEN
    INSERT INTO public.hospital_nhis_price_list (
      hospital_id, code, service_name, category, nhis_price, private_price,
      is_nhis_covered, requires_approval, dosage_form, strengths, presentation
    )
    SELECT hospital_id, upper(code),
      concat_ws(' ', nullif(btrim(drug), ''), nullif(btrim(strengths), ''), nullif(btrim(dosage_form), '')),
      'pharmacy', price, price, percentage = 10, false,
      coalesce(dosage_form, ''), coalesce(strengths, ''), coalesce(presentation, '')
    FROM public.nhis_tariffs
    ON CONFLICT (hospital_id, service_name) DO UPDATE SET
      code = excluded.code, nhis_price = excluded.nhis_price,
      private_price = excluded.private_price, is_nhis_covered = excluded.is_nhis_covered,
      requires_approval = false, dosage_form = excluded.dosage_form,
      strengths = excluded.strengths, presentation = excluded.presentation;

    EXECUTE 'REVOKE ALL ON public.nhis_tariffs FROM anon, authenticated';
    EXECUTE 'GRANT SELECT, INSERT, UPDATE, DELETE ON public.nhis_tariffs TO authenticated';
    EXECUTE 'GRANT ALL ON public.nhis_tariffs TO service_role';
    DROP POLICY IF EXISTS "hospital read nhis_tariffs" ON public.nhis_tariffs;
    DROP POLICY IF EXISTS "hospital write nhis_tariffs" ON public.nhis_tariffs;
    CREATE POLICY "hospital read nhis_tariffs" ON public.nhis_tariffs
      FOR SELECT TO authenticated USING (public.is_hospital_staff(hospital_id, auth.uid()));
    CREATE POLICY "hospital write nhis_tariffs" ON public.nhis_tariffs
      FOR ALL TO authenticated USING (public.is_hospital_admin(hospital_id, auth.uid()))
      WITH CHECK (public.is_hospital_admin(hospital_id, auth.uid()));
  END IF;
END $$;