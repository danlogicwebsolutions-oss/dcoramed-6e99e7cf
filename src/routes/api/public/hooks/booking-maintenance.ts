import { createFileRoute } from "@tanstack/react-router";
import { isAuthorizedCronRequest, cronUnauthorizedResponse } from "@/lib/cron-auth";

/**
 * Scheduled booking maintenance sweep (pg_cron, every 10 minutes):
 *  - expires pending unpaid bookings and releases their slot
 *  - advances paid appointments to in_progress / completed
 */
export const Route = createFileRoute("/api/public/hooks/booking-maintenance")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!isAuthorizedCronRequest(request)) return cronUnauthorizedResponse();

        const { runBookingMaintenance } = await import("@/lib/booking-ops.server");
        return Response.json(await runBookingMaintenance());
      },
    },
  },
});