import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";
import { processPaystackEvent, type PaystackEvent } from "@/lib/paystack-webhook.core";
import { getPaystackSecret } from "@/lib/paystack-key";

export const Route = createFileRoute("/api/public/paystack-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = getPaystackSecret();
        if (!secret) return new Response("Not configured", { status: 503 });

        const raw = await request.text();
        const signature = request.headers.get("x-paystack-signature") ?? "";
        const expected = createHmac("sha512", secret).update(raw).digest("hex");
        const sig = Buffer.from(signature);
        const exp = Buffer.from(expected);
        if (sig.length !== exp.length || !timingSafeEqual(sig, exp)) {
          const { logAdminAlert } = await import("@/lib/admin-alerts.server");
          await logAdminAlert({
            kind: "paystack_webhook",
            severity: "critical",
            title: "Paystack webhook signature verification failed",
            message: "A request to the Paystack webhook endpoint had an invalid or missing signature and was rejected.",
            fingerprint: "webhook-signature-invalid",
            context: { has_signature: signature.length > 0, body_bytes: raw.length },
          });
          return new Response("Invalid signature", { status: 401 });
        }

        const event = JSON.parse(raw) as PaystackEvent;
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        const outcome = await processPaystackEvent(supabaseAdmin as any, event);
        if (outcome.kind === "duplicate" || outcome.kind === "stale") {
          const { logAdminAlert } = await import("@/lib/admin-alerts.server");
          await logAdminAlert({
            kind: "paystack_webhook",
            severity: outcome.kind === "stale" ? "critical" : "info",
            title: outcome.kind === "stale"
              ? "Paystack event rejected as a replay"
              : "Paystack event re-delivered (duplicate ignored)",
            message: outcome.kind === "stale" ? outcome.reason : `Duplicate delivery of ${event.event}.`,
            fingerprint: `webhook-${outcome.kind}-${event.event}`,
            context: { event_type: event.event, reference: event.data?.reference ?? null },
          });
          return new Response(
            outcome.kind === "duplicate" ? "duplicate" : `ignored:${outcome.reason}`,
            { status: 200 },
          );
        }
        if (outcome.kind === "db_error") {
          console.error("webhook_events insert failed", outcome.error);
          const { logAdminAlert } = await import("@/lib/admin-alerts.server");
          await logAdminAlert({
            kind: "paystack_webhook",
            severity: "critical",
            title: "Paystack webhook processing failed",
            message: String((outcome.error as { message?: string })?.message ?? outcome.error).slice(0, 400),
            fingerprint: "webhook-db-error",
            context: { event_type: event.event, reference: event.data?.reference ?? null },
          });
          return new Response("db error", { status: 500 });
        }

        // A confirmed payment must immediately confirm the appointment to the
        // patient and alert the provider. Email failures never fail the webhook.
        if (outcome.kind === "processed" && outcome.newStatus === "successful" && outcome.bookingId) {
          try {
            const { dispatchBookingEmails } = await import("@/lib/booking-emails.server");
            await dispatchBookingEmails(outcome.bookingId);
          } catch (e) {
            console.error("booking confirmation emails failed", e);
          }
        }
        return new Response("ok");
      },
    },
  },
});
