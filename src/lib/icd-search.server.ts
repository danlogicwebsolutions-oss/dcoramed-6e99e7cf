/**
 * WHO ICD-11 access: OAuth token handling and MMS search.
 * Server-only — credentials never reach the browser.
 */

type TokenCache = { token: string; expiresAt: number };
let cache: TokenCache | null = null;

const TOKEN_URL = "https://icdaccessmanagement.who.int/connect/token";
const SEARCH_URL = "https://id.who.int/icd/release/11/mms/search";

function credentials() {
  const id = process.env["ICD_CLIENT_ID"] ?? process.env["client_id"] ?? "";
  const secret = process.env["ICD_CLIENT_SECRET"] ?? process.env["client_secret"] ?? "";
  return { id, secret };
}

export async function getIcdToken(): Promise<string | null> {
  if (cache && cache.expiresAt > Date.now() + 30_000) return cache.token;
  const { id, secret } = credentials();
  if (!id || !secret) return null;

  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: id,
      client_secret: secret,
      scope: "icdapi_access",
      grant_type: "client_credentials",
    }),
  });
  if (!res.ok) return null;
  const json = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!json.access_token) return null;
  cache = { token: json.access_token, expiresAt: Date.now() + (json.expires_in ?? 3600) * 1000 };
  return cache.token;
}

export type CodedItem = { code: string; name: string; system: string; uri?: string | null };

function stripTags(html: string): string {
  return html.replace(/<[^>]*>/gu, "").replace(/\s+/gu, " ").trim();
}

/** Search the official WHO ICD-11 MMS linearisation. Returns [] when unavailable. */
export async function searchIcd(term: string): Promise<CodedItem[]> {
  const token = await getIcdToken();
  if (!token) return [];
  const url = `${SEARCH_URL}?q=${encodeURIComponent(term)}&useFlexisearch=true&flatResults=true&highlightingEnabled=false`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      "Accept-Language": "en",
      "API-Version": "v2",
    },
  });
  if (!res.ok) return [];
  const json = (await res.json()) as {
    destinationEntities?: Array<{ id?: string; theCode?: string; title?: string; stemId?: string }>;
  };
  return (json.destinationEntities ?? [])
    .map((e) => ({
      code: (e.theCode ?? "").trim() || "—",
      name: stripTags(e.title ?? ""),
      system: "ICD-11 MMS",
      uri: e.id ?? e.stemId ?? null,
    }))
    .filter((e) => e.name.length > 0)
    .slice(0, 25);
}
