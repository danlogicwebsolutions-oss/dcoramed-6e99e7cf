import { createFileRoute } from "@tanstack/react-router";
import { isAuthorizedCronRequest, cronUnauthorizedResponse } from "@/lib/cron-auth";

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
        if (!isAuthorizedCronRequest(request)) return cronUnauthorizedResponse();

        const { runCredentialExpirySweep, runDocumentExpiryMilestoneSweep } = await import(
          "@/lib/credential-expiry.server"
        );
        const licences = await runCredentialExpirySweep();
        const documents = await runDocumentExpiryMilestoneSweep();
        return Response.json({ licences, documents });
      },
    },
  },
});
