import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const schema = z.object({
  stream: z.enum(["medical_access", "clinical", "provider_verification", "payments"]),
  search: z.string().trim().max(120).optional(),
  from: z.string().optional(),
  to: z.string().optional(),
  limit: z.number().int().min(1).max(1000).default(250),
});

export type AuditRow = {
  id: string;
  created_at: string;
  stream: string;
  action: string;
  entity: string;
  actor: string | null;
  actor_role: string | null;
  subject: string | null;
  detail: string | null;
};

/**
 * Unified, read-only audit viewer for platform admins. Reads the four
 * append-only trails the platform already writes: medical-history access,
 * clinical record changes, provider verification decisions and payment
 * state changes. Nothing here can mutate a log row.
 */
export const listAuditTrail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data, context }): Promise<AuditRow[]> => {
    const { data: adminRow } = await context.supabase
      .from("user_roles").select("role")
      .eq("user_id", context.userId).eq("role", "platform_admin").maybeSingle();
    if (!adminRow) throw new Error("Forbidden");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const from = data.from ? new Date(data.from).toISOString() : null;
    const to = data.to ? new Date(`${data.to.slice(0, 10)}T23:59:59.999Z`).toISOString() : null;
    const range = <T extends { gte: any; lte: any }>(q: T) => {
      let out: any = q;
      if (from) out = out.gte("created_at", from);
      if (to) out = out.lte("created_at", to);
      return out;
    };

    if (data.stream === "medical_access") {
      const { data: rows, error } = await range(
        supabaseAdmin.from("medical_access_logs")
          .select("id, created_at, resource, resource_id, accessor_user_id, accessor_role, patient_user_id, booking_id, purpose")
          .order("created_at", { ascending: false }).limit(data.limit),
      );
      if (error) throw new Error(error.message);
      return (rows ?? []).map((r: any) => ({
        id: r.id, created_at: r.created_at, stream: "medical_access",
        action: "read", entity: r.resource, actor: r.accessor_user_id,
        actor_role: r.accessor_role, subject: r.patient_user_id,
        detail: r.purpose ?? (r.booking_id ? `booking ${r.booking_id}` : null),
      }));
    }

    if (data.stream === "clinical") {
      const { data: rows, error } = await range(
        supabaseAdmin.from("clinical_audit_logs")
          .select("id, created_at, entity_type, entity_id, action, actor_user_id, actor_role, patient_user_id, booking_id")
          .order("created_at", { ascending: false }).limit(data.limit),
      );
      if (error) throw new Error(error.message);
      return (rows ?? []).map((r: any) => ({
        id: r.id, created_at: r.created_at, stream: "clinical",
        action: r.action, entity: r.entity_type, actor: r.actor_user_id,
        actor_role: r.actor_role, subject: r.patient_user_id,
        detail: r.booking_id ? `booking ${r.booking_id}` : r.entity_id,
      }));
    }

    if (data.stream === "provider_verification") {
      const { data: rows, error } = await range(
        supabaseAdmin.from("provider_verification_audit")
          .select("id, created_at, provider_id, actor_user_id, action, note, previous_status, new_status, paystack_subaccount_code")
          .order("created_at", { ascending: false }).limit(data.limit),
      );
      if (error) throw new Error(error.message);
      return (rows ?? []).map((r: any) => ({
        id: r.id, created_at: r.created_at, stream: "provider_verification",
        action: r.action, entity: "provider", actor: r.actor_user_id,
        actor_role: "platform_admin", subject: r.provider_id,
        detail: [r.previous_status && r.new_status ? `${r.previous_status} → ${r.new_status}` : null, r.note,
                 r.paystack_subaccount_code].filter(Boolean).join(" · ") || null,
      }));
    }

    const { data: rows, error } = await range(
      supabaseAdmin.from("payment_audit_log")
        .select("id, created_at, booking_id, paystack_reference, event_type, previous_status, new_status, amount_kobo, actor")
        .order("created_at", { ascending: false }).limit(data.limit),
    );
    if (error) throw new Error(error.message);
    return (rows ?? []).map((r: any) => ({
      id: r.id, created_at: r.created_at, stream: "payments",
      action: r.event_type, entity: "payment", actor: r.actor ?? null,
      actor_role: null, subject: r.booking_id,
      detail: [r.previous_status && r.new_status ? `${r.previous_status} → ${r.new_status}` : null,
               r.paystack_reference,
               r.amount_kobo != null ? `₦${Math.round(r.amount_kobo / 100).toLocaleString()}` : null]
        .filter(Boolean).join(" · ") || null,
    }));
  });