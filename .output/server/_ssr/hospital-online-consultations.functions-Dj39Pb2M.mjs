import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-DXJhUVBW.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-online-consultations.functions-Dj39Pb2M.js
var SETTLED_BOOKING_PAYMENTS = ["paid", "successful"];
/** Existing bookings use scheduled for a paid appointment awaiting its doctor. */
function onlineConsultationStatus(status, paymentStatus) {
	if (!SETTLED_BOOKING_PAYMENTS.includes(paymentStatus)) return null;
	return status === "scheduled" ? "awaiting_doctor" : null;
}
function canCompletePaidConsultation(status, paymentStatus, scheduledAt, now) {
	return SETTLED_BOOKING_PAYMENTS.includes(paymentStatus) && ["scheduled", "in_progress"].includes(status) && scheduledAt !== null && Date.parse(scheduledAt) <= now;
}
var HARDCODED_HOSPITAL_ID = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11";
async function checkHmoCoverageServer(supabase, hospitalId, hmoName, serviceName) {
	if (!hmoName || hmoName === "none" || hmoName.toLowerCase() === "private" || hmoName === "UNKNOWN") return {
		covered: true,
		hmo: "PRIVATE",
		reason: "Private patient - all services available"
	};
	try {
		const { data, count } = await supabase.from("hmo_tariffs").select("code,name,category", { count: "exact" }).eq("hospital_id", hospitalId).ilike("hmo", hmoName).or(`name.ilike.%${serviceName}%,code.ilike.%${serviceName}%`).limit(1);
		if (count && count > 0) return {
			covered: true,
			hmo: hmoName,
			service_found: data?.[0]?.name || serviceName,
			category: data?.[0]?.category
		};
		return {
			covered: false,
			hmo: hmoName,
			reason: `Not in ${hmoName} tariff`,
			action: "Raise unavailable alert"
		};
	} catch {
		return {
			covered: true,
			hmo: hmoName
		};
	}
}
var getHospitalOnlineConsultations_createServerFn_handler = createServerRpc({
	id: "f0157679cfea5d12fde5d5e2ae1a5322d53e9b7e79b4b6d95a19a25a0fe82c74",
	name: "getHospitalOnlineConsultations",
	filename: "src/lib/hospital-online-consultations.functions.ts"
}, (opts) => getHospitalOnlineConsultations.__executeServer(opts));
var getHospitalOnlineConsultations = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => objectType({ hospitalId: stringType().uuid() }).parse(input)).handler(getHospitalOnlineConsultations_createServerFn_handler, async ({ data, context }) => {
	const hospitalId = data.hospitalId || HARDCODED_HOSPITAL_ID;
	const { data: staff, error: staffError } = await context.supabase.from("hospital_staff").select("id").eq("hospital_id", hospitalId).eq("user_id", context.userId).eq("job_role", "doctor").eq("is_active", true).maybeSingle();
	if (staffError) throw new Error("Unable to confirm hospital access. Please retry.");
	if (!staff) throw new Error("An active doctor membership in this hospital is required.");
	const { data: provider, error: providerError } = await context.supabase.from("providers").select("id").eq("user_id", context.userId).maybeSingle();
	if (providerError) throw new Error("Unable to load your online consultation account.");
	if (!provider) return [];
	const { data: bookings, error } = await context.supabase.from("bookings").select(`id, reason, status, payment_status, scheduled_at, session_fee_kobo, patient_id, patient:patients(id, full_name, phone)`).eq("provider_id", provider.id).eq("consultation_mode", "online").eq("status", "scheduled").in("payment_status", SETTLED_BOOKING_PAYMENTS).order("scheduled_at", { ascending: true });
	if (error) throw new Error("Online consultations could not be loaded. Please retry.");
	if (!bookings || bookings.length === 0) return [];
	bookings.map((b) => b.patient_id).filter(Boolean);
	const { data: hospitalPatients } = await context.supabase.from("hospital_patients").select("id, full_name, phone, hmo_name, hmo_provider, payer_type, hmo_enrollee_id").eq("hospital_id", hospitalId).in("phone", bookings.map((b) => b.patient?.phone).filter(Boolean));
	const { data: hmoTariffs } = await context.supabase.from("hmo_tariffs").select("hmo").eq("hospital_id", hospitalId);
	const hmoCounts = {};
	(hmoTariffs || []).forEach((t) => {
		hmoCounts[t.hmo] = (hmoCounts[t.hmo] || 0) + 1;
	});
	const hpByPhone = {};
	(hospitalPatients || []).forEach((hp) => {
		if (hp.phone) hpByPhone[hp.phone] = hp;
	});
	return (bookings ?? []).flatMap((booking) => {
		const status = onlineConsultationStatus(booking.status, booking.payment_status);
		const hp = hpByPhone[booking.patient?.phone] || null;
		const patientHmo = hp?.hmo_name || hp?.hmo_provider || "PRIVATE";
		const isHmoPatient = patientHmo && patientHmo !== "none" && patientHmo.toLowerCase() !== "private";
		return status ? [{
			id: booking.id,
			hospitalId,
			status,
			patientName: booking.patient?.full_name ?? "Patient",
			patientId: booking.patient?.id,
			hospitalPatientId: hp?.id || null,
			patientHmo,
			hmoEnrolleeId: hp?.hmo_enrollee_id || null,
			payerType: hp?.payer_type || (isHmoPatient ? "hmo" : "private"),
			hmoCoveredServices: isHmoPatient ? hmoCounts[patientHmo] || 0 : 0,
			hmoStatus: isHmoPatient ? `${patientHmo} - ${hmoCounts[patientHmo] || 0} services COVERED (no price)` : "Private - All services available",
			isHmoCovered: true,
			symptoms: booking.reason,
			feeKobo: booking.session_fee_kobo,
			hospitalShareKobo: null,
			scheduledAt: booking.scheduled_at
		}] : [];
	});
});
var completeOnlineConsultation_createServerFn_handler = createServerRpc({
	id: "356db7803e1200b846a3fdc5ef0eaad002b8668d545776277fe98db090d84776",
	name: "completeOnlineConsultation",
	filename: "src/lib/hospital-online-consultations.functions.ts"
}, (opts) => completeOnlineConsultation.__executeServer(opts));
var completeOnlineConsultation = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => objectType({ bookingId: stringType().uuid() }).parse(input)).handler(completeOnlineConsultation_createServerFn_handler, async ({ data, context }) => {
	const { data: provider, error: providerError } = await context.supabase.from("providers").select("id").eq("user_id", context.userId).maybeSingle();
	if (providerError || !provider) throw new Error("Only the assigned doctor can complete this consultation.");
	const { data: booking, error } = await context.supabase.from("bookings").select("id, status, payment_status, scheduled_at").eq("id", data.bookingId).eq("provider_id", provider.id).eq("consultation_mode", "online").maybeSingle();
	if (error || !booking) throw new Error("Consultation not found or access denied.");
	if (booking.status === "completed") return { status: "completed" };
	if (!canCompletePaidConsultation(booking.status, booking.payment_status, booking.scheduled_at, Date.now())) throw new Error("Only a paid consultation that has started can be completed.");
	const { supabaseAdmin } = await import("./client.server-Dm7Nay1I.mjs");
	const { data: updated, error: updateError } = await supabaseAdmin.from("bookings").update({ status: "completed" }).eq("id", booking.id).eq("provider_id", provider.id).eq("status", booking.status).in("payment_status", SETTLED_BOOKING_PAYMENTS).select("id").maybeSingle();
	if (updateError || !updated) throw new Error("Consultation changed; reload before completing it.");
	return { status: "completed" };
});
var checkOnlinePatientHmoCoverage_createServerFn_handler = createServerRpc({
	id: "6d0af838860a1a2c7dc3f531145bfd4e4bc49b8ae78ccb525169c8d9db164d18",
	name: "checkOnlinePatientHmoCoverage",
	filename: "src/lib/hospital-online-consultations.functions.ts"
}, (opts) => checkOnlinePatientHmoCoverage.__executeServer(opts));
var checkOnlinePatientHmoCoverage = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => objectType({
	hospitalId: stringType().uuid(),
	bookingId: stringType().uuid(),
	serviceName: stringType().min(1)
}).parse(input)).handler(checkOnlinePatientHmoCoverage_createServerFn_handler, async ({ data, context }) => {
	const hospitalId = data.hospitalId || HARDCODED_HOSPITAL_ID;
	const { data: booking } = await context.supabase.from("bookings").select("patient:patients(phone), patient_id").eq("id", data.bookingId).maybeSingle();
	if (!booking) throw new Error("Booking not found");
	let patientHmo = "PRIVATE";
	try {
		const phone = booking.patient?.phone;
		if (phone) {
			const { data: hp } = await context.supabase.from("hospital_patients").select("hmo_name, hmo_provider").eq("hospital_id", hospitalId).eq("phone", phone).maybeSingle();
			patientHmo = hp?.hmo_name || hp?.hmo_provider || "PRIVATE";
		}
	} catch {}
	return await checkHmoCoverageServer(context.supabase, hospitalId, patientHmo, data.serviceName);
});
var raiseOnlineUnavailableService_createServerFn_handler = createServerRpc({
	id: "29eefabd7ecd3da2e368e8796cd986b2401d6891227f834940a7b1edd58b7e8c",
	name: "raiseOnlineUnavailableService",
	filename: "src/lib/hospital-online-consultations.functions.ts"
}, (opts) => raiseOnlineUnavailableService.__executeServer(opts));
var raiseOnlineUnavailableService = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => objectType({
	hospitalId: stringType().uuid(),
	bookingId: stringType().uuid(),
	serviceName: stringType().min(2),
	category: stringType().default("CONSULTATION"),
	reason: stringType().default("")
}).parse(input)).handler(raiseOnlineUnavailableService_createServerFn_handler, async ({ data, context }) => {
	const hospitalId = data.hospitalId || HARDCODED_HOSPITAL_ID;
	const { data: booking } = await context.supabase.from("bookings").select("patient:patients(id, full_name, phone)").eq("id", data.bookingId).maybeSingle();
	if (!booking) throw new Error("Booking not found");
	let patientHmo = "UNKNOWN";
	let hospitalPatientId = null;
	try {
		const phone = booking.patient?.phone;
		if (phone) {
			const { data: hp } = await context.supabase.from("hospital_patients").select("id, hmo_name, hmo_provider").eq("hospital_id", hospitalId).eq("phone", phone).maybeSingle();
			if (hp) {
				patientHmo = hp.hmo_name || hp.hmo_provider || "UNKNOWN";
				hospitalPatientId = hp.id;
			}
		}
	} catch {}
	const { data: inserted, error } = await context.supabase.from("hmo_unavailable_service_requests").insert({
		hospital_id: hospitalId,
		patient_id: hospitalPatientId,
		encounter_id: null,
		hmo_name: patientHmo,
		service_name: data.serviceName.trim(),
		category: data.category,
		reason: data.reason || `Online consultation: ${patientHmo} patient needs ${data.serviceName} but not in tariff`,
		status: "pending",
		requested_by: context.userId,
		requested_role: "doctor"
	}).select("id").single();
	if (error) console.error("Failed to insert unavailable request:", error);
	try {
		await context.supabase.from("hospital_notifications").insert({
			hospital_id: hospitalId,
			type: "hmo_unavailable_service",
			title: `Online - Unavailable: ${data.serviceName} for ${patientHmo}`,
			message: `Doctor flagged ${data.serviceName} (${data.category}) for ${patientHmo} online patient. Booking ${data.bookingId}. Reason: ${data.reason}`,
			metadata: {
				bookingId: data.bookingId,
				hmo: patientHmo,
				service: data.serviceName,
				request_id: inserted?.id
			}
		});
	} catch {}
	return {
		success: true,
		request_id: inserted?.id || "notified",
		hmo: patientHmo,
		service: data.serviceName,
		message: `Alert sent to HMO Desk: ${data.serviceName} flagged as unavailable for ${patientHmo}. HMO Desk will review and add tariff or request pre-auth.`
	};
});
//#endregion
export { checkOnlinePatientHmoCoverage_createServerFn_handler, completeOnlineConsultation_createServerFn_handler, getHospitalOnlineConsultations_createServerFn_handler, raiseOnlineUnavailableService_createServerFn_handler };
