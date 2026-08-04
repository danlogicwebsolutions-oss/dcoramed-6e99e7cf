import { createStart, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { attachSupabaseAuth } from "@/integrations/supabase/auth-attacher";
import { reportDependencyIntegrity } from "./lib/runtime-integrity";
import { applySecurityHeaders } from "./lib/security-headers";

// Startup integrity check: logs resolved versions of security-sensitive
// dependencies and alerts when they drift below the remediated baseline.
reportDependencyIntegrity();

const errorMiddleware = createMiddleware().server(async ({ request, next }) => {
  const url = new URL(request.url);
  if (url.pathname.startsWith("/lovable/") || url.pathname === "/email/unsubscribe") {
    return next();
  }
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

// Applies CSP, HSTS, X-Frame-Options and Referrer-Policy to every HTML
// response. Non-HTML responses (API, assets, downloads) pass through untouched.
const securityHeadersMiddleware = createMiddleware().server(async ({ request, next }) => {
  const url = new URL(request.url);
  if (url.pathname.startsWith("/lovable/") || url.pathname === "/email/unsubscribe") {
    return next();
  }
  const result: any = await next();
  if (result instanceof Response) return applySecurityHeaders(result);
  if (result?.response instanceof Response) applySecurityHeaders(result.response);
  return result;
});

export const startInstance = createStart(() => ({
  functionMiddleware: [attachSupabaseAuth],
  requestMiddleware: [securityHeadersMiddleware, errorMiddleware],
}));
