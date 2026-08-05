import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export type ServerAuthVerification = {
  ok: boolean;
  verifiedAt: string;
  subPresent: boolean;
  subMatchesUser: boolean;
  userId: string | null;
  email: string | null;
  issuer: string | null;
  audience: string | null;
  role: string | null;
  aal: string | null;
  sessionId: string | null;
  expiresAt: string | null;
  secondsToExpiry: number | null;
  roles: string[];
  isPlatformAdmin: boolean;
  reason: string | null;
};

const inputSchema = z.object({ route: z.string().max(200).optional() }).optional();

/**
 * Server-side proof that the bearer token really carries a valid `sub`.
 *
 * `requireSupabaseAuth` already verifies the JWT against Supabase and rejects
 * a token without `sub`; this function re-reads the verified claims, confirms
 * they resolve to a live user, and records the outcome in auth telemetry so
 * every admin navigation leaves an auditable "sub verified on the backend"
 * trail.
 */
export const verifyAuthSession = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => inputSchema.parse(d) ?? {})
  .handler(async ({ data, context }): Promise<ServerAuthVerification> => {
    const claims = context.claims as Record<string, unknown>;
    const sub = typeof claims["sub"] === "string" ? (claims["sub"] as string) : null;

    const { data: userData, error: userError } = await context.supabase.auth.getUser();
    const user = userData?.user ?? null;

    const exp = typeof claims["exp"] === "number" ? (claims["exp"] as number) : null;
    const audRaw = claims["aud"];
    const audience = Array.isArray(audRaw) ? audRaw.join(",") : typeof audRaw === "string" ? audRaw : null;

    let roles: string[] = [];
    const { data: roleRows } = await context.supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.userId);
    roles = (roleRows ?? []).map((r) => String((r as { role: unknown }).role));

    const subMatchesUser = Boolean(sub) && Boolean(user?.id) && sub === user?.id;
    const ok = Boolean(sub) && subMatchesUser && !userError;
    const verification: ServerAuthVerification = {
      ok,
      verifiedAt: new Date().toISOString(),
      subPresent: Boolean(sub),
      subMatchesUser,
      userId: user?.id ?? sub,
      email: user?.email ?? null,
      issuer: typeof claims["iss"] === "string" ? (claims["iss"] as string) : null,
      audience,
      role: typeof claims["role"] === "string" ? (claims["role"] as string) : null,
      aal: typeof claims["aal"] === "string" ? (claims["aal"] as string) : null,
      sessionId: typeof claims["session_id"] === "string" ? (claims["session_id"] as string) : null,
      expiresAt: exp ? new Date(exp * 1000).toISOString() : null,
      secondsToExpiry: exp ? Math.round(exp - Date.now() / 1000) : null,
      roles,
      isPlatformAdmin: roles.includes("platform_admin"),
      reason: ok ? null : userError?.message ?? (sub ? "Token subject does not resolve to a live user" : "Token carries no sub claim"),
    };

    try {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin.from("auth_telemetry").insert({
        user_id: verification.userId,
        event: "claim_check",
        outcome: ok ? "server_verified" : "server_rejected",
        has_sub: verification.subPresent,
        token_subject_matches: verification.subMatchesUser,
        route: data?.route ?? null,
        detail: verification.reason,
      });
    } catch {
      /* telemetry must never break the verification response */
    }

    return verification;
  });