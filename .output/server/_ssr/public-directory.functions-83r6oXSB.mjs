import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/public-directory.functions-83r6oXSB.js
var ROLE_LABELS = {
	doctor: "Doctor",
	nurse: "Nurse / Midwife",
	hospital_admin: "Hospital / Clinic",
	pharmacy_admin: "Pharmacy",
	lab_admin: "Laboratory",
	hmo_admin: "Health plan (HMO)"
};
var DEFAULT_SPECIALTY = {
	doctor: "General Practitioner",
	nurse: "Registered Nurse",
	hospital_admin: "Hospital / Clinic",
	pharmacy_admin: "Community Pharmacy",
	lab_admin: "Diagnostic Laboratory",
	hmo_admin: "Health Maintenance Organisation"
};
async function resolvePhoto(supabaseAdmin, raw, fallbackBucket = "avatars") {
	if (!raw) return null;
	if (/^https?:\/\//u.test(raw)) return raw;
	let bucket = fallbackBucket;
	let path = raw;
	if (raw.includes("/")) {
		const [b, ...rest] = raw.split("/");
		if ([
			"avatars",
			"hospital-logos",
			"profiles",
			"hospital-assets",
			"provider-photos"
		].includes(b)) {
			bucket = b;
			path = rest.join("/");
		}
	}
	if (!path) return null;
	const { data: pub } = supabaseAdmin.storage.from(bucket).getPublicUrl(path);
	return pub?.publicUrl ?? null;
}
var listPublicProviders_createServerFn_handler = createServerRpc({
	id: "78f3eb4e14ec33d4d65a3ee72d09d2bdd88b1a9ef3e6cf7fa619de18cfbfd85f",
	name: "listPublicProviders",
	filename: "src/lib/public-directory.functions.ts"
}, (opts) => listPublicProviders.__executeServer(opts));
var listPublicProviders = createServerFn({ method: "GET" }).handler(listPublicProviders_createServerFn_handler, async () => {
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { data, error } = await supabaseAdmin.rpc("list_provider_directory");
	if (error) throw new Error(error.message);
	const rows = data ?? [];
	const userIds = rows.map((r) => r.user_id).filter(Boolean);
	const ratingsByUser = /* @__PURE__ */ new Map();
	if (userIds.length) {
		const { data: ratings } = await supabaseAdmin.from("provider_ratings").select("provider_user_id, rating").in("provider_user_id", userIds);
		for (const r of ratings ?? []) {
			const cur = ratingsByUser.get(r.provider_user_id) ?? {
				total: 0,
				count: 0
			};
			cur.total += Number(r.rating) || 0;
			cur.count += 1;
			ratingsByUser.set(r.provider_user_id, cur);
		}
	}
	const out = [];
	for (const r of rows) {
		const photoUrl = await resolvePhoto(supabaseAdmin, r.photo_url ?? null, "avatars");
		const agg = ratingsByUser.get(r.user_id);
		const role = r.account_role ?? (r.provider_type === "hospital_facility" ? "hospital_admin" : "doctor");
		out.push({
			id: r.id,
			fullName: r.full_name ?? "D-Coramed provider",
			specialty: r.specialty || DEFAULT_SPECIALTY[role] || "Verified health provider",
			providerType: r.provider_type ?? "",
			accountRole: role,
			roleLabel: ROLE_LABELS[role] ?? "Verified provider",
			bookable: r.availability_set !== false,
			feeKobo: r.consultation_fee_kobo ?? 0,
			photoUrl,
			rating: agg && agg.count ? Math.round(agg.total / agg.count * 10) / 10 : 5,
			reviews: agg?.count ?? 0,
			hospitalId: r.hospital_id ?? null,
			hospitalName: r.hospital_name ?? null
		});
	}
	return out;
});
var listPublicHospitals_createServerFn_handler = createServerRpc({
	id: "ccc35d479a21f72284b7d8a63a3858f0b307422f22b7878ecbda947989d13b4f",
	name: "listPublicHospitals",
	filename: "src/lib/public-directory.functions.ts"
}, (opts) => listPublicHospitals.__executeServer(opts));
var listPublicHospitals = createServerFn({ method: "GET" }).handler(listPublicHospitals_createServerFn_handler, async () => {
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { data, error } = await supabaseAdmin.from("hospitals").select("id,name,slug,city,address,about,logo_path,logo_url,online_consultation_fee_kobo,online_consultation_enabled,public_profile_enabled,is_active").eq("is_active", true).order("name");
	if (error) throw new Error(error.message);
	const out = [];
	for (const h of data ?? []) {
		if (h.public_profile_enabled === false) continue;
		const logoUrl = await resolvePhoto(supabaseAdmin, h.logo_path ?? h.logo_url ?? null, "hospital-logos");
		out.push({
			id: h.id,
			name: h.name,
			slug: h.slug || h.id,
			city: h.city ?? null,
			address: h.address ?? null,
			about: h.about ?? null,
			logoUrl,
			feeKobo: h.online_consultation_fee_kobo ?? 5e5,
			enabled: h.online_consultation_enabled !== false
		});
	}
	return out;
});
//#endregion
export { listPublicHospitals_createServerFn_handler, listPublicProviders_createServerFn_handler };
