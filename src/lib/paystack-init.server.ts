import { safeCallbackUrl } from "@/lib/callback-origin";
/**
 * Shared, server-only Paystack transaction initialisation for a booking.
 *
 * Used by both the signed-in checkout (`initPaystackTransaction`) and the
 * guest checkout on the public booking page. All amounts are re-derived here
 * from the provider's stored fee — the client never decides what is charged.
 */
import { getPaystackSecret } from "@/lib/paystack-key";

export async function initBookingTransaction(opts: {
  bookingId: string;
  email: string;
  callbackUrl: string;
  /** When set, the booking's patient row must belong to this user. */
  requirePatientUserId?: string | null;
}) {
  const secret = getPaystackSecret();
  if (!secret) throw new Error("Paystack not configured");

  const reference = `DCM-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: bk } = await supabaseAdmin
    .from("bookings")
    .select("id, provider_id, patient_id, nurse_provider_id")
    .eq("id", opts.bookingId)
    .maybeSingle();
  if (!bk) throw new Error("Booking not found");

  const { data: pat } = await supabaseAdmin
    .from("patients").select("user_id").eq("id", bk.patient_id).maybeSingle();
  if (!pat) throw new Error("Patient record not found");
  if (opts.requirePatientUserId && pat.user_id !== opts.requirePatientUserId) throw new Error("Forbidden");

  const { data: prov } = await supabaseAdmin
    .from("providers")
    .select("paystack_subaccount_code, consultation_fee_kobo, is_active, verification_status")
    .eq("id", bk.provider_id)
    .maybeSingle();
  if (!prov) throw new Error("Provider not found");
  if (prov.is_active === false) {
    throw new Error("This provider is currently unavailable. Please choose another provider.");
  }
  if (!["active", "verified", "approved"].includes(String(prov.verification_status ?? "").toLowerCase())) {
    throw new Error("This provider has not been approved by D-Coramed yet. Please choose a verified provider.");
  }
  const { count: availCount } = await supabaseAdmin
    .from("provider_availability")
    .select("id", { count: "exact", head: true })
    .eq("provider_id", bk.provider_id)
    .eq("active", true);
  if (!availCount) {
    throw new Error("This provider has not published consulting hours yet. Please choose another provider.");
  }
  if (!prov.consultation_fee_kobo || prov.consultation_fee_kobo < 50000) {
    throw new Error("This provider has not set their consultation fee yet. Please choose another provider.");
  }
  const subaccountCode = prov.paystack_subaccount_code ?? null;
  if (!subaccountCode) {
    throw new Error(
      "This provider has not completed payout setup yet, so payment cannot be split to them. Please choose another provider or try again later.",
    );
  }
  const { subaccountExists } = await import("@/lib/go-live.server");
  if ((await subaccountExists(subaccountCode)) === false) {
    await supabaseAdmin.from("providers").update({ paystack_subaccount_code: null }).eq("id", bk.provider_id);
    const { logAdminAlert } = await import("@/lib/admin-alerts.server");
    await logAdminAlert({
      kind: "payment_failure",
      severity: "critical",
      title: "Checkout blocked: provider payout account is invalid",
      message: `Subaccount ${subaccountCode} does not exist on the live Paystack account.`,
      bookingId: bk.id,
      fingerprint: `invalid-subaccount-${subaccountCode}`,
      context: { provider_id: bk.provider_id, subaccount: subaccountCode },
    });
    throw new Error(
      "This provider's payout account is no longer valid, so we can't take payment yet. Please choose another provider.",
    );
  }

  const { data: settings } = await supabaseAdmin
    .from("system_settings").select("platform_commission_percent").limit(1).maybeSingle();
  const commissionPct = settings?.platform_commission_percent ?? 20;
  const feeKobo = prov.consultation_fee_kobo ?? 1_500_000;
  const commissionKobo = Math.round((feeKobo * commissionPct) / 100);
  const providerShareKobo = feeKobo - commissionKobo;

  const { quoteNurseFee } = await import("@/lib/booking-fee.server");
  const nurse = await quoteNurseFee(supabaseAdmin as any, (bk as any).nurse_provider_id);
  const totalKobo = feeKobo + nurse.nurseFeeKobo;
  const amountNgn = Math.round(totalKobo / 100);

  const { syncSubaccountShare } = await import("@/lib/go-live.server");
  await syncSubaccountShare(subaccountCode, commissionPct);

  await supabaseAdmin.from("bookings").update({
    session_fee_kobo: feeKobo,
    platform_commission_kobo: commissionKobo,
    provider_share_kobo: providerShareKobo,
    nurse_fee_kobo: nurse.nurseFeeKobo,
    nurse_share_kobo: nurse.nurseFeeKobo,
  } as any).eq("id", opts.bookingId);

  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method: "POST",
    headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      email: opts.email,
      amount: totalKobo,
      reference,
      callback_url: safeCallbackUrl(opts.callbackUrl),
      metadata: {
        booking_id: opts.bookingId,
        patient_user_id: pat.user_id ?? null,
        nurse_provider_id: nurse.nurseProviderId,
      },
      subaccount: subaccountCode,
      transaction_charge: commissionKobo + nurse.nurseFeeKobo,
      bearer: "account",
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Paystack init failed [${res.status}]: ${text}`);
  }
  const json = (await res.json()) as { status: boolean; data: { authorization_url: string; reference: string } };

  const { error: paymentInsertError } = await supabaseAdmin.from("payments").insert({
    booking_id: opts.bookingId,
    patient_user_id: pat.user_id ?? null,
    paystack_reference: reference,
    amount_ngn: amountNgn,
    platform_amount_ngn: (commissionKobo + nurse.nurseFeeKobo) / 100,
    provider_amount_ngn: providerShareKobo / 100,
    status: "pending",
  } as any);
  if (paymentInsertError) {
    throw new Error(`Payment record could not be created: ${paymentInsertError.message}`);
  }
  await supabaseAdmin
    .from("bookings")
    .update({ paystack_reference: reference, payment_status: "pending" })
    .eq("id", opts.bookingId);

  return { authorizationUrl: json.data.authorization_url, reference, amountNgn };
}
