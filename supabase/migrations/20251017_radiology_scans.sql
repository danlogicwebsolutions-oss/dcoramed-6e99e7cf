-- Radiology Module - separate from Lab
CREATE TABLE IF NOT EXISTS public.radiology_scans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id UUID REFERENCES public.hospitals(id) ON DELETE CASCADE,
  patient_name TEXT NOT NULL,
  patient_id TEXT NOT NULL,
  modality TEXT NOT NULL CHECK (modality IN ('X-Ray','CT','MRI','Ultrasound','Fluoroscopy')),
  body_part TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'routine' CHECK (priority IN ('routine','urgent','stat')),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','in_progress','completed','cancelled')),
  ordered_by TEXT,
  report_text TEXT,
  pacs_id TEXT,
  dicom_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE public.radiology_scans ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "allow_all_radiology" ON public.radiology_scans;
CREATE POLICY "allow_all_radiology" ON public.radiology_scans FOR ALL TO authenticated USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "allow_anon_radiology" ON public.radiology_scans;
CREATE POLICY "allow_anon_radiology" ON public.radiology_scans FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE INDEX IF NOT EXISTS idx_radiology_hospital_id ON public.radiology_scans(hospital_id);
CREATE INDEX IF NOT EXISTS idx_radiology_status ON public.radiology_scans(status);
CREATE INDEX IF NOT EXISTS idx_radiology_patient_id ON public.radiology_scans(patient_id);
CREATE INDEX IF NOT EXISTS idx_radiology_created_at ON public.radiology_scans(created_at DESC);
