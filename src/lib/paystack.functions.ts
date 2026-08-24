import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { getPaystackSecret } from "@/lib/paystack-key";

const initSchema = z.object({
  bookingId: z.string().uuid(),
  email: z.string().email(),
  callbackUrl: z.string().url(),
});

export const initPaystackTransaction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => initSchema.parse(data))
  .handler(async ({ data, context }) => {
    const secret = getPaystackSecret();
    if (!secret) throw new Error("Paystack not configured");

    const reference = `DCM-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

    // Load booking + provider + patient server-side. We ignore any amount the
    // client may have sent and re-derive the authoritative fee from the
    // provider's stored consultation_fee_kobo and the platform commission
    // setting. We also verify the caller is the booking's patient.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: bk } = await supabaseAdmin
      .from("bookings")
      .select("id, provider_id, patient_id, nurse_provider_id")
      .eq("id", data.bookingId)
      .maybeSingle();
    if (!bk) throw new Error("Booking not found");

    const { data: pat } = await supabaseAdmin
      .from("patients").select("user_id").eq("id", bk.patient_id).maybeSingle();
    if (!pat || pat.user_id !== context.userId) throw new Error("Forbidden");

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
    // A provider must have published a real session price before money moves.
    if (!prov.consultation_fee_kobo || prov.consultation_fee_kobo < 50000) {
      throw new Error("This provider has not set their consultation fee yet. Please choose another provider.");
    }
    const subaccountCode = prov.paystack_subaccount_code ?? null;
    if (!subaccountCode) {
      throw new Error(
        "This provider has not completed payout setup yet, so payment cannot be split to them. Please choose another provider or try again later.",
      );
    }
    // A stored code that no longer resolves on the live Paystack account would
    // silently send 100% of the money to the platform. Block checkout instead.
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

    // Optional nurse add-on (home vitals). The nurse's share is settled by the
    // platform, so it is charged on top of the consult fee and added to the
    // platform's transaction charge rather than the doctor's subaccount split.
    const { quoteNurseFee } = await import("@/lib/booking-fee.server");
    const nurse = await quoteNurseFee(supabaseAdmin as any, bk.nurse_provider_id);
    const totalKobo = feeKobo + nurse.nurseFeeKobo;
    const amountNgn = Math.round(totalKobo / 100);

    // Re-sync the subaccount's stored share with the current platform
    // commission. Without this, a subaccount created under an older setting
    // keeps paying the provider the wrong percentage.
    const { syncSubaccountShare } = await import("@/lib/go-live.server");
    await syncSubaccountShare(subaccountCode, commissionPct);

    // Overwrite any client-supplied fee columns with authoritative server values.
    await supabaseAdmin.from("bookings").update({
      session_fee_kobo: feeKobo,
      platform_commission_kobo: commissionKobo,
      provider_share_kobo: providerShareKobo,
      nurse_fee_kobo: nurse.nurseFeeKobo,
      nurse_share_kobo: nurse.nurseFeeKobo,
    }).eq("id", data.bookingId);


    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: data.email,
        amount: totalKobo, // kobo — authoritative, server-derived (consult + optional nurse)
        reference,
        callback_url: data.callbackUrl,
        metadata: { booking_id: data.bookingId, patient_user_id: context.userId, nurse_provider_id: nurse.nurseProviderId },
        subaccount: subaccountCode,
        // Explicit flat platform cut (kobo). This overrides the subaccount's
        // stored percentage so the split can never be inverted. The nurse's
        // share stays with the platform for separate settlement.
        transaction_charge: commissionKobo + nurse.nurseFeeKobo,

        // The platform absorbs Paystack's processing fee so the provider's
        // settlement matches provider_share_kobo exactly.
        bearer: "account",
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Paystack init failed [${res.status}]: ${text}`);
    }
    const json = (await res.json()) as { status: boolean; data: { authorization_url: string; reference: string } };

    // Persist a pending payment + booking reference
    const { error: paymentInsertError } = await supabaseAdmin.from("payments").insert({
      booking_id: data.bookingId,
      patient_user_id: context.userId,
      paystack_reference: reference,
      amount_ngn: amountNgn,
      platform_amount_ngn: (commissionKobo + nurse.nurseFeeKobo) / 100,
      provider_amount_ngn: providerShareKobo / 100,

      status: "pending",
    });
    if (paymentInsertError) {
      throw new Error(`Payment record could not be created: ${paymentInsertError.message}`);
    }
    // Payment fields are write-protected from end users at the database level;
    // only the trusted server path may stamp the reference and pending state.
    await supabaseAdmin
      .from("bookings")
      .update({ paystack_reference: reference, payment_status: "pending" })
      .eq("id", data.bookingId);

    return { authorizationUrl: json.data.authorization_url, reference, amountNgn };
  });

