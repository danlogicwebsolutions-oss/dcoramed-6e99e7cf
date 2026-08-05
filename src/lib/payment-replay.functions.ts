import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const replaySchema = z
  .object({
    bookingId: z.string().uuid().optional(),
    reference: z.string().trim().min(4).max(120).optional(),
  })
  .refine((v) => Boolean(v.bookingId || v.reference), {
    message: "Provide a booking ID or a Paystack reference.",
  });

/** Platform-admin-only: re-pull a Paystack transaction and re-apply its state. */
export const replayPaystackWebhook = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => replaySchema.parse(data))
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", {
      _user_id: context.userId,
      _role: "platform_admin",
    });
    if (isAdmin !== true) throw new Error("Forbidden");

    const { replayPaystackForBooking } = await import("@/lib/payment-replay.server");
    return replayPaystackForBooking({
      actorUserId: context.userId,
      bookingId: data.bookingId,
      reference: data.reference,
    });
  });
