/**
 * Composes and dispatches the two NDPA-safe emails that follow a new booking:
 * a confirmation to the patient and a request alert to the provider.
 * No clinical detail or patient identity ever leaves the platform by email.
 */
import { sendServerEmail } from '@/lib/email/enqueue.server'

function formatWat(iso: string | null | undefined): string | undefined {
  if (!iso) return undefined
  try {
    return `${new Intl.DateTimeFormat('en-NG', {
      dateStyle: 'full', timeStyle: 'short', timeZone: 'Africa/Lagos',
    }).format(new Date(iso))} WAT`
  } catch {
    return undefined
  }
}

export async function dispatchBookingEmails(bookingId: string): Promise<{ patient: boolean; provider: boolean }> {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server')

  const { data: booking } = await supabaseAdmin
    .from('bookings')
    .select('id, scheduled_at, session_fee_kobo, provider_share_kobo, paystack_reference, patient_id, provider_id')
    .eq('id', bookingId)
    .maybeSingle()
  if (!booking) return { patient: false, provider: false }

  const [{ data: patient }, { data: provider }] = await Promise.all([
    supabaseAdmin.from('patients').select('email, full_name, user_id').eq('id', booking.patient_id).maybeSingle(),
    supabaseAdmin.from('providers').select('email, full_name, user_id').eq('id', booking.provider_id).maybeSingle(),
  ])

  let patientRef: string | undefined
  if (patient?.user_id) {
    const { data: prof } = await supabaseAdmin
      .from('profiles').select('profile_number').eq('id', patient.user_id).maybeSingle()
    patientRef = prof?.profile_number ?? undefined
  }

  const when = formatWat(booking.scheduled_at)

  const patientResult = patient?.email
    ? await sendServerEmail({
        templateName: 'booking-confirmation',
        recipientEmail: patient.email,
        recipientUserId: patient.user_id,
        category: 'booking_updates',
        idempotencyKey: `booking-confirmation-${booking.id}`,
        templateData: {
          patientName: patient.full_name?.split(' ')[0],
          providerName: provider?.full_name ?? 'your provider',
          scheduledAt: when,
          modality: 'Video consultation',
          amountNgn: Math.round((booking.session_fee_kobo ?? 0) / 100),
          reference: booking.paystack_reference ?? undefined,
        },
      })
    : { ok: false }

  const providerResult = provider?.email
    ? await sendServerEmail({
        templateName: 'provider-booking-alert',
        recipientEmail: provider.email,
        recipientUserId: provider.user_id,
        category: 'booking_updates',
        idempotencyKey: `provider-booking-alert-${booking.id}`,
        templateData: {
          providerName: provider.full_name ?? 'Doctor',
          patientRef,
          scheduledAt: when,
          amountNgn: Math.round((booking.provider_share_kobo ?? 0) / 100),
        },
      })
    : { ok: false }
  // NDPA-safe SMS companions: time and provider name only.
  try {
    const { sendSms, phoneForUser } = await import('@/lib/sms.server')
    const { SMS_SIGNOFF } = await import('@/lib/clinic-contact')
    const whenText = when ?? 'your scheduled time'
    const [patientPhone, providerPhone] = await Promise.all([
      phoneForUser(patient?.user_id),
      phoneForUser(provider?.user_id),
    ])
    await sendSms({
      to: patientPhone,
      recipientUserId: patient?.user_id ?? null,
      bookingId: booking.id,
      template: 'booking_confirmation_sms',
      body: `D-Coramed: your consultation with ${provider?.full_name ?? 'your provider'} is booked for ${whenText}. Manage it at https://dcoramed.com/appointments. ${SMS_SIGNOFF}`,
    })
    await sendSms({
      to: providerPhone,
      recipientUserId: provider?.user_id ?? null,
      bookingId: booking.id,
      template: 'provider_booking_alert_sms',
      body: `D-Coramed: a new consultation has been booked for ${whenText}. Open your booking inbox: https://dcoramed.com/booking-inbox. ${SMS_SIGNOFF}`,
    })
  } catch {
    // SMS is a best-effort companion to email; never fail the booking on it.
  }

  return { patient: patientResult.ok, provider: providerResult.ok }
}