export const verifyPaystackTransaction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ reference: z.string().min(4) }).parse(data))
  .handler(async ({ data, context }) => {
    const secret = getPaystackSecret();
    if (!secret) throw new Error("Paystack not configured");

    // Verify caller is a party to the booking tied to this reference before
    // trusting them enough to trigger a Paystack verify + status write.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: bk } = await supabaseAdmin
      .from("bookings")
      .select("id, provider_id, patient_id")
      .eq("paystack_reference", data.reference)
      .maybeSingle();
    if (!bk) throw new Error("Reference not found");
    const [{ data: pat }, { data: prov }] = await Promise.all([
      supabaseAdmin.from("patients").select("user_id").eq("id", bk.patient_id).maybeSingle(),
      supabaseAdmin.from("providers").select("user_id").eq("id", bk.provider_id).maybeSingle(),
    ]);
    const isParty = pat?.user_id === context.userId || prov?.user_id === context.userId;
    if (!isParty) throw new Error("Forbidden");

    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(data.reference)}`, {
      headers: { Authorization: `Bearer ${secret}` },
    });
    if (!res.ok) throw new Error(`Verify failed [${res.status}]`);
    const json = (await res.json()) as { status: boolean; data: { status: string; channel: string; paid_at: string; amount: number } };
    // Never trust a callback: the amount actually captured must match the
    // authoritative fee stored on the booking.
    const { data: amounts } = await supabaseAdmin
      .from("bookings")
      .select("session_fee_kobo, platform_commission_kobo, provider_share_kobo, nurse_fee_kobo")
      .eq("id", bk.id)
      .maybeSingle();
    const expectedKobo =
      amounts?.session_fee_kobo == null ? null : amounts.session_fee_kobo + (amounts.nurse_fee_kobo ?? 0);

    const amountOk = expectedKobo == null || json.data.amount >= expectedKobo;
    const paid = json.data.status === "success" && amountOk;

    if (json.data.status === "success" && !amountOk) {
      const { logAdminAlert } = await import("@/lib/admin-alerts.server");
      await logAdminAlert({
        kind: "payment_failure",
        severity: "critical",
        title: "Captured amount does not match the booking fee",
        message: `Paystack captured ${json.data.amount} kobo but the booking fee is ${expectedKobo} kobo.`,
        bookingId: bk.id,
        fingerprint: `amount-mismatch-${data.reference}`,
        context: { reference: data.reference, captured_kobo: json.data.amount, expected_kobo: expectedKobo },
      });
    }

    if (paid) {
      await supabaseAdmin.from("payments").update({
        status: "successful",
        channel: json.data.channel,
        paid_at: json.data.paid_at,
        platform_amount_ngn: ((amounts?.platform_commission_kobo ?? 0) + (amounts?.nurse_fee_kobo ?? 0)) / 100,
        provider_amount_ngn: (amounts?.provider_share_kobo ?? 0) / 100,
        raw_event: json.data as any,
      }).eq("paystack_reference", data.reference);
      await supabaseAdmin.from("payment_attempts").update({
        status: "successful",
        failure_reason: null,
      }).eq("reference", data.reference);
      await supabaseAdmin.from("bookings").update({ payment_status: "successful" }).eq("paystack_reference", data.reference);
    }
    return { paid, status: json.data.status };
  });

const subaccountSchema = z.object({
  business_name: z.string().trim().min(2).max(120),
  bank_code: z.string().trim().min(2).max(10),
  account_number: z.string().trim().regex(/^\d{10}$/u, "NUBAN must be 10 digits"),
  primary_contact_email: z.string().email().optional(),
  primary_contact_phone: z.string().trim().max(20).optional(),
});

/**
 * Verify NUBAN with Paystack and create a subaccount.
 * Called from the authenticated provider onboarding + payout screens.
 * Percentage_charge is derived from the platform's
 * commission setting so the provider automatically gets their share on every
 * split. Returns the account holder name so the UI can display it for
 * confirmation before final submission.
 */
export const createPaystackSubaccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => subaccountSchema.parse(data))
  .handler(async ({ data }) => {
    const secret = getPaystackSecret();
    if (!secret) throw new Error("Paystack is not configured. Contact support.");

    // Provider's share = 100 - platform commission, read from the single
    // authoritative settings row with the service role.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: settingsRow } = await supabaseAdmin
      .from("system_settings").select("platform_commission_percent").limit(1).maybeSingle();
    const platformPct = settingsRow?.platform_commission_percent ?? 20;
    // Paystack's `percentage_charge` is the share the PLATFORM keeps.
    const percentageCharge = Math.max(0, Math.min(100, platformPct));

    const res = await fetch("https://api.paystack.co/subaccount", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        business_name: data.business_name,
        bank_code: data.bank_code,
        account_number: data.account_number,
        percentage_charge: percentageCharge,
        primary_contact_email: data.primary_contact_email,
        primary_contact_phone: data.primary_contact_phone,
      }),
    });

    const json = (await res.json().catch(() => ({}))) as {
      status?: boolean;
      message?: string;
      data?: { subaccount_code?: string; account_number?: string; settlement_bank?: string; business_name?: string };
    };
    if (!res.ok || !json?.status || !json.data?.subaccount_code) {
      // Paystack surfaces "Account number is invalid" / "Duplicate" here.
      throw new Error(json?.message || `Bank verification failed (${res.status})`);
    }

    return {
      subaccountCode: json.data.subaccount_code,
      accountName: json.data.business_name ?? data.business_name,
      bankName: json.data.settlement_bank ?? null,
      percentageCharge,
      providerSharePercent: 100 - percentageCharge,
    };
  });
