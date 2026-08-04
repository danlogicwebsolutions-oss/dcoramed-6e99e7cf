import { createFileRoute } from "@tanstack/react-router";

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
        const expected = process.env["SUPABASE_PUBLISHABLE_KEY"] ?? "";
        const provided =
          request.headers.get("apikey") ??
          (request.headers.get("authorization") ?? "").replace("Bearer ", "");
        if (!expected || provided !== expected) {
          return new Response(JSON.stringify({ error: "Unauthorized" }), {
            status: 401,
            headers: { "Content-Type": "application/json" },
          });
        }

        const { runBookingReminders } = await import("@/lib/reminders.server");
        const result = await runBookingReminders();
        return Response.json(result);
      },
    },
  },
});
