export type ConsultSessionState = {
  serverNow: string;
  startsAt: string;
  endsAt: string;
  durationMinutes: number;
  remainingSeconds: number;
  started: boolean;
  ended: boolean;
  bookingStatus: string;
};

export async function loadConsultSessionState(
  bookingId: string,
  userId: string,
): Promise<ConsultSessionState> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: booking } = await supabaseAdmin
    .from("bookings")
    .select("id, patient_id, provider_id, scheduled_at, duration_minutes, status, payment_status")
    .eq("id", bookingId)
    .maybeSingle();
  if (!booking?.scheduled_at) throw new Error("This consultation has no scheduled time.");

  const [{ data: patient }, { data: provider }, { data: isAdmin }] = await Promise.all([
    supabaseAdmin.from("patients").select("user_id").eq("id", booking.patient_id).maybeSingle(),
    supabaseAdmin.from("providers").select("user_id").eq("id", booking.provider_id).maybeSingle(),
    supabaseAdmin.rpc("has_role", { _user_id: userId, _role: "platform_admin" }),
  ]);
  if (patient?.user_id !== userId && provider?.user_id !== userId && isAdmin !== true) {
    throw new Error("Forbidden");
  }

  const now = Date.now();
  const startsAtMs = Date.parse(booking.scheduled_at);
  const durationMinutes = Math.max(5, Math.min(240, booking.duration_minutes ?? 30));
  const endsAtMs = startsAtMs + durationMinutes * 60_000;
  const ended = now >= endsAtMs || booking.status === "completed" || booking.status === "cancelled";

  // Auto-start: a paid consultation opens by itself the moment its booked
  // slot begins — neither party has to press "start".
  const paid = ["paid", "successful"].includes(String(booking.payment_status));
  let bookingStatus = booking.status;
  if (!ended && paid && now >= startsAtMs && ["pending_payment", "scheduled"].includes(booking.status)) {
    const { error } = await supabaseAdmin.from("bookings").update({ status: "in_progress" }).eq("id", bookingId);
    if (!error) {
      bookingStatus = "in_progress";
      try {
        const { announceConsultStart } = await import("./booking-lifecycle.server");
        await announceConsultStart(bookingId);
      } catch { /* notifications must never block the room */ }
    }
  }

  return {
    serverNow: new Date(now).toISOString(),
    startsAt: new Date(startsAtMs).toISOString(),
    endsAt: new Date(endsAtMs).toISOString(),
    durationMinutes,
    remainingSeconds: ended ? 0 : Math.max(0, Math.ceil((endsAtMs - now) / 1000)),
    started: now >= startsAtMs,
    ended,
    bookingStatus,
  };
}