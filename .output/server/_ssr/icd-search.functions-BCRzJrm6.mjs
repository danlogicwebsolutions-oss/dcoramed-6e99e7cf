import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/icd-search.functions-BCRzJrm6.js
var CATEGORIES = {
	diagnosis: ["DIAGNOSIS"],
	procedure: ["PROCEDURE"],
	investigation: ["LAB", "IMAGING"],
	medication: ["DRUG"]
};
var SYSTEM = {
	DIAGNOSIS: "ICD-10",
	PROCEDURE: "Procedure",
	LAB: "Laboratory",
	IMAGING: "Scan / X-ray",
	DRUG: "Drug"
};
/**
* Coded clinical lookup (ICD-10 diagnoses plus the hospital master list of
* procedures, lab tests, scans/X-rays and drugs). Starts after 3 letters.
*/
var searchClinicalCodes_createServerFn_handler = createServerRpc({
	id: "dff7eded357f9034431ee4e0b5e0a0252ca76c4f66fcb32a2c4683d2e13a5b1b",
	name: "searchClinicalCodes",
	filename: "src/lib/icd-search.functions.ts"
}, (opts) => searchClinicalCodes.__executeServer(opts));
var searchClinicalCodes = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => ({
	q: String(input.q ?? "").slice(0, 120).trim(),
	kind: [
		"diagnosis",
		"procedure",
		"investigation",
		"medication"
	].includes(input.kind) ? input.kind : "diagnosis"
})).handler(searchClinicalCodes_createServerFn_handler, async ({ data, context }) => {
	if (data.q.length < 3) return {
		items: [],
		source: "none"
	};
	const term = data.q.replace(/[%,_()]/gu, " ").trim();
	if (!term) return {
		items: [],
		source: "none"
	};
	const { data: rows } = await context.supabase.from("master_medical_items").select("code, name, category").in("category", CATEGORIES[data.kind]).or(`name.ilike.%${term}%,code.ilike.%${term}%`).order("name").limit(30);
	const items = (rows ?? []).map((r) => ({
		code: r.code,
		name: r.name,
		system: SYSTEM[r.category] ?? r.category,
		uri: null
	}));
	const source = data.kind === "diagnosis" ? "ICD-10" : "Hospital master list";
	return {
		items,
		source: items.length ? source : "none"
	};
});
//#endregion
export { searchClinicalCodes_createServerFn_handler };
