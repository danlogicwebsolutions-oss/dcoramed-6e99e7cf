import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
import { t as getPaystackSecret } from "./paystack-key-DR4J0mWp.mjs";
import { t as safeCallbackUrl } from "./callback-origin-CGI-MuNh.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-patient-portal.functions-k0ifVS6C.js
async function myHospitalPatientRows(userId) {
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { data: platform, error: platformError } = await supabaseAdmin.from("patients").select("id").eq("user_id", userId);
	if (platformError) throw new Error("Could not load your patient account. Please try again.");
	const platformIds = (platform ?? []).map((p) => p.id);
	const or = [`user_id.eq.${userId}`];
	if (platformIds.length) or.push(`platform_patient_id.in.(${platformIds.join(",")})`);
	const { data, error } = await supabaseAdmin.from("hospital_patients").select("id, mrn, full_name, blood_group, genotype, allergies, hospital_id").or(or.join(","));
	if (error) throw new Error("Could not load your hospital records. Please try again.");
	return {
		supabaseAdmin,
		rows: data ?? []
	};
}
var getMyHospitalCare_createServerFn_handler = createServerRpc({
	id: "7b1c5cfabba65fbd59c21c7ef6dc8b960dc2abe5413e07bcf3fa7e3342f460a1",
	name: "getMyHospitalCare",
	filename: "src/lib/hospital-patient-portal.functions.ts"
}, (opts) => getMyHospitalCare.__executeServer(opts));
var getMyHospitalCare = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(getMyHospitalCare_createServerFn_handler, async ({ context }) => {
	const { supabaseAdmin, rows } = await myHospitalPatientRows(context.userId);
	if (!rows.length) return [];
	const hospitalIds = [...new Set(rows.map((r) => r.hospital_id))];
	const { data: hospitals, error: hospitalError } = await supabaseAdmin.from("hospitals").select("id, name, phone, address").in("id", hospitalIds);
	if (hospitalError) throw new Error("Could not load your hospitals. Please try again.");
	const hospitalData = await Promise.all(hospitalIds.map(async (hospitalId) => {
		const { data: encounters, error: encounterError } = await supabaseAdmin.from("hospital_encounters").select("id, encounter_number, stage, status, visit_type, chief_complaint, created_at, closed_at, hospital_patient_id").eq("hospital_id", hospitalId).in("hospital_patient_id", rows.filter((r) => r.hospital_id === hospitalId).map((r) => r.id)).order("created_at", { ascending: false });
		if (encounterError) throw new Error("Could not load your visits. Please try again.");
		const encounterIds = (encounters ?? []).map((e) => e.id);
		const [vitalsResult, invoiceResult] = await Promise.all([encounterIds.length ? supabaseAdmin.from("hospital_vitals").select("encounter_id, recorded_at, systolic_bp, diastolic_bp, pulse_bpm, temperature_c, spo2_percent, weight_kg").eq("hospital_id", hospitalId).in("encounter_id", encounterIds).order("recorded_at", { ascending: false }) : Promise.resolve({
			data: [],
			error: null
		}), encounterIds.length ? supabaseAdmin.from("hospital_invoices").select("id, encounter_id, invoice_number, status, total_kobo, paid_at").eq("hospital_id", hospitalId).in("encounter_id", encounterIds) : Promise.resolve({
			data: [],
			error: null
		})]);
		const vitals = vitalsResult.data;
		const invoices = invoiceResult.data;
		const invoiceIds = (invoices ?? []).map((i) => i.id);
		const { data: items } = invoiceIds.length ? await supabaseAdmin.from("hospital_invoice_items").select("invoice_id, description, category, quantity, unit_price_kobo").eq("hospital_id", hospitalId).in("invoice_id", invoiceIds) : { data: [] };
		return {
			hospitalId,
			encounters: encounters ?? [],
			vitals: vitals ?? [],
			invoices: invoices ?? [],
			items: items ?? []
		};
	}));
	return rows.map((r) => {
		const { encounters = [], vitals = [], invoices = [], items = [] } = hospitalData.find((h) => h.hospitalId === r.hospital_id) ?? {};
		return {
			hospitalPatientId: r.id,
			mrn: r.mrn,
			fullName: r.full_name,
			bloodGroup: r.blood_group,
			genotype: r.genotype,
			allergies: r.allergies,
			hospital: {
				id: r.hospital_id,
				name: hospitals?.find((h) => h.id === r.hospital_id)?.name ?? "Hospital",
				phone: hospitals?.find((h) => h.id === r.hospital_id)?.phone ?? null,
				address: hospitals?.find((h) => h.id === r.hospital_id)?.address ?? null
			},
			encounters: (encounters ?? []).filter((e) => e.hospital_patient_id === r.id).map((e) => {
				const v = (vitals ?? []).find((x) => x.encounter_id === e.id);
				const inv = (invoices ?? []).find((x) => x.encounter_id === e.id);
				const invItems = (items ?? []).filter((x) => x.invoice_id === inv?.id);
				const derivedTotal = invItems.reduce((sum, i) => sum + Number(i.quantity ?? 1) * Number(i.unit_price_kobo ?? 0), 0);
				return {
					id: e.id,
					number: e.encounter_number,
					stage: e.stage,
					status: e.status,
					visitType: e.visit_type,
					chiefComplaint: e.chief_complaint,
					openedAt: e.created_at,
					closedAt: e.closed_at,
					vitals: v ? {
						recordedAt: v.recorded_at,
						systolic: v.systolic_bp,
						diastolic: v.diastolic_bp,
						pulse: v.pulse_bpm,
						temperature: v.temperature_c,
						spo2: v.spo2_percent,
						weight: v.weight_kg
					} : null,
					invoice: inv ? {
						id: inv.id,
						number: inv.invoice_number,
						status: inv.status,
						totalKobo: derivedTotal || Number(inv.total_kobo ?? 0),
						paidAt: inv.paid_at,
						items: invItems.map((i) => ({
							description: i.description,
							category: i.category,
							quantity: Number(i.quantity ?? 1),
							unitPriceKobo: Number(i.unit_price_kobo ?? 0)
						}))
					} : null
				};
			})
		};
	});
});
var payMyHospitalInvoice_createServerFn_handler = createServerRpc({
	id: "0052a3f0efdb40aa877457c7a2aebcedfc30e4bdd0595206d1728cc9f336ebee",
	name: "payMyHospitalInvoice",
	filename: "src/lib/hospital-patient-portal.functions.ts"
}, (opts) => payMyHospitalInvoice.__executeServer(opts));
var payMyHospitalInvoice = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	invoiceId: stringType().uuid(),
	email: stringType().email(),
	callbackUrl: stringType().url()
}).parse(data)).handler(payMyHospitalInvoice_createServerFn_handler, async ({ data, context }) => {
	const secret = getPaystackSecret();
	if (!secret) throw new Error("Payments are not set up yet. Please pay at the hospital desk.");
	const { supabaseAdmin, rows } = await myHospitalPatientRows(context.userId);
	if (!rows.length) throw new Error("We could not find your hospital record.");
	const { data: invoice } = await supabaseAdmin.from("hospital_invoices").select("id, hospital_id, encounter_id, status, total_kobo, amount_paid_kobo").eq("id", data.invoiceId).maybeSingle();
	if (!invoice) throw new Error("Invoice not found.");
	if (invoice.status === "paid" || invoice.status === "cancelled") throw new Error("This bill is not payable.");
	const { data: hospital } = await supabaseAdmin.from("hospitals").select("name, paystack_subaccount_code, payouts_ready").eq("id", invoice.hospital_id).maybeSingle();
	if (!hospital?.paystack_subaccount_code || !hospital.payouts_ready) throw new Error("This hospital cannot take online payments yet. Please pay at the desk.");
	const reference = `DCH-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
	const total = Number(invoice.total_kobo);
	const res = await fetch("https://api.paystack.co/transaction/initialize", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${secret}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			email: data.email,
			amount: total,
			reference,
			callback_url: safeCallbackUrl(data.callbackUrl),
			subaccount: hospital.paystack_subaccount_code,
			bearer: "subaccount",
			metadata: {
				hospital_invoice_id: invoice.id,
				hospital_name: hospital.name
			}
		})
	});
	const json = await res.json().catch(() => ({}));
	if (!res.ok || !json?.status || !json.data?.authorization_url) throw new Error(json?.message || "We could not start that payment. Please try again.");
	await supabaseAdmin.from("hospital_invoices").update({
		paystack_reference: reference,
		payer_email: data.email,
		payment_method: "online"
	}).eq("id", invoice.id).eq("hospital_id", invoice.hospital_id);
	return {
		authorizationUrl: json.data.authorization_url,
		reference,
		totalKobo: total
	};
});
//#endregion
export { getMyHospitalCare_createServerFn_handler, payMyHospitalInvoice_createServerFn_handler };
