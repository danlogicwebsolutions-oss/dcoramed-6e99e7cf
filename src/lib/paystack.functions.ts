import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const initSchema = z.object({
  bookingId: z.string().uuid(),
  email: z.string().email(),
  amountNgn: z.number().int().positive().max(10_000_000),
  callbackUrl: z.string().url(),
  subaccountCode: z.string().trim().min(3).max(64).optional(),
});

export const initPaystackTransaction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => initSchema.parse(data))
  .handler(async ({ data, context }) => {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) throw new Error("Paystack not configured");

    const reference = `DCM-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;

    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${secret}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: data.email,
        amount: data.amountNgn * 100, // kobo
        reference,
        callback_url: data.callbackUrl,
        metadata: { booking_id: data.bookingId, patient_user_id: context.userId },
        ...(data.subaccountCode
          ? { subaccount: data.subaccountCode, bearer: "subaccount" }
          : {}),
      }),
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Paystack init failed [${res.status}]: ${text}`);
    }
    const json = (await res.json()) as { status: boolean; data: { authorization_url: string; reference: string } };

    // Persist a pending payment + booking reference
    await context.supabase.from("payments").insert({
      booking_id: data.bookingId,
      patient_user_id: context.userId,
      paystack_reference: reference,
      amount_ngn: data.amountNgn,
      status: "pending",
    });
    await context.supabase.from("bookings").update({ paystack_reference: reference, payment_status: "pending" }).eq("id", data.bookingId);

    return { authorizationUrl: json.data.authorization_url, reference };
  });

export const verifyPaystackTransaction = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ reference: z.string().min(4) }).parse(data))
  .handler(async ({ data, context }) => {
    const secret = process.env.PAYSTACK_SECRET_KEY;
    if (!secret) throw new Error("Paystack not configured");
    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(data.reference)}`, {
      headers: { Authorization: `Bearer ${secret}` },
    });
    if (!res.ok) throw new Error(`Verify failed [${res.status}]`);
    const json = (await res.json()) as { status: boolean; data: { status: string; channel: string; paid_at: string; amount: number } };
    const paid = json.data.status === "success";

    if (paid) {
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      await supabaseAdmin.from("payments").update({
        status: "successful",
        channel: json.data.channel,
        paid_at: json.data.paid_at,
        raw_event: json.data as any,
      }).eq("paystack_reference", data.reference);
      await supabaseAdmin.from("bookings").update({ payment_status: "successful" }).eq("paystack_reference", data.reference);
    }
    return { paid, status: json.data.status };
  });
