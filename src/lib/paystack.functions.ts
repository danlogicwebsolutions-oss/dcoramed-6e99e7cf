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
    const { initBookingTransaction } = await import("@/lib/paystack-init.server");
    return initBookingTransaction({
      bookingId: data.bookingId,
      email: data.email,
      callbackUrl: data.callbackUrl,
      requirePatientUserId: context.userId,
    });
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

    const amountOk = expectedKobo != null && json.data.amount === expectedKobo && ((json.data as any).currency ?? "NGN") === "NGN";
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
