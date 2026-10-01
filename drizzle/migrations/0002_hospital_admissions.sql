CREATE TABLE public.hospital_admissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL REFERENCES public.hospitals(id) ON DELETE CASCADE,
  hospital_patient_id uuid NOT NULL REFERENCES public.hospital_patients(id) ON DELETE CASCADE,
  encounter_id uuid REFERENCES public.hospital_encounters(id) ON DELETE SET NULL,
  ward_name text NOT NULL DEFAULT '',
  bed_number text NOT NULL DEFAULT '',
  admission_reason text NOT NULL DEFAULT '',
  attending_doctor text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'admitted' CHECK (status IN ('outpatient','observation','admitted','discharged')),
  admitted_by uuid,
  admitted_at timestamptz NOT NULL DEFAULT now(),
  discharged_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.hospital_admissions TO authenticated;
GRANT ALL ON public.hospital_admissions TO service_role;
ALTER TABLE public.hospital_admissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Clinicians read admissions" ON public.hospital_admissions FOR SELECT TO authenticated
  USING (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['doctor','nurse']));
CREATE POLICY "Clinicians admit" ON public.hospital_admissions FOR INSERT TO authenticated
  WITH CHECK (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['doctor','nurse']) AND admitted_by = auth.uid());
CREATE POLICY "Clinicians update admissions" ON public.hospital_admissions FOR UPDATE TO authenticated
  USING (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['doctor','nurse']))
  WITH CHECK (public.has_hospital_role(hospital_id, auth.uid(), ARRAY['doctor','nurse']));
CREATE INDEX hospital_admissions_patient_idx ON public.hospital_admissions(hospital_patient_id, admitted_at DESC);
CREATE TRIGGER hospital_admissions_updated BEFORE UPDATE ON public.hospital_admissions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();