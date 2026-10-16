CREATE TABLE IF NOT EXISTS public.hmos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  code text UNIQUE,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.hmos ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Allow all read hmos" ON public.hmos;
CREATE POLICY "Allow all read hmos" ON public.hmos FOR SELECT USING (true);
DROP POLICY IF EXISTS "Allow all write hmos" ON public.hmos;
CREATE POLICY "Allow all write hmos" ON public.hmos FOR ALL USING (true) WITH CHECK (true);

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
