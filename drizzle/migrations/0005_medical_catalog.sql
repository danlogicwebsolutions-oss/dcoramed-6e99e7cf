CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA extensions;

CREATE TABLE IF NOT EXISTS public.master_medical_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code VARCHAR(50) UNIQUE NOT NULL,
  name TEXT NOT NULL,
  category VARCHAR(50) NOT NULL CHECK (category IN ('DIAGNOSIS','PROCEDURE','IMAGING','LAB','DRUG')),
  description TEXT,
  dose_form TEXT,
  strength TEXT,
  concentration TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Backfill for existing DB
ALTER TABLE public.master_medical_items ADD COLUMN IF NOT EXISTS dose_form TEXT;
ALTER TABLE public.master_medical_items ADD COLUMN IF NOT EXISTS strength TEXT;
ALTER TABLE public.master_medical_items ADD COLUMN IF NOT EXISTS concentration TEXT;
ALTER TABLE public.master_medical_items DROP CONSTRAINT IF EXISTS master_medical_items_category_check;
ALTER TABLE public.master_medical_items ADD CONSTRAINT master_medical_items_category_check CHECK (category IN ('DIAGNOSIS','PROCEDURE','IMAGING','LAB','DRUG'));

CREATE INDEX IF NOT EXISTS idx_master_items_trgm ON public.master_medical_items USING gin (name extensions.gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_master_items_code_trgm ON public.master_medical_items USING gin (code extensions.gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_master_items_strength ON public.master_medical_items (strength);
GRANT SELECT ON public.master_medical_items TO authenticated;
GRANT ALL ON public.master_medical_items TO service_role;
ALTER TABLE public.master_medical_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Care staff read master catalog" ON public.master_medical_items;
CREATE POLICY "Care staff read master catalog" ON public.master_medical_items FOR SELECT TO authenticated USING (public.is_care_staff(auth.uid()));
DROP POLICY IF EXISTS "Platform admin manage master catalog" ON public.master_medical_items;
CREATE POLICY "Platform admin manage master catalog" ON public.master_medical_items FOR ALL TO authenticated USING (public.has_role(auth.uid(),'platform_admin')) WITH CHECK (public.has_role(auth.uid(),'platform_admin'));
GRANT INSERT, UPDATE, DELETE ON public.master_medical_items TO authenticated;

INSERT INTO public.master_medical_items (code, name, category)
SELECT DISTINCT ON (code) code, title, 'DIAGNOSIS' FROM public.diagnoses WHERE code IS NOT NULL AND title IS NOT NULL
ON CONFLICT (code) DO NOTHING;

CREATE TABLE IF NOT EXISTS public.hospital_catalog_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id UUID NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  master_item_id UUID REFERENCES public.master_medical_items(id) ON DELETE CASCADE,
  custom_code VARCHAR(50),
  custom_name TEXT,
  category VARCHAR(50) NOT NULL CHECK (category IN ('DIAGNOSIS','PROCEDURE','IMAGING','LAB','DRUG')),
  price NUMERIC(12,2) NOT NULL DEFAULT 0 CHECK (price >= 0),
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT unique_hospital_master_item UNIQUE (hospital_id, master_item_id),
  CONSTRAINT custom_or_master CHECK (master_item_id IS NOT NULL OR custom_name IS NOT NULL)
);
ALTER TABLE public.hospital_catalog_items DROP CONSTRAINT IF EXISTS hospital_catalog_items_category_check;
ALTER TABLE public.hospital_catalog_items ADD CONSTRAINT hospital_catalog_items_category_check CHECK (category IN ('DIAGNOSIS','PROCEDURE','IMAGING','LAB','DRUG'));
CREATE INDEX IF NOT EXISTS idx_hospital_catalog_lookup ON public.hospital_catalog_items (hospital_id, is_active);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.hospital_catalog_items TO authenticated;
GRANT ALL ON public.hospital_catalog_items TO service_role;
ALTER TABLE public.hospital_catalog_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Hospital staff read catalog" ON public.hospital_catalog_items;
CREATE POLICY "Hospital staff read catalog" ON public.hospital_catalog_items FOR SELECT TO authenticated USING (public.is_hospital_staff(hospital_id, auth.uid()));
DROP POLICY IF EXISTS "Hospital admin insert catalog" ON public.hospital_catalog_items;
CREATE POLICY "Hospital admin insert catalog" ON public.hospital_catalog_items FOR INSERT TO authenticated WITH CHECK (public.is_hospital_admin(hospital_id, auth.uid()));
DROP POLICY IF EXISTS "Hospital admin update catalog" ON public.hospital_catalog_items;
CREATE POLICY "Hospital admin update catalog" ON public.hospital_catalog_items FOR UPDATE TO authenticated USING (public.is_hospital_admin(hospital_id, auth.uid())) WITH CHECK (public.is_hospital_admin(hospital_id, auth.uid()));
DROP POLICY IF EXISTS "Hospital admin delete catalog" ON public.hospital_catalog_items;
CREATE POLICY "Hospital admin delete catalog" ON public.hospital_catalog_items FOR DELETE TO authenticated USING (public.is_hospital_admin(hospital_id, auth.uid()));
