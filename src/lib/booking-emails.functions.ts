import { createServerFn } from '@tanstack/react-start'
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware'
import { z } from 'zod'

const schema = z.object({ bookingId: z.string().uuid() })

/**
 * Sends the post-booking confirmation pair. The caller must be a party to the
 * booking (or a platform admin); everything else is resolved server-side so no
 * recipient address can be supplied by the browser.
 */
export const sendBookingEmails = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data, context }) => {
    // RLS on bookings already limits visibility to the patient, the provider
    // and platform admins — an empty read means the caller is not a party.
    const { data: visible } = await context.supabase
      .from('bookings').select('id').eq('id', data.bookingId).maybeSingle()
    if (!visible) throw new Error('Forbidden')

    const { dispatchBookingEmails } = await import('@/lib/booking-emails.server')
    return dispatchBookingEmails(data.bookingId)
  })
