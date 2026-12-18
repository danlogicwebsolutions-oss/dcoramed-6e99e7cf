import { safeCallbackUrl } from "@/lib/callback-origin";
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { getPaystackSecret } from "@/lib/paystack-key";
import { validHospitalPayment } from "@/lib/payment-verification";

async function assertHospitalAdmin(supabase: { from: (t: string) => any }, hospitalId: string, userId: string): Promise<{ name: string; email: string | null }> {
  const { data: hospital } = await supabase.from("hospitals").select("id, name, email, owner_user_id").eq("id", hospitalId).maybeSingle();
  if (!hospital) throw new Error("Hospital not found.");
  if (hospital.owner_user_id === userId) return { name: hospital.name, email: hospital.email };
  const { data: staff } = await supabase.from("hospital_staff").select("id").eq("hospital_id", hospitalId).eq("user_id", userId).eq("job_role", "hospital_admin").eq("is_active", true).maybeSingle();
  if (!staff) throw new Error("Only a hospital administrator can manage the hospital wallet.");
  return { name: hospital.name, email: hospital.email };
}
async function assertHospitalStaff(supabase: { from: (t: string) => any }, hospitalId: string, userId: string): Promise<void> {
  const { data: hospital } = await supabase.from("hospitals").select("id, owner_user_id").eq("id", hospitalId).maybeSingle();
  if (!hospital) throw new Error("Hospital not found.");
  if (hospital.owner_user_id === userId) return;
  const { data: staff } = await supabase.from("hospital_staff").select("id").eq("hospital_id", hospitalId).eq("user_id", userId).eq("is_active", true).in("job_role", ["hospital_admin", "receptionist", "cashier", "billing_officer", "nhis_billing_officer"]).maybeSingle();
  if (!staff) throw new Error("You are not on this hospital's staff list.");
}
export const getHospitalWallet = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => z.object({ hospitalId: z.string().uuid() }).parse(data)).handler(async ({ data, context }) => {
  await assertHospitalAdmin(context.supabase as never, data.hospitalId, context.userId);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: h } = await supabaseAdmin.from("hospitals").select("bank_name, bank_code, account_number, account_name, paystack_subaccount_code, payouts_ready").eq("id", data.hospitalId).maybeSingle();
  return { bankName: h?.bank_name?? null, bankCode: h?.bank_code?? null, accountNumber: h?.account_number?? null, accountName: h?.account_name?? null, ready: Boolean(h?.paystack_subaccount_code && h?.payouts_ready), subaccountCode: h?.paystack_subaccount_code?? null, };
});
export const saveHospitalBankAccount = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => z.object({ hospitalId: z.string().uuid(), bank_code: z.string().trim().min(2).max(10), bank_name: z.string().trim().max(120).optional(), account_number: z.string().trim().regex(/^\d{10}$/u, "NUBAN must be exactly 10 digits"), }).parse(data)).handler(async ({ data, context }) => {
  const secret = getPaystackSecret(); if (!secret) throw new Error("Payments are not configured yet. Please contact support.");
  const hospital = await assertHospitalAdmin(context.supabase as never, data.hospitalId, context.userId);
  const { resolveNuban } = await import("@/lib/bank.server"); const resolved = await resolveNuban(secret, data.account_number, data.bank_code);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: settings } = await supabaseAdmin.from("system_settings").select("platform_commission_percent").limit(1).maybeSingle();
  const percentageCharge = Math.max(0, Math.min(5, Number(settings?.platform_commission_percent?? 5)));
  const res = await fetch("https://api.paystack.co/subaccount", { method: "POST", headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" }, body: JSON.stringify({ business_name: hospital.name, bank_code: data.bank_code, account_number: data.account_number, percentage_charge: percentageCharge, primary_contact_email: hospital.email?? undefined, }), });
  const json = (await res.json().catch(() => ({}))) as { status?: boolean; message?: string; data?: { subaccount_code?: string; settlement_bank?: string }; };
  if (!res.ok ||!json?.status ||!json.data?.subaccount_code) throw new Error(json?.message || `Bank verification failed (${res.status})`);
  const { error } = await supabaseAdmin.from("hospitals").update({ bank_code: data.bank_code, bank_name: data.bank_name?? json.data.settlement_bank?? null, account_number: data.account_number, account_name: resolved.accountName, paystack_subaccount_code: json.data.subaccount_code, payouts_ready: true, }).eq("id", data.hospitalId);
  if (error) throw new Error("Bank verified, but we couldn't save it. Please try again.");
  return { accountName: resolved.accountName, bankName: json.data.settlement_bank?? data.bank_name?? null, hospitalSharePercent: 100 - percentageCharge, };
});
export const startHospitalInvoicePayment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => z.object({ invoiceId: z.string().uuid(), email: z.string().email(), callbackUrl: z.string().url(), }).parse(data)).handler(async ({ data, context }) => {
  const secret = getPaystackSecret(); if (!secret) throw new Error("Payments are not configured yet. Please contact support.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: invoice } = await supabaseAdmin.from("hospital_invoices").select("id, hospital_id, encounter_id, status, invoice_number, total_kobo, amount_paid_kobo").eq("id", data.invoiceId).maybeSingle();
  if (!invoice) throw new Error("Invoice not found."); if (invoice.status === "paid" || invoice.status === "cancelled") throw new Error("This invoice is not payable.");
  if (invoice.amount_paid_kobo > 0) throw new Error("Record the remaining part-payment at the billing desk.");
  await assertHospitalStaff(context.supabase as never, invoice.hospital_id, context.userId);
  const { data: items } = await supabaseAdmin.from("hospital_invoice_items").select("quantity, unit_price_kobo").eq("invoice_id", invoice.id).eq("hospital_id", invoice.hospital_id);
  const itemTotal = (items?? []).reduce((sum, i) => sum + Number(i.quantity?? 1) * Number(i.unit_price_kobo?? 0), 0);
  const total = Number(invoice.total_kobo);
  if (items?.length && itemTotal !== total) throw new Error("Reconcile the invoice charges before taking payment.");
  if (total < 100) throw new Error("Add the charges to this invoice before taking payment.");
  const { data: hospital } = await supabaseAdmin.from("hospitals").select("name, paystack_subaccount_code, payouts_ready").eq("id", invoice.hospital_id).maybeSingle();
  if (!hospital?.paystack_subaccount_code ||!hospital?.payouts_ready) throw new Error("This hospital has not added its bank account yet. Ask your administrator to set up the hospital wallet.");
  const reference = `DCH-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const res = await fetch("https://api.paystack.co/transaction/initialize", { method: "POST", headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" }, body: JSON.stringify({ email: data.email, amount: total, reference, callback_url: safeCallbackUrl(data.callbackUrl), subaccount: hospital.paystack_subaccount_code, bearer: "subaccount", metadata: { hospital_invoice_id: invoice.id, hospital_name: hospital.name }, }), });
  const json = (await res.json().catch(() => ({}))) as { status?: boolean; message?: string; data?: { authorization_url?: string }; };
  if (!res.ok ||!json?.status ||!json.data?.authorization_url) throw new Error(json?.message || `Could not start the payment (${res.status})`);
  const { error: saveError } = await supabaseAdmin.from("hospital_invoices").update({ total_kobo: total, paystack_reference: reference, payer_email: data.email, payment_method: "online" }).eq("id", invoice.id).eq("hospital_id", invoice.hospital_id);
  if (saveError) throw new Error("Could not record payment reference. Please contact support before paying.");
  return { authorizationUrl: json.data.authorization_url, reference, totalKobo: total };
});
export const confirmHospitalInvoicePayment = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => z.object({ reference: z.string().min(6).max(80) }).parse(data)).handler(async ({ data, context }) => {
  const secret = getPaystackSecret(); if (!secret) throw new Error("Payments are not configured yet.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: invoice } = await supabaseAdmin.from("hospital_invoices").select("id, hospital_id, encounter_id, status, total_kobo").eq("paystack_reference", data.reference).maybeSingle();
  if (!invoice) throw new Error("We could not find that payment.");
  await assertHospitalStaff(context.supabase as never, invoice.hospital_id, context.userId);
  if (invoice.status === "paid") return { paid: true };
  const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(data.reference)}`, { headers: { Authorization: `Bearer ${secret}` } });
  const json = (await res.json().catch(() => ({}))) as { status?: boolean; data?: { reference?: string; status?: string; amount?: number; channel?: string; paid_at?: string; currency?: string; metadata?: { hospital_invoice_id?: string } } };
  if (!json.status || json.data?.status!=="success") return { paid: false };
  if (!validHospitalPayment(json.data, data.reference, invoice.id, invoice.total_kobo)) throw new Error("This payment does not match the invoice.");
  const { error } = await supabaseAdmin.rpc("hms_settle_verified_invoice", { _invoice_id: invoice.id, _reference: data.reference, _amount_kobo: invoice.total_kobo, _method: json.data.channel ?? "online" });
  if (error) throw new Error("Payment verified but could not be recorded; contact support with your reference.");
  return { paid: true };
});
export const initializeWalletTopup = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => z.object({ patientId: z.string().uuid(), hospitalId: z.string().uuid(), amountNaira: z.number().min(100).max(1000000), email: z.string().email(), callbackUrl: z.string().url(), }).parse(data)).handler(async ({ data, context }) => {
  const secret = getPaystackSecret(); if (!secret) throw new Error("Payments not configured.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  await assertHospitalStaff(context.supabase as never, data.hospitalId, context.userId);
  const { data: hp } = await supabaseAdmin.from("hospital_patients").select("id").eq("id", data.patientId).eq("hospital_id", data.hospitalId).maybeSingle();
  if (!hp) throw new Error("This patient is not registered at this hospital.");
  const { data: hospital } = await supabaseAdmin.from("hospitals").select("name, paystack_subaccount_code, payouts_ready").eq("id", data.hospitalId).maybeSingle();
  if (!hospital?.paystack_subaccount_code ||!hospital?.payouts_ready) throw new Error("Hospital bank not set up. Admin must connect bank in hospital-admin page.");
  const amountKobo = Math.round(data.amountNaira * 100); const reference = `WALLET-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
  const res = await fetch("https://api.paystack.co/transaction/initialize", { method: "POST", headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" }, body: JSON.stringify({ email: data.email, amount: amountKobo, reference, callback_url: safeCallbackUrl(data.callbackUrl), subaccount: hospital.paystack_subaccount_code, bearer: "subaccount", metadata: { type: "wallet_topup", patient_id: data.patientId, hospital_id: data.hospitalId, hospital_name: hospital.name }, }), });
  const json = (await res.json().catch(() => ({}))) as { status?: boolean; message?: string; data?: { authorization_url?: string } };
  if (!res.ok ||!json?.status ||!json.data?.authorization_url) throw new Error(json?.message || "Could not start wallet funding");
  const { data: w } = await supabaseAdmin.from("wallets").select("balance").eq("patient_id", data.patientId).maybeSingle();
  const bal = Number((w as { balance?: number } | null)?.balance ?? 0);
  const { error: pendingError } = await supabaseAdmin.from("wallet_transactions").insert({ patient_id: data.patientId, amount: data.amountNaira, previous_balance: bal, new_balance: bal, type: "top_up_pending", payment_method: "paystack", description: `Wallet funding initiated - ${reference}`, paystack_reference: reference, status: "pending", hospital_id: data.hospitalId });
  if (pendingError) throw new Error("Could not record wallet funding; please retry before paying.");
  return { authorizationUrl: json.data.authorization_url, reference };
});
export const getHospitalPatientWallet = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => z.object({ patientId: z.string().uuid(), hospitalId: z.string().uuid() }).parse(data)).handler(async ({ data, context }) => {
  await assertHospitalStaff(context.supabase as never, data.hospitalId, context.userId);
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: patient } = await supabaseAdmin.from("hospital_patients").select("id").eq("id", data.patientId).eq("hospital_id", data.hospitalId).maybeSingle();
  if (!patient) throw new Error("Patient not found in this hospital");
  const [wallet, pending] = await Promise.all([
    supabaseAdmin.from("wallets").select("balance").eq("patient_id", patient.id).maybeSingle(),
    supabaseAdmin.from("wallet_transactions").select("paystack_reference").eq("patient_id", patient.id).eq("hospital_id", data.hospitalId).eq("type", "top_up_pending").eq("status", "pending").order("created_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  if (wallet.error || pending.error) throw new Error("Could not load wallet");
  return { balance: Number(wallet.data?.balance ?? 0), pendingReference: pending.data?.paystack_reference ?? null };
});
export const verifyWalletTopup = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((data) => z.object({ reference: z.string() }).parse(data)).handler(async ({ data, context }) => {
  const secret = getPaystackSecret(); if (!secret) throw new Error("Payments not configured.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(data.reference)}`, { headers: { Authorization: `Bearer ${secret}` } });
  const json = (await res.json().catch(() => ({}))) as { status?: boolean; data?: { reference?: string; currency?: string; status?: string; amount?: number; metadata?: any } };
  if (!json?.status || json.data?.status!== "success") return { paid: false, message: "Payment not successful yet" };
  if (json.data.currency !== "NGN" || json.data.reference !== data.reference) throw new Error("Wallet payment verification mismatch");
  // Trust only the server-recorded pending transaction, never Paystack metadata.
  const { data: existing } = await supabaseAdmin.from("wallet_transactions").select("id, status, patient_id, hospital_id, amount").eq("paystack_reference", data.reference).maybeSingle();
  if (!existing || !existing.patient_id || !existing.hospital_id) throw new Error("We could not find that wallet funding.");
  await assertHospitalStaff(context.supabase as never, existing.hospital_id, context.userId);
  const { data: hp } = await supabaseAdmin.from("hospital_patients").select("id").eq("id", existing.patient_id).eq("hospital_id", existing.hospital_id).maybeSingle();
  if (!hp) throw new Error("This patient is not registered at this hospital.");
  if (existing.status === "completed") return { paid: true, already: true };
  const amountNaira = (json.data.amount ?? 0) / 100;
  if (Math.round(Number(existing.amount) * 100) !== json.data.amount) throw new Error("Amount mismatch");
  const patientId = existing.patient_id;
  const { error } = await supabaseAdmin.rpc("hms_confirm_hospital_wallet_topup", { _reference: data.reference, _amount_kobo: Math.round(amountNaira * 100) });
  if (error) throw new Error(error.message);
  return { paid: true, amount: amountNaira };
});

