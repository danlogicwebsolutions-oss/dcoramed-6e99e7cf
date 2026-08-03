import { createServerFn } from '@tanstack/react-start'
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware'

type PreviewResult = {
  templateName: string
  displayName: string
  subject: string
  html: string
  error?: string
}

/**
 * Renders every registered branded template with its preview data.
 * Platform-admin only: the caller's role is verified through their own
 * RLS-scoped client before any rendering work happens.
 */
export const previewEmailTemplates = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<PreviewResult[]> => {
    const { data: adminRow } = await context.supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', context.userId)
      .eq('role', 'platform_admin')
      .maybeSingle()
    if (!adminRow) throw new Error('Forbidden')

    const [{ TEMPLATES }, { render }, React] = await Promise.all([
      import('@/lib/email-templates/registry'),
      import('@react-email/render'),
      import('react'),
    ])

    const out: PreviewResult[] = []
    for (const [name, entry] of Object.entries(TEMPLATES)) {
      const previewData = entry.previewData ?? {}
      const subject =
        typeof entry.subject === 'function' ? entry.subject(previewData) : entry.subject
      try {
        const html = await render(React.createElement(entry.component, previewData))
        out.push({ templateName: name, displayName: entry.displayName ?? name, subject, html })
      } catch (e: any) {
        out.push({
          templateName: name,
          displayName: entry.displayName ?? name,
          subject,
          html: '',
          error: e?.message ?? 'Render failed',
        })
      }
    }
    return out
  })