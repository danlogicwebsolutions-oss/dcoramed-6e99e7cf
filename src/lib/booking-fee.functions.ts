import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { quoteBookingFee } from "@/lib/booking-fee.server";

/**
 * Authoritative consultation fee quote for a provider.
 *
 * The client never decides what a consultation costs — it asks for a quote,
 * displays it, and the same arithmetic is re-derived at payment initialisation.
 */
export const calculateBookingFee = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z
      .object({
        providerId: z.string().uuid(),
        nurseProviderId: z.string().uuid().nullish(),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    return quoteBookingFee(supabaseAdmin as any, data.providerId, data.nurseProviderId ?? null);
  });

