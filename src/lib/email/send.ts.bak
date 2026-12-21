import { createServerFn } from '@tanstack/react-start'
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware'

export type SendEmailArgs = {
  templateName: string
  recipientEmail: string
  idempotencyKey?: string
  templateData?: Record<string, unknown>
}

/**
 * Admin test-resend of a branded template. Platform admins only — the role is
 * verified through the caller's own RLS-scoped client before sending.
 * Never pass clinical detail in templateData (NDPA-safe emails only).
 */
export const adminResendEmail = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: SendEmailArgs) => {
    if (!d?.templateName || typeof d.templateName !== 'string') throw new Error('templateName is required')
    if (!d?.recipientEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/u.test(d.recipientEmail)) {
      throw new Error('A valid recipient email is required')
    }
    return d
  })
  .handler(async ({ data, context }) => {
    const { data: adminRow } = await context.supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', context.userId)
      .eq('role', 'platform_admin')
      .maybeSingle()
    if (!adminRow) throw new Error('Forbidden')

    const { sendServerEmail } = await import('@/lib/email/enqueue.server')
    const res = await sendServerEmail({
      templateName: data.templateName,
      recipientEmail: data.recipientEmail,
      idempotencyKey: data.idempotencyKey || crypto.randomUUID(),
      category: 'operational',
    })
    if (!res.ok) throw new Error(res.reason === 'email_suppressed' ? 'This address has opted out or bounced.' : 'Email send failed')
    return { success: true }
  })
