import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { getPaystackSecret } from "@/lib/paystack-key";
import { validateWalletPayment } from "@/lib/payment-verification";

/** Paystack public key is publishable; served from server env. */
export const getPaystackPublicKey = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const k = (process.env["Live_Public_Key"] ?? process.env["PAYSTACK_PUBLIC_KEY"] ?? "").trim().replace(/^['"]|['"]$/g, "");
    return { key: k || null };
  });

/** Verify the reference with Paystack, then credit only the caller's own wallet with the amount Paystack actually captured. */
export const verifyWalletTopup = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: unknown) => z.object({ reference: z.string().min(6).max(120) }).parse(d))
  .handler(async ({ data, context }) => {
    const secret = getPaystackSecret();
    if (!secret) throw new Error("Paystack is not configured.");
    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(data.reference)}`, {
      headers: { Authorization: `Bearer ${secret}` },
    });
    if (!res.ok) throw new Error(`Paystack verification failed [${res.status}]`);
    const json = (await res.json()) as { data?: { status?: string; amount?: number; reference?: string; currency?: string; id?: number; metadata?: { user_id?: string } } };
    const tx = json.data;
    if (!tx || tx.status !== "success" || !tx.amount) throw new Error("Payment was not successful.");
    validateWalletPayment(tx, data.reference, context.userId);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: out, error } = await supabaseAdmin.rpc("verify_and_credit_paystack" as never, {
      p_patient_id: context.userId,
      p_reference: data.reference,
      p_paystack_ref: String(tx.id ?? tx.reference ?? data.reference),
      p_amount: tx.amount / 100,
    } as never);
    if (error) throw new Error(error.message);
    return out as { success: boolean; error?: string };
  });

async function assertAdmin(ctx: { supabase: any; userId: string }) {
  const { data } = await ctx.supabase.rpc("has_role", { _user_id: ctx.userId, _role: "platform_admin" });
  if (!data) throw new Error("Forbidden");
}

export const getAdminWalletOverview = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertAdmin(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const [stats, wallets, ledger] = await Promise.all([
      supabaseAdmin.rpc("get_hospital_wallet_stats" as never),
      supabaseAdmin.from("hospital_wallet_dashboard" as never).select("*").order("balance", { ascending: false }).limit(500),
      supabaseAdmin.from("hospital_transaction_ledger" as never).select("*").order("created_at", { ascending: false }).limit(500),
    ]);
    if (stats.error) throw new Error(stats.error.message);
    if (wallets.error) throw new Error(wallets.error.message);
    if (ledger.error) throw new Error(ledger.error.message);
    return {
      stats: (stats.data ?? {}) as Record<string, number>,
      wallets: (wallets.data ?? []) as any[],
      ledger: (ledger.data ?? []) as any[],
    };
  });
