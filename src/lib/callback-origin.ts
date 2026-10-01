/** Origins allowed as payment return destinations. Anything else falls back to the main site. */
const DEFAULT_ORIGIN = "https://dcoramed.com";
const EXACT = new Set([
  "https://dcoramed.com",
  "https://www.dcoramed.com",
  "https://dcoramed.lovable.app",
]);
const PROJECT_ID = "8b5e3236-6c57-40d2-9734-8f8680a9d252";

export function safeOrigin(input: string | null | undefined): string {
  try {
    const u = new URL(String(input ?? ""));
    const origin = u.origin;
    if (EXACT.has(origin)) return origin;
    if (u.protocol === "https:" && u.hostname.endsWith(".lovable.app") && u.hostname.includes(PROJECT_ID)) return origin;
    if (u.hostname === "localhost" || u.hostname === "127.0.0.1") return origin;
  } catch { /* fall through */ }
  return DEFAULT_ORIGIN;
}

/** Rebuilds a callback URL on an approved origin, keeping only its path and query. */
export function safeCallbackUrl(input: string): string {
  try {
    const u = new URL(input);
    return `${safeOrigin(input)}${u.pathname}${u.search}`;
  } catch {
    return DEFAULT_ORIGIN;
  }
}
