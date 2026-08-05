import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { getPaystackSecret } from "@/lib/paystack-key";

const payoutSchema = z.object({
  business_name: z.string().trim().min(2, "Enter the account holder / practice name").max(120),
  bank_code: z.string().trim().min(2, "Select your bank").max(10),
  bank_name: z.string().trim().max(120).optional(),
  account_number: z.string().trim().regex(/^\d{10}$/u, "NUBAN must be exactly 10 digits"),
});

/**
 * Authenticated payout setup for an existing provider record.
 * Verifies the caller owns the provider row, verifies the NUBAN with Paystack,
 * creates (or refreshes) the split subaccount, and writes the resulting
 * ACCT_ code with the service role — providers may not self-write payout
 * columns directly.
 */
export const saveProviderPayoutDetails = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => payoutSchema.parse(data))
  .handler(async ({ data, context }) => {
    const secret = getPaystackSecret();
    if (!secret) throw new Error("Payouts are not configured yet. Please contact support.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: provider } = await supabaseAdmin
      .from("providers")
      .select("id, user_id, full_name, email")
      .eq("user_id", context.userId)
      .maybeSingle();
    if (!provider) {
      throw new Error("No provider profile is linked to your account yet. Complete practitioner onboarding first.");
    }

    const { data: settings } = await supabaseAdmin
      .from("system_settings").select("platform_commission_percent").limit(1).maybeSingle();
    const platformPct = settings?.platform_commission_percent ?? 20;
    // Paystack's `percentage_charge` is the share the PLATFORM keeps.
    const percentageCharge = Math.max(0, Math.min(100, platformPct));

    const res = await fetch("https://api.paystack.co/subaccount", {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        business_name: data.business_name,
        bank_code: data.bank_code,
        account_number: data.account_number,
        percentage_charge: percentageCharge,
        primary_contact_email: provider.email ?? undefined,
      }),
    });
    const json = (await res.json().catch(() => ({}))) as {
      status?: boolean;
      message?: string;
      data?: { subaccount_code?: string; settlement_bank?: string; business_name?: string };
    };
    if (!res.ok || !json?.status || !json.data?.subaccount_code) {
      throw new Error(json?.message || `Bank verification failed (${res.status})`);
    }

    const { error: updErr } = await supabaseAdmin
      .from("providers")
      .update({
        bank_code: data.bank_code,
        bank_name: data.bank_name ?? json.data.settlement_bank ?? null,
        nuban_account_number: data.account_number,
        paystack_subaccount_code: json.data.subaccount_code,
      })
      .eq("id", provider.id);
    if (updErr) throw new Error("Bank verified, but we couldn't save it. Please try again.");

    return {
      subaccountCode: json.data.subaccount_code,
      accountName: json.data.business_name ?? data.business_name,
      bankName: json.data.settlement_bank ?? data.bank_name ?? null,
      providerSharePercent: 100 - percentageCharge,
    };
  });
/**
 * Provider-side payout health check: confirms the stored subaccount still
 * resolves on the live Paystack account. An orphaned code is cleared so the
 * provider is forced back through payout setup rather than failing checkout.
 */
export const verifyMyPayoutAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { subaccountExists } = await import("@/lib/go-live.server");
    const { data: provider } = await supabaseAdmin
      .from("providers").select("id, paystack_subaccount_code, verification_status")
      .eq("user_id", context.userId).maybeSingle();
    if (!provider) throw new Error("No provider profile is linked to your account yet.");
    if (!provider.paystack_subaccount_code) {
      return { live: false, cleared: false, message: "No payout account yet — add your bank details to accept payments." };
    }
    const live = await subaccountExists(provider.paystack_subaccount_code);
    if (live === false) {
      await supabaseAdmin.from("providers").update({ paystack_subaccount_code: null }).eq("id", provider.id);
      return { live: false, cleared: true, message: "Your payout account is no longer valid. Please re-enter your bank details." };
    }
    if (live === null) return { live: null, cleared: false, message: "Could not reach Paystack right now. Try again shortly." };
    return { live: true, cleared: false, message: "Payout account verified — you can receive split payments." };
  });
