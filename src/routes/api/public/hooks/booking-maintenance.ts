import { createFileRoute } from "@tanstack/react-router";

/**
 * Scheduled booking maintenance sweep (pg_cron, every 10 minutes):
 *  - expires pending unpaid bookings and releases their slot
 *  - advances paid appointments to in_progress / completed
 */
export const Route = createFileRoute("/api/public/hooks/booking-maintenance")({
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

        const { runBookingMaintenance } = await import("@/lib/booking-ops.server");
        return Response.json(await runBookingMaintenance());
      },
    },
  },
});