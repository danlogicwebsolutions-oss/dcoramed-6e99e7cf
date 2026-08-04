/**
 * Strict transport / framing / referrer / content-security policy applied to
 * every HTML response. API and asset responses are left untouched so webhooks
 * and downloads are unaffected.
 */
const isDev = process.env['NODE_ENV'] !== "production";

const CSP_DIRECTIVES = [
  "default-src 'self'",
  // Vite injects inline hydration scripts; Paystack checkout is loaded inline.
  // cdn.gpteng.co serves the Lovable editor/preview bridge.
  // Dev additionally needs 'unsafe-eval' for the Vite/HMR client tooling.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} blob: https://js.paystack.co https://checkout.paystack.com https://cdn.gpteng.co`,
  // Web workers (PDF generation, service worker tooling) are created from blobs.
  "worker-src 'self' blob:",
  "child-src 'self' blob:",
  "manifest-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' data: https://fonts.gstatic.com",
  "img-src 'self' data: blob: https:",
  "media-src 'self' blob: https:",
  "connect-src 'self' https: wss:",
  "frame-src 'self' https://checkout.paystack.com https://js.paystack.co",
  // Self only, plus the Lovable editor/preview shell which renders the app in an iframe.
  "frame-ancestors 'self' https://*.lovable.app https://*.lovable.dev https://lovable.dev",
  "form-action 'self' https://checkout.paystack.com",
  "base-uri 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
  "report-uri /api/public/csp-report",
].join("; ");

export const SECURITY_HEADERS: Record<string, string> = {
  "Content-Security-Policy": CSP_DIRECTIVES,
  "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
  // Note: X-Frame-Options has no allow-list syntax, so framing policy is
  // expressed by frame-ancestors above; this header stays as a legacy fallback
  // for browsers that ignore CSP.
  "X-Frame-Options": "SAMEORIGIN",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Permissions-Policy": "camera=(self), microphone=(self), geolocation=(), payment=(self), interest-cohort=()",
  "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
  "X-Permitted-Cross-Domain-Policies": "none",
};

export function applySecurityHeaders(response: Response): Response {
  const type = response.headers.get("content-type") ?? "";
  if (!type.includes("text/html")) return response;
  for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
    if (!response.headers.has(k)) response.headers.set(k, v);
  }
  return response;
}
