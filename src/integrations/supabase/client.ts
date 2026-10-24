import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 
                     import.meta.env.SUPABASE_URL || 
                     "https://prchsvhvcjfhkfcpincq.supabase.co";

const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || 
                     import.meta.env.VITE_SUPABASE_ANON_KEY ||
                     import.meta.env.SUPABASE_PUBLISHABLE_KEY ||
                     import.meta.env.SUPABASE_ANON_KEY ||
                     "sb_publishable_9_tLB44OOr1MlvWbOVfbFw_-OH_QjMn";

export const supabase = createClient<Database>(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  }
});
