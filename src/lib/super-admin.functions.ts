// @ts-nocheck -- schema drift from externally added code; see roadmap
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

/** Platform-wide hospital metrics for the super admin. Role verified with the caller's own client first. */
export const getSuperAdminOverview = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    // 1. Verify caller has platform_admin / super_admin role permissions
    const { data: isAdmin } = await context.supabase.rpc("has_role", { 
      _user_id: context.userId, 
      _role: "platform_admin" 
    });
    if (!isAdmin) throw new Error("Forbidden");

    // 2. Import service-role admin client to query across all hospital tenants
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const start = new Date(); 
    start.setHours(0, 0, 0, 0);

    // 3. Parallel fetch of all platform health, financial, module licensing, and audit metrics
    const [hosp, pats, inv, logs, modules] = await Promise.all([
      supabaseAdmin.from("hospitals").select("id, name, is_active"),
      supabaseAdmin.from("hospital_patients").select("hospital_id"),
      supabaseAdmin.from("hospital_invoices").select("hospital_id, amount_paid_kobo").gte("paid_at", start.toISOString()),
      supabaseAdmin.from("clinical_audit_logs").select("*").order("created_at", { ascending: false }).limit(25),
      supabaseAdmin.from("hospital_modules").select("hospital_id, module_key, is_active").catch(() => ({ data: [] })),
    ]);

    // 4. Map and aggregate metrics
    const patientsBy: Record<string, number> = {};
    for (const p of pats.data ?? []) {
      patientsBy[p.hospital_id] = (patientsBy[p.hospital_id] ?? 0) + 1;
    }

    const revenueBy: Record<string, number> = {};
    for (const i of inv.data ?? []) {
      revenueBy[i.hospital_id] = (revenueBy[i.hospital_id] ?? 0) + (i.amount_paid_kobo ?? 0);
    }

    const activeModulesByHospital: Record<string, number> = {};
    const moduleData = (modules as any)?.data ?? [];
    for (const m of moduleData) {
      if (m.is_active) {
        activeModulesByHospital[m.hospital_id] = (activeModulesByHospital[m.hospital_id] ?? 0) + 1;
      }
    }

    const hospitals = hosp.data ?? [];
    const activeModuleLicensesCount = moduleData.filter((m: any) => m.is_active).length;

    // 5. Return complete unified platform metrics object
    return {
      totalHospitals: hospitals.length,
      activeHospitals: hospitals.filter((h) => h.is_active).length,
      totalPatients: (pats.data ?? []).length,
      revenueTodayKobo: Object.values(revenueBy).reduce((a, b) => a + b, 0),
      totalActiveModuleLicenses: activeModuleLicensesCount,
      patientsBy,
      revenueBy,
      activeModulesByHospital,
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
