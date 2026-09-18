CREATE TABLE public.local_sync_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid REFERENCES public.hospitals(id) ON DELETE CASCADE,
  kind text NOT NULL,
  reference_id uuid,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'pending_sync',
  attempts integer NOT NULL DEFAULT 0,
  last_error text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  synced_at timestamptz
);

CREATE INDEX local_sync_queue_hospital_status_idx ON public.local_sync_queue (hospital_id, status, created_at DESC);

GRANT SELECT, INSERT, UPDATE ON public.local_sync_queue TO authenticated;
GRANT ALL ON public.local_sync_queue TO service_role;

ALTER TABLE public.local_sync_queue ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Hospital staff read their sync queue"
ON public.local_sync_queue FOR SELECT TO authenticated
USING (hospital_id IS NOT NULL AND public.is_hospital_staff(hospital_id, auth.uid()));

CREATE POLICY "Hospital staff queue records"
ON public.local_sync_queue FOR INSERT TO authenticated
WITH CHECK (hospital_id IS NOT NULL AND public.is_hospital_staff(hospital_id, auth.uid()));

CREATE POLICY "Hospital staff update their sync queue"
ON public.local_sync_queue FOR UPDATE TO authenticated
USING (hospital_id IS NOT NULL AND public.is_hospital_staff(hospital_id, auth.uid()))
WITH CHECK (hospital_id IS NOT NULL AND public.is_hospital_staff(hospital_id, auth.uid()));