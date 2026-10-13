/**
 * Server-only transactional email dispatcher.
 *
 * Renders a registered branded template and sends it through Lovable's managed
 * email API. Can address a third party (a provider, or the platform admin)
 * because the caller has already been authorised server-side.
 *
 * Never throws: an email failure must never roll back the clinical or
 * financial operation that triggered it.
 */

/** Preference switch that governs a category of email. */
export type EmailCategory =
  | 'booking_updates'
  | 'appointment_reminders'
  | 'clinical_updates'
  | 'account_security'
  | 'platform_announcements'
  /** Operational mail to platform staff — never preference-gated. */
  | 'operational'

export type ServerEmailInput = {
  templateName: string
  recipientEmail: string
  /** Stable key derived from the triggering event, so retries do not duplicate. */
  idempotencyKey: string
  templateData?: Record<string, unknown>
  category: EmailCategory
  /** Recipient's user id — required to honour their notification preferences. */
  recipientUserId?: string | null
  /** Address a human reply should go to (e.g. the customer who wrote in). */
  replyTo?: string | null
}

function redact(email: string): string {
  const [local, domain] = email.split('@')
  return local && domain ? `${local[0]}***@${domain}` : '***'
}

export async function sendServerEmail(input: ServerEmailInput): Promise<{ ok: boolean; reason?: string }> {
  try {
    const [{ supabaseAdmin }, { TEMPLATES }, { sendTemplateEmail }] = await Promise.all([
      import('@/integrations/supabase/client.server'),
      import('@/lib/email-templates/registry'),
      import('@/lib/email-templates/send-email'),
    ])

    const template = TEMPLATES[input.templateName]
    if (!template) return { ok: false, reason: 'template_not_found' }

    const recipient = (template.to || input.recipientEmail || '').trim()
    if (!recipient) return { ok: false, reason: 'no_recipient' }

    // Preferences — operational staff mail and security notices always go out.
    if (input.recipientUserId && input.category !== 'operational' && input.category !== 'account_security') {
      const { data: prefs } = await supabaseAdmin
        .from('email_preferences')
        .select(input.category)
        .eq('user_id', input.recipientUserId)
        .maybeSingle()
      if (prefs && (prefs as Record<string, boolean>)[input.category] === false) {
        return { ok: false, reason: 'opted_out' }
      }
    }

    const log = async (status: 'sent' | 'suppressed' | 'failed', error_message?: string) => {
      const { error } = await supabaseAdmin.from('email_send_log').insert({
        message_id: null,
        template_name: input.templateName,
        recipient_email: recipient,
        status,
        ...(error_message ? { error_message } : {}),
      } as never)
      if (error) console.error('email_send_log insert failed', { code: error.code, message: error.message })
    }

    try {
      const result = await sendTemplateEmail(input.templateName, recipient, {
        templateData: (input.templateData ?? {}) as Record<string, any>,
        idempotencyKey: input.idempotencyKey,
        replyTo: input.replyTo ?? undefined,
      })
      if (!result.sent) {
        await log('suppressed')
        return { ok: false, reason: 'email_suppressed' }
      }
      await log('sent')
      console.log('server email sent', { template: input.templateName, to: redact(recipient) })
      return { ok: true }
    } catch (e) {
      await log('failed', e instanceof Error ? e.message : String(e))
      console.error('sendServerEmail send failed', { template: input.templateName })
      return { ok: false, reason: 'send_failed' }
    }
  } catch (e) {
    console.error('sendServerEmail failed', e)
    return { ok: false, reason: 'exception' }
  }
}
