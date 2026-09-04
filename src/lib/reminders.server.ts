/**
 * Server-only reminder sweep for confirmed appointments.
 * NDPA-safe: reminders reference the appointment time and provider display
 * name only — never diagnosis, symptoms, or prescriptions.
 */
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { loadBookingParties, notifyUsers, sendLifecycleEmail, formatWhen } from "./booking-lifecycle.server";

const SITE = "https://dcoramed.com";

type Window = { key: "24h" | "1h"; column: "reminder_24h_sent_at" | "reminder_1h_sent_at"; minutes: number; window: number };

const WINDOWS: Window[] = [
  { key: "24h", column: "reminder_24h_sent_at", minutes: 24 * 60, window: 90 },
  { key: "1h", column: "reminder_1h_sent_at", minutes: 60, window: 30 },
];

export async function runBookingReminders() {
  const now = Date.now();
  const sent: Array<{ bookingId: string; window: string }> = [];

  for (const w of WINDOWS) {
    const from = new Date(now + (w.minutes - w.window) * 60_000).toISOString();
    const to = new Date(now + (w.minutes + w.window) * 60_000).toISOString();

    const { data: due } = await supabaseAdmin
      .from("bookings")
      .select("id, scheduled_at")
      .in("status", ["scheduled", "in_progress"])
      .in("payment_status", ["paid", "successful"])
      .is(w.column, null)
      .gte("scheduled_at", from)
      .lte("scheduled_at", to)
      .limit(100);

    for (const b of due ?? []) {
      try {
        const parties = await loadBookingParties(b.id);
        const when = formatWhen(parties.booking.scheduled_at);
        const manageUrl = `${SITE}/appointments?booking=${b.id}`;
        const joinUrl = `${SITE}/consult/${b.id}`;
        const lead = w.key === "24h" ? "tomorrow" : "in about an hour";

        await notifyUsers([parties.patientUserId, parties.providerUserId], {
          bookingId: b.id,
          kind: `reminder_${w.key}`,
          title: `Consultation ${lead}`,
          body: `Your consultation with ${parties.providerName} is ${lead} (${when}). You can reschedule or cancel from your appointments page.`,
        });

        await sendLifecycleEmail({
          bookingId: b.id,
          to: parties.patientEmail,
          recipientUserId: parties.patientUserId,
          template: `reminder_${w.key}`,
          subject: `Reminder: your D-Coramed consultation is ${lead}`,
          text:
            `Hi ${parties.patientName},\n\n` +
            `Your consultation with ${parties.providerName} is ${lead} — ${when} (West Africa Time).\n\n` +
            `Join the consulting room: ${joinUrl}\n` +
            `Need a different time? Reschedule or cancel here: ${manageUrl}\n\n` +
            `This message contains no clinical details (NDPA 2023).\n— D-Coramed`,
        });

        try {
          const { sendSms, phoneForUser } = await import("@/lib/sms.server");
          const { SMS_SIGNOFF } = await import("@/lib/clinic-contact");
          const patientPhone = await phoneForUser(parties.patientUserId);
          await sendSms({
            to: patientPhone,
            recipientUserId: parties.patientUserId,
            bookingId: b.id,
            template: `reminder_${w.key}_sms`,
            body: `D-Coramed: your consultation with ${parties.providerName} is ${lead} (${when} WAT). Join: ${joinUrl}. ${SMS_SIGNOFF}`,
          });
          const providerPhone = await phoneForUser(parties.providerUserId);
          await sendSms({
            to: providerPhone,
            recipientUserId: parties.providerUserId,
            bookingId: b.id,
            template: `reminder_${w.key}_provider_sms`,
            body: `D-Coramed: you have a consultation ${lead} (${when} WAT). Join: ${joinUrl}. ${SMS_SIGNOFF}`,
          });
        } catch {
          // SMS never blocks the reminder sweep.
        }


        await supabaseAdmin
          .from("bookings")
          .update({ [w.column]: new Date().toISOString() } as never)
          .eq("id", b.id);

        sent.push({ bookingId: b.id, window: w.key });
      } catch {
        // A single failing booking must not abort the sweep.
      }
    }
  }

  return { ok: true, sent: sent.length, details: sent };
}
