import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const slotSchema = z.object({
  providerId: z.string().uuid(),
  scheduledAt: z.string().min(10),
  durationMinutes: z.number().int().min(5).max(240).optional(),
  ignoreBookingId: z.string().uuid().optional(),
});

/**
 * Availability conflict checker used by the patient scheduler and the
 * reschedule dialog before a booking is written.
 */
export const checkProviderSlot = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => slotSchema.parse(d))
  .handler(async ({ data }) => {
    const { checkSlotConflict } = await import("@/lib/booking-ops.server");
    return checkSlotConflict({
      providerId: data.providerId,
      scheduledAt: data.scheduledAt,
      durationMinutes: data.durationMinutes ?? 30,
      ignoreBookingId: data.ignoreBookingId ?? null,
    });
  });