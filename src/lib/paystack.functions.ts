import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const initSchema = z.object({
  bookingId: z.string().uuid(),
  email: z.string().email(),
  amountNgn: z.number().int().positive().max(10_000_000),
  callbackUrl: z.string().url(),
});

export const initPaystackTransaction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => initSchema.parse(data))
  .handler(async ({ data, context }) => {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) throw new Error("Paystack not configured");

    const reference = `DCM-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

    // Look up the provider's Paystack subaccount server-side so Paystack can
    // split the fee automatically. The providers table has locked RLS, so we
    // read it via the admin client after authorizing the caller.
    let subaccountCode: string | null = null;
    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: bk } = await supabaseAdmin
        .from("bookings").select("provider_id, patient_id").eq("id", data.bookingId).maybeSingle();
      if (bk?.provider_id) {
        const { data: prov } = await supabaseAdmin
          .from("providers").select("paystack_subaccount_code").eq("id", bk.provider_id).maybeSingle();
        subaccountCode = prov?.paystack_subaccount_code ?? null;
      }
    } catch { /* fall back to platform-only charge */ }

    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: data.email,
        amount: data.amountNgn * 100, // kobo
        reference,
        callback_url: data.callbackUrl,
        metadata: { booking_id: data.bookingId, patient_user_id: context.userId },
        ...(subaccountCode
          ? { subaccount: subaccountCode, bearer: "subaccount" }
          : {}),
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Paystack init failed [${res.status}]: ${text}`);
    }
    const json = (await res.json()) as { status: boolean; data: { authorization_url: string; reference: string } };

    // Persist a pending payment + booking reference
    await context.supabase.from("payments").insert({
      booking_id: data.bookingId,
      patient_user_id: context.userId,
      paystack_reference: reference,
      amount_ngn: data.amountNgn,
      status: "pending",
    });
    await context.supabase.from("bookings").update({ paystack_reference: reference, payment_status: "pending" }).eq("id", data.bookingId);

    return { authorizationUrl: json.data.authorization_url, reference };
  });

export const verifyPaystackTransaction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ reference: z.string().min(4) }).parse(data))
  .handler(async ({ data, context }) => {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) throw new Error("Paystack not configured");
    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(data.reference)}`, {
      headers: { Authorization: `Bearer ${secret}` },
    });
    if (!res.ok) throw new Error(`Verify failed [${res.status}]`);
    const json = (await res.json()) as { status: boolean; data: { status: string; channel: string; paid_at: string; amount: number } };
    const paid = json.data.status === "success";

    if (paid) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin.from("payments").update({
        status: "successful",
        channel: json.data.channel,
        paid_at: json.data.paid_at,
        raw_event: json.data as any,
      }).eq("paystack_reference", data.reference);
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
 * Unauthenticated on purpose — invoked during doctor/hospital signup before
 * an auth session exists. Percentage_charge is derived from the platform's
 * commission setting so the provider automatically gets their share on every
 * split. Returns the account holder name so the UI can display it for
 * confirmation before final submission.
 */
export const createPaystackSubaccount = createServerFn({ method: "POST" })
  .inputValidator((data) => subaccountSchema.parse(data))
  .handler(async ({ data }) => {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) throw new Error("Paystack is not configured. Contact support.");

    // Provider's share = 100 - platform commission. Read via publishable
    // client because signup is pre-auth. system_settings is admin-writeable
    // and readable by all authenticated users; for unauthenticated calls we
    // fall back to a safe default of 20% platform commission.
    let platformPct = 20;
    try {
      const url = process.env.SUPABASE_URL;
      const key = process.env.SUPABASE_PUBLISHABLE_KEY;
      if (url && key) {
        const r = await fetch(`${url}/rest/v1/system_settings?select=platform_commission_percent&limit=1`, {
          headers: { apikey: key, Accept: "application/json" },
        });
        if (r.ok) {
          const rows = (await r.json()) as Array<{ platform_commission_percent: number }>;
          if (rows[0]?.platform_commission_percent != null) platformPct = rows[0].platform_commission_percent;
        }
      }
    } catch { /* keep default */ }
    const percentageCharge = Math.max(0, Math.min(100, 100 - platformPct));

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
    };
  });
