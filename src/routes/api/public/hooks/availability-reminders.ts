import { createFileRoute } from "@tanstack/react-router";
import { isAuthorizedCronRequest, cronUnauthorizedResponse } from "@/lib/cron-auth";

/**
 * Weekly availability nudge for verified practitioners with no active slots.
 * Called by pg_cron once a week; guarded by the shared cron secret.
 */
export const Route = createFileRoute("/api/public/hooks/availability-reminders")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        if (!isAuthorizedCronRequest(request)) return cronUnauthorizedResponse();
        const { runAvailabilityReminders } = await import("@/lib/availability-reminders.server");
        return Response.json(await runAvailabilityReminders());
      },
    },
  },
});
