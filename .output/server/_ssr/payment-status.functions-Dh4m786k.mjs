import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { c as stringType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payment-status.functions-Dh4m786k.js
/**
* Read-only payment progress for one booking: who owns it, whether the
* provider still passes every checkout precondition, and where the Paystack
* transaction currently stands. Used by /payment-success to show the step trail
* and decide whether a retry is safe.
*
* PUBLIC READ — works for all 3 payer types:
* - hospital-patient: logged in, owns booking
* - public-visitor: no login, proves with Paystack reference
* - hospital-visit: no login / walk-in, proves with Paystack reference
*
* Retry stays protected: only the logged-in patient can retry.
*/
var getBookingPaymentStatus_createServerFn_handler = createServerRpc({
	id: "48d38b711d05296a223df772c5d4fbda2efe7b1d2a3304756fe5007c7f1a0ddc",
	name: "getBookingPaymentStatus",
	filename: "src/lib/payment-status.functions.ts"
}, (opts) => getBookingPaymentStatus.__executeServer(opts));
var getBookingPaymentStatus = createServerFn({ method: "POST" }).inputValidator((d) => objectType({
	bookingId: stringType().uuid().optional(),
	reference: stringType().min(3).optional()
}).refine((v) => Boolean(v.bookingId || v.reference), { message: "bookingId or reference is required" }).parse(d)).handler(getBookingPaymentStatus_createServerFn_handler, async ({ data }) => {
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { evaluateCheckoutReadiness, readinessBlocker } = await import("./checkout-preflight-BE-RG6p1.mjs");
	let currentUserId = null;
	try {
		const { getSupabaseServerSession } = await import("./auth-middleware-0kJJPO4s.mjs").then((n) => n.t).then((n) => n.t);
		const session = await getSupabaseServerSession?.();
		currentUserId = session?.user?.id ?? session?.userId ?? null;
	} catch {
		currentUserId = null;
	}
	if (!currentUserId) try {
		const { getServerSupabaseUser } = await import("./client.server-CTRUXJy1.mjs");
		currentUserId = (await getServerSupabaseUser?.())?.id ?? null;
	} catch {
		currentUserId = null;
	}
	let bk = null;
	if (data.bookingId) {
		const { data: found } = await supabaseAdmin.from("bookings").select("id, patient_id, provider_id, status, payment_status, paystack_reference, session_fee_kobo, scheduled_at, created_at").eq("id", data.bookingId).maybeSingle();
		bk = found;
	} else if (data.reference) {
		const { data: found } = await supabaseAdmin.from("bookings").select("id, patient_id, provider_id, status, payment_status, paystack_reference, session_fee_kobo, scheduled_at, created_at").eq("paystack_reference", data.reference).maybeSingle();
		if (!found) {
			const { data: attempt } = await supabaseAdmin.from("payment_attempts").select("booking_id").eq("reference", data.reference).maybeSingle();
			if (attempt?.booking_id) {
				const { data: found2 } = await supabaseAdmin.from("bookings").select("id, patient_id, provider_id, status, payment_status, paystack_reference, session_fee_kobo, scheduled_at, created_at").eq("id", attempt.booking_id).maybeSingle();
				bk = found2;
			}
		} else bk = found;
	}
	if (!bk) throw new Error("Booking not found");
	const [{ data: pat }, { data: prov }] = await Promise.all([bk.patient_id ? supabaseAdmin.from("patients").select("user_id, email").eq("id", bk.patient_id).maybeSingle() : Promise.resolve({ data: null }), supabaseAdmin.from("providers").select("id, full_name, user_id, is_active, verification_status, consultation_fee_kobo, paystack_subaccount_code").eq("id", bk.provider_id).maybeSingle()]);
	if (!prov) throw new Error("Provider not found");
	const isPatient = Boolean(currentUserId && pat?.user_id && pat.user_id === currentUserId);
	const isProvider = Boolean(currentUserId && prov?.user_id && prov.user_id === currentUserId);
	const hasValidReference = Boolean(data.reference && bk.paystack_reference && data.reference === bk.paystack_reference);
	const isGuestBooking = !pat?.user_id;
	if (!(isPatient || isProvider || hasValidReference || isGuestBooking && Boolean(data.reference))) throw new Error("Forbidden — login as the patient, or open this page from your Paystack payment link with the reference.");
	const { count: availCount } = await supabaseAdmin.from("provider_availability").select("id", {
		count: "exact",
		head: true
	}).eq("provider_id", bk.provider_id).eq("active", true);
	const checks = evaluateCheckoutReadiness(prov, availCount ?? 0);
	const blocker = readinessBlocker(checks);
	const { data: attempts } = await supabaseAdmin.from("payment_attempts").select("id, reference, status, failure_reason, amount_kobo, created_at").eq("booking_id", bk.id).order("created_at", { ascending: false }).limit(10);
	const paid = ["paid", "successful"].includes(String(bk.payment_status ?? "").toLowerCase());
	return {
		booking: {
			id: bk.id,
			status: bk.status,
			paymentStatus: bk.payment_status,
			reference: bk.paystack_reference,
			feeKobo: bk.session_fee_kobo,
			scheduledAt: bk.scheduled_at
		},
		provider: {
			id: prov.id,
			fullName: prov.full_name
		},
		patientEmail: pat?.email ?? null,
		isPatient,
		isGuest: isGuestBooking,
		checks,
		blocker: blocker ? {
			key: blocker.key,
			label: blocker.label,
			detail: blocker.detail
		} : null,
		paid,
		canRetry: isPatient && !paid && !blocker,
		attempts: attempts ?? []
	};
});
//#endregion
export { getBookingPaymentStatus_createServerFn_handler };
