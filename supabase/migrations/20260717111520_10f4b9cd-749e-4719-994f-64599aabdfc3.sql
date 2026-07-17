
-- ============ PRESCRIPTIONS ============
CREATE TABLE public.prescriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  patient_id UUID REFERENCES public.patients(id) ON DELETE CASCADE,
  provider_id UUID REFERENCES public.providers(id) ON DELETE SET NULL,
  patient_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  provider_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  medication TEXT NOT NULL,
  dosage TEXT NOT NULL,
  frequency TEXT NOT NULL,
  duration TEXT NOT NULL,
  instructions TEXT,
  is_controlled BOOLEAN NOT NULL DEFAULT false,
  status TEXT NOT NULL DEFAULT 'active',
  signed_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.prescriptions TO authenticated;
GRANT ALL ON public.prescriptions TO service_role;
ALTER TABLE public.prescriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "patient reads own scripts" ON public.prescriptions FOR SELECT TO authenticated USING (patient_user_id = auth.uid());
CREATE POLICY "provider reads own scripts" ON public.prescriptions FOR SELECT TO authenticated USING (provider_user_id = auth.uid());
CREATE POLICY "provider writes scripts" ON public.prescriptions FOR INSERT TO authenticated WITH CHECK (provider_user_id = auth.uid());
CREATE POLICY "provider updates own scripts" ON public.prescriptions FOR UPDATE TO authenticated USING (provider_user_id = auth.uid());
CREATE POLICY "pharmacy reads active scripts" ON public.prescriptions FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'pharmacy_admin'));
CREATE TRIGGER trg_prescriptions_updated BEFORE UPDATE ON public.prescriptions FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ LAB ORDERS ============
CREATE TABLE public.lab_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  patient_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  provider_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  tests TEXT[] NOT NULL,
  clinical_notes TEXT,
  status TEXT NOT NULL DEFAULT 'ordered',
  result_url TEXT,
  result_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.lab_orders TO authenticated;
GRANT ALL ON public.lab_orders TO service_role;
ALTER TABLE public.lab_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "patient reads own labs" ON public.lab_orders FOR SELECT TO authenticated USING (patient_user_id = auth.uid());
CREATE POLICY "provider reads own labs" ON public.lab_orders FOR SELECT TO authenticated USING (provider_user_id = auth.uid());
CREATE POLICY "provider writes labs" ON public.lab_orders FOR INSERT TO authenticated WITH CHECK (provider_user_id = auth.uid());
CREATE POLICY "provider updates own labs" ON public.lab_orders FOR UPDATE TO authenticated USING (provider_user_id = auth.uid());
CREATE POLICY "lab reads all orders" ON public.lab_orders FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'lab_admin'));
CREATE POLICY "lab updates orders" ON public.lab_orders FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'lab_admin'));
CREATE TRIGGER trg_lab_updated BEFORE UPDATE ON public.lab_orders FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ PHARMACY ORDERS ============
CREATE TABLE public.pharmacy_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prescription_id UUID REFERENCES public.prescriptions(id) ON DELETE CASCADE,
  patient_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  delivery_address TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  amount_ngn NUMERIC(12,2),
  paystack_reference TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pharmacy_orders TO authenticated;
GRANT ALL ON public.pharmacy_orders TO service_role;
ALTER TABLE public.pharmacy_orders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "patient reads own pharmacy" ON public.pharmacy_orders FOR SELECT TO authenticated USING (patient_user_id = auth.uid());
CREATE POLICY "patient creates pharmacy" ON public.pharmacy_orders FOR INSERT TO authenticated WITH CHECK (patient_user_id = auth.uid());
CREATE POLICY "pharmacy reads all" ON public.pharmacy_orders FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'pharmacy_admin'));
CREATE POLICY "pharmacy updates all" ON public.pharmacy_orders FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'pharmacy_admin'));
CREATE TRIGGER trg_pharmacy_updated BEFORE UPDATE ON public.pharmacy_orders FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ CONSULT MESSAGES (realtime chat) ============
CREATE TABLE public.consult_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID NOT NULL REFERENCES public.bookings(id) ON DELETE CASCADE,
  sender_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  sender_role TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.consult_messages TO authenticated;
GRANT ALL ON public.consult_messages TO service_role;
ALTER TABLE public.consult_messages ENABLE ROW LEVEL SECURITY;
-- Only the two parties on a booking can read or write
CREATE POLICY "booking parties read msgs" ON public.consult_messages FOR SELECT TO authenticated USING (
  EXISTS (SELECT 1 FROM public.bookings b
    LEFT JOIN public.patients pt ON pt.id = b.patient_id
    LEFT JOIN public.providers pv ON pv.id = b.provider_id
    WHERE b.id = consult_messages.booking_id AND (pt.user_id = auth.uid() OR pv.user_id = auth.uid()))
);
CREATE POLICY "booking parties write msgs" ON public.consult_messages FOR INSERT TO authenticated WITH CHECK (
  sender_user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.bookings b
    LEFT JOIN public.patients pt ON pt.id = b.patient_id
    LEFT JOIN public.providers pv ON pv.id = b.provider_id
    WHERE b.id = consult_messages.booking_id AND (pt.user_id = auth.uid() OR pv.user_id = auth.uid()))
);
ALTER PUBLICATION supabase_realtime ADD TABLE public.consult_messages;

-- ============ PAYMENTS ============
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  patient_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  paystack_reference TEXT UNIQUE NOT NULL,
  amount_ngn NUMERIC(12,2) NOT NULL,
  platform_amount_ngn NUMERIC(12,2),
  provider_amount_ngn NUMERIC(12,2),
  status TEXT NOT NULL DEFAULT 'pending',
  channel TEXT,
  paid_at TIMESTAMPTZ,
  raw_event JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.payments TO authenticated;
GRANT ALL ON public.payments TO service_role;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
CREATE POLICY "patient reads own payments" ON public.payments FOR SELECT TO authenticated USING (patient_user_id = auth.uid());
CREATE POLICY "admin reads all payments" ON public.payments FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'platform_admin'));
CREATE TRIGGER trg_payments_updated BEFORE UPDATE ON public.payments FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ============ HMO CLAIMS ============
CREATE TABLE public.hmo_claims (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id UUID REFERENCES public.bookings(id) ON DELETE SET NULL,
  patient_user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  provider_user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  hmo_provider TEXT NOT NULL,
  member_number TEXT NOT NULL,
  amount_ngn NUMERIC(12,2) NOT NULL,
  diagnosis_code TEXT,
  status TEXT NOT NULL DEFAULT 'submitted',
  hmo_reference TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.hmo_claims TO authenticated;
GRANT ALL ON public.hmo_claims TO service_role;
ALTER TABLE public.hmo_claims ENABLE ROW LEVEL SECURITY;
CREATE POLICY "patient reads own claims" ON public.hmo_claims FOR SELECT TO authenticated USING (patient_user_id = auth.uid());
CREATE POLICY "patient creates own claims" ON public.hmo_claims FOR INSERT TO authenticated WITH CHECK (patient_user_id = auth.uid());
CREATE POLICY "provider reads related claims" ON public.hmo_claims FOR SELECT TO authenticated USING (provider_user_id = auth.uid());
CREATE POLICY "hmo admin reads all" ON public.hmo_claims FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'hmo_admin'));
CREATE POLICY "hmo admin updates" ON public.hmo_claims FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'hmo_admin'));
CREATE TRIGGER trg_hmo_updated BEFORE UPDATE ON public.hmo_claims FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
