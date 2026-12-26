import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/super-admin.functions-kMkMF69e.js
/** Platform-wide hospital metrics for the super admin. Role verified with the caller's own client first. */
var getSuperAdminOverview_createServerFn_handler = createServerRpc({
	id: "3ea71a645b6827404a639566e2d673c9694581e2cfa760b3b2d8b687792eb920",
	name: "getSuperAdminOverview",
	filename: "src/lib/super-admin.functions.ts"
}, (opts) => getSuperAdminOverview.__executeServer(opts));
var getSuperAdminOverview = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(getSuperAdminOverview_createServerFn_handler, async ({ context }) => {
	const { data: isAdmin } = await context.supabase.rpc("has_role", {
		_user_id: context.userId,
		_role: "platform_admin"
	});
	if (!isAdmin) throw new Error("Forbidden");
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const start = /* @__PURE__ */ new Date();
	start.setHours(0, 0, 0, 0);
	const [hosp, pats, inv, logs, modules] = await Promise.all([
		supabaseAdmin.from("hospitals").select("id, name, is_active"),
		supabaseAdmin.from("hospital_patients").select("hospital_id"),
		supabaseAdmin.from("hospital_invoices").select("hospital_id, amount_paid_kobo").gte("paid_at", start.toISOString()),
		supabaseAdmin.from("clinical_audit_logs").select("*").order("created_at", { ascending: false }).limit(25),
		supabaseAdmin.from("hospital_modules").select("hospital_id, module_key, is_active").catch(() => ({ data: [] }))
	]);
	const patientsBy = {};
	for (const p of pats.data ?? []) patientsBy[p.hospital_id] = (patientsBy[p.hospital_id] ?? 0) + 1;
	const revenueBy = {};
	for (const i of inv.data ?? []) revenueBy[i.hospital_id] = (revenueBy[i.hospital_id] ?? 0) + (i.amount_paid_kobo ?? 0);
	const activeModulesByHospital = {};
	const moduleData = modules?.data ?? [];
	for (const m of moduleData) if (m.is_active) activeModulesByHospital[m.hospital_id] = (activeModulesByHospital[m.hospital_id] ?? 0) + 1;
	const hospitals = hosp.data ?? [];
	const activeModuleLicensesCount = moduleData.filter((m) => m.is_active).length;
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
			const r = l;
			return {
				id: String(r["id"]),
				at: String(r["created_at"] ?? ""),
				action: String(r["action"] ?? r["operation"] ?? ""),
				table: String(r["table_name"] ?? r["entity"] ?? "")
			};
		})
	};
});
//#endregion
export { getSuperAdminOverview_createServerFn_handler };
