import { createServerFn } from "@tanstack/react-start";

export const getHospitalOnlineConsultations = createServerFn({ method: "GET" })
  .validator((data: { hospitalId: string }) => data)
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: rows } = await supabaseAdmin
      .from("hospital_encounters" as any)
      .select("*")
      .eq("hospital_id", data.hospitalId)
      .eq("stage", "telemedicine")
      .order("created_at", { ascending: false })
      .limit(50);
    return rows || [];
  });

export const completeOnlineConsultation = createServerFn({ method: "POST" })
  .validator((data: { encounterId: string }) => data)
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("hospital_encounters" as any).update({ stage: "completed" }).eq("id", data.encounterId);
    return { ok: true };
  });
