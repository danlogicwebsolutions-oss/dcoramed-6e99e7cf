-- Fix: Add radiology_admin, it_admin, lab_admin roles to hospital admin
-- User: defbf551-c40e-429a-b108-bf6ae2bbbff9
INSERT INTO public.user_roles (user_id, role) VALUES ('defbf551-c40e-429a-b108-bf6ae2bbbff9', 'radiology_admin'::app_role) ON CONFLICT DO NOTHING;
INSERT INTO public.user_roles (user_id, role) VALUES ('defbf551-c40e-429a-b108-bf6ae2bbbff9', 'it_admin'::app_role) ON CONFLICT DO NOTHING;
INSERT INTO public.user_roles (user_id, role) VALUES ('defbf551-c40e-429a-b108-bf6ae2bbbff9', 'lab_admin'::app_role) ON CONFLICT DO NOTHING;
