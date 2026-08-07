/**
 * Shared authorization for cron-only public hook routes.
 *
 * These endpoints live under /api/public/* (no platform auth) and must be
 * callable only by our own scheduler. They are gated by CRON_HOOK_SECRET — a
 * server-only random value that is never shipped to the browser. The public
 * Supabase publishable key is explicitly NOT accepted.
 */
export function isAuthorizedCronRequest(request: Request): boolean {
  const expected = process.env["CRON_HOOK_SECRET"] ?? "";
  if (!expected) return false;

  const provided =
    request.headers.get("x-cron-secret") ??
    (request.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!provided) return false;

  const a = new TextEncoder().encode(provided);
  const b = new TextEncoder().encode(expected);
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= (a[i] as number) ^ (b[i] as number);
  return diff === 0;
}

export function cronUnauthorizedResponse(): Response {
  return new Response(JSON.stringify({ error: "Unauthorized" }), {
    status: 401,
    headers: { "Content-Type": "application/json" },
  });
}