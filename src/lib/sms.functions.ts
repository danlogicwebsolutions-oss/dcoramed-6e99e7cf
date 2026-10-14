import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

/**
 * Sends the family welcome text. Hospital staff only; the recipient and wording
 * come from the stored family record, never from the request.
 */
export const sendFamilySMS = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ familyId: z.string().uuid() }).parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: fam } = await supabaseAdmin.from("hospital_families").select("id, hospital_id, family_name, family_code, primary_phone").eq("id", data.familyId).maybeSingle();
    if (!fam) throw new Error("Family not found");
    const { data: hospital } = await (context.supabase as any).from("hospitals").select("id, name, owner_user_id").eq("id", fam.hospital_id).maybeSingle();
    if (!hospital) throw new Error("Forbidden");
    if (hospital.owner_user_id !== context.userId) {
      const { data: staff } = await (context.supabase as any).from("hospital_staff").select("id").eq("hospital_id", fam.hospital_id).eq("user_id", context.userId).eq("is_active", true).maybeSingle();
      if (!staff) throw new Error("Forbidden");
    }
    const { sendSms } = await import("@/lib/sms.server");
    const body = `Welcome to ${hospital.name ?? "D-Coramed"}! Your family account "${fam.family_name}" is ready. Family code: ${fam.family_code ?? "-"}. Enquiries: +234 913 130 8414`;
    const sent = await sendSms({ to: fam.primary_phone, template: "family_welcome", recipientUserId: null, body: body.slice(0, 600) } as never).catch(() => false);
    return { sent };
  });
