import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { computePlatformAnalytics } from "./analytics.server";

/**
 * Platform-wide booking / earnings analytics. Admin-only: the caller's
 * platform_admin role is verified with their own RLS-scoped client before
 * any privileged aggregation runs.
 */
export const getPlatformAnalytics = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: adminRow } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "platform_admin")
      .maybeSingle();
    if (!adminRow) throw new Error("Forbidden");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    return computePlatformAnalytics(supabaseAdmin as any);
  });

/** Date-ranged admin report (bookings by status, doctor performance, settlements). */
export const getAdminReport = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: { from: string; to: string }) => {
    const ok = (s: unknown) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
    if (!ok(data?.from) || !ok(data?.to)) throw new Error("Invalid date range");
    return { from: data.from, to: data.to };
  })
  .handler(async ({ data, context }) => {
    const { data: adminRow } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "platform_admin")
      .maybeSingle();
    if (!adminRow) throw new Error("Forbidden");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { computeAdminReport } = await import("./analytics.server");
    return computeAdminReport(supabaseAdmin as any, data);
  });
