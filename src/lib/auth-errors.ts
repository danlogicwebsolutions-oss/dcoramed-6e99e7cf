/**
 * Maps raw Supabase auth error text onto calm, non-alarming, user-facing copy.
 * Raw provider strings ("AuthApiError: Email not confirmed", "Invalid login
 * credentials", signature/JWT noise) read as scary security warnings to
 * patients, so they never reach the UI.
 */
export function friendlyAuthError(message: string | undefined | null): string {
  const m = (message ?? "").toLowerCase();

  if (m.includes("email not confirmed") || m.includes("not confirmed")) {
    return "Please confirm your email address first — check your inbox for the verification link from D-Coramed.";
  }
  if (m.includes("invalid login credentials") || m.includes("invalid credentials")) {
    return "That email and password don't match. Please try again or reset your password.";
  }
  if (m.includes("user already registered") || m.includes("already been registered")) {
    return "An account already exists for this email. Try signing in instead.";
  }
  if (m.includes("password should be") || m.includes("password is too")) {
    return "Please choose a stronger password — at least 8 characters.";
  }
  if (m.includes("pwned") || m.includes("compromised") || m.includes("data breach")) {
    return "That password has appeared in a known data breach. Please choose a different one.";
  }
  if (m.includes("missing sub claim") || m.includes("invalid claim") || m.includes("bad_jwt")) {
    return "Your sign-in session is no longer valid. Please sign in again to continue.";
  }
  if (m.includes("rate limit") || m.includes("too many")) {
    return "Too many attempts. Please wait a minute and try again.";
  }
  if (m.includes("email link is invalid") || m.includes("expired")) {
    return "That link has expired. Request a new one and we'll email it right away.";
  }
  if (m.includes("unsupported provider") || m.includes("provider is not enabled")) {
    return "That sign-in method isn't available yet. Please use your email and password.";
  }
  if (m.includes("network") || m.includes("failed to fetch")) {
    return "We couldn't reach the D-Coramed servers. Check your connection and try again.";
  }
  if (!m) return "Something went wrong. Please try again.";
  // Never surface raw JWT / signature / stack details to end users.
  if (m.includes("jwt") || m.includes("signature") || m.includes("token")) {
    return "Your session expired. Please sign in again.";
  }
  return message as string;
}