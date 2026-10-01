import { safeCallbackUrl } from "@/lib/callback-origin";
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { getPaystackSecret } from "@/lib/paystack-key";

/**
 * Hospital settlement wallet.
 *
 * A hospital's billing screen can only take card / bank-transfer payments once
 * an administrator has attached a verified NUBAN. The money is settled straight
 * into that account through a Paystack subaccount, so patient payments never
 * pass through a staff member's personal account.
 */

/** Confirms the caller owns or administers this hospital; returns its name/email. */
async function assertHospitalAdmin(
  supabase: { from: (t: string) => any },
  hospitalId: string,
  userId: string,
): Promise<{ name: string; email: string | null }> {
  const { data: hospital } = await supabase
    .from("hospitals")
    .select("id, name, email, owner_user_id")
    .eq("id", hospitalId)
    .maybeSingle();
  if (!hospital) throw new Error("Hospital not found.");
  if (hospital.owner_user_id === userId) return { name: hospital.name, email: hospital.email };

  const { data: staff } = await supabase
    .from("hospital_staff")
    .select("id")
    .eq("hospital_id", hospitalId)
    .eq("user_id", userId)
    .eq("job_role", "hospital_admin")
    .eq("is_active", true)
    .maybeSingle();
  if (!staff) throw new Error("Only a hospital administrator can manage the hospital wallet.");
  return { name: hospital.name, email: hospital.email };
}

/** Any active staff member of the hospital (used for taking payment at the desk). */
async function assertHospitalStaff(
  supabase: { from: (t: string) => any },
  hospitalId: string,
  userId: string,
): Promise<void> {
  const { data: hospital } = await supabase
    .from("hospitals").select("id, owner_user_id").eq("id", hospitalId).maybeSingle();
  if (!hospital) throw new Error("Hospital not found.");
  if (hospital.owner_user_id === userId) return;
  const { data: staff } = await supabase
    .from("hospital_staff")
    .select("id")
    .eq("hospital_id", hospitalId)
    .eq("user_id", userId)
    .eq("is_active", true)
    .maybeSingle();
  if (!staff) throw new Error("You are not on this hospital's staff list.");
}

/** Current wallet state for the hospital admin screen. */
export const getHospitalWallet = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ hospitalId: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    await assertHospitalAdmin(context.supabase as never, data.hospitalId, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: h } = await supabaseAdmin
      .from("hospitals")
      .select("bank_name, bank_code, account_number, account_name, paystack_subaccount_code, payouts_ready")
      .eq("id", data.hospitalId)
      .maybeSingle();
    return {
      bankName: h?.bank_name ?? null,
      bankCode: h?.bank_code ?? null,
      accountNumber: h?.account_number ?? null,
      accountName: h?.account_name ?? null,
      ready: Boolean(h?.paystack_subaccount_code && h?.payouts_ready),
    };
  });

/** Verifies the NUBAN, opens a settlement subaccount and stores it on the hospital. */
export const saveHospitalBankAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        hospitalId: z.string().uuid(),
        bank_code: z.string().trim().min(2).max(10),
        bank_name: z.string().trim().max(120).optional(),
        account_number: z.string().trim().regex(/^\d{10}$/u, "NUBAN must be exactly 10 digits"),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const secret = getPaystackSecret();
    if (!secret) throw new Error("Payments are not configured yet. Please contact support.");
    const hospital = await assertHospitalAdmin(context.supabase as never, data.hospitalId, context.userId);

    const { resolveNuban } = await import("@/lib/bank.server");
    const resolved = await resolveNuban(secret, data.account_number, data.bank_code);

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: settings } = await supabaseAdmin
      .from("system_settings").select("platform_commission_percent").limit(1).maybeSingle();
    // Paystack's `percentage_charge` is the share the PLATFORM keeps of each
    // hospital bill. Hospital billing carries a much lighter platform fee than
    // a marketplace consultation, capped at 5%.
    const percentageCharge = Math.max(0, Math.min(5, Number(settings?.platform_commission_percent ?? 5)));

    const res = await fetch("https://api.paystack.co/subaccount", {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        business_name: hospital.name,
        bank_code: data.bank_code,
        account_number: data.account_number,
        percentage_charge: percentageCharge,
        primary_contact_email: hospital.email ?? undefined,
      }),
    });
    const json = (await res.json().catch(() => ({}))) as {
      status?: boolean;
      message?: string;
      data?: { subaccount_code?: string; settlement_bank?: string };
    };
    if (!res.ok || !json?.status || !json.data?.subaccount_code) {
      throw new Error(json?.message || `Bank verification failed (${res.status})`);
    }

    const { error } = await supabaseAdmin
      .from("hospitals")
      .update({
        bank_code: data.bank_code,
        bank_name: data.bank_name ?? json.data.settlement_bank ?? null,
        account_number: data.account_number,
        account_name: resolved.accountName,
        paystack_subaccount_code: json.data.subaccount_code,
        payouts_ready: true,
      })
      .eq("id", data.hospitalId);
    if (error) throw new Error("Bank verified, but we couldn't save it. Please try again.");

    return {
      accountName: resolved.accountName,
      bankName: json.data.settlement_bank ?? data.bank_name ?? null,
      hospitalSharePercent: 100 - percentageCharge,
    };
  });

