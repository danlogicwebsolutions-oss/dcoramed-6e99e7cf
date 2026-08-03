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
