/**
 * Human-readable classification of a backend session verification verdict.
 *
 * The backend either returns a `ServerAuthVerification` (verified or rejected)
 * or throws (network/auth middleware rejection). Both paths funnel through
 * here so `/auth-health` can state the exact reason a `sub` claim was refused
 * and whether the portal will force a sign-out because of it.
 */
import type { ServerAuthVerification } from "@/lib/auth-verify.functions";

export type AuthFailureCode =
  | "ok"
  | "sub_missing"
  | "sub_mismatch"
  | "token_expired"
  | "unverifiable"
  | "forbidden";

export type AuthFailureVerdict = {
  code: AuthFailureCode;
  title: string;
  detail: string;
  /** True when the portal signs the operator out rather than rendering data. */
  forcesSignOut: boolean;
};

const OK: AuthFailureVerdict = {
  code: "ok",
  title: "Backend verified this session",
  detail: "The bearer token carries a sub claim that resolves to this live user.",
  forcesSignOut: false,
};

export function classifyVerification(
  result: ServerAuthVerification | null,
  error?: unknown,
): AuthFailureVerdict {
  if (result?.ok) return OK;

  if (result) {
    if (!result.subPresent) {
      return {
        code: "sub_missing",
        title: "Missing sub claim",
        detail:
          result.reason ??
          "The access token reached the backend with no sub claim, so it cannot identify a user.",
        forcesSignOut: true,
      };
    }
    if (!result.subMatchesUser) {
      return {
        code: "sub_mismatch",
        title: "Mismatched sub claim",
        detail:
          result.reason ??
          "The token's sub does not resolve to the signed-in user on the auth service.",
        forcesSignOut: true,
      };
    }
    if (result.secondsToExpiry !== null && result.secondsToExpiry <= 0) {
      return {
        code: "token_expired",
        title: "Expired access token",
        detail: result.reason ?? "The access token expired before the backend could verify it.",
        forcesSignOut: true,
      };
    }
    return {
      code: "unverifiable",
      title: "Session could not be verified",
      detail: result.reason ?? "The backend rejected this session for an unspecified reason.",
      forcesSignOut: true,
    };
  }

  const message =
    error instanceof Error ? error.message : typeof error === "string" ? error : "";
  const m = message.toLowerCase();
  if (m.includes("missing sub")) {
    return { code: "sub_missing", title: "Missing sub claim", detail: message, forcesSignOut: true };
  }
  if (m.includes("expired")) {
    return { code: "token_expired", title: "Expired access token", detail: message, forcesSignOut: true };
  }
  if (m.includes("administrator access required") || m.includes("forbidden")) {
    return {
      code: "forbidden",
      title: "Not authorised for this check",
      detail: message,
      forcesSignOut: false,
    };
  }
  return {
    code: "unverifiable",
    title: "Backend verification unavailable",
    detail: message || "The verification endpoint did not answer, so the session is untrusted.",
    forcesSignOut: true,
  };
}
