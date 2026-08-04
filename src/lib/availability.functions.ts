import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Busy (blackout) windows for a single provider, exposed to signed-in patients
 * so the scheduler can hide unavailable slots. Only start/end timestamps are
 * returned — reason notes stay private to the provider and platform admins.
 */
export const getProviderBusyWindows = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { providerId: string; from: string; to: string }) => {
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuid.test(input.providerId)) throw new Error("Invalid provider");
    if (Number.isNaN(Date.parse(input.from)) || Number.isNaN(Date.parse(input.to))) {
      throw new Error("Invalid date range");
    }
    return input;
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows } = await supabaseAdmin
      .from("provider_blackouts")
      .select("starts_at, ends_at")
      .eq("provider_id", data.providerId)
      .lte("starts_at", data.to)
      .gte("ends_at", data.from);
    return (rows ?? []).map((r) => ({ starts_at: r.starts_at, ends_at: r.ends_at }));
  });
