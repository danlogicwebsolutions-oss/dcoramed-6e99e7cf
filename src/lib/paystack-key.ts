/**
 * Resolve the Paystack secret key from the server environment.
 *
 * The key may be stored under either name depending on how it was added to
 * the project secrets, so we accept both and always trim stray whitespace /
 * quotes (a common cause of "Unauthorized: No authorization header provided"
 * responses from api.paystack.co).
 *
 * Must only be called inside a server function / server route handler —
 * process.env is injected per request.
 */
export function getPaystackSecret(): string | null {
  const raw =
    process.env['PAYSTACK_SECRET_KEY'] ??
    process.env['Live_Secret_Key'] ??
    process.env['LIVE_SECRET_KEY'] ??
    null;
  if (!raw) return null;
  const cleaned = raw.trim().replace(/^['"]|['"]$/gu, '');
  return cleaned.length > 0 ? cleaned : null;
}
