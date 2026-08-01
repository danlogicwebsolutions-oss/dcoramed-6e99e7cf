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
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "platform_admin",
    });
    if (!isAdmin) throw new Error("Forbidden");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    return computePlatformAnalytics(supabaseAdmin as any);
  });
