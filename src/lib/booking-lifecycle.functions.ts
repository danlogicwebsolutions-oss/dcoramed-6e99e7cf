import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const cancelSchema = z.object({
  bookingId: z.string().uuid(),
  reason: z.string().max(500).optional(),
});
const rescheduleSchema = z.object({
  bookingId: z.string().uuid(),
  scheduledAt: z.string().min(10),
  reason: z.string().max(500).optional(),
});
const respondSchema = z.object({
  bookingId: z.string().uuid(),
  decision: z.enum(["confirm", "reject"]),
  note: z.string().max(500).optional(),
});

/** Patient or provider cancels a booking; paid bookings move to refund_pending. */
export const cancelBooking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => cancelSchema.parse(d))
  .handler(async ({ data, context }) => {
    const lib = await import("@/lib/booking-lifecycle.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const parties = await lib.loadBookingParties(data.bookingId);
    const actorRole = await lib.assertBookingParty(parties, context.userId, "any");
    const b = parties.booking;
    if (b.status === "cancelled") return { ok: true, status: "cancelled" };
    if (b.status === "completed") throw new Error("A completed consultation cannot be cancelled.");

    const wasPaid = b.payment_status === "successful" || b.payment_status === "paid";
    let refundDetail = "";
    let nextPayment = b.payment_status;
    if (wasPaid) {
      const ops = await import("@/lib/booking-ops.server");
      const refund = await ops.refundBookingPayment(b.id);
      nextPayment = refund.status;
      refundDetail = refund.detail;
    }

    const { error } = await supabaseAdmin
      .from("bookings")
      .update({ status: "cancelled", payment_status: nextPayment })
      .eq("id", b.id);
    if (error) throw new Error(error.message);

    await lib.writeBookingEvent({
      booking_id: b.id, actor_user_id: context.userId, actor_role: actorRole,
      action: "cancelled", from_status: b.status, to_status: "cancelled",
      from_payment_status: b.payment_status, to_payment_status: nextPayment,
      note: [data.reason, refundDetail].filter(Boolean).join(" · ") || null,
    });

    const when = lib.formatWhen(b.scheduled_at);
    await lib.notifyUsers([parties.patientUserId, parties.providerUserId], {
      bookingId: b.id, kind: "booking_cancelled",
      title: "Consultation cancelled",
      body: `The consultation with ${parties.providerName} scheduled for ${when} was cancelled.${wasPaid ? " A refund is being processed." : ""}`,
    });
    await lib.sendLifecycleEmail({
      bookingId: b.id, to: parties.patientEmail, recipientUserId: parties.patientUserId,
      template: "booking_cancelled",
      subject: "Your D-Coramed consultation was cancelled",
      text: `Hi ${parties.patientName}, your consultation with ${parties.providerName} for ${when} has been cancelled.${wasPaid ? ` ${refundDetail}` : ""} No clinical details are shared in this message (NDPA 2023).`,
    });

    return { ok: true, status: "cancelled", paymentStatus: nextPayment, refundDetail };
  });

/** Patient or provider moves a booking to a new time slot. */
export const rescheduleBooking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => rescheduleSchema.parse(d))
  .handler(async ({ data, context }) => {
    const lib = await import("@/lib/booking-lifecycle.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const parties = await lib.loadBookingParties(data.bookingId);
    const actorRole = await lib.assertBookingParty(parties, context.userId, "any");
    const b = parties.booking;
    if (b.status === "cancelled" || b.status === "completed") {
      throw new Error("This booking can no longer be rescheduled.");
    }

    const nextIso = new Date(data.scheduledAt).toISOString();
    if (Number.isNaN(Date.parse(nextIso))) throw new Error("Invalid date/time.");
    if (new Date(nextIso).getTime() < Date.now()) throw new Error("Pick a future time slot.");

    const { checkSlotConflict } = await import("@/lib/booking-ops.server");
    const conflict = await checkSlotConflict({
      providerId: b.provider_id,
      scheduledAt: nextIso,
      ignoreBookingId: b.id,
    });
    if (!conflict.ok) throw new Error(conflict.reason ?? "That time is not available.");

    const { error } = await supabaseAdmin
      .from("bookings").update({ scheduled_at: nextIso }).eq("id", b.id);
    if (error) throw new Error(error.message);

    await lib.writeBookingEvent({
      booking_id: b.id, actor_user_id: context.userId, actor_role: actorRole,
      action: "rescheduled", from_status: b.status, to_status: b.status,
      note: data.reason ?? null,
      metadata: {
        from: b.scheduled_at,
        to: nextIso,
        from_display: lib.formatWhen(b.scheduled_at),
        to_display: lib.formatWhen(nextIso),
        changed_by_role: actorRole,
        reason: data.reason ?? null,
        changed_at: new Date().toISOString(),
      },
    });

    const when = lib.formatWhen(nextIso);
    const previous = lib.formatWhen(b.scheduled_at);
    const movedBy =
      actorRole === "patient" ? parties.patientName
        : actorRole === "provider" ? parties.providerName
          : "D-Coramed support";
    const because = data.reason ? ` Reason given: ${data.reason}.` : "";

    // Both sides get their own in-app notification naming the old and new slot.
    await lib.notifyUsers([parties.patientUserId], {
      bookingId: b.id, kind: "booking_rescheduled",
      title: "Consultation rescheduled",
      body: `Your consultation with ${parties.providerName} moved from ${previous} to ${when} (changed by ${movedBy}).${because}`,
    });
    await lib.notifyUsers([parties.providerUserId], {
      bookingId: b.id, kind: "booking_rescheduled",
      title: "Consultation rescheduled",
      body: `Your consultation with ${parties.patientName} moved from ${previous} to ${when} (changed by ${movedBy}).${because}`,
    });

    // NDPA-safe email to each party — time, names and the join link only.
    await lib.sendLifecycleEmail({
      bookingId: b.id, to: parties.patientEmail, recipientUserId: parties.patientUserId,
      template: "booking_rescheduled",
      subject: "Your D-Coramed consultation was rescheduled",
      text: `Hi ${parties.patientName}, your consultation with ${parties.providerName} has moved from ${previous} to ${when}.${because} Join at https://dcoramed.com/consult/${b.id}. This change is recorded in your booking audit log. No clinical details are shared in this message (NDPA 2023).`,
    });
    await lib.sendLifecycleEmail({
      bookingId: b.id, to: parties.providerEmail, recipientUserId: parties.providerUserId,
      template: "booking_rescheduled_provider",
      subject: "A D-Coramed consultation was rescheduled",
      text: `Hi ${parties.providerName}, your consultation with ${parties.patientName} has moved from ${previous} to ${when}.${because} Join at https://dcoramed.com/consult/${b.id}. This change is recorded in the booking audit log. No clinical details are shared in this message (NDPA 2023).`,
    });

    return { ok: true, scheduledAt: nextIso, previousScheduledAt: b.scheduled_at };
  });

/** Provider confirms or rejects an incoming consult request. */
export const respondToBookingRequest = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => respondSchema.parse(d))
  .handler(async ({ data, context }) => {
    const lib = await import("@/lib/booking-lifecycle.server");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const parties = await lib.loadBookingParties(data.bookingId);
    const actorRole = await lib.assertBookingParty(parties, context.userId, "provider");
    const b = parties.booking;
    if (b.status === "cancelled" || b.status === "completed") {
      throw new Error("This request has already been closed.");
    }

    const when = lib.formatWhen(b.scheduled_at);

    if (data.decision === "reject") {
      const wasPaid = b.payment_status === "successful" || b.payment_status === "paid";
      let nextPayment = b.payment_status;
      if (wasPaid) {
        const ops = await import("@/lib/booking-ops.server");
        nextPayment = (await ops.refundBookingPayment(b.id)).status;
      }
      const { error } = await supabaseAdmin
        .from("bookings").update({ status: "cancelled", payment_status: nextPayment }).eq("id", b.id);
      if (error) throw new Error(error.message);

      await lib.writeBookingEvent({
        booking_id: b.id, actor_user_id: context.userId, actor_role: actorRole,
        action: "rejected", from_status: b.status, to_status: "cancelled",
        from_payment_status: b.payment_status, to_payment_status: nextPayment,
        note: data.note ?? null,
      });
      await lib.notifyUsers([parties.patientUserId, parties.providerUserId], {
        bookingId: b.id, kind: "booking_rejected",
        title: "Consult request declined",
        body: `${parties.providerName} could not take the ${when} consultation.${wasPaid ? " A refund is being processed." : ""}`,
      });
      await lib.sendLifecycleEmail({
        bookingId: b.id, to: parties.patientEmail, recipientUserId: parties.patientUserId,
        template: "booking_rejected",
        subject: "Your D-Coramed consult request was declined",
        text: `Hi ${parties.patientName}, ${parties.providerName} was unable to accept your ${when} consultation.${wasPaid ? " Your payment has been queued for refund." : ""} You can request another provider or time from your portal. No clinical details are shared in this message (NDPA 2023).`,
      });
      return { ok: true, status: "cancelled" };
    }

    // Confirm. Activation still requires a settled payment — the same rule the
    // database trigger enforces for non-service callers.
    const paid = b.payment_status === "successful" || b.payment_status === "paid";
    if (!paid) throw new Error("This booking has not been paid for yet, so it cannot be confirmed.");

    const { error } = await supabaseAdmin
      .from("bookings").update({ status: "scheduled" }).eq("id", b.id);
    if (error) throw new Error(error.message);

    await lib.writeBookingEvent({
      booking_id: b.id, actor_user_id: context.userId, actor_role: actorRole,
      action: "confirmed", from_status: b.status, to_status: "scheduled",
      from_payment_status: b.payment_status, to_payment_status: b.payment_status,
      note: data.note ?? null,
    });
    await lib.notifyUsers([parties.patientUserId, parties.providerUserId], {
      bookingId: b.id, kind: "booking_confirmed",
      title: "Consultation confirmed",
      body: `${parties.providerName} confirmed your consultation for ${when}.`,
    });
    await lib.sendLifecycleEmail({
      bookingId: b.id, to: parties.patientEmail, recipientUserId: parties.patientUserId,
      template: "booking_confirmed",
      subject: "Your D-Coramed consultation is confirmed",
      text: `Hi ${parties.patientName}, ${parties.providerName} confirmed your consultation for ${when}. Join at https://dcoramed.com/consult/${b.id}. No clinical details are shared in this message (NDPA 2023).`,
    });

    return { ok: true, status: "scheduled" };
  });

/** Records the "requested" lifecycle event right after a patient submits. */
export const recordBookingRequested = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ bookingId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const lib = await import("@/lib/booking-lifecycle.server");
    const parties = await lib.loadBookingParties(data.bookingId);
    await lib.assertBookingParty(parties, context.userId, "patient");
    const b = parties.booking;
    const when = lib.formatWhen(b.scheduled_at);

    await lib.writeBookingEvent({
      booking_id: b.id, actor_user_id: context.userId, actor_role: "patient",
      action: "requested", to_status: b.status, to_payment_status: b.payment_status,
    });
    await lib.notifyUsers([parties.patientUserId, parties.providerUserId], {
      bookingId: b.id, kind: "booking_requested",
      title: "New consult request",
      body: `${parties.patientName} requested a consultation with ${parties.providerName} for ${when}.`,
    });
    return { ok: true };
  });
