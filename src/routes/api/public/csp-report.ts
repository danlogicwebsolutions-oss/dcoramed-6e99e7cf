import { createFileRoute } from "@tanstack/react-router";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "content-type",
};

/**
 * Content-Security-Policy violation sink. Browsers POST here automatically via
 * the `report-uri` / `report-to` directive. Reports are unauthenticated by
 * design, so nothing is trusted: the payload is size-capped, never echoed back
 * and only ever written to the admin alert log.
 */
export const Route = createFileRoute("/api/public/csp-report")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: CORS }),
      POST: async ({ request }) => {
        try {
          const raw = (await request.text()).slice(0, 8000);
          let body: any = {};
          try { body = JSON.parse(raw); } catch { body = { raw }; }
          const r = body?.["csp-report"] ?? body?.body ?? (Array.isArray(body) ? body[0]?.body : null) ?? body;

          const { logAdminAlert } = await import("@/lib/admin-alerts.server");
          await logAdminAlert({
            kind: "csp_violation",
            severity: "warning",
            title: `CSP violation: ${String(r?.["violated-directive"] ?? r?.effectiveDirective ?? "unknown directive").slice(0, 80)}`,
            message: String(r?.["blocked-uri"] ?? r?.blockedURL ?? "").slice(0, 500) || null,
            context: {
              document_uri: String(r?.["document-uri"] ?? r?.documentURL ?? "").slice(0, 300),
              directive: String(r?.["violated-directive"] ?? r?.effectiveDirective ?? "").slice(0, 200),
              blocked_uri: String(r?.["blocked-uri"] ?? r?.blockedURL ?? "").slice(0, 300),
              disposition: String(r?.disposition ?? "").slice(0, 40),
              user_agent: (request.headers.get("user-agent") ?? "").slice(0, 200),
            },
          });
        } catch {
          // Never surface internals to an unauthenticated reporter.
        }
        return new Response(null, { status: 204, headers: CORS });
      },
    },
  },
});
