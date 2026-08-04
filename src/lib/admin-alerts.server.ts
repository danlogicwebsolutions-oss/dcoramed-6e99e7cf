/**
 * Server-only writer for the append-only platform alert log.
 * Never throws: alerting must not break the operation that raised it.
 */
export type AdminAlertKind =
  | "triage_failure"
  | "triage_gate_block"
  | "csp_violation"
  | "consent_change"
  | "payment_failure"
  | "security";

export type AdminAlertInput = {
  kind: AdminAlertKind;
  severity?: "info" | "warning" | "critical";
  title: string;
  message?: string | null;
  context?: Record<string, unknown>;
  actorUserId?: string | null;
  bookingId?: string | null;
};

export async function logAdminAlert(input: AdminAlertInput): Promise<void> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("admin_alerts").insert({
      kind: input.kind,
      severity: input.severity ?? "warning",
      title: input.title.slice(0, 200),
      message: input.message ? String(input.message).slice(0, 4000) : null,
      context: (input.context ?? {}) as never,
      actor_user_id: input.actorUserId ?? null,
      booking_id: input.bookingId ?? null,
    });
  } catch (e) {
    console.error("logAdminAlert failed", e);
  }
}
