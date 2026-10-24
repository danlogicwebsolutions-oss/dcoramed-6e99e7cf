// Server-side Supabase client - safe version that never crashes
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const getEnvValue = (key: string): string | undefined => {
  try {
    // @ts-ignore
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return process.env[key];
    }
    // @ts-ignore
    if (typeof import.meta !== 'undefined' && (import.meta as any).env && (import.meta as any).env[key]) {
      return (import.meta as any).env[key];
    }
  } catch {}
  return undefined;
};

const SUPABASE_URL = getEnvValue('SUPABASE_URL') || 
                     getEnvValue('VITE_SUPABASE_URL') || 
                     "https://prchsvhvcjfhkfcpincq.supabase.co";

const SUPABASE_SERVICE_ROLE_KEY = getEnvValue('SUPABASE_SERVICE_ROLE_KEY') || 
                                  getEnvValue('SUPABASE_PUBLISHABLE_KEY') ||
                                  getEnvValue('SUPABASE_ANON_KEY') ||
                                  getEnvValue('VITE_SUPABASE_PUBLISHABLE_KEY') ||
                                  "sb_publishable_9_tLB44OOr1MlvWbOVfbFw_-OH_QjMn";

// Never throw - use publishable key as fallback so site never crashes
export const supabaseAdmin = createClient<Database>(
  SUPABASE_URL, 
  SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: { persistSession: false, autoRefreshToken: false }
  }
);
