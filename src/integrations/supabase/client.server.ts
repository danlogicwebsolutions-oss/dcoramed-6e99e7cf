// Server-side Supabase client - Cloudflare Workers safe
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

// @ts-ignore - Cloudflare Workers runtime
import { env as cfEnv } from 'cloudflare:workers';

const getEnvValue = (key: string): string | undefined => {
  try {
    // 1. Cloudflare Workers env (production) - this is where your secrets are
    // @ts-ignore
    if (typeof cfEnv !== 'undefined' && cfEnv && (cfEnv as any)[key]) {
      return (cfEnv as any)[key];
    }
  } catch {}
  try {
    // 2. Local dev fallback
    // @ts-ignore
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return process.env[key];
    }
  } catch {}
  return undefined;
};

const SUPABASE_URL =
  getEnvValue('SUPABASE_URL') ||
  getEnvValue('VITE_SUPABASE_URL') ||
  "https://prchsvhvcjfhkfcpincq.supabase.co";

// NEVER fallback to publishable / anon key - admin must use secret key
const SUPABASE_SECRET_KEY =
  getEnvValue('SUPABASE_SECRET_KEY') ||
  getEnvValue('SUPABASE_SERVICE_ROLE_KEY');

if (!SUPABASE_SECRET_KEY) {
  throw new Error('Missing SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY in Cloudflare Runtime variables and secrets');
}

export const supabaseAdmin = createClient<Database>(
  SUPABASE_URL,
  SUPABASE_SECRET_KEY,
  {
    auth: { persistSession: false, autoRefreshToken: false }
  }
);
