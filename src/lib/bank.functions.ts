import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { getPaystackSecret } from "@/lib/paystack-key";
import { fetchNigerianBanks, resolveNuban } from "@/lib/bank.server";

/** Live list of Nigerian banks/PSPs supported for settlement. */
export const listNigerianBanks = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async () => {
    const secret = getPaystackSecret();
    if (!secret) throw new Error("Payouts are not configured yet. Please contact support.");
    return fetchNigerianBanks(secret);
  });

/** Confirm an account holder's name before a provider saves payout details. */
export const resolveBankAccount = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        account_number: z.string().trim().regex(/^\d{10}$/u, "NUBAN must be exactly 10 digits"),
        bank_code: z.string().trim().min(2, "Select your bank").max(10),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const secret = getPaystackSecret();
    if (!secret) throw new Error("Payouts are not configured yet. Please contact support.");
    return resolveNuban(secret, data.account_number, data.bank_code);
  });
