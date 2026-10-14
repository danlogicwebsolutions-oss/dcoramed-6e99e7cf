import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const schema = z.object({
  visitorToken: z.string().trim().min(8).max(64),
  essential: z.literal(true),
  analytics: z.boolean(),
  marketing: z.boolean(),
  policyVersion: z.string().trim().max(40).default("ndpa-2023-v1"),
  action: z.enum(["accept_all", "reject_optional", "custom"]).default("custom"),
  pageHint: z.string().trim().max(200).optional(),
});

/**
 * Stores an anonymous visitor's cookie preferences server-side against a
 * random, non-identifying token (no IP, no PII). Rows are only readable by a
 * platform admin, satisfying the GDPR/NDPA requirement to be able to
 * demonstrate the consent that was given and when.
 */
export const recordCookieConsent = createServerFn({ method: "POST" })
  .inputValidator((d) => schema.parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    // Store only a hash of the browser's secret token, so stored/visible keys
    // can't be replayed to overwrite another visitor's choices.
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`cookie-consent:${data.visitorToken}`));
    const tokenHash = "h_" + Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 60);
    const { error } = await supabaseAdmin
      .from("cookie_consents")
      .upsert(
        {
          visitor_token: tokenHash,
          essential: true,
          analytics: data.analytics,
          marketing: data.marketing,
          policy_version: data.policyVersion,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "visitor_token" },
      );
    if (error) throw new Error(error.message);

    // Append-only consent history so admins can evidence and troubleshoot
    // exactly what a visitor chose, and when, for every change.
    await supabaseAdmin.from("cookie_consent_events").insert({
      visitor_token: tokenHash,
      action: data.action,
      essential: true,
      analytics: data.analytics,
      marketing: data.marketing,
      policy_version: data.policyVersion,
      page_hint: data.pageHint ?? null,
    });

    return { ok: true };
  });