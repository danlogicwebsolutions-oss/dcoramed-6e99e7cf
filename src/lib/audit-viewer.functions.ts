import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const schema = z.object({
  stream: z.enum(["medical_access", "clinical", "provider_verification", "payments", "consent", "alerts"]),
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
  patient: string | null;
  provider: string | null;
  detail: string | null;
};

export type AuditViewerRole = "platform_admin" | "doctor" | "patient";

export type AuditTrailResponse = {
  role: AuditViewerRole;
  streams: string[];
  rows: AuditRow[];
};

/** Which streams each role may open. Non-admins only ever see their own rows. */
const STREAMS_BY_ROLE: Record<AuditViewerRole, string[]> = {
  platform_admin: ["medical_access", "clinical", "provider_verification", "payments", "consent", "alerts"],
  doctor: ["medical_access", "clinical"],
  patient: ["medical_access", "clinical"],
};

/**
 * Unified, read-only audit viewer. Platform admins see every append-only
 * trail the platform writes; clinicians and patients see only the medical
 * access and clinical entries that concern them. Nothing here can mutate a
 * log row.
 */
export const listAuditTrail = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data, context }): Promise<AuditTrailResponse> => {
    const { data: adminRow } = await context.supabase
      .from("user_roles").select("role")
      .eq("user_id", context.userId).eq("role", "platform_admin").maybeSingle();

    let role: AuditViewerRole = "patient";
    if (adminRow) {
      role = "platform_admin";
    } else {
      const { data: roles } = await context.supabase
        .from("user_roles").select("role").eq("user_id", context.userId);
      const owned = (roles ?? []).map((r: any) => r.role as string);
      if (owned.some((r) => r === "doctor" || r === "nurse" || r === "hospital_admin")) role = "doctor";
      else if (!owned.includes("patient")) throw new Error("Forbidden");
    }

    const allowed = STREAMS_BY_ROLE[role];
    if (!allowed.includes(data.stream)) throw new Error("Forbidden");
    const isAdmin = role === "platform_admin";
    const self = context.userId;
    const wrap = (rows: AuditRow[]): AuditTrailResponse => ({ role, streams: allowed, rows });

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
      let query: any = range(
        supabaseAdmin.from("medical_access_logs")
          .select("id, created_at, resource, resource_id, accessor_user_id, accessor_role, patient_user_id, booking_id, purpose")
          .order("created_at", { ascending: false }).limit(data.limit),
      );
      if (!isAdmin) {
        query = role === "patient"
          ? query.eq("patient_user_id", self)
          : query.eq("accessor_user_id", self);
      }
      const { data: rows, error } = await query;
      if (error) throw new Error(error.message);
      return wrap((rows ?? []).map((r: any) => ({
        id: r.id, created_at: r.created_at, stream: "medical_access",
        action: "read", entity: r.resource, actor: r.accessor_user_id,
        actor_role: r.accessor_role, subject: r.patient_user_id,
        patient: r.patient_user_id ?? null,
        provider: r.accessor_role && r.accessor_role !== "patient" ? r.accessor_user_id : null,
        detail: r.purpose ?? (r.booking_id ? `booking ${r.booking_id}` : null),
      })));
    }

    if (data.stream === "clinical") {
      let query: any = range(
        supabaseAdmin.from("clinical_audit_logs")
          .select("id, created_at, entity_type, entity_id, action, actor_user_id, actor_role, patient_user_id, provider_user_id, booking_id")
          .order("created_at", { ascending: false }).limit(data.limit),
      );
      if (!isAdmin) {
        query = role === "patient"
          ? query.eq("patient_user_id", self)
          : query.eq("provider_user_id", self);
      }
      const { data: rows, error } = await query;
      if (error) throw new Error(error.message);
      return wrap((rows ?? []).map((r: any) => ({
        id: r.id, created_at: r.created_at, stream: "clinical",
        action: r.action, entity: r.entity_type, actor: r.actor_user_id,
        actor_role: r.actor_role, subject: r.patient_user_id,
        patient: r.patient_user_id ?? null,
        provider: r.provider_user_id ?? null,
        detail: r.booking_id ? `booking ${r.booking_id}` : r.entity_id,
      })));
    }

    if (data.stream === "provider_verification") {
      const { data: rows, error } = await range(
        supabaseAdmin.from("provider_verification_audit")
          .select("id, created_at, provider_id, actor_user_id, action, note, previous_status, new_status, paystack_subaccount_code")
          .order("created_at", { ascending: false }).limit(data.limit),
      );
      if (error) throw new Error(error.message);
      return wrap((rows ?? []).map((r: any) => ({
        id: r.id, created_at: r.created_at, stream: "provider_verification",
        action: r.action, entity: "provider", actor: r.actor_user_id,
        actor_role: "platform_admin", subject: r.provider_id,
        patient: null, provider: r.provider_id ?? null,
        detail: [r.previous_status && r.new_status ? `${r.previous_status} → ${r.new_status}` : null, r.note,
                 r.paystack_subaccount_code].filter(Boolean).join(" · ") || null,
      })));
    }

    if (data.stream === "consent") {
      const { data: rows, error } = await range(
        supabaseAdmin.from("cookie_consent_events")
          .select("id, created_at, visitor_token, action, analytics, marketing, policy_version, user_id, page_hint")
          .order("created_at", { ascending: false }).limit(data.limit),
      );
      if (error) throw new Error(error.message);
      return wrap((rows ?? []).map((r: any) => ({
        id: r.id, created_at: r.created_at, stream: "consent",
        action: r.action, entity: "cookie_consent",
        actor: r.user_id ?? r.visitor_token, actor_role: r.user_id ? "signed_in_visitor" : "anonymous_visitor",
        subject: r.visitor_token,
        patient: r.user_id ?? null, provider: null,
        detail: [
          `analytics: ${r.analytics ? "allowed" : "declined"}`,
          `marketing: ${r.marketing ? "allowed" : "declined"}`,
          r.policy_version, r.page_hint,
        ].filter(Boolean).join(" · "),
      })));
    }

    if (data.stream === "alerts") {
      const { data: rows, error } = await range(
        supabaseAdmin.from("admin_alerts")
          .select("id, created_at, kind, severity, title, message, actor_user_id, booking_id, acknowledged_at, occurrences, last_seen_at")
          .order("last_seen_at", { ascending: false }).limit(data.limit),
      );
      if (error) throw new Error(error.message);
      return wrap((rows ?? []).map((r: any) => ({
        id: r.id, created_at: r.created_at, stream: "alerts",
        action: r.kind, entity: r.severity, actor: r.actor_user_id, actor_role: null,
        subject: r.booking_id ?? null,
        patient: r.actor_user_id ?? null, provider: null,
        detail: [
          r.title,
          r.message,
          (r.occurrences ?? 1) > 1 ? `×${r.occurrences} (last ${new Date(r.last_seen_at).toLocaleString()})` : null,
          r.acknowledged_at ? "acknowledged" : "open",
        ].filter(Boolean).join(" · "),
      })));
    }

    const { data: rows, error } = await range(
      supabaseAdmin.from("payment_audit_log")
        .select("id, created_at, booking_id, paystack_reference, event_type, previous_status, new_status, amount_kobo, actor")
        .order("created_at", { ascending: false }).limit(data.limit),
    );
    if (error) throw new Error(error.message);
    return wrap((rows ?? []).map((r: any) => ({
      id: r.id, created_at: r.created_at, stream: "payments",
      action: r.event_type, entity: "payment", actor: r.actor ?? null,
      actor_role: null, subject: r.booking_id,
      patient: null, provider: null,
      detail: [r.previous_status && r.new_status ? `${r.previous_status} → ${r.new_status}` : null,
               r.paystack_reference,
               r.amount_kobo != null ? `₦${Math.round(r.amount_kobo / 100).toLocaleString()}` : null]
        .filter(Boolean).join(" · ") || null,
    })));
  });