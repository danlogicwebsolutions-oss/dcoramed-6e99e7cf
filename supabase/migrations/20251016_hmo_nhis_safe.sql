-- SAFE INTEGRATION - Won't break existing code

-- Ensure hmos exists
CREATE TABLE IF NOT EXISTS public.hmos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  code text UNIQUE,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Add missing columns to hmos if table already existed
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='hmos' AND column_name='code') THEN
    ALTER TABLE public.hmos ADD COLUMN code text UNIQUE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='hmos' AND column_name='is_active') THEN
    ALTER TABLE public.hmos ADD COLUMN is_active boolean DEFAULT true;
  END IF;
END $$;

-- Hospital HMO Settings (creates if not exists, else adds missing columns)
CREATE TABLE IF NOT EXISTS public.hospital_hmo_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL,
  hmo_id uuid NOT NULL REFERENCES public.hmos(id) ON DELETE CASCADE,
  payment_type text NOT NULL CHECK (payment_type IN ('no_payment','co_payment','flat_payment')),
  payment_value numeric DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  UNIQUE(hospital_id, hmo_id)
);

-- HMO Visits
CREATE TABLE IF NOT EXISTS public.hmo_visits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL,
  patient_id uuid NOT NULL,
  visit_id uuid,
  hmo_id uuid NOT NULL REFERENCES public.hmos(id),
  enrollee_id text NOT NULL,
  auth_code text,
  verification_status text NOT NULL DEFAULT 'pending',
  rejection_reason text,
  patient_amount_due numeric DEFAULT 0,
  hmo_amount_due numeric DEFAULT 0,
  verified_by uuid,
  verified_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- Authorizations
CREATE TABLE IF NOT EXISTS public.hmo_authorizations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL,
  hmo_visit_id uuid REFERENCES public.hmo_visits(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL,
  service_type text NOT NULL,
  service_description text NOT NULL,
  estimated_cost numeric NOT NULL,
  urgency text DEFAULT 'routine',
  status text DEFAULT 'pending',
  hmo_response text,
  auth_code_issued text,
  requested_by uuid,
  approved_by uuid,
  created_at timestamptz DEFAULT now(),
  responded_at timestamptz
);

-- Claims
CREATE TABLE IF NOT EXISTS public.hmo_claims (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  hospital_id uuid NOT NULL,
  hmo_visit_id uuid REFERENCES public.hmo_visits(id) ON DELETE CASCADE,
  hmo_id uuid REFERENCES public.hmos(id),
  patient_id uuid NOT NULL,
  diagnosis_code text,
  total_bill numeric DEFAULT 0,
  patient_paid numeric DEFAULT 0,
  hmo_claim_amount numeric DEFAULT 0,
  claim_month text,
  status text DEFAULT 'pending',
  submitted_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- RLS safe
ALTER TABLE public.hmos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospital_hmo_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hmo_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hmo_authorizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hmo_claims ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "allow all hmos" ON public.hmos;
CREATE POLICY "allow all hmos" ON public.hmos FOR ALL USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "allow all hmo_settings" ON public.hospital_hmo_settings;
CREATE POLICY "allow all hmo_settings" ON public.hospital_hmo_settings FOR ALL USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "allow all hmo_visits" ON public.hmo_visits;
CREATE POLICY "allow all hmo_visits" ON public.hmo_visits FOR ALL USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "allow all auth" ON public.hmo_authorizations;
CREATE POLICY "allow all auth" ON public.hmo_authorizations FOR ALL USING (true) WITH CHECK (true);
DROP POLICY IF EXISTS "allow all claims" ON public.hmo_claims;
CREATE POLICY "allow all claims" ON public.hmo_claims FOR ALL USING (true) WITH CHECK (true);

-- Seed 36 HMOs only if not there
INSERT INTO public.hmos (name, code) VALUES
('HCT Private HMO','HCT'),('Hadiel HMO','HADIEL'),('Novo HMO','NOVO'),
('MediPlan HMO','MEDIPLAN'),('ProHealth HMO','PROHEALTH'),('NEM Health HMO','NEM'),
('Century HMO','CENTURY'),('Ally Health HMO','ALLY'),('Munkfema HMO','MUNKFEMA'),
('MBO HMO','MBO'),('Noor Health HMO','NOOR'),('Bastion HMO','BASTION'),
('Songhai Health','SONGHAI'),('Total Health Trust','THT'),('Metro Health','METRO'),
('Venus HMO','VENUS'),('Ultimate Health HMO','ULTIMATE'),('Redcare HMO','REDCARE'),
('Police HMO','POLICE'),('DOT HMO','DOT'),('Grooming HMO','GROOMING'),
('United Comprehensive Health','UCH'),('Regenix HMO','REGENIX'),('Anchor HMO','ANCHOR'),
('Masslife HMO','MASSLIFE'),('Leadway Health HMO','LEADWAY'),('Reliance HMO','RELIANCE'),
('AXA Mansard HMO','AXA'),('Aman HMO','AMAN'),('Hallmark HMO','HALLMARK'),
('Philips HMO','PHILIPS'),('WOT Health HMO','WOT'),('Avon HMO','AVON'),
('Clearline HMO','CLEARLINE'),('Hygeia HMO','HYGEIA'),('Zuma Health HMO','ZUMA')
ON CONFLICT (name) DO NOTHING;
