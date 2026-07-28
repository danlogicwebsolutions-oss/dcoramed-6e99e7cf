import { createFileRoute } from "@tanstack/react-router";
import { createHmac, timingSafeEqual } from "crypto";

export const Route = createFileRoute("/api/public/paystack-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const secret = process.env.PAYSTACK_SECRET_KEY;
        if (!secret) return new Response("Not configured", { status: 503 });

        const raw = await request.text();
        const signature = request.headers.get("x-paystack-signature") ?? "";
        const expected = createHmac("sha512", secret).update(raw).digest("hex");
        const sig = Buffer.from(signature);
        const exp = Buffer.from(expected);
        if (sig.length !== exp.length || !timingSafeEqual(sig, exp)) {
          return new Response("Invalid signature", { status: 401 });
        }

        const event = JSON.parse(raw) as {
          event: string;
          id?: string | number;
          data: { id?: string | number; reference: string; status: string; channel: string; paid_at: string; amount: number };
        };
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        // Idempotency: dedupe on (provider, event_id). Paystack sends the
        // same event on retries; the unique constraint on webhook_events
        // prevents double state changes and duplicate audit rows.
        const eventId = String(event.id ?? event.data?.id ?? `${event.event}:${event.data?.reference}`);
        const { error: dupErr } = await supabaseAdmin.from("webhook_events").insert({
          provider: "paystack",
          event_id: eventId,
          reference: event.data?.reference ?? null,
          event_type: event.event,
          raw: event as any,
        });
        if (dupErr) {
          // 23505 = unique_violation → already processed, ack silently
          if ((dupErr as any).code === "23505") return new Response("duplicate", { status: 200 });
          console.error("webhook_events insert failed", dupErr);
          return new Response("db error", { status: 500 });
        }

        if (event.event === "charge.success") {
          // Snapshot previous status for audit
          const { data: prev } = await supabaseAdmin
            .from("bookings")
            .select("id, payment_status")
            .eq("paystack_reference", event.data.reference)
            .maybeSingle();

          await supabaseAdmin.from("payments").update({
            status: "successful",
            channel: event.data.channel,
            paid_at: event.data.paid_at,
            raw_event: event.data as any,
          }).eq("paystack_reference", event.data.reference);
          await supabaseAdmin.from("bookings").update({ payment_status: "successful" }).eq("paystack_reference", event.data.reference);

          await supabaseAdmin.from("payment_audit_log").insert({
            booking_id: prev?.id ?? null,
            paystack_reference: event.data.reference,
            event_type: "charge.success",
            previous_status: prev?.payment_status ?? null,
            new_status: "successful",
            amount_kobo: event.data.amount ?? null,
            actor: "paystack_webhook",
            metadata: { channel: event.data.channel, paid_at: event.data.paid_at },
          });
        } else if (event.event === "charge.failed") {
          const { data: prev } = await supabaseAdmin
            .from("bookings")
            .select("id, payment_status")
            .eq("paystack_reference", event.data.reference)
            .maybeSingle();
          await supabaseAdmin.from("payments").update({
            status: "failed",
            raw_event: event.data as any,
          }).eq("paystack_reference", event.data.reference);
          await supabaseAdmin.from("bookings").update({ payment_status: "failed" }).eq("paystack_reference", event.data.reference);
          await supabaseAdmin.from("payment_audit_log").insert({
            booking_id: prev?.id ?? null,
            paystack_reference: event.data.reference,
            event_type: "charge.failed",
            previous_status: prev?.payment_status ?? null,
            new_status: "failed",
            amount_kobo: event.data.amount ?? null,
            actor: "paystack_webhook",
            metadata: {},
          });
        }
        return new Response("ok");
      },
    },
  },
});
