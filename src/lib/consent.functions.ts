import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const schema = z.object({
  visitorToken: z.string().trim().min(8).max(64),
  essential: z.literal(true),
  analytics: z.boolean(),
  marketing: z.boolean(),
  policyVersion: z.string().trim().max(40).default("ndpa-2023-v1"),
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
    const { error } = await supabaseAdmin
      .from("cookie_consents")
      .upsert(
        {
          visitor_token: data.visitorToken,
          essential: true,
          analytics: data.analytics,
          marketing: data.marketing,
          policy_version: data.policyVersion,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "visitor_token" },
      );
    if (error) throw new Error(error.message);
    return { ok: true };
  });