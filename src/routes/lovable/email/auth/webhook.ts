import * as React from 'react'
import { render } from '@react-email/render'
import { parseEmailWebhookPayload } from '@lovable.dev/email-js'
import { WebhookError, verifyWebhookRequest, verifyWebhookSignature } from '@lovable.dev/webhooks-js'
import { createClient } from '@supabase/supabase-js'
import { createFileRoute } from '@tanstack/react-router'
import { SignupEmail } from '@/lib/email-templates/signup'
import { InviteEmail } from '@/lib/email-templates/invite'
import { MagicLinkEmail } from '@/lib/email-templates/magic-link'
import { RecoveryEmail } from '@/lib/email-templates/recovery'
import { EmailChangeEmail } from '@/lib/email-templates/email-change'
import { ReauthenticationEmail } from '@/lib/email-templates/reauthentication'

const EMAIL_SUBJECTS: Record<string, string> = {
  signup: 'Confirm your email',
  invite: "You've been invited",
  magiclink: 'Your login link',
  recovery: 'Reset your password',
  email_change: 'Confirm your new email',
  reauthentication: 'Your verification code',
}

// Template mapping
const EMAIL_TEMPLATES: Record<string, React.ComponentType<any>> = {
  signup: SignupEmail,
  invite: InviteEmail,
  magiclink: MagicLinkEmail,
  recovery: RecoveryEmail,
  email_change: EmailChangeEmail,
  reauthentication: ReauthenticationEmail,
}

// Configuration
const SITE_NAME = "dcoramed"
const SENDER_DOMAIN = "notify.dcoramed.com"
const ROOT_DOMAIN = "dcoramed.com"
const FROM_DOMAIN = "notify.dcoramed.com"

function redactEmail(email: string | null | undefined): string {
  if (!email) return '***'
  const [localPart, domain] = email.split('@')
  if (!localPart || !domain) return '***'
  return `${localPart[0]}***@${domain}`
}

/**
 * Fallback authorization for senders that omit `webhook-timestamp`
 * (Supabase Auth hooks sign `id.timestamp.body` or send a bearer token).
 * We verify the signature over every plausible signed payload, and accept a
 * bearer token that matches one of the configured hook secrets.
 */
async function authorizeWithoutTimestamp(request: Request, body: string, secrets: string[]) {
  if (secrets.length === 0) return false

  const auth = request.headers.get('authorization') ?? ''
  const bearer = auth.toLowerCase().startsWith('bearer ') ? auth.slice(7).trim() : ''
  if (bearer && secrets.includes(bearer)) return true

  const signature =
    request.headers.get('webhook-signature') ??
    request.headers.get('x-webhook-signature') ??
    request.headers.get('x-lovable-signature')
  if (!signature) return false

  const id = request.headers.get('webhook-id') ?? ''
  const ts = request.headers.get('webhook-timestamp') ?? ''
  const candidates = [body, `${ts}.${body}`, `${id}.${ts}.${body}`]

  for (const signedPayload of candidates) {
    try {
      if (await verifyWebhookSignature({ signedPayload, signature, secrets })) return true
    } catch {
      /* try the next shape */
    }
  }
  return false
}

