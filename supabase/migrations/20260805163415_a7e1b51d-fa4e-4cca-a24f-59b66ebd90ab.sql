
-- 1. Prevent overlapping active availability blocks -------------------------
CREATE OR REPLACE FUNCTION public.prevent_availability_overlap()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  clash record;
BEGIN
  IF NEW.end_time <= NEW.start_time THEN
    RAISE EXCEPTION 'End time must be after the start time.' USING ERRCODE = 'check_violation';
  END IF;
  IF COALESCE(NEW.slot_minutes, 0) < 5 THEN
    RAISE EXCEPTION 'Slot length must be at least 5 minutes.' USING ERRCODE = 'check_violation';
  END IF;
  IF NOT NEW.active THEN
    RETURN NEW;
  END IF;

  SELECT a.start_time, a.end_time INTO clash
  FROM public.provider_availability a
  WHERE a.provider_id = NEW.provider_id
    AND a.day_of_week = NEW.day_of_week
    AND a.active
    AND a.id IS DISTINCT FROM NEW.id
    AND a.start_time < NEW.end_time
    AND a.end_time > NEW.start_time
  LIMIT 1;

  IF FOUND THEN
    RAISE EXCEPTION 'This block overlaps an existing active block (% - %) on the same day. Adjust the times or pause the other block first.',
      to_char(clash.start_time, 'HH24:MI'), to_char(clash.end_time, 'HH24:MI')
      USING ERRCODE = 'check_violation';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_prevent_availability_overlap ON public.provider_availability;
CREATE TRIGGER trg_prevent_availability_overlap
BEFORE INSERT OR UPDATE ON public.provider_availability
FOR EACH ROW EXECUTE FUNCTION public.prevent_availability_overlap();

-- 2. Session price must be set before a provider is bookable ----------------
CREATE OR REPLACE FUNCTION public.list_provider_directory()
RETURNS TABLE (
  id uuid, user_id uuid, full_name text, provider_type text,
  verification_status text, consultation_fee_kobo integer,
  photo_url text, specialty text, availability_set boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT p.id, p.user_id, p.full_name, p.provider_type, p.verification_status,
         p.consultation_fee_kobo, p.photo_url, p.specialty, true
  FROM public.providers p
  WHERE p.is_active
    AND lower(p.verification_status) IN ('active', 'verified', 'approved')
    AND COALESCE(p.consultation_fee_kobo, 0) >= 50000
    AND EXISTS (
      SELECT 1 FROM public.provider_availability a
      WHERE a.provider_id = p.id AND a.active
    );
$$;

-- 3. Versioned patient document library -------------------------------------
CREATE TABLE public.patient_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_user_id uuid NOT NULL,
  patient_id uuid REFERENCES public.patients(id) ON DELETE SET NULL,
  doc_group_id uuid NOT NULL DEFAULT gen_random_uuid(),
  version integer NOT NULL DEFAULT 1,
  title text NOT NULL,
  note text,
  file_path text NOT NULL,
  file_name text NOT NULL,
  content_type text,
  size_bytes integer,
  uploaded_by uuid NOT NULL,
  uploader_role text NOT NULL DEFAULT 'patient',
  deleted_at timestamptz,
  deleted_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (doc_group_id, version)
);

CREATE INDEX idx_patient_documents_owner ON public.patient_documents(patient_user_id, doc_group_id, version DESC);

GRANT SELECT, INSERT, UPDATE ON public.patient_documents TO authenticated;
GRANT ALL ON public.patient_documents TO service_role;

ALTER TABLE public.patient_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Patients read own documents"
ON public.patient_documents FOR SELECT TO authenticated
USING (patient_user_id = auth.uid());

CREATE POLICY "Booked providers read patient documents"
ON public.patient_documents FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.bookings b
    JOIN public.providers pr ON pr.id = b.provider_id
    JOIN public.patients pa ON pa.id = b.patient_id
    WHERE pr.user_id = auth.uid()
      AND pa.user_id = public.patient_documents.patient_user_id
  )
);

CREATE POLICY "Patients add own documents"
ON public.patient_documents FOR INSERT TO authenticated
WITH CHECK (patient_user_id = auth.uid() AND uploaded_by = auth.uid());

CREATE POLICY "Patients soft-delete own documents"
ON public.patient_documents FOR UPDATE TO authenticated
USING (patient_user_id = auth.uid())
WITH CHECK (patient_user_id = auth.uid());

CREATE TRIGGER trg_patient_documents_updated
BEFORE UPDATE ON public.patient_documents
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Immutability: only the removal fields may change after insert.
CREATE OR REPLACE FUNCTION public.protect_patient_document_versions()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.file_path IS DISTINCT FROM OLD.file_path
     OR NEW.doc_group_id IS DISTINCT FROM OLD.doc_group_id
     OR NEW.version IS DISTINCT FROM OLD.version
     OR NEW.patient_user_id IS DISTINCT FROM OLD.patient_user_id
     OR NEW.uploaded_by IS DISTINCT FROM OLD.uploaded_by
     OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'Document versions are immutable. Upload a new version instead.'
      USING ERRCODE = 'check_violation';
  END IF;
  IF OLD.deleted_at IS NOT NULL AND NEW.deleted_at IS NULL THEN
    RAISE EXCEPTION 'A removed document version cannot be restored.'
      USING ERRCODE = 'check_violation';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_protect_patient_document_versions
BEFORE UPDATE ON public.patient_documents
FOR EACH ROW EXECUTE FUNCTION public.protect_patient_document_versions();

-- 4. Storage policies for the private patient-documents bucket --------------
CREATE POLICY "Patients manage own document files"
ON storage.objects FOR ALL TO authenticated
USING (bucket_id = 'patient-documents' AND (storage.foldername(name))[1] = auth.uid()::text)
WITH CHECK (bucket_id = 'patient-documents' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Booked providers read patient document files"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'patient-documents'
  AND EXISTS (
    SELECT 1
    FROM public.bookings b
    JOIN public.providers pr ON pr.id = b.provider_id
    JOIN public.patients pa ON pa.id = b.patient_id
    WHERE pr.user_id = auth.uid()
      AND pa.user_id::text = (storage.foldername(storage.objects.name))[1]
  )
);
