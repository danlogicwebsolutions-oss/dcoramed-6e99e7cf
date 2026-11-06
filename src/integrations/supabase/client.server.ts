// Server-side Supabase client - no cloudflare:workers import (Vite-safe)
import { createClient } from '@supabase/supabase-js';
import type { Database } from './types';

const getEnvValue = (key: string): string | undefined => {
  try {
    // @ts-ignore
    if (typeof process !== 'undefined' && process.env && (process.env as any)[key]) {
      return (process.env as any)[key];
    }
  } catch {}
  try {
    // @ts-ignore - Vite build-time env (Workers Builds -> Variables)
    if (typeof import.meta !== 'undefined' && (import.meta as any).env && (import.meta as any).env[key]) {
      return (import.meta as any).env[key];
    }
  } catch {}
  try {
    // @ts-ignore - Cloudflare runtime global if present
    if (typeof globalThis !== 'undefined' && (globalThis as any).env && (globalThis as any).env[key]) {
      return (globalThis as any).env[key];
    }
  } catch {}
  return undefined;
};

const SUPABASE_URL =
  getEnvValue('SUPABASE_URL') ||
  getEnvValue('VITE_SUPABASE_URL') ||
  "https://prchsvhvcjfhkfcpincq.supabase.co";

// NEVER fallback to publishable / anon key
const SUPABASE_SECRET_KEY =
  getEnvValue('SUPABASE_SECRET_KEY') ||
  getEnvValue('SUPABASE_SERVICE_ROLE_KEY');

if (!SUPABASE_SECRET_KEY) {
  throw new Error('Missing SUPABASE_SECRET_KEY / SUPABASE_SERVICE_ROLE_KEY');
}

export const supabaseAdmin = createClient<Database>(
  SUPABASE_URL,
  SUPABASE_SECRET_KEY,
  {
    auth: { persistSession: false, autoRefreshToken: false }
  }
);
