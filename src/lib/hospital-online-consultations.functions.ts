import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { canCompletePaidConsultation, onlineConsultationStatus, SETTLED_BOOKING_PAYMENTS } from "./hospital-online-consultations";

export const getHospitalOnlineConsultations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ hospitalId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    // Bookings have no hospital_id: scope through the assigned provider's
    // persisted active doctor membership, never through a login role selection.
    const { data: staff, error: staffError } = await context.supabase.from("hospital_staff")
      .select("id").eq("hospital_id", data.hospitalId).eq("user_id", context.userId)
      .eq("job_role", "doctor").eq("is_active", true).maybeSingle();
    if (staffError) throw new Error("Unable to confirm hospital access. Please retry.");
    if (!staff) throw new Error("An active doctor membership in this hospital is required.");
    const { data: provider, error: providerError } = await context.supabase.from("providers")
      .select("id").eq("user_id", context.userId).maybeSingle();
    if (providerError) throw new Error("Unable to load your online consultation account.");
    if (!provider) return [];
    const { data: bookings, error } = await context.supabase.from("bookings")
      .select("id, reason, status, payment_status, scheduled_at, session_fee_kobo, patient:patients(full_name)")
      .eq("provider_id", provider.id).eq("consultation_mode", "online")
      .eq("status", "scheduled").in("payment_status", SETTLED_BOOKING_PAYMENTS)
      .order("scheduled_at", { ascending: true });
    if (error) throw new Error("Online consultations could not be loaded. Please retry.");
    return (bookings ?? []).flatMap((booking) => {
      const status = onlineConsultationStatus(booking.status, booking.payment_status);
      return status ? [{ id: booking.id, hospitalId: data.hospitalId, status,
        patientName: booking.patient?.full_name ?? "Patient", symptoms: booking.reason,
        feeKobo: booking.session_fee_kobo, hospitalShareKobo: null as number | null,
        scheduledAt: booking.scheduled_at }] : [];
    });
  });

export const completeOnlineConsultation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ bookingId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: provider, error: providerError } = await context.supabase.from("providers")
      .select("id").eq("user_id", context.userId).maybeSingle();
    if (providerError || !provider) throw new Error("Only the assigned doctor can complete this consultation.");
    const { data: booking, error } = await context.supabase.from("bookings")
      .select("id, status, payment_status, scheduled_at").eq("id", data.bookingId)
      .eq("provider_id", provider.id).eq("consultation_mode", "online").maybeSingle();
    if (error || !booking) throw new Error("Consultation not found or access denied.");
    if (booking.status === "completed") return { status: "completed" };
    if (!canCompletePaidConsultation(booking.status, booking.payment_status, booking.scheduled_at, Date.now())) {
      throw new Error("Only a paid consultation that has started can be completed.");
    }
    // Existing booking activation fields are service-only; verify the assigned
    // doctor through caller RLS before loading the privileged writer.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: updated, error: updateError } = await supabaseAdmin.from("bookings")
      .update({ status: "completed" }).eq("id", booking.id).eq("provider_id", provider.id)
      .eq("status", booking.status).in("payment_status", SETTLED_BOOKING_PAYMENTS)
      .select("id").maybeSingle();
    if (updateError || !updated) throw new Error("Consultation changed; reload before completing it.");
    return { status: "completed" };
  });