import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

export const PREFERENCE_KEYS = [
  "booking_updates",
  "appointment_reminders",
  "clinical_updates",
  "account_security",
  "platform_announcements",
] as const;

export type PreferenceKey = (typeof PREFERENCE_KEYS)[number];
export type EmailPreferences = Record<PreferenceKey, boolean> & {
  policy_version: string;
  updated_at: string | null;
};

export type PreferenceEvent = {
  id: string;
  created_at: string;
  action: string;
  after_data: Record<string, boolean | string>;
  policy_version: string;
  source_hint: string | null;
};

const DEFAULTS: Record<PreferenceKey, boolean> = {
  booking_updates: true,
  appointment_reminders: true,
  clinical_updates: true,
  account_security: true,
  platform_announcements: false,
};

const POLICY_VERSION = "v1";

const updateSchema = z.object({
  booking_updates: z.boolean(),
  appointment_reminders: z.boolean(),
  clinical_updates: z.boolean(),
  account_security: z.literal(true),
  platform_announcements: z.boolean(),
  sourceHint: z.string().trim().max(120).optional(),
});

/** Current user's email preferences plus their consent history. */
export const getEmailPreferences = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<{ preferences: EmailPreferences; events: PreferenceEvent[] }> => {
    const { data: row } = await context.supabase
      .from("email_preferences")
      .select("*")
      .eq("user_id", context.userId)
      .maybeSingle();

    const { data: events } = await context.supabase
      .from("email_preference_events")
      .select("id, created_at, action, after_data, policy_version, source_hint")
      .eq("user_id", context.userId)
      .order("created_at", { ascending: false })
      .limit(25);

    return {
      preferences: {
        ...DEFAULTS,
        ...(row ?? {}),
        policy_version: row?.policy_version ?? POLICY_VERSION,
        updated_at: row?.updated_at ?? null,
      } as EmailPreferences,
      events: (events ?? []) as PreferenceEvent[],
    };
  });

/** Saves preferences and appends an immutable consent record of the change. */
export const updateEmailPreferences = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => updateSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { sourceHint, ...next } = data;

    const { data: before } = await context.supabase
      .from("email_preferences")
      .select("booking_updates, appointment_reminders, clinical_updates, account_security, platform_announcements")
      .eq("user_id", context.userId)
      .maybeSingle();

    const { error } = await context.supabase
      .from("email_preferences")
      .upsert(
        { user_id: context.userId, ...next, policy_version: POLICY_VERSION },
        { onConflict: "user_id" },
      );
    if (error) throw new Error(error.message);

    await context.supabase.from("email_preference_events").insert({
      user_id: context.userId,
      action: before ? "updated" : "created",
      before_data: before ?? null,
      after_data: next,
      policy_version: POLICY_VERSION,
      source_hint: sourceHint ?? "email-preferences page",
    });

    return { ok: true };
  });
