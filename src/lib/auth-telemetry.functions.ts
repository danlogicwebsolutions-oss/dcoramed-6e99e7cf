import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export const AUTH_EVENTS = [
  "mfa_start",
  "mfa_enroll_issued",
  "mfa_verify_ok",
  "mfa_verify_failed",
  "mfa_cancel",
  "session_invalidated",
  "session_refreshed",
  "sign_in_ok",
  "sign_in_failed",
  "sign_out",
  "claim_check",
] as const;

const recordSchema = z.object({
  event: z.enum(AUTH_EVENTS),
  outcome: z.string().max(60).optional(),
  userId: z.string().uuid().optional(),
  hasSub: z.boolean().optional(),
  subjectMatches: z.boolean().optional(),
  route: z.string().max(200).optional(),
  detail: z.string().max(500).optional(),
});

export type AuthTelemetryRow = {
  id: string;
  created_at: string;
  user_id: string | null;
  event: string;
  outcome: string | null;
  has_sub: boolean | null;
  token_subject_matches: boolean | null;
  route: string | null;
  user_agent: string | null;
  detail: string | null;
};

/**
 * Append-only authentication telemetry.
 *
 * Deliberately unauthenticated: the most valuable events (session
 * invalidation, missing `sub`, MFA cancel) happen exactly when the bearer
 * token is unusable, so requiring auth would drop the rows we most need.
 * The payload is strictly validated and carries no secrets — never a token.
 */
export const recordAuthEvent = createServerFn({ method: "POST" })
  .inputValidator((d) => recordSchema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { getRequest } = await import("@tanstack/react-start/server");
    let userAgent: string | null = null;
    try {
      userAgent = getRequest()?.headers.get("user-agent")?.slice(0, 300) ?? null;
    } catch {
      /* outside a request context */
    }
    await supabaseAdmin.from("auth_telemetry").insert({
      user_id: data.userId ?? null,
      event: data.event,
      outcome: data.outcome ?? null,
      has_sub: data.hasSub ?? null,
      token_subject_matches: data.subjectMatches ?? null,
      route: data.route ?? null,
      user_agent: userAgent,
      detail: data.detail ?? null,
    });
    return { ok: true };
  });

const listSchema = z.object({ limit: z.number().int().min(1).max(500).default(100) });

/** Admin-only read of the telemetry trail. */
export const listAuthTelemetry = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => listSchema.parse(d))
  .handler(async ({ data, context }): Promise<AuthTelemetryRow[]> => {
    const { data: adminRow } = await context.supabase
      .from("user_roles").select("role")
      .eq("user_id", context.userId).eq("role", "platform_admin").maybeSingle();
    if (!adminRow) throw new Error("Platform administrator access required.");

    const { data: rows, error } = await context.supabase
      .from("auth_telemetry")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(data.limit);
    if (error) throw error;
    return (rows ?? []) as AuthTelemetryRow[];
  });
