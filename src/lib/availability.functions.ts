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
  .handler(async ({ data, context }) => {
    const span = Date.parse(data.to) - Date.parse(data.from);
    if (span < 0 || span > 62 * 24 * 3600 * 1000) throw new Error("Date range too large");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: prov } = await supabaseAdmin.from("providers").select("user_id, verification_status, is_active").eq("id", data.providerId).maybeSingle();
    const isSelf = prov?.user_id === context.userId;
    if (!prov || (!isSelf && (prov.verification_status !== "verified" || prov.is_active === false))) return [];
    const { data: rows } = await supabaseAdmin
      .from("provider_blackouts")
      .select("starts_at, ends_at")
      .eq("provider_id", data.providerId)
      .lte("starts_at", data.to)
      .gte("ends_at", data.from);
    return (rows ?? []).map((r) => ({ starts_at: r.starts_at, ends_at: r.ends_at }));
  });
