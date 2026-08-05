import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Returns the caller's patient record id, creating or claiming it as needed.
 *
 * `patients.email` is unique, so a row created during a guest checkout (or an
 * earlier import) with the same address blocked signed-in patients from
 * creating their own record — which silently broke "add a medical record".
 * An unclaimed row matching the caller's own email is linked to them here.
 */
export const ensurePatientRecord = createServerFn({ method: "POST" })
  .handler(async () => ({ id: null as string | null }))

export const getOrCreatePatient = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { fullName?: string; phone?: string } | undefined) => d ?? {})
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = String((context.claims as any).email ?? "").toLowerCase();

    const { data: mine } = await supabaseAdmin
      .from("patients").select("id").eq("user_id", context.userId).maybeSingle();
    if (mine) return { id: mine.id as string };

    if (email) {
      const { data: byEmail } = await supabaseAdmin
        .from("patients").select("id, user_id").eq("email", email).maybeSingle();
      if (byEmail) {
        if (byEmail.user_id && byEmail.user_id !== context.userId) {
          throw new Error("This email is already linked to another D-Coramed patient account.");
        }
        await supabaseAdmin.from("patients").update({ user_id: context.userId }).eq("id", byEmail.id);
        return { id: byEmail.id as string };
      }
    }

    const { data: created, error } = await supabaseAdmin
      .from("patients")
      .insert({
        user_id: context.userId,
        email,
        full_name: data.fullName?.trim() || email.split("@")[0] || "Patient",
        phone: data.phone?.trim() || null,
      })
      .select("id").single();
    if (error) throw new Error(error.message);
    return { id: created.id as string };
  });