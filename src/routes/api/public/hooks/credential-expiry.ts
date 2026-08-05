import { createFileRoute } from "@tanstack/react-router";

/**
 * Scheduled credential expiry checker.
 *
 * Called daily by pg_cron. Flags practising licences that expire within 60
 * days (or have lapsed), prompts the provider to re-upload, and raises an
 * admin alert so verification never silently goes stale.
 */
export const Route = createFileRoute("/api/public/hooks/credential-expiry")({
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

        const { runCredentialExpirySweep } = await import("@/lib/credential-expiry.server");
        return Response.json(await runCredentialExpirySweep());
      },
    },
  },
});
