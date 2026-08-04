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
          return new Response("Invalid signature", { status: 401 });
        }

        const event = JSON.parse(raw) as PaystackEvent;
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

        const outcome = await processPaystackEvent(supabaseAdmin as any, event);
        if (outcome.kind === "duplicate") return new Response("duplicate", { status: 200 });
        if (outcome.kind === "stale") return new Response(`ignored:${outcome.reason}`, { status: 200 });
        if (outcome.kind === "db_error") {
          console.error("webhook_events insert failed", outcome.error);
          return new Response("db error", { status: 500 });
        }
        return new Response("ok");
      },
    },
  },
});
