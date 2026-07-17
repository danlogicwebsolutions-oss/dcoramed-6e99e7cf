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

        const event = JSON.parse(raw) as { event: string; data: { reference: string; status: string; channel: string; paid_at: string; amount: number } };
        if (event.event === "charge.success") {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          await supabaseAdmin.from("payments").update({
            status: "successful",
            channel: event.data.channel,
            paid_at: event.data.paid_at,
            raw_event: event.data as any,
          }).eq("paystack_reference", event.data.reference);
          await supabaseAdmin.from("bookings").update({ payment_status: "successful" }).eq("paystack_reference", event.data.reference);
        }
        return new Response("ok");
      },
    },
  },
});
