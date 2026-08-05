import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

/**
 * Read-only payment progress for one booking: who owns it, whether the
 * provider still passes every checkout precondition, and where the Paystack
 * transaction currently stands. Used by /payment-status to show the step trail
 * and decide whether a retry is safe.
 */
export const getBookingPaymentStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ bookingId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { evaluateCheckoutReadiness, readinessBlocker } = await import("@/lib/checkout-preflight");

    const { data: bk } = await supabaseAdmin
      .from("bookings")
      .select("id, patient_id, provider_id, status, payment_status, paystack_reference, session_fee_kobo, scheduled_at, created_at")
      .eq("id", data.bookingId)
      .maybeSingle();
    if (!bk) throw new Error("Booking not found");

    const [{ data: pat }, { data: prov }] = await Promise.all([
      supabaseAdmin.from("patients").select("user_id, email").eq("id", bk.patient_id).maybeSingle(),
      supabaseAdmin
        .from("providers")
        .select("id, full_name, user_id, is_active, verification_status, consultation_fee_kobo, paystack_subaccount_code")
        .eq("id", bk.provider_id)
        .maybeSingle(),
    ]);
    const isPatient = pat?.user_id === context.userId;
    if (!isPatient && prov?.user_id !== context.userId) throw new Error("Forbidden");
    if (!prov) throw new Error("Provider not found");

    const { count: availCount } = await supabaseAdmin
      .from("provider_availability")
      .select("id", { count: "exact", head: true })
      .eq("provider_id", bk.provider_id)
      .eq("active", true);

    const checks = evaluateCheckoutReadiness(prov, availCount ?? 0);
    const blocker = readinessBlocker(checks);

    const { data: attempts } = await supabaseAdmin
      .from("payment_attempts")
      .select("id, reference, status, failure_reason, amount_kobo, created_at")
      .eq("booking_id", bk.id)
      .order("created_at", { ascending: false })
      .limit(10);

    const paid = ["paid", "successful"].includes(String(bk.payment_status ?? "").toLowerCase());

    return {
      booking: {
        id: bk.id,
        status: bk.status,
        paymentStatus: bk.payment_status,
        reference: bk.paystack_reference,
        feeKobo: bk.session_fee_kobo,
        scheduledAt: bk.scheduled_at,
      },
      provider: { id: prov.id, fullName: prov.full_name },
      patientEmail: pat?.email ?? null,
      isPatient,
      checks,
      blocker: blocker ? { key: blocker.key, label: blocker.label, detail: blocker.detail } : null,
      paid,
      canRetry: isPatient && !paid && !blocker,
      attempts: attempts ?? [],
    };
  });