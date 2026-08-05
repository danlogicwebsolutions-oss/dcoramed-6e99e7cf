import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const ADMIN_EMAIL = "enemari2023@gmail.com";

/**
 * Removes every enrolled TOTP factor for the signed-in owner account so the
 * next console sign-in issues a fresh QR code to scan.
 */
export const resetMyAuthenticator = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ removed: number }> => {
    const claims = context.claims as Record<string, unknown>;
    const email = typeof claims["email"] === "string" ? (claims["email"] as string).toLowerCase() : "";
    if (email !== ADMIN_EMAIL) throw new Error("Not authorised to reset the console authenticator.");

    const { data: adminRow } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId)
      .eq("role", "platform_admin")
      .maybeSingle();
    if (!adminRow) throw new Error("Not authorised to reset the console authenticator.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin.auth.admin.mfa.listFactors({ userId: context.userId });
    if (error) throw error;
    let removed = 0;
    for (const factor of data?.factors ?? []) {
      const res = await supabaseAdmin.auth.admin.mfa.deleteFactor({ userId: context.userId, id: factor.id });
      if (!res.error) removed += 1;
    }
    return { removed };
  });
