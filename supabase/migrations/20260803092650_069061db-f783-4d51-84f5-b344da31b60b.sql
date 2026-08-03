CREATE TABLE public.provider_verification_audit (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  provider_id uuid NOT NULL REFERENCES public.providers(id) ON DELETE CASCADE,
  actor_user_id uuid,
  action text NOT NULL,
  note text,
  checklist jsonb,
  previous_status text,
  new_status text,
  paystack_subaccount_code text,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.provider_verification_audit TO authenticated;
GRANT ALL ON public.provider_verification_audit TO service_role;

ALTER TABLE public.provider_verification_audit ENABLE ROW LEVEL SECURITY;

CREATE POLICY "pva_admin_read" ON public.provider_verification_audit
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'platform_admin'::public.app_role));

CREATE POLICY "pva_provider_read_own" ON public.provider_verification_audit
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.providers p WHERE p.id = provider_id AND p.user_id = auth.uid()));

CREATE POLICY "pva_insert_admin_or_owner" ON public.provider_verification_audit
  FOR INSERT TO authenticated
  WITH CHECK (
    actor_user_id = auth.uid()
    AND (
      public.has_role(auth.uid(), 'platform_admin'::public.app_role)
      OR EXISTS (SELECT 1 FROM public.providers p WHERE p.id = provider_id AND p.user_id = auth.uid())
    )
  );

CREATE POLICY "pva_no_update" ON public.provider_verification_audit FOR UPDATE TO authenticated USING (false);
CREATE POLICY "pva_no_delete" ON public.provider_verification_audit FOR DELETE TO authenticated USING (false);

CREATE INDEX idx_pva_provider ON public.provider_verification_audit(provider_id, created_at DESC);