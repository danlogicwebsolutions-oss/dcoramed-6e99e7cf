import { l as createServerFn } from "./createServerFn-DXkrivVP.mjs";
import { n as requireSupabaseAuth } from "./auth-middleware-0kJJPO4s.mjs";
import { a as numberType, c as stringType, o as objectType } from "../_libs/zod.mjs";
import { t as createServerRpc } from "./createServerRpc-B9Fjl2_y.mjs";
import { t as getPaystackSecret } from "./paystack-key-DR4J0mWp.mjs";
import { t as safeCallbackUrl } from "./callback-origin-CGI-MuNh.mjs";
import { t as validHospitalPayment } from "./payment-verification-DYqF8Mi2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/hospital-wallet.functions-BW99nSvN.js
async function assertHospitalAdmin(supabase, hospitalId, userId) {
	const { data: hospital } = await supabase.from("hospitals").select("id, name, email, owner_user_id").eq("id", hospitalId).maybeSingle();
	if (!hospital) throw new Error("Hospital not found.");
	if (hospital.owner_user_id === userId) return {
		name: hospital.name,
		email: hospital.email
	};
	const { data: staff } = await supabase.from("hospital_staff").select("id").eq("hospital_id", hospitalId).eq("user_id", userId).eq("job_role", "hospital_admin").eq("is_active", true).maybeSingle();
	if (!staff) throw new Error("Only a hospital administrator can manage the hospital wallet.");
	return {
		name: hospital.name,
		email: hospital.email
	};
}
async function assertHospitalStaff(supabase, hospitalId, userId) {
	const { data: hospital } = await supabase.from("hospitals").select("id, owner_user_id").eq("id", hospitalId).maybeSingle();
	if (!hospital) throw new Error("Hospital not found.");
	if (hospital.owner_user_id === userId) return;
	const { data: staff } = await supabase.from("hospital_staff").select("id").eq("hospital_id", hospitalId).eq("user_id", userId).eq("is_active", true).in("job_role", [
		"hospital_admin",
		"receptionist",
		"cashier",
		"billing_officer",
		"nhis_billing_officer"
	]).maybeSingle();
	if (!staff) throw new Error("You are not on this hospital's staff list.");
}
var getHospitalWallet_createServerFn_handler = createServerRpc({
	id: "e4608b7a63f6cf5e6551a295fbf2d1f5fe9e29f3e5bed05d8d0d52f76e7224be",
	name: "getHospitalWallet",
	filename: "src/lib/hospital-wallet.functions.ts"
}, (opts) => getHospitalWallet.__executeServer(opts));
var getHospitalWallet = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({ hospitalId: stringType().uuid() }).parse(data)).handler(getHospitalWallet_createServerFn_handler, async ({ data, context }) => {
	await assertHospitalAdmin(context.supabase, data.hospitalId, context.userId);
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { data: h } = await supabaseAdmin.from("hospitals").select("bank_name, bank_code, account_number, account_name, paystack_subaccount_code, payouts_ready").eq("id", data.hospitalId).maybeSingle();
	return {
		bankName: h?.bank_name ?? null,
		bankCode: h?.bank_code ?? null,
		accountNumber: h?.account_number ?? null,
		accountName: h?.account_name ?? null,
		ready: Boolean(h?.paystack_subaccount_code && h?.payouts_ready),
		subaccountCode: h?.paystack_subaccount_code ?? null
	};
});
var saveHospitalBankAccount_createServerFn_handler = createServerRpc({
	id: "d2d0de34bf7251867bbcb1f7b399281dbc269de40c2d836281423d2b634b164c",
	name: "saveHospitalBankAccount",
	filename: "src/lib/hospital-wallet.functions.ts"
}, (opts) => saveHospitalBankAccount.__executeServer(opts));
var saveHospitalBankAccount = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	hospitalId: stringType().uuid(),
	bank_code: stringType().trim().min(2).max(10),
	bank_name: stringType().trim().max(120).optional(),
	account_number: stringType().trim().regex(/^\d{10}$/u, "NUBAN must be exactly 10 digits")
}).parse(data)).handler(saveHospitalBankAccount_createServerFn_handler, async ({ data, context }) => {
	const secret = getPaystackSecret();
	if (!secret) throw new Error("Payments are not configured yet. Please contact support.");
	const hospital = await assertHospitalAdmin(context.supabase, data.hospitalId, context.userId);
	const { resolveNuban } = await import("./bank.server-Q4xeosQX.mjs");
	const resolved = await resolveNuban(secret, data.account_number, data.bank_code);
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { data: settings } = await supabaseAdmin.from("system_settings").select("platform_commission_percent").limit(1).maybeSingle();
	const percentageCharge = Math.max(0, Math.min(5, Number(settings?.platform_commission_percent ?? 5)));
	const res = await fetch("https://api.paystack.co/subaccount", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${secret}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			business_name: hospital.name,
			bank_code: data.bank_code,
			account_number: data.account_number,
			percentage_charge: percentageCharge,
			primary_contact_email: hospital.email ?? void 0
		})
	});
	const json = await res.json().catch(() => ({}));
	if (!res.ok || !json?.status || !json.data?.subaccount_code) throw new Error(json?.message || `Bank verification failed (${res.status})`);
	const { error } = await supabaseAdmin.from("hospitals").update({
		bank_code: data.bank_code,
		bank_name: data.bank_name ?? json.data.settlement_bank ?? null,
		account_number: data.account_number,
		account_name: resolved.accountName,
		paystack_subaccount_code: json.data.subaccount_code,
		payouts_ready: true
	}).eq("id", data.hospitalId);
	if (error) throw new Error("Bank verified, but we couldn't save it. Please try again.");
	return {
		accountName: resolved.accountName,
		bankName: json.data.settlement_bank ?? data.bank_name ?? null,
		hospitalSharePercent: 100 - percentageCharge
	};
});
var startHospitalInvoicePayment_createServerFn_handler = createServerRpc({
	id: "46ee5b9b739d35fa9a32655a9cf0026d0ce8c040c4352b955ac31f1095a0a5cd",
	name: "startHospitalInvoicePayment",
	filename: "src/lib/hospital-wallet.functions.ts"
}, (opts) => startHospitalInvoicePayment.__executeServer(opts));
var startHospitalInvoicePayment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	invoiceId: stringType().uuid(),
	email: stringType().email(),
	callbackUrl: stringType().url()
}).parse(data)).handler(startHospitalInvoicePayment_createServerFn_handler, async ({ data, context }) => {
	const secret = getPaystackSecret();
	if (!secret) throw new Error("Payments are not configured yet. Please contact support.");
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { data: invoice } = await supabaseAdmin.from("hospital_invoices").select("id, hospital_id, encounter_id, status, invoice_number, total_kobo, amount_paid_kobo").eq("id", data.invoiceId).maybeSingle();
	if (!invoice) throw new Error("Invoice not found.");
	if (invoice.status === "paid" || invoice.status === "cancelled") throw new Error("This invoice is not payable.");
	if (invoice.amount_paid_kobo > 0) throw new Error("Record the remaining part-payment at the billing desk.");
	await assertHospitalStaff(context.supabase, invoice.hospital_id, context.userId);
	const { data: items } = await supabaseAdmin.from("hospital_invoice_items").select("quantity, unit_price_kobo").eq("invoice_id", invoice.id).eq("hospital_id", invoice.hospital_id);
	const itemTotal = (items ?? []).reduce((sum, i) => sum + Number(i.quantity ?? 1) * Number(i.unit_price_kobo ?? 0), 0);
	const total = Number(invoice.total_kobo);
	if (items?.length && itemTotal !== total) throw new Error("Reconcile the invoice charges before taking payment.");
	if (total < 100) throw new Error("Add the charges to this invoice before taking payment.");
	const { data: hospital } = await supabaseAdmin.from("hospitals").select("name, paystack_subaccount_code, payouts_ready").eq("id", invoice.hospital_id).maybeSingle();
	if (!hospital?.paystack_subaccount_code || !hospital?.payouts_ready) throw new Error("This hospital has not added its bank account yet. Ask your administrator to set up the hospital wallet.");
	const reference = `DCH-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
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
	if (!res.ok || !json?.status || !json.data?.authorization_url) throw new Error(json?.message || `Could not start the payment (${res.status})`);
	const { error: saveError } = await supabaseAdmin.from("hospital_invoices").update({
		total_kobo: total,
		paystack_reference: reference,
		payer_email: data.email,
		payment_method: "online"
	}).eq("id", invoice.id).eq("hospital_id", invoice.hospital_id);
	if (saveError) throw new Error("Could not record payment reference. Please contact support before paying.");
	return {
		authorizationUrl: json.data.authorization_url,
		reference,
		totalKobo: total
	};
});
var confirmHospitalInvoicePayment_createServerFn_handler = createServerRpc({
	id: "2a18e2a54730af0a93b6c0be91ee6281fbdc30439bc2b91c2ffbc1aa9cf22220",
	name: "confirmHospitalInvoicePayment",
	filename: "src/lib/hospital-wallet.functions.ts"
}, (opts) => confirmHospitalInvoicePayment.__executeServer(opts));
var confirmHospitalInvoicePayment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({ reference: stringType().min(6).max(80) }).parse(data)).handler(confirmHospitalInvoicePayment_createServerFn_handler, async ({ data, context }) => {
	const secret = getPaystackSecret();
	if (!secret) throw new Error("Payments are not configured yet.");
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { data: invoice } = await supabaseAdmin.from("hospital_invoices").select("id, hospital_id, encounter_id, status, total_kobo").eq("paystack_reference", data.reference).maybeSingle();
	if (!invoice) throw new Error("We could not find that payment.");
	await assertHospitalStaff(context.supabase, invoice.hospital_id, context.userId);
	if (invoice.status === "paid") return { paid: true };
	const json = await (await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(data.reference)}`, { headers: { Authorization: `Bearer ${secret}` } })).json().catch(() => ({}));
	if (!json.status || json.data?.status !== "success") return { paid: false };
	if (!validHospitalPayment(json.data, data.reference, invoice.id, invoice.total_kobo)) throw new Error("This payment does not match the invoice.");
	const { error } = await supabaseAdmin.rpc("hms_settle_verified_invoice", {
		_invoice_id: invoice.id,
		_reference: data.reference,
		_amount_kobo: invoice.total_kobo,
		_method: json.data.channel ?? "online"
	});
	if (error) throw new Error("Payment verified but could not be recorded; contact support with your reference.");
	return { paid: true };
});
var initializeWalletTopup_createServerFn_handler = createServerRpc({
	id: "4185c3546ff15c8ddbbfd8087f12968a76c0a3466da6151759f280d6baad415c",
	name: "initializeWalletTopup",
	filename: "src/lib/hospital-wallet.functions.ts"
}, (opts) => initializeWalletTopup.__executeServer(opts));
var initializeWalletTopup = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	patientId: stringType().uuid(),
	hospitalId: stringType().uuid(),
	amountNaira: numberType().min(100).max(1e6),
	email: stringType().email(),
	callbackUrl: stringType().url()
}).parse(data)).handler(initializeWalletTopup_createServerFn_handler, async ({ data, context }) => {
	const secret = getPaystackSecret();
	if (!secret) throw new Error("Payments not configured.");
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	await assertHospitalStaff(context.supabase, data.hospitalId, context.userId);
	const { data: hp } = await supabaseAdmin.from("hospital_patients").select("id").eq("id", data.patientId).eq("hospital_id", data.hospitalId).maybeSingle();
	if (!hp) throw new Error("This patient is not registered at this hospital.");
	const { data: hospital } = await supabaseAdmin.from("hospitals").select("name, paystack_subaccount_code, payouts_ready").eq("id", data.hospitalId).maybeSingle();
	if (!hospital?.paystack_subaccount_code || !hospital?.payouts_ready) throw new Error("Hospital bank not set up. Admin must connect bank in hospital-admin page.");
	const amountKobo = Math.round(data.amountNaira * 100);
	const reference = `WALLET-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
	const res = await fetch("https://api.paystack.co/transaction/initialize", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${secret}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			email: data.email,
			amount: amountKobo,
			reference,
			callback_url: safeCallbackUrl(data.callbackUrl),
			subaccount: hospital.paystack_subaccount_code,
			bearer: "subaccount",
			metadata: {
				type: "wallet_topup",
				patient_id: data.patientId,
				hospital_id: data.hospitalId,
				hospital_name: hospital.name
			}
		})
	});
	const json = await res.json().catch(() => ({}));
	if (!res.ok || !json?.status || !json.data?.authorization_url) throw new Error(json?.message || "Could not start wallet funding");
	const { data: w } = await supabaseAdmin.from("wallets").select("balance").eq("patient_id", data.patientId).maybeSingle();
	const bal = Number(w?.balance ?? 0);
	const { error: pendingError } = await supabaseAdmin.from("wallet_transactions").insert({
		patient_id: data.patientId,
		amount: data.amountNaira,
		previous_balance: bal,
		new_balance: bal,
		type: "top_up_pending",
		payment_method: "paystack",
		description: `Wallet funding initiated - ${reference}`,
		paystack_reference: reference,
		status: "pending",
		hospital_id: data.hospitalId
	});
	if (pendingError) throw new Error("Could not record wallet funding; please retry before paying.");
	return {
		authorizationUrl: json.data.authorization_url,
		reference
	};
});
var getHospitalPatientWallet_createServerFn_handler = createServerRpc({
	id: "e596d4e6b94472176a4570057d569d78fefc9aaf15ebd1022048b210f3018d6d",
	name: "getHospitalPatientWallet",
	filename: "src/lib/hospital-wallet.functions.ts"
}, (opts) => getHospitalPatientWallet.__executeServer(opts));
var getHospitalPatientWallet = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({
	patientId: stringType().uuid(),
	hospitalId: stringType().uuid()
}).parse(data)).handler(getHospitalPatientWallet_createServerFn_handler, async ({ data, context }) => {
	await assertHospitalStaff(context.supabase, data.hospitalId, context.userId);
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { data: patient } = await supabaseAdmin.from("hospital_patients").select("id").eq("id", data.patientId).eq("hospital_id", data.hospitalId).maybeSingle();
	if (!patient) throw new Error("Patient not found in this hospital");
	const [wallet, pending] = await Promise.all([supabaseAdmin.from("wallets").select("balance").eq("patient_id", patient.id).maybeSingle(), supabaseAdmin.from("wallet_transactions").select("paystack_reference").eq("patient_id", patient.id).eq("hospital_id", data.hospitalId).eq("type", "top_up_pending").eq("status", "pending").order("created_at", { ascending: false }).limit(1).maybeSingle()]);
	if (wallet.error || pending.error) throw new Error("Could not load wallet");
	return {
		balance: Number(wallet.data?.balance ?? 0),
		pendingReference: pending.data?.paystack_reference ?? null
	};
});
var verifyWalletTopup_createServerFn_handler = createServerRpc({
	id: "cea8cf110cdcecfb33f8fbd213005727d8eb607a56fddae698e9427e3d597b09",
	name: "verifyWalletTopup",
	filename: "src/lib/hospital-wallet.functions.ts"
}, (opts) => verifyWalletTopup.__executeServer(opts));
var verifyWalletTopup = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => objectType({ reference: stringType() }).parse(data)).handler(verifyWalletTopup_createServerFn_handler, async ({ data, context }) => {
	const secret = getPaystackSecret();
	if (!secret) throw new Error("Payments not configured.");
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const json = await (await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(data.reference)}`, { headers: { Authorization: `Bearer ${secret}` } })).json().catch(() => ({}));
	if (!json?.status || json.data?.status !== "success") return {
		paid: false,
		message: "Payment not successful yet"
	};
	if (json.data.currency !== "NGN" || json.data.reference !== data.reference) throw new Error("Wallet payment verification mismatch");
	const { data: existing } = await supabaseAdmin.from("wallet_transactions").select("id, status, patient_id, hospital_id, amount").eq("paystack_reference", data.reference).maybeSingle();
	if (!existing || !existing.patient_id || !existing.hospital_id) throw new Error("We could not find that wallet funding.");
	await assertHospitalStaff(context.supabase, existing.hospital_id, context.userId);
	const { data: hp } = await supabaseAdmin.from("hospital_patients").select("id").eq("id", existing.patient_id).eq("hospital_id", existing.hospital_id).maybeSingle();
	if (!hp) throw new Error("This patient is not registered at this hospital.");
	if (existing.status === "completed") return {
		paid: true,
		already: true
	};
	const amountNaira = (json.data.amount ?? 0) / 100;
	if (Math.round(Number(existing.amount) * 100) !== json.data.amount) throw new Error("Amount mismatch");
	existing.patient_id;
	const { error } = await supabaseAdmin.rpc("hms_confirm_hospital_wallet_topup", {
		_reference: data.reference,
		_amount_kobo: Math.round(amountNaira * 100)
	});
	if (error) throw new Error(error.message);
	return {
		paid: true,
		amount: amountNaira
	};
});
var startHospitalOnlineBookingPayment_createServerFn_handler = createServerRpc({
	id: "66b0f5d5f2b44086648f9e75d218b72954ac410764b845073ef7aa620e9e4452",
	name: "startHospitalOnlineBookingPayment",
	filename: "src/lib/hospital-wallet.functions.ts"
}, (opts) => startHospitalOnlineBookingPayment.__executeServer(opts));
var startHospitalOnlineBookingPayment = createServerFn({ method: "POST" }).inputValidator((data) => objectType({
	bookingId: stringType().uuid(),
	email: stringType().email(),
	callbackUrl: stringType().url()
}).parse(data)).handler(startHospitalOnlineBookingPayment_createServerFn_handler, async ({ data }) => {
	const secret = getPaystackSecret();
	if (!secret) throw new Error("Payments are not configured yet. Please contact support.");
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { data: booking } = await supabaseAdmin.from("bookings").select("id, hospital_id, hospital_online_doctor_id, provider_id, doctor_user_id, session_fee_kobo, nurse_fee_kobo, payment_status, status").eq("id", data.bookingId).maybeSingle();
	if (!booking) throw new Error("Booking not found.");
	if (!booking.hospital_id || !booking.hospital_online_doctor_id) throw new Error("This is not a hospital online doctor booking.");
	if (booking.payment_status === "paid" || booking.status === "confirmed") throw new Error("This booking is already paid.");
	const totalKobo = Number(booking.session_fee_kobo ?? 0) + Number(booking.nurse_fee_kobo ?? 0);
	if (!(totalKobo >= 100)) throw new Error("This booking has no valid consultation fee.");
	const { data: hospital } = await supabaseAdmin.from("hospitals").select("name, paystack_subaccount_code, payouts_ready").eq("id", booking.hospital_id).maybeSingle();
	if (!hospital?.paystack_subaccount_code || !hospital?.payouts_ready) throw new Error("This hospital has not added its bank account yet. Ask the hospital administrator to set up the hospital wallet in Hospital Admin.");
	const reference = `HOSP-ONLINE-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
	const res = await fetch("https://api.paystack.co/transaction/initialize", {
		method: "POST",
		headers: {
			Authorization: `Bearer ${secret}`,
			"Content-Type": "application/json"
		},
		body: JSON.stringify({
			email: data.email,
			amount: totalKobo,
			reference,
			callback_url: safeCallbackUrl(data.callbackUrl),
			subaccount: hospital.paystack_subaccount_code,
			bearer: "subaccount",
			metadata: {
				type: "hospital_online_booking",
				booking_id: booking.id,
				hospital_id: booking.hospital_id,
				hospital_name: hospital.name
			}
		})
	});
	const json = await res.json().catch(() => ({}));
	if (!res.ok || !json?.status || !json.data?.authorization_url) throw new Error(json?.message || `Could not start the payment (${res.status})`);
	const { error: saveError } = await supabaseAdmin.from("bookings").update({
		paystack_reference: reference,
		payment_status: "pending",
		status: "pending_payment"
	}).eq("id", booking.id);
	if (saveError) throw new Error("Could not record payment reference. Please contact support before paying.");
	return {
		authorizationUrl: json.data.authorization_url,
		reference,
		totalKobo
	};
});
var confirmHospitalOnlineBookingPayment_createServerFn_handler = createServerRpc({
	id: "3ade9e7be54d443082ad95f38309f7c01cad3782fe75cfca48df0ae0a91e5e4f",
	name: "confirmHospitalOnlineBookingPayment",
	filename: "src/lib/hospital-wallet.functions.ts"
}, (opts) => confirmHospitalOnlineBookingPayment.__executeServer(opts));
var confirmHospitalOnlineBookingPayment = createServerFn({ method: "POST" }).inputValidator((data) => objectType({ reference: stringType().min(6).max(100) }).parse(data)).handler(confirmHospitalOnlineBookingPayment_createServerFn_handler, async ({ data }) => {
	const secret = getPaystackSecret();
	if (!secret) throw new Error("Payments are not configured yet.");
	const { supabaseAdmin } = await import("./client.server-CTRUXJy1.mjs");
	const { data: booking } = await supabaseAdmin.from("bookings").select("id, hospital_id, session_fee_kobo, nurse_fee_kobo, payment_status, status, consult_room").eq("paystack_reference", data.reference).maybeSingle();
	if (!booking) throw new Error("We could not find that payment.");
	const consultRoom = booking.consult_room ?? `dcoramed-${booking.id}`;
	if (booking.payment_status === "paid") return {
		paid: true,
		bookingId: booking.id,
		consultRoom
	};
	const json = await (await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(data.reference)}`, { headers: { Authorization: `Bearer ${secret}` } })).json().catch(() => ({}));
	if (!json.status || json.data?.status !== "success") return {
		paid: false,
		bookingId: booking.id,
		consultRoom
	};
	const totalKobo = Number(booking.session_fee_kobo ?? 0) + Number(booking.nurse_fee_kobo ?? 0);
	if (json.data.currency !== "NGN" || json.data.reference !== data.reference || json.data.amount !== totalKobo) throw new Error("This payment does not match the booking amount.");
	if (json.data.metadata?.booking_id && json.data.metadata.booking_id !== booking.id) throw new Error("This payment does not match the booking.");
	const { error } = await supabaseAdmin.from("bookings").update({
		payment_status: "paid",
		status: "confirmed",
		consult_room: consultRoom
	}).eq("id", booking.id);
	if (error) throw new Error("Payment verified but could not be recorded; contact support with your reference.");
	return {
		paid: true,
		bookingId: booking.id,
		consultRoom
	};
});
//#endregion
export { confirmHospitalInvoicePayment_createServerFn_handler, confirmHospitalOnlineBookingPayment_createServerFn_handler, getHospitalPatientWallet_createServerFn_handler, getHospitalWallet_createServerFn_handler, initializeWalletTopup_createServerFn_handler, saveHospitalBankAccount_createServerFn_handler, startHospitalInvoicePayment_createServerFn_handler, startHospitalOnlineBookingPayment_createServerFn_handler, verifyWalletTopup_createServerFn_handler };
