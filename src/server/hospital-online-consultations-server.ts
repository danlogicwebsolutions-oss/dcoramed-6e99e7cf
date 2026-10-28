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

export const checkOnlinePatientHmoCoverage = createServerFn({ method: "GET" })
  .validator((data: { hospitalId: string; serviceName: string; hmoName: string }) => data)
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: tariff } = await supabaseAdmin
      .from("hmo_tariffs" as any)
      .select("id, name, price, hmo")
      .eq("hospital_id", data.hospitalId)
      .ilike("hmo", `%${data.hmoName}%`)
      .ilike("name", `%${data.serviceName}%`)
      .limit(1)
      .maybeSingle();
    
    return {
      covered: !!tariff,
      tariff: tariff || null,
      message: tariff ? `COVERED` : `NOT IN TARIFF`
    };
  });

export const raiseOnlineUnavailableService = createServerFn({ method: "POST" })
  .validator((data: { hospitalId: string; encounterId?: string; hmoName: string; serviceName: string; category?: string; reason?: string }) => data)
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("hmo_unavailable_service_requests" as any)
      .insert({
        hospital_id: data.hospitalId,
        encounter_id: data.encounterId || null,
        hmo_name: data.hmoName,
        service_name: data.serviceName,
        category: data.category || "OTHER",
        reason: data.reason || "Doctor flagged",
        status: "pending",
      });
    
    if (error) throw new Error(error.message);
    return { ok: true };
  });
