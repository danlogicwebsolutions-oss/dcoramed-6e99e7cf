CREATE TABLE public.inventory_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  sku text,
  batch_number text,
  expiry_date date,
  stock integer NOT NULL DEFAULT 0,
  reorder_level integer NOT NULL DEFAULT 0,
  unit_price_ngn numeric,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.inventory_items TO authenticated;
GRANT ALL ON public.inventory_items TO service_role;
ALTER TABLE public.inventory_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "inventory_owner_all" ON public.inventory_items FOR ALL TO authenticated
  USING (owner_user_id = auth.uid()) WITH CHECK (owner_user_id = auth.uid());
CREATE POLICY "inventory_admin_read" ON public.inventory_items FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'platform_admin'));
CREATE TRIGGER inventory_items_updated_at BEFORE UPDATE ON public.inventory_items
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.provider_ratings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL UNIQUE REFERENCES public.bookings(id) ON DELETE CASCADE,
  provider_user_id uuid NOT NULL,
  patient_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  rating smallint NOT NULL,
  comment text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.provider_ratings TO authenticated;
GRANT SELECT ON public.provider_ratings TO anon;
GRANT ALL ON public.provider_ratings TO service_role;
ALTER TABLE public.provider_ratings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "ratings_public_read" ON public.provider_ratings FOR SELECT TO authenticated, anon USING (true);
CREATE POLICY "ratings_patient_insert" ON public.provider_ratings FOR INSERT TO authenticated
  WITH CHECK (patient_user_id = auth.uid() AND rating BETWEEN 1 AND 5);
CREATE POLICY "ratings_patient_update" ON public.provider_ratings FOR UPDATE TO authenticated
  USING (patient_user_id = auth.uid()) WITH CHECK (patient_user_id = auth.uid() AND rating BETWEEN 1 AND 5);
CREATE TRIGGER provider_ratings_updated_at BEFORE UPDATE ON public.provider_ratings
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.disputes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  raised_by_user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  raised_by_role text,
  booking_id uuid REFERENCES public.bookings(id) ON DELETE SET NULL,
  category text NOT NULL,
  subject text NOT NULL,
  description text NOT NULL,
  status text NOT NULL DEFAULT 'open',
  resolution_note text,
  handled_by uuid,
  handled_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.disputes TO authenticated;
GRANT ALL ON public.disputes TO service_role;
ALTER TABLE public.disputes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "disputes_own_read" ON public.disputes FOR SELECT TO authenticated
  USING (raised_by_user_id = auth.uid() OR public.has_role(auth.uid(), 'platform_admin'));
CREATE POLICY "disputes_own_insert" ON public.disputes FOR INSERT TO authenticated
  WITH CHECK (raised_by_user_id = auth.uid());
CREATE POLICY "disputes_admin_update" ON public.disputes FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'platform_admin')) WITH CHECK (public.has_role(auth.uid(), 'platform_admin'));
CREATE TRIGGER disputes_updated_at BEFORE UPDATE ON public.disputes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE public.policy_acceptances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  policy_kind text NOT NULL,
  policy_version text NOT NULL,
  accepted_at timestamptz NOT NULL DEFAULT now(),
  source_hint text,
  UNIQUE (user_id, policy_kind, policy_version)
);
GRANT SELECT, INSERT ON public.policy_acceptances TO authenticated;
GRANT ALL ON public.policy_acceptances TO service_role;
ALTER TABLE public.policy_acceptances ENABLE ROW LEVEL SECURITY;
CREATE POLICY "policy_own_read" ON public.policy_acceptances FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'platform_admin'));
CREATE POLICY "policy_own_insert" ON public.policy_acceptances FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

ALTER TABLE public.providers ADD COLUMN IF NOT EXISTS license_expiry_date date;
ALTER TABLE public.providers ADD COLUMN IF NOT EXISTS license_expiry_reminder_sent_at timestamptz;