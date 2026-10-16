-- Radiology (Scan) Department — separate from Lab (VH/LAB vs VH/RAD)
-- Run this in the Supabase SQL editor if the tables do not exist yet.

-- 1. job_role enum: add 'radiology' (idempotent)
ALTER TYPE job_role ADD VALUE IF NOT EXISTS 'radiology';

-- 2. radiology_orders
CREATE TABLE IF NOT EXISTS public.radiology_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id UUID REFERENCES public.hospitals(id),
  patient_id UUID,
  patient_name TEXT NOT NULL,
  exam_type TEXT NOT NULL CHECK (exam_type IN ('X-Ray','Ultrasound','CT Scan','MRI','Mammography','Fluoroscopy')),
  body_part TEXT NOT NULL,
  clinical_notes TEXT,
  priority TEXT DEFAULT 'routine' CHECK (priority IN ('routine','urgent','stat')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','in_progress','completed','cancelled')),
  ordered_by UUID REFERENCES public.hospital_staff(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. radiology_results
CREATE TABLE IF NOT EXISTS public.radiology_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID REFERENCES public.radiology_orders(id) ON DELETE CASCADE,
  hospital_id UUID REFERENCES public.hospitals(id),
  findings TEXT NOT NULL,
  impression TEXT,
  recommendation TEXT,
  reported_by UUID REFERENCES public.hospital_staff(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Row Level Security
ALTER TABLE public.radiology_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.radiology_results ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "allow all" ON public.radiology_orders;
DROP POLICY IF EXISTS "allow all" ON public.radiology_results;

CREATE POLICY "allow all" ON public.radiology_orders FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "allow all" ON public.radiology_results FOR ALL USING (true) WITH CHECK (true);

-- 5. Separate staff-code counter for VH/RAD (distinct from VH/LAB)
CREATE OR REPLACE FUNCTION generate_staff_code(p_prefix text DEFAULT 'VH')
RETURNS text AS $$
DECLARE
  v_seq integer;
  v_code text;
BEGIN
  IF p_prefix = 'VH/LAB' THEN
    SELECT COALESCE(MAX(CAST(SUBSTRING(staff_code FROM 6) AS INTEGER)), 0) + 1
      INTO v_seq
    FROM hospital_staff
    WHERE staff_code LIKE 'VH/LAB/%';
  ELSIF p_prefix = 'VH/RAD' THEN
    SELECT COALESCE(MAX(CAST(SUBSTRING(staff_code FROM 6) AS INTEGER)), 0) + 1
      INTO v_seq
    FROM hospital_staff
    WHERE staff_code LIKE 'VH/RAD/%';
  ELSE
    SELECT COALESCE(MAX(CAST(SUBSTRING(staff_code FROM 4) AS INTEGER)), 0) + 1
      INTO v_seq
    FROM hospital_staff
    WHERE staff_code LIKE p_prefix || '/%';
  END IF;
  v_code := p_prefix || '/' || LPAD(v_seq::text, 4, '0');
  RETURN v_code;
END;
$$ LANGUAGE plpgsql;