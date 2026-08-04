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
  /**
   * Stable key for repeat detection. Alerts sharing a fingerprint fold into a
   * single open row with an occurrence counter instead of flooding the log.
   * Omit for one-off events that should always create their own entry.
   */
  fingerprint?: string | null;
};

/** Deterministic short digest, used to keep fingerprints compact and bounded. */
export async function alertFingerprint(...parts: (string | number | null | undefined)[]): Promise<string> {
  const input = parts.map((p) => String(p ?? "")).join("|");
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).slice(0, 16)
    .map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function logAdminAlert(input: AdminAlertInput): Promise<void> {
  try {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // The RPC is service-role only and may not be in the generated types yet.
    const { error } = await (supabaseAdmin as unknown as {
      rpc: (fn: string, args: Record<string, unknown>) => Promise<{ error: { message: string } | null }>;
    }).rpc("record_admin_alert", {
      _kind: input.kind,
      _severity: input.severity ?? "warning",
      _title: input.title.slice(0, 200),
      _message: input.message ? String(input.message).slice(0, 4000) : null,
      _context: (input.context ?? {}) as never,
      _fingerprint: input.fingerprint ? input.fingerprint.slice(0, 120) : null,
      _actor_user_id: input.actorUserId ?? null,
      _booking_id: input.bookingId ?? null,
    });
    if (error) throw new Error(error.message);
  } catch (e) {
    console.error("logAdminAlert failed", e);
  }
}
