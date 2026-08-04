import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export type AdminAlert = {
  id: string;
  created_at: string;
  kind: string;
  severity: string;
  title: string;
  message: string | null;
  context: Record<string, string | number | boolean | null> | null;
  actor_user_id: string | null;
  booking_id: string | null;
  acknowledged_at: string | null;
};

const listSchema = z.object({
  kind: z.string().trim().max(40).optional(),
  onlyOpen: z.boolean().default(false),
  limit: z.number().int().min(1).max(500).default(100),
});

async function assertAdmin(context: { supabase: any; userId: string }) {
  const { data } = await context.supabase
    .from("user_roles").select("role")
    .eq("user_id", context.userId).eq("role", "platform_admin").maybeSingle();
  if (!data) throw new Error("Forbidden");
}

/** Platform-admin view of the operational alert log. */
export const listAdminAlerts = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => listSchema.parse(d))
  .handler(async ({ data, context }): Promise<AdminAlert[]> => {
    await assertAdmin(context as never);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let q = supabaseAdmin
      .from("admin_alerts")
      .select("id, created_at, kind, severity, title, message, context, actor_user_id, booking_id, acknowledged_at")
      .order("created_at", { ascending: false })
      .limit(data.limit);
    if (data.kind) q = q.eq("kind", data.kind);
    if (data.onlyOpen) q = q.is("acknowledged_at", null);
    const { data: rows, error } = await q;
    if (error) throw new Error(error.message);
    return (rows ?? []) as AdminAlert[];
  });

/** Marks an alert as reviewed. The alert body itself stays immutable. */
export const acknowledgeAdminAlert = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertAdmin(context as never);
    const { error } = await context.supabase
      .from("admin_alerts")
      .update({ acknowledged_at: new Date().toISOString(), acknowledged_by: context.userId })
      .eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

const gateSchema = z.object({
  reason: z.string().trim().max(300),
  providerId: z.string().uuid().nullish(),
  scheduledAt: z.string().max(60).nullish(),
  missing: z.array(z.string().max(40)).max(10).default([]),
});

/**
 * Raised by the patient portal when a booking attempt is stopped by the
 * mandatory AI-triage safety gate. Recorded with full context so admins can
 * see who was blocked, for what, and whether triage itself was at fault.
 */
export const reportTriageGateBlock = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => gateSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { logAdminAlert } = await import("@/lib/admin-alerts.server");
    await logAdminAlert({
      kind: "triage_gate_block",
      severity: "warning",
      title: "Booking blocked by AI triage gate",
      message: data.reason,
      actorUserId: context.userId,
      context: {
        provider_id: data.providerId ?? null,
        scheduled_at: data.scheduledAt ?? null,
        missing_requirements: data.missing,
        patient_user_id: context.userId,
      },
    });
    return { ok: true };
  });
