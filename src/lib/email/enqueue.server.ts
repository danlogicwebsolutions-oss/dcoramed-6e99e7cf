/**
 * Server-only transactional email dispatcher.
 *
 * Renders a registered branded template and pushes it onto the shared email
 * queue with service-role credentials. Unlike the client-facing send route,
 * this can address a third party (a provider, or the platform admin) because
 * the caller has already been authorised server-side.
 *
 * Never throws: an email failure must never roll back the clinical or
 * financial operation that triggered it.
 */
import * as React from 'react'

const SITE_NAME = 'D-Coramed'
const SENDER_DOMAIN = 'notify.dcoramed.com'
const FROM_DOMAIN = 'notify.dcoramed.com'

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

function randomToken(): string {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function sendServerEmail(input: ServerEmailInput): Promise<{ ok: boolean; reason?: string }> {
  try {
    const [{ supabaseAdmin }, { TEMPLATES }, { render }] = await Promise.all([
      import('@/integrations/supabase/client.server'),
      import('@/lib/email-templates/registry'),
      import('@react-email/render'),
    ])

    const template = TEMPLATES[input.templateName]
    if (!template) return { ok: false, reason: 'template_not_found' }

    const recipient = (template.to || input.recipientEmail || '').trim()
    if (!recipient) return { ok: false, reason: 'no_recipient' }
    const normalized = recipient.toLowerCase()

    // 1. Preferences — operational staff mail and security notices always go out.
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

    // 2. Suppression list (bounces, complaints, unsubscribes) — fail closed.
    const { data: suppressed, error: supErr } = await supabaseAdmin
      .from('suppressed_emails').select('id').eq('email', normalized).maybeSingle()
    if (supErr) return { ok: false, reason: 'suppression_check_failed' }
    if (suppressed) return { ok: false, reason: 'email_suppressed' }

    // 3. One-click unsubscribe token, one per address.
    let unsubscribeToken: string
    const { data: existing } = await supabaseAdmin
      .from('email_unsubscribe_tokens').select('token, used_at').eq('email', normalized).maybeSingle()
    if (existing?.used_at) return { ok: false, reason: 'email_suppressed' }
    if (existing) {
      unsubscribeToken = existing.token
    } else {
      const fresh = randomToken()
      await supabaseAdmin.from('email_unsubscribe_tokens')
        .upsert({ token: fresh, email: normalized }, { onConflict: 'email', ignoreDuplicates: true })
      const { data: stored } = await supabaseAdmin
        .from('email_unsubscribe_tokens').select('token').eq('email', normalized).maybeSingle()
      if (!stored) return { ok: false, reason: 'token_failed' }
      unsubscribeToken = stored.token
    }

    // 4. Render.
    const data = (input.templateData ?? {}) as Record<string, unknown>
    const element = React.createElement(template.component, data)
    const html = await render(element)
    const text = await render(element, { plainText: true })
    const subject = typeof template.subject === 'function' ? template.subject(data) : template.subject

    const messageId = crypto.randomUUID()
    await supabaseAdmin.from('email_send_log').insert({
      message_id: messageId,
      template_name: input.templateName,
      recipient_email: recipient,
      status: 'pending',
    })

    const { error: enqueueError } = await supabaseAdmin.rpc('enqueue_email', {
      queue_name: 'transactional_emails',
      payload: {
        message_id: messageId,
        to: recipient,
        from: `${SITE_NAME} <noreply@${FROM_DOMAIN}>`,
        sender_domain: SENDER_DOMAIN,
        subject,
        html,
        text,
        purpose: 'transactional',
        label: input.templateName,
        idempotency_key: input.idempotencyKey,
        reply_to: input.replyTo ?? undefined,
        unsubscribe_token: unsubscribeToken,
        queued_at: new Date().toISOString(),
      } as never,
    })

    if (enqueueError) {
      await supabaseAdmin.from('email_send_log').insert({
        message_id: messageId,
        template_name: input.templateName,
        recipient_email: recipient,
        status: 'failed',
        error_message: 'Failed to enqueue email',
      })
      return { ok: false, reason: 'enqueue_failed' }
    }

    console.log('server email queued', { template: input.templateName, to: redact(recipient) })
    return { ok: true }
  } catch (e) {
    console.error('sendServerEmail failed', e)
    return { ok: false, reason: 'exception' }
  }
}
