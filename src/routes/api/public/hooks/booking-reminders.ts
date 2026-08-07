import { createFileRoute } from "@tanstack/react-router";
import { isAuthorizedCronRequest, cronUnauthorizedResponse } from "@/lib/cron-auth";

/**
 * Scheduled appointment reminders.
 *
 * Called by pg_cron every 15 minutes. Sends an NDPA-safe reminder (in-app +
 * email) 24 hours and 1 hour before each confirmed, paid consultation, with a
 * direct link to reschedule or cancel. Each window is sent at most once per
 * booking (guarded by reminder_24h_sent_at / reminder_1h_sent_at).
 */
export const Route = createFileRoute("/api/public/hooks/booking-reminders")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!isAuthorizedCronRequest(request)) return cronUnauthorizedResponse();

        const { runBookingReminders } = await import("@/lib/reminders.server");
        const result = await runBookingReminders();
        return Response.json(result);
      },
    },
  },
});
