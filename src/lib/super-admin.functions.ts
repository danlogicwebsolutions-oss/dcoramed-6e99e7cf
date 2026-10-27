import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Platform-wide hospital metrics for the super admin. Role verified with the caller's own client first. */
export const getSuperAdminOverview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { 
      _user_id: context.userId, 
      _role: "platform_admin" 
    });
    if (!isAdmin) throw new Error("Forbidden");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const start = new Date(); 
    start.setHours(0, 0, 0, 0);

    const [hosp, pats, inv, logs, modules] = await Promise.all([
      supabaseAdmin.from("hospitals").select("id, name, is_active"),
      supabaseAdmin.from("hospital_patients").select("hospital_id"),
      supabaseAdmin.from("hospital_invoices").select("hospital_id, amount_paid_kobo").gte("paid_at", start.toISOString()),
      supabaseAdmin.from("clinical_audit_logs").select("*").order("created_at", { ascending: false }).limit(25),
      supabaseAdmin.from("hospital_modules").select("hospital_id, module_key, is_active").eq("is_active", true).catch(() => ({ data: [] })),
    ]);

    const patientsBy: Record<string, number> = {};
    for (const p of pats.data ?? []) patientsBy[p.hospital_id] = (patientsBy[p.hospital_id] ?? 0) + 1;

    const revenueBy: Record<string, number> = {};
    for (const i of inv.data ?? []) revenueBy[i.hospital_id] = (revenueBy[i.hospital_id] ?? 0) + (i.amount_paid_kobo ?? 0);

    const activeModulesCount = (modules?.data ?? []).length;
    const hospitals = hosp.data ?? [];

    return {
      totalHospitals: hospitals.length,
      activeHospitals: hospitals.filter((h) => h.is_active).length,
      totalPatients: (pats.data ?? []).length,
      revenueTodayKobo: Object.values(revenueBy).reduce((a, b) => a + b, 0),
      activeModuleLicenses: activeModulesCount,
      patientsBy,
      revenueBy,
      logs: (logs.data ?? []).map((l) => {
        const r = l as Record<string, unknown>;
        return { 
          id: String(r["id"]), 
          at: String(r["created_at"] ?? ""), 
          action: String(r["action"] ?? r["operation"] ?? ""), 
          table: String(r["table_name"] ?? r["entity"] ?? "") 
        };
      }),
    };
  });
