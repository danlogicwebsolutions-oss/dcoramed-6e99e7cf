import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/**
 * Accepts a hospital staff invitation for the signed-in user.
 * The invite email must match the account email, and the invite must still be
 * pending and unexpired. Staff rows are written with the service role because
 * only hospital administrators may insert into hospital_staff directly.
 */
export const acceptHospitalInvite = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ token: z.string().min(10) }).parse(data))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: invite, error } = await supabaseAdmin
      .from("hospital_staff_invites")
      .select("id, hospital_id, department_id, email, full_name, job_role, status, expires_at")
      .eq("token", data.token)
      .maybeSingle();

    if (error) throw new Error(error.message);
    if (!invite) throw new Error("This invitation link is not valid.");
    if (invite.status !== "pending") throw new Error("This invitation has already been used or revoked.");
    if (new Date(invite.expires_at) < new Date()) throw new Error("This invitation has expired. Ask your hospital admin for a new one.");

    const email = (context.claims?.email as string | undefined)?.toLowerCase() ?? "";
    if (!email || email !== invite.email.toLowerCase()) {
      throw new Error(`This invitation was sent to ${invite.email}. Sign in with that email to accept it.`);
    }

    const { error: staffErr } = await supabaseAdmin
      .from("hospital_staff")
      .upsert(
        {
          hospital_id: invite.hospital_id,
          user_id: context.userId,
          department_id: invite.department_id,
          job_role: invite.job_role,
          full_name: invite.full_name ?? email,
          email,
          is_active: true,
        },
        { onConflict: "hospital_id,user_id" },
      );
    if (staffErr) throw new Error(staffErr.message);

    await supabaseAdmin
      .from("hospital_staff_invites")
      .update({ status: "accepted", accepted_by: context.userId, accepted_at: new Date().toISOString() })
      .eq("id", invite.id);

    return { ok: true, hospitalId: invite.hospital_id, jobRole: invite.job_role };
  });
