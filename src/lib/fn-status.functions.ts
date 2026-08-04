import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export type FunctionStatus = {
  name: string;
  purpose: string;
  kind: "server-function" | "http-route" | "scheduled";
  lastRunAt: string | null;
  lastResult: "ok" | "failed" | "idle";
  lastError: string | null;
  detail: string | null;
};

/**
 * Live status board for the platform's backend functions. Each entry is derived
 * from the append-only trail that function writes, so "last run" reflects real
 * production activity rather than a deploy timestamp.
 */
export const listFunctionStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<FunctionStatus[]> => {
    const { data: adminRow } = await context.supabase
      .from("user_roles").select("role")
      .eq("user_id", context.userId).eq("role", "platform_admin").maybeSingle();
    if (!adminRow) throw new Error("Forbidden");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const last = async (table: string, cols: string, orderCol = "created_at", filter?: [string, string]) => {
      let q: any = (supabaseAdmin as any).from(table).select(cols).order(orderCol, { ascending: false }).limit(1);
      if (filter) q = q.eq(filter[0], filter[1]);
      const { data } = await q.maybeSingle();
      return data as any | null;
    };

    const [webhook, payment, email, notif, access, triage, booking, labOrder, support] = await Promise.all([
      last("webhook_events", "processed_at, event_type, reference", "processed_at"),
      last("payment_audit_log", "created_at, event_type, new_status"),
      last("email_send_log", "created_at, status, template_name, error_message"),
      last("notification_log", "created_at, status, template, error", "created_at"),
      last("medical_access_logs", "created_at, resource"),
      last("triage_sessions", "created_at, urgency"),
      last("booking_events", "created_at, action, to_status"),
      last("lab_orders", "created_at, status"),
      last("support_messages", "created_at, topic, status"),
    ]);

    const ok = (t: string | null | undefined): "ok" | "idle" => (t ? "ok" : "idle");

    return [
      {
        name: "paystack-webhook", kind: "http-route",
        purpose: "Verifies Paystack signatures and settles bookings (replay-protected).",
        lastRunAt: webhook?.processed_at ?? null, lastResult: ok(webhook?.processed_at), lastError: null,
        detail: webhook ? `${webhook.event_type ?? "event"} · ${webhook.reference ?? "—"}` : "No webhook received yet",
      },
      {
        name: "payment-audit", kind: "server-function",
        purpose: "Records every payment state change for admin review.",
        lastRunAt: payment?.created_at ?? null, lastResult: ok(payment?.created_at), lastError: null,
        detail: payment ? `${payment.event_type} → ${payment.new_status ?? "—"}` : "No payment activity yet",
      },
      {
        name: "initialize-split-payment", kind: "server-function",
        purpose: "Creates the Paystack transaction with the provider/platform split.",
        lastRunAt: payment?.created_at ?? null, lastResult: ok(payment?.created_at), lastError: null,
        detail: "Driven by patient checkout",
      },
      {
        name: "transactional-email", kind: "scheduled",
        purpose: "Branded booking, provider and support emails via the send queue.",
        lastRunAt: email?.created_at ?? null,
        lastResult: email?.status === "failed" ? "failed" : ok(email?.created_at),
        lastError: email?.error_message ?? null,
        detail: email ? `${email.template_name} · ${email.status}` : "No email sent yet",
      },
      {
        name: "notification-dispatch", kind: "server-function",
        purpose: "Appointment reminders with SMS/WhatsApp fallback when email fails.",
        lastRunAt: notif?.created_at ?? null,
        lastResult: notif?.status === "failed" ? "failed" : ok(notif?.created_at),
        lastError: notif?.error ?? null,
        detail: notif ? `${notif.template} · ${notif.status}` : "No notification sent yet",
      },
      {
        name: "ai-triage", kind: "server-function",
        purpose: "Pre-booking AI symptom check; required before a booking is confirmed.",
        lastRunAt: triage?.created_at ?? null, lastResult: ok(triage?.created_at), lastError: null,
        detail: triage ? `last urgency: ${triage.urgency}` : "No triage session yet",
      },
      {
        name: "booking-lifecycle", kind: "server-function",
        purpose: "Slot conflict checks, auto-expiry of unpaid holds, cancel/reschedule.",
        lastRunAt: booking?.created_at ?? null, lastResult: ok(booking?.created_at), lastError: null,
        detail: booking ? `${booking.action} → ${booking.to_status ?? "—"}` : "No booking activity yet",
      },
      {
        name: "medical-access-log", kind: "server-function",
        purpose: "Append-only NDPA record of every clinical file opened.",
        lastRunAt: access?.created_at ?? null, lastResult: ok(access?.created_at), lastError: null,
        detail: access ? `last resource: ${access.resource}` : "No access recorded yet",
      },
      {
        name: "lab-orders", kind: "server-function",
        purpose: "Lab order routing, acceptance and result publication.",
        lastRunAt: labOrder?.created_at ?? null, lastResult: ok(labOrder?.created_at), lastError: null,
        detail: labOrder ? `last status: ${labOrder.status}` : "No lab order yet",
      },
      {
        name: "support-intake", kind: "server-function",
        purpose: "Public contact form routing to the correct admin inbox.",
        lastRunAt: support?.created_at ?? null, lastResult: ok(support?.created_at), lastError: null,
        detail: support ? `${support.topic} · ${support.status}` : "No support message yet",
      },
    ];
  });