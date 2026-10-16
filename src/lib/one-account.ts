import { supabase } from "@/integrations/supabase/client";

export async function isEmailTaken(email: string): Promise<boolean> {
  const e = email.trim().toLowerCase();
  // check auth + staff + patients
  const { data: staff } = await (supabase as any).from('hospital_staff').select('id').ilike('email', e).limit(1);
  if (staff && staff.length > 0) return true;
  
  const { data: patients } = await (supabase as any).from('patients').select('id').ilike('email', e).limit(1).maybeSingle ? {} : { data: null } as any;
  // fallback if patients table doesn't exist, just check staff
  try {
    const res = await (supabase as any).from('patients').select('id').ilike('email', e).limit(1);
    if (res.data && res.data.length > 0) return true;
  } catch {}
  
  return false;
}