/**
 * Starts an online payment for a hospital invoice. The invoice total is
 * re-derived server-side from its line items so no client can under-pay, and
 * the charge is routed to the hospital's own settlement account.
 */
export const startHospitalInvoicePayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        invoiceId: z.string().uuid(),
        email: z.string().email(),
        callbackUrl: z.string().url(),
      })
      .parse(data),
  )
  .handler(async ({ data, context }) => {
    const secret = getPaystackSecret();
    if (!secret) throw new Error("Payments are not configured yet. Please contact support.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: invoice } = await supabaseAdmin
      .from("hospital_invoices")
      .select("id, hospital_id, encounter_id, status, invoice_number")
      .eq("id", data.invoiceId)
      .maybeSingle();
    if (!invoice) throw new Error("Invoice not found.");
    if (invoice.status === "paid") throw new Error("This invoice has already been settled.");
    await assertHospitalStaff(context.supabase as never, invoice.hospital_id, context.userId);

    const { data: items } = await supabaseAdmin
      .from("hospital_invoice_items")
      .select("quantity, unit_price_kobo")
      .eq("invoice_id", invoice.id);
    const total = (items ?? []).reduce(
      (sum, i) => sum + Number(i.quantity ?? 1) * Number(i.unit_price_kobo ?? 0),
      0,
    );
    if (total < 10000) throw new Error("Add the charges to this invoice before taking payment.");

    const { data: hospital } = await supabaseAdmin
      .from("hospitals")
      .select("name, paystack_subaccount_code, payouts_ready")
      .eq("id", invoice.hospital_id)
      .maybeSingle();
    if (!hospital?.paystack_subaccount_code || !hospital.payouts_ready) {
      throw new Error("This hospital has not added its bank account yet. Ask your administrator to set up the hospital wallet.");
    }

    const reference = `DCH-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: data.email,
        amount: total,
        reference,
        callback_url: safeCallbackUrl(data.callbackUrl),
        subaccount: hospital.paystack_subaccount_code,
        bearer: "subaccount",
        metadata: { hospital_invoice_id: invoice.id, hospital_name: hospital.name },
      }),
    });
    const json = (await res.json().catch(() => ({}))) as {
      status?: boolean; message?: string; data?: { authorization_url?: string };
    };
    if (!res.ok || !json?.status || !json.data?.authorization_url) {
      throw new Error(json?.message || `Could not start the payment (${res.status})`);
    }

    await supabaseAdmin
      .from("hospital_invoices")
      .update({ total_kobo: total, paystack_reference: reference, payer_email: data.email, payment_method: "online" })
      .eq("id", invoice.id);

    return { authorizationUrl: json.data.authorization_url, reference, totalKobo: total };
  });

/**
 * Confirms an online invoice payment with Paystack after the payer returns.
 * The webhook does the same job; this makes the desk see the result at once.
 */
export const confirmHospitalInvoicePayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ reference: z.string().min(6).max(80) }).parse(data))
  .handler(async ({ data, context }) => {
    const secret = getPaystackSecret();
    if (!secret) throw new Error("Payments are not configured yet.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: invoice } = await supabaseAdmin
      .from("hospital_invoices")
      .select("id, hospital_id, encounter_id, status, total_kobo")
      .eq("paystack_reference", data.reference)
      .maybeSingle();
    if (!invoice) throw new Error("We could not find that payment.");
    await assertHospitalStaff(context.supabase as never, invoice.hospital_id, context.userId);
    if (invoice.status === "paid") return { paid: true };

    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(data.reference)}`, {
      headers: { Authorization: `Bearer ${secret}` },
    });
    const json = (await res.json().catch(() => ({}))) as {
      status?: boolean; data?: { status?: string; amount?: number; channel?: string; paid_at?: string };
    };
    if (!json?.status || json.data?.status !== "success") return { paid: false };

    await supabaseAdmin
      .from("hospital_invoices")
      .update({
        status: "paid",
        paid_online: true,
        amount_paid_kobo: json.data.amount ?? invoice.total_kobo,
        payment_method: json.data.channel ?? "online",
        paid_at: json.data.paid_at ?? new Date().toISOString(),
      })
      .eq("id", invoice.id);
    await supabaseAdmin
      .from("hospital_encounters")
      .update({ stage: "completed", status: "closed", closed_at: new Date().toISOString() })
      .eq("id", invoice.encounter_id);

    return { paid: true };
  });
