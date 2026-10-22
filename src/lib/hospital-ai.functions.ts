import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { safeOrigin } from "./callback-origin";
import { aiCreditPurchase } from "./hospital-ai-pricing";

const hospitalInput = z.object({ hospitalId: z.string().uuid() });

export const getHospitalAiBalance = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => hospitalInput.parse(d))
  .handler(async ({ data, context }: any) => {
    const access = await context.supabase.rpc("hms_can_use_ai", {
      _hospital_id: data.hospitalId,
      _user_id: context.userId,
      _admin_only: false,
    });
    if (access.error || !access.data) throw new Error("Hospital doctor access required.");

    const account = await context.supabase
      .from("hospital_ai_accounts")
      .select("balance_units,total_funded_units,total_used_units,blocked_reason")
      .eq("hospital_id", data.hospitalId)
      .maybeSingle();

    if (account.error) throw new Error("Could not load hospital AI credits.");

    return {
      balance: Number(account.data?.balance_units ?? 0) / 2,
      funded: Number(account.data?.total_funded_units ?? 0) / 2,
      used: Number(account.data?.total_used_units ?? 0) / 2,
      blockedReason: account.data?.blocked_reason ?? null,
    };
  });

export const startHospitalAiTopup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    hospitalInput
      .extend({
        credits: z.number().int().min(1).max(10000),
        origin: z.string(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }: any) => {
    const access = await context.supabase.rpc("hms_can_use_ai", {
      _hospital_id: data.hospitalId,
      _user_id: context.userId,
      _admin_only: true,
    });
    if (access.error || !access.data) throw new Error("Hospital administrator access required.");

    const { getPaystackSecret } = await import("./paystack-key");
    const secret = getPaystackSecret();
    if (!secret) throw new Error("Online payment is not configured.");

    const { data: authUser, error: authError } = await context.supabase.auth.getUser();
    if (authError || !authUser?.user?.email) throw new Error("A verified administrator email is required.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { units, amountKobo } = aiCreditPurchase(data.credits);
    const reference = `DCAI-${globalThis.crypto.randomUUID()}`;

    const inserted = await supabaseAdmin.from("hospital_ai_topups").insert({
      hospital_id: data.hospitalId,
      user_id: context.userId,
      reference,
      units,
      amount_kobo: amountKobo,
    });
    if (inserted.error) throw new Error("Could not create the AI credit purchase.");

    const response = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: authUser.user.email,
        amount: amountKobo,
        currency: "NGN",
        reference,
        callback_url: `${safeOrigin(data.origin)}/hospital-admin?ai_reference=${encodeURIComponent(reference)}`,
        metadata: { scope: "hospital_ai", hospital_id: data.hospitalId, user_id: context.userId },
      }),
    });

    const result = (await response.json()) as { status?: boolean; data?: { authorization_url?: string } };
    const url = result.data?.authorization_url;
    if (!response.ok || !result.status || !url) throw new Error("Could not start Paystack payment. Please try again.");

    try {
      const parsed = new URL(url);
      if (parsed.protocol !== "https:" || parsed.hostname !== "checkout.paystack.com") {
        throw new Error("Invalid paystack url");
      }
    } catch {
      throw new Error("Could not start Paystack payment. Please try again.");
    }

    return { url, reference };
  });

export const verifyHospitalAiTopup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) =>
    hospitalInput
      .extend({
        reference: z.string().regex(/^DCAI-[a-f0-9-]{36}$/),
      })
      .parse(d),
  )
  .handler(async ({ data, context }: any) => {
    const access = await context.supabase.rpc("hms_can_use_ai", {
      _hospital_id: data.hospitalId,
      _user_id: context.userId,
      _admin_only: true,
    });
    if (access.error || !access.data) throw new Error("Hospital administrator access required.");

    const purchase = await context.supabase
      .from("hospital_ai_topups")
      .select("status")
      .eq("hospital_id", data.hospitalId)
      .eq("reference", data.reference)
      .maybeSingle();

    if (purchase.error || !purchase.data) throw new Error("AI purchase not found for this hospital.");
    if (purchase.data.status === "paid") return { ok: true };

    const { getPaystackSecret } = await import("./paystack-key");
    const secret = getPaystackSecret();
    if (!secret) throw new Error("Online payment is not configured.");

    const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(data.reference)}`, {
      headers: { Authorization: `Bearer ${secret}` },
    });
    const result = (await response.json()) as { status?: boolean; data?: any };
    if (!response.ok || !result.status || !result.data)
      throw new Error("Payment verification is unavailable. Please retry.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { settleAiPayment } = await import("./hospital-ai-payment.server");
    await settleAiPayment({
      from: (table) => supabaseAdmin.from(table as "hospital_ai_topups"),
      rpc: (_name, args) => supabaseAdmin.rpc("hms_credit_ai_topup", {
        _reference: String(args._reference),
        _amount_kobo: Number(args._amount_kobo),
        _hospital_id: String(args._hospital_id),
        _user_id: String(args._user_id),
      }),
    }, result.data);
    return { ok: true };
  });