export const Route = createFileRoute("/lovable/email/auth/webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env.LOVABLE_API_KEY

        if (!apiKey) {
          console.error('LOVABLE_API_KEY not configured')
          return Response.json(
            { error: 'Server configuration error' },
            { status: 500 }
          )
        }

        // Secrets accepted for signature verification. Supabase Auth hooks may be
        // configured with their own hook secret, so try every configured value.
        const hookSecret = (process.env.SEND_EMAIL_HOOK_SECRET || '').replace(/^v1,?whsec_/u, '')
        const secrets = [apiKey, hookSecret].filter(Boolean) as string[]

        // Keep a copy of the raw body so we can fall back when the sender does
        // not include a `webhook-timestamp` header (Supabase Auth hooks don't).
        const rawBody = await request.clone().text()

        let payload: any
        let run_id = ''
        try {
          const verified = await verifyWebhookRequest({
            req: request,
            secrets,
            parser: parseEmailWebhookPayload,
          })
          payload = verified.payload
          run_id = payload.run_id
        } catch (error) {
          const code = error instanceof WebhookError ? error.code : null

          if (code === 'invalid_payload' || code === 'invalid_json') {
            console.error('Invalid webhook payload', { error: (error as Error).message })
            return Response.json({ error: 'Invalid webhook payload' }, { status: 400 })
          }

          // Timestamp-less senders: verify the signature over the raw body only,
          // or accept a bearer token that matches a configured hook secret.
          const authorized = await authorizeWithoutTimestamp(request, rawBody, secrets)
          if (!authorized) {
            console.error('Invalid webhook signature', { code, error: (error as Error)?.message })
            return Response.json({ error: 'Invalid signature' }, { status: 401 })
          }

          try {
            payload = parseEmailWebhookPayload(rawBody) as any
            run_id = payload.run_id
          } catch (parseError) {
            console.error('Invalid webhook payload', { error: parseError })
            return Response.json({ error: 'Invalid webhook payload' }, { status: 400 })
          }
        }

        // Supabase Auth hooks omit run_id; synthesise one so the send API accepts it.
        if (!run_id) run_id = crypto.randomUUID()
        if (payload.version && payload.version !== '1') {
          console.error('Unsupported payload version', { version: payload.version, run_id })
          return Response.json(
            { error: `Unsupported payload version: ${payload.version}` },
            { status: 400 }
          )
        }

        // The email action type is in payload.data.action_type (e.g., "signup", "recovery")
        // payload.type is the hook event type ("auth")
        const emailType = payload.data.action_type
        console.log('Received auth event', {
          emailType,
          email_redacted: redactEmail(payload.data.email),
          run_id,
        })

        const EmailTemplate = EMAIL_TEMPLATES[emailType]
        if (!EmailTemplate) {
          console.error('Unknown email type', { emailType, run_id })
          return Response.json(
            { error: `Unknown email type: ${emailType}` },
            { status: 400 }
          )
        }

        // Build template props from payload.data (HookData structure)
        const templateProps = {
          siteName: SITE_NAME,
          siteUrl: `https://${ROOT_DOMAIN}`,
          recipient: payload.data.email,
          confirmationUrl: payload.data.url,
          token: payload.data.token,
          email: payload.data.email,
          oldEmail: payload.data.old_email,
          newEmail: payload.data.new_email,
        }

        // Render React Email to HTML and plain text
        const element = React.createElement(EmailTemplate, templateProps)
        const html = await render(element)
        const text = await render(element, { plainText: true })

        // Enqueue email for async processing by the dispatcher (process-email-queue).
        const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
        const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

        if (!supabaseUrl || !supabaseServiceKey) {
          console.error('Missing Supabase environment variables')
          return Response.json(
            { error: 'Server configuration error' },
            { status: 500 }
          )
        }

        const supabase = createClient(supabaseUrl, supabaseServiceKey)
        const messageId = crypto.randomUUID()

        // Log pending BEFORE enqueue so we have a record even if enqueue crashes
        await supabase.from('email_send_log').insert({
          message_id: messageId,
          template_name: emailType,
          recipient_email: payload.data.email,
          status: 'pending',
        })

        const { error: enqueueError } = await supabase.rpc('enqueue_email', {
          queue_name: 'auth_emails',
          payload: {
            run_id,
            message_id: messageId,
            to: payload.data.email,
            from: `${SITE_NAME} <noreply@${FROM_DOMAIN}>`,
            sender_domain: SENDER_DOMAIN,
            subject: EMAIL_SUBJECTS[emailType] || 'Notification',
            html,
            text,
            purpose: 'transactional',
            label: emailType,
            queued_at: new Date().toISOString(),
          },
        })

        if (enqueueError) {
          console.error('Failed to enqueue auth email', { error: enqueueError, run_id, emailType })
          await supabase.from('email_send_log').insert({
            message_id: messageId,
            template_name: emailType,
            recipient_email: payload.data.email,
            status: 'failed',
            error_message: 'Failed to enqueue email',
          })
          return Response.json(
            { error: 'Failed to enqueue email' },
            { status: 500 }
          )
        }

        console.log('Auth email enqueued', {
          emailType,
          email_redacted: redactEmail(payload.data.email),
          run_id,
        })

        return Response.json({ success: true, queued: true })
      },
    },
  },
})
