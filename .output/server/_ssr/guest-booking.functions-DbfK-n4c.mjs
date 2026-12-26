import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { a as numberType, c as stringType, i as literalType, o as objectType, r as enumType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
import { n as safeOrigin } from "./callback-origin-CGI-MuNh.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/guest-booking.functions-DbfK-n4c.js
/**
* Public (no account required) booking flow for the marketing site.
*
* Everything money-related is re-derived on the server: the visitor only
* supplies who they are, who they want to see and when.
*/
var listBookableProviders_createServerFn_handler = createServerRpc({
	id: "34ee746ab7f78231038586c0c7116e956fe260dde85a715fceb2ae8e6cc2162b",
	name: "listBookableProviders",
	filename: "src/lib/guest-booking.functions.ts"
}, (opts) => listBookableProviders.__executeServer(opts));
var listBookableProviders = createServerFn({ method: "GET" }).handler(listBookableProviders_createServerFn_handler, async () => {
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { data, error } = await supabaseAdmin.rpc("list_provider_directory");
	if (error) throw new Error(error.message);
	const rows = data ?? [];
	const ids = rows.map((r) => r.id);
	const hospMap = /* @__PURE__ */ new Map();
	if (ids.length > 0) {
		const { data: staff } = await supabaseAdmin.from("hospital_staff").select("user_id, hospital_id").in("user_id", ids).eq("is_active", true);
		for (const s of staff ?? []) if (s?.user_id && s?.hospital_id) hospMap.set(s.user_id, s.hospital_id);
	}
	return rows.map((r) => ({
		id: r.id,
		fullName: r.full_name ?? "D-Coramed provider",
		specialty: r.specialty ?? "",
		accountRole: r.account_role ?? (r.provider_type === "hospital_facility" ? "hospital_admin" : "doctor"),
		providerType: r.provider_type ?? "",
		feeKobo: r.consultation_fee_kobo ?? 0,
		bookable: r.availability_set !== false,
		photoUrl: null,
		hospitalId: hospMap.get(r.id) ?? null
	}));
});
var listBookableNurses_createServerFn_handler = createServerRpc({
	id: "3370aa1ac78406f4e55b17b351c98ca9c8539e581715c88eaf129c3ca1e73724",
	name: "listBookableNurses",
	filename: "src/lib/guest-booking.functions.ts"
}, (opts) => listBookableNurses.__executeServer(opts));
var listBookableNurses = createServerFn({ method: "GET" }).handler(listBookableNurses_createServerFn_handler, async () => {
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { data, error } = await supabaseAdmin.rpc("list_nurse_directory");
	if (error) throw new Error(error.message);
	return (data ?? []).map((r) => ({
		id: r.id,
		fullName: r.full_name ?? "Nurse",
		specialty: r.specialty ?? "Registered Nurse",
		feeKobo: r.consultation_fee_kobo ?? 5e5
	}));
});
var getProviderDaySlots_createServerFn_handler = createServerRpc({
	id: "195b2d4b08274bfb01b563abce9210c8673ef3d9324f9da652e63a2733bfa29f",
	name: "getProviderDaySlots",
	filename: "src/lib/guest-booking.functions.ts"
}, (opts) => getProviderDaySlots.__executeServer(opts));
var getProviderDaySlots = createServerFn({ method: "POST" }).inputValidator((d) => objectType({
	providerId: stringType().uuid(),
	date: stringType().regex(/^\d{4}-\d{2}-\d{2}$/u)
}).parse(d)).handler(getProviderDaySlots_createServerFn_handler, async ({ data }) => {
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const day = Date.parse(`${data.date}T00:00:00Z`);
	const today = Date.now() - 864e5;
	if (Number.isNaN(day) || day < today || day > today + 90 * 864e5) return {
		availability: [],
		taken: []
	};
	const { data: prov } = await supabaseAdmin.from("providers").select("verification_status, is_active").eq("id", data.providerId).maybeSingle();
	if (!prov || prov.verification_status !== "verified" || prov.is_active === false) return {
		availability: [],
		taken: []
	};
	const [{ data: av }, { data: bk }] = await Promise.all([supabaseAdmin.from("provider_availability").select("day_of_week, start_time, end_time, slot_minutes").eq("provider_id", data.providerId).eq("active", true), supabaseAdmin.from("bookings").select("scheduled_at").eq("provider_id", data.providerId).gte("scheduled_at", `${data.date}T00:00:00Z`).lte("scheduled_at", `${data.date}T23:59:59Z`)]);
	return {
		availability: av ?? [],
		taken: (bk ?? []).map((b) => b.scheduled_at)
	};
});
var quotePublicBooking_createServerFn_handler = createServerRpc({
	id: "1b6736eb283bc1bbfc3a6d09816055ac04d24103ee3592843dcb7a933dcd65c9",
	name: "quotePublicBooking",
	filename: "src/lib/guest-booking.functions.ts"
}, (opts) => quotePublicBooking.__executeServer(opts));
var quotePublicBooking = createServerFn({ method: "POST" }).inputValidator((d) => objectType({
	providerId: stringType().uuid(),
	nurseProviderId: stringType().uuid().nullish()
}).parse(d)).handler(quotePublicBooking_createServerFn_handler, async ({ data }) => {
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { quoteBookingFee } = await import("./booking-fee.server-CCGhqZqZ.mjs");
	const q = await quoteBookingFee(supabaseAdmin, data.providerId, data.nurseProviderId ?? null);
	return {
		providerName: q.providerName,
		feeKobo: q.feeKobo,
		nurseName: q.nurseName,
		nurseFeeKobo: q.nurseFeeKobo,
		totalKobo: q.totalKobo,
		totalNgn: q.totalNgn
	};
});
var guestSchema = objectType({
	providerId: stringType().uuid(),
	nurseProviderId: stringType().uuid().nullish(),
	fullName: stringType().trim().min(2).max(120),
	email: stringType().trim().email(),
	phone: stringType().trim().min(7).max(30),
	reason: stringType().trim().max(500).optional(),
	consultationMode: enumType(["online", "physical"]).optional(),
	scheduledAt: stringType().datetime(),
	durationMinutes: numberType().int().min(5).max(180).default(30),
	consent: literalType(true),
	callbackOrigin: stringType().url()
});
/**
* Creates a guest patient record (or reuses an unclaimed one with the same
* email), books the slot and returns a Paystack checkout URL.
*/
var createGuestBooking_createServerFn_handler = createServerRpc({
	id: "7cc084ae586e1e25f811557aa7fe90873d7ba924e7dbd949ee3c330766fadf5c",
	name: "createGuestBooking",
	filename: "src/lib/guest-booking.functions.ts"
}, (opts) => createGuestBooking.__executeServer(opts));
var createGuestBooking = createServerFn({ method: "POST" }).inputValidator((d) => guestSchema.parse(d)).handler(createGuestBooking_createServerFn_handler, async ({ data }) => {
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const email = data.email.toLowerCase();
	const { data: clash } = await supabaseAdmin.from("bookings").select("id").eq("provider_id", data.providerId).eq("scheduled_at", data.scheduledAt).maybeSingle();
	if (clash) throw new Error("That time has just been taken. Please pick another slot.");
	const { quoteBookingFee } = await import("./booking-fee.server-CCGhqZqZ.mjs");
	const quote = await quoteBookingFee(supabaseAdmin, data.providerId, data.nurseProviderId ?? null);
	const { data: prov } = await supabaseAdmin.from("providers").select("verification_status, is_active").eq("id", data.providerId).maybeSingle();
	if (!prov || prov.verification_status !== "verified" || prov.is_active === false) throw new Error("This provider is not accepting bookings.");
	if (Date.parse(data.scheduledAt) < Date.now()) throw new Error("Please pick a future time.");
	let patientId;
	const { data: existing } = await supabaseAdmin.from("patients").select("id").eq("email", email).maybeSingle();
	if (existing) throw new Error("This email already has a D-Coramed patient record. Please sign in to book.");
	else {
		const { data: created, error } = await supabaseAdmin.from("patients").insert({
			email,
			full_name: data.fullName,
			phone: data.phone
		}).select("id").single();
		if (error) throw new Error(error.message);
		patientId = created.id;
	}
	const { data: booking, error: bErr } = await supabaseAdmin.from("bookings").insert({
		patient_id: patientId,
		provider_id: data.providerId,
		nurse_provider_id: data.nurseProviderId ?? null,
		session_fee_kobo: quote.feeKobo,
		platform_commission_kobo: quote.platformCommissionKobo,
		provider_share_kobo: quote.providerShareKobo,
		nurse_fee_kobo: quote.nurseFeeKobo,
		payment_status: "pending",
		consent_agreed: true,
		scheduled_at: data.scheduledAt,
		duration_minutes: data.durationMinutes,
		reason: data.reason || null,
		consultation_mode: data.consultationMode ?? "online",
		status: "pending_payment"
	}).select("id").single();
	if (bErr || !booking) throw new Error(bErr?.message ?? "Booking could not be created");
	const { initBookingTransaction } = await import("./paystack-init.server-AjDlRMT7.mjs");
	const { authorizationUrl } = await initBookingTransaction({
		bookingId: booking.id,
		email,
		callbackUrl: `${safeOrigin(data.callbackOrigin)}/payment-success?booking=${booking.id}`
	});
	return {
		bookingId: booking.id,
		authorizationUrl,
		totalNgn: quote.totalNgn
	};
});
//#endregion
export { createGuestBooking_createServerFn_handler, getProviderDaySlots_createServerFn_handler, listBookableNurses_createServerFn_handler, listBookableProviders_createServerFn_handler, quotePublicBooking_createServerFn_handler };
