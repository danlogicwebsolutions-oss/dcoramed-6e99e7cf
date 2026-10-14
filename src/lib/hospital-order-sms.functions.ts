import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const WHAT: Record<string, string> = {
  lab: "a laboratory test",
  radiology: "a scan / imaging",
  prescription: "medication",
  injection: "an injection",
  oxygen: "oxygen therapy",
};

/** Doctor placed an order → text the patient a follow-up note. Caller must be able to read the encounter (RLS: hospital staff). */
export const smsPatientAboutOrder = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z.object({
      encounterId: z.string().uuid(),
      kind: z.enum(["lab", "radiology", "prescription", "injection", "oxygen"]),
      detail: z.string().trim().max(160).optional(),
    }).parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: enc } = await context.supabase
      .from("hospital_encounters").select("hospital_id, hospital_patient_id").eq("id", data.encounterId).maybeSingle();
    if (!enc) return { sent: false };
    // Caller must be active staff (or owner) of the encounter's hospital.
    const { data: hosp } = await context.supabase.from("hospitals").select("owner_user_id").eq("id", enc.hospital_id).maybeSingle();
    if (hosp?.owner_user_id !== context.userId) {
      const { data: staff } = await context.supabase.from("hospital_staff").select("id").eq("hospital_id", enc.hospital_id).eq("user_id", context.userId).eq("is_active", true).maybeSingle();
      if (!staff) throw new Error("Forbidden");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { sendSms } = await import("@/lib/sms.server");
    const [{ data: p }, { data: h }] = await Promise.all([
      supabaseAdmin.from("hospital_patients").select("full_name, phone, user_id").eq("id", enc.hospital_patient_id).maybeSingle(),
      supabaseAdmin.from("hospitals").select("name").eq("id", enc.hospital_id).maybeSingle(),
    ]);
    if (!p?.phone) return { sent: false };
    const first = (p.full_name ?? "").split(" ")[0] || "there";
    const body = `${h?.name ?? "Your hospital"}: Hello ${first}, your doctor has requested ${WHAT[data.kind]}. Please proceed to the right desk to continue. Enquiries: +234 913 130 8414`;
    const sent = await sendSms({ to: p.phone, template: "hospital_order_followup", recipientUserId: p.user_id, body: body.slice(0, 600) }).catch(() => false);
    return { sent };
  });
