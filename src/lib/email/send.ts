import { supabase } from '@/integrations/supabase/client'

export type SendEmailArgs = {
  templateName: string
  recipientEmail?: string
  idempotencyKey?: string
  templateData?: Record<string, unknown>
}

/**
 * Thin client helper around the app's transactional email route.
 * Requires a signed-in Supabase session — the route validates the bearer.
 * Never pass clinical detail in templateData (NDPA-safe emails only).
 */
export async function sendTransactionalEmail(args: SendEmailArgs) {
  const { data } = await supabase.auth.getSession()
  const token = data.session?.access_token
  if (!token) throw new Error('You must be signed in to send email.')

  const res = await fetch('/lovable/email/transactional/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(args),
  })
  const json = (await res.json().catch(() => ({}))) as { error?: string }
  if (!res.ok) throw new Error(json.error || `Email send failed (${res.status})`)
  return json
}