// ── Hospital online doctor booking payment ─────────────────────────────
// Patient pays the hospital (Paystack subaccount). On confirm, booking is
// marked paid/confirmed and the SQL trigger puts patient in doctor queue.
export const startHospitalOnlineBookingPayment = createServerFn({ method: "POST" })
  // FIX 2026-12-18: no auth middleware - guest patients book online doctors.
  // Amount/hospital come from the booking row in DB, Paystack is verified server-side.
  .inputValidator((data) => z.object({ bookingId: z.string().uuid(), email: z.string().email(), callbackUrl: z.string().url() }).parse(data))
  .handler(async ({ data }) => {
    const secret = getPaystackSecret(); if (!secret) throw new Error("Payments are not configured yet. Please contact support.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: booking } = await supabaseAdmin.from("bookings")
      .select("id, hospital_id, hospital_online_doctor_id, provider_id, doctor_user_id, session_fee_kobo, nurse_fee_kobo, payment_status, status")
      .eq("id", data.bookingId).maybeSingle();
    if (!booking) throw new Error("Booking not found.");
    if (!booking.hospital_id || !booking.hospital_online_doctor_id) throw new Error("This is not a hospital online doctor booking.");
    if (booking.payment_status === "paid" || booking.status === "confirmed") throw new Error("This booking is already paid.");
    const totalKobo = Number(booking.session_fee_kobo ?? 0) + Number(booking.nurse_fee_kobo ?? 0);
    if (!(totalKobo >= 100)) throw new Error("This booking has no valid consultation fee.");
    const { data: hospital } = await supabaseAdmin.from("hospitals")
      .select("name, paystack_subaccount_code, payouts_ready").eq("id", booking.hospital_id).maybeSingle();
    if (!hospital?.paystack_subaccount_code || !hospital?.payouts_ready) {
      throw new Error("This hospital has not added its bank account yet. Ask the hospital administrator to set up the hospital wallet in Hospital Admin.");
    }
    const reference = `HOSP-ONLINE-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: data.email, amount: totalKobo, reference,
        callback_url: safeCallbackUrl(data.callbackUrl),
        subaccount: hospital.paystack_subaccount_code, bearer: "subaccount",
        metadata: { type: "hospital_online_booking", booking_id: booking.id, hospital_id: booking.hospital_id, hospital_name: hospital.name },
      }),
    });
    const json = (await res.json().catch(() => ({}))) as { status?: boolean; message?: string; data?: { authorization_url?: string } };
    if (!res.ok || !json?.status || !json.data?.authorization_url) throw new Error(json?.message || `Could not start the payment (${res.status})`);
    const { error: saveError } = await supabaseAdmin.from("bookings")
      .update({ paystack_reference: reference, payment_status: "pending", status: "pending_payment" })
      .eq("id", booking.id);
    if (saveError) throw new Error("Could not record payment reference. Please contact support before paying.");
    return { authorizationUrl: json.data.authorization_url, reference, totalKobo };
  });

export const confirmHospitalOnlineBookingPayment = createServerFn({ method: "POST" })
  // FIX 2026-12-18: no auth middleware - guest patients book online doctors.
  // Amount/hospital come from the booking row in DB, Paystack is verified server-side.
  .inputValidator((data) => z.object({ reference: z.string().min(6).max(100) }).parse(data))
  .handler(async ({ data }) => {
    const secret = getPaystackSecret(); if (!secret) throw new Error("Payments are not configured yet.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: booking } = await supabaseAdmin.from("bookings")
      .select("id, hospital_id, session_fee_kobo, nurse_fee_kobo, payment_status, status, consult_room")
      .eq("paystack_reference", data.reference).maybeSingle();
    if (!booking) throw new Error("We could not find that payment.");
    const consultRoom = booking.consult_room ?? `dcoramed-${booking.id}`;
    if (booking.payment_status === "paid") return { paid: true, bookingId: booking.id, consultRoom };
    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(data.reference)}`, { headers: { Authorization: `Bearer ${secret}` } });
    const json = (await res.json().catch(() => ({}))) as { status?: boolean; data?: { reference?: string; status?: string; amount?: number; currency?: string; metadata?: { booking_id?: string } } };
    if (!json.status || json.data?.status !== "success") return { paid: false, bookingId: booking.id, consultRoom };
    const totalKobo = Number(booking.session_fee_kobo ?? 0) + Number(booking.nurse_fee_kobo ?? 0);
    if (json.data.currency !== "NGN" || json.data.reference !== data.reference || json.data.amount !== totalKobo) {
      throw new Error("This payment does not match the booking amount.");
    }
    if (json.data.metadata?.booking_id && json.data.metadata.booking_id !== booking.id) {
      throw new Error("This payment does not match the booking.");
    }
    // Marking paid/confirmed fires trg_enqueue_hospital_online_booking:
    // patient enters hospital_online_queue as waiting for the doctor.
    const { error } = await supabaseAdmin.from("bookings")
      .update({ payment_status: "paid", status: "confirmed", consult_room: consultRoom })
      .eq("id", booking.id);
    if (error) throw new Error("Payment verified but could not be recorded; contact support with your reference.");
    return { paid: true, bookingId: booking.id, consultRoom };
  });
