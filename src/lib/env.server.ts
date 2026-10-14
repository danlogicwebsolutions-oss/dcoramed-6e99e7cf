// SECURITY FIX: All secrets accessed only on server - never expose to client
export function getServerEnv(key: string): string {
  // This file is.server.ts so Vite will never bundle it to client
  const val = process.env[key];
  if (!val) throw new Error(`Missing env: ${key}`);
  return val;
}
export const LOVABLE_API_KEY = () => getServerEnv("LOVABLE_API_KEY");
export const RESEND_API_KEY = () => getServerEnv("RESEND_API_KEY");
export const TWILIO_API_KEY = () => getServerEnv("TWILIO_API_KEY");
