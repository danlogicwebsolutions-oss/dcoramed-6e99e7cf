import { safeCallbackUrl } from "@/lib/callback-origin";
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { getPaystackSecret } from "@/lib/paystack-key";

/**
 * Patient-facing view of a hospital visit.
 *
 * A patient sees only the hospital records that carry their own account:
 * either the hospital chart was opened against their user id, or it is linked
 * to their platform patient profile. Everything is resolved server-side from
 * the signed-in user, never from anything the browser sends.
 */

export interface PatientInvoiceItem {
  description: string;
  category: string;
  quantity: number;
  unitPriceKobo: number;
}

export interface PatientInvoice {
  id: string;
  number: string | null;
  status: string;
  totalKobo: number;
  paidAt: string | null;
  items: PatientInvoiceItem[];
}

export interface PatientEncounter {
  id: string;
  number: string | null;
  stage: string;
  status: string;
  visitType: string;
  chiefComplaint: string | null;
  openedAt: string;
  closedAt: string | null;
  vitals: {
    recordedAt: string;
    systolic: number | null;
    diastolic: number | null;
    pulse: number | null;
    temperature: number | null;
    spo2: number | null;
    weight: number | null;
  } | null;
  invoice: PatientInvoice | null;
}

export interface PatientHospitalRecord {
  hospitalPatientId: string;
  mrn: string;
  fullName: string;
  bloodGroup: string | null;
  allergies: string | null;
  hospital: { id: string; name: string; phone: string | null; address: string | null };
  encounters: PatientEncounter[];
}

/** Every hospital chart that belongs to the signed-in patient. */
async function myHospitalPatientRows(userId: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data: platform, error: platformError } = await supabaseAdmin
    .from("patients").select("id").eq("user_id", userId);
  if (platformError) throw new Error("Could not load your patient account. Please try again.");
  const platformIds = (platform ?? []).map((p) => p.id);

  const or = [`user_id.eq.${userId}`];
  if (platformIds.length) or.push(`platform_patient_id.in.(${platformIds.join(",")})`);

  const { data, error } = await supabaseAdmin
    .from("hospital_patients")
    .select("id, mrn, full_name, blood_group, allergies, hospital_id")
    .or(or.join(","));
  if (error) throw new Error("Could not load your hospital records. Please try again.");
  return { supabaseAdmin, rows: data ?? [] };
}

/** Full hospital care history for the signed-in patient. */
export const getMyHospitalCare = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }): Promise<PatientHospitalRecord[]> => {
    const { supabaseAdmin, rows } = await myHospitalPatientRows(context.userId);
    if (!rows.length) return [];

    const hospitalIds = [...new Set(rows.map((r) => r.hospital_id))];
    const { data: hospitals, error: hospitalError } = await supabaseAdmin
      .from("hospitals").select("id, name, phone, address").in("id", hospitalIds);
    if (hospitalError) throw new Error("Could not load your hospitals. Please try again.");

    const hospitalData = await Promise.all(hospitalIds.map(async (hospitalId) => {
    const { data: encounters, error: encounterError } = await supabaseAdmin
      .from("hospital_encounters")
      .select("id, encounter_number, stage, status, visit_type, chief_complaint, created_at, closed_at, hospital_patient_id")
      .eq("hospital_id", hospitalId)
      .in("hospital_patient_id", rows.filter((r) => r.hospital_id === hospitalId).map((r) => r.id))
      .order("created_at", { ascending: false });
    if (encounterError) throw new Error("Could not load your visits. Please try again.");
    const encounterIds = (encounters ?? []).map((e) => e.id);

    const [vitalsResult, invoiceResult] = await Promise.all([
      encounterIds.length
        ? supabaseAdmin
            .from("hospital_vitals")
            .select("encounter_id, recorded_at, systolic_bp, diastolic_bp, pulse_bpm, temperature_c, spo2_percent, weight_kg")
            .eq("hospital_id", hospitalId)
            .in("encounter_id", encounterIds)
            .order("recorded_at", { ascending: false })
        : Promise.resolve({ data: [] as never[], error: null }),
      encounterIds.length
        ? supabaseAdmin
            .from("hospital_invoices")
            .select("id, encounter_id, invoice_number, status, total_kobo, paid_at")
            .eq("hospital_id", hospitalId)
            .in("encounter_id", encounterIds)
        : Promise.resolve({ data: [] as never[], error: null }),
    ]);
    if (vitalsResult.error || invoiceResult.error) throw new Error("Could not load your vitals and bills. Please try again.");
    const vitals = vitalsResult.data;
    const invoices = invoiceResult.data;

    const invoiceIds = (invoices ?? []).map((i) => i.id);
    const { data: items, error: itemsError } = invoiceIds.length
      ? await supabaseAdmin
          .from("hospital_invoice_items")
          .select("invoice_id, description, category, quantity, unit_price_kobo")
          .eq("hospital_id", hospitalId)
          .in("invoice_id", invoiceIds)
      : { data: [] as never[], error: null };
    if (itemsError) throw new Error("Could not load your bill charges. Please try again.");
    return { hospitalId, encounters: encounters ?? [], vitals: vitals ?? [], invoices: invoices ?? [], items: items ?? [] };
    }));

    return rows.map((r) => {
      const scoped = hospitalData.find((h) => h.hospitalId === r.hospital_id);
      const { encounters = [], vitals = [], invoices = [], items = [] } = scoped ?? {};
      return {
      hospitalPatientId: r.id,
      mrn: r.mrn,
      fullName: r.full_name,
      bloodGroup: r.blood_group,
      allergies: r.allergies,
      hospital: {
        id: r.hospital_id,
        name: hospitals?.find((h) => h.id === r.hospital_id)?.name ?? "Hospital",
        phone: hospitals?.find((h) => h.id === r.hospital_id)?.phone ?? null,
        address: hospitals?.find((h) => h.id === r.hospital_id)?.address ?? null,
      },
      encounters: (encounters ?? [])
        .filter((e) => e.hospital_patient_id === r.id)
        .map((e) => {
          const v = (vitals ?? []).find((x) => x.encounter_id === e.id);
          const inv = (invoices ?? []).find((x) => x.encounter_id === e.id);
          const invItems = (items ?? []).filter((x) => x.invoice_id === inv?.id);
          const derivedTotal = invItems.reduce(
            (sum, i) => sum + Number(i.quantity ?? 1) * Number(i.unit_price_kobo ?? 0), 0,
          );
          return {
            id: e.id,
            number: e.encounter_number,
            stage: e.stage as string,
            status: e.status,
            visitType: e.visit_type,
            chiefComplaint: e.chief_complaint,
            openedAt: e.created_at,
            closedAt: e.closed_at,
            vitals: v
              ? {
                  recordedAt: v.recorded_at,
                  systolic: v.systolic_bp,
                  diastolic: v.diastolic_bp,
                  pulse: v.pulse_bpm,
                  temperature: v.temperature_c,
                  spo2: v.spo2_percent,
                  weight: v.weight_kg,
                }
              : null,
            invoice: inv
              ? {
                  id: inv.id,
                  number: inv.invoice_number,
                  status: inv.status,
                  totalKobo: derivedTotal || Number(inv.total_kobo ?? 0),
                  paidAt: inv.paid_at,
                  items: invItems.map((i) => ({
                    description: i.description,
                    category: i.category,
                    quantity: Number(i.quantity ?? 1),
                    unitPriceKobo: Number(i.unit_price_kobo ?? 0),
                  })),
                }
              : null,
          };
        }),
    }; });
  });

/** The patient pays their own hospital invoice; money settles to the hospital. */
export const payMyHospitalInvoice = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({
      invoiceId: z.string().uuid(),
      email: z.string().email(),
      callbackUrl: z.string().url(),
    }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const secret = getPaystackSecret();
    if (!secret) throw new Error("Payments are not set up yet. Please pay at the hospital desk.");
    const { supabaseAdmin, rows } = await myHospitalPatientRows(context.userId);
    if (!rows.length) throw new Error("We could not find your hospital record.");

    const { data: invoice } = await supabaseAdmin
      .from("hospital_invoices")
      .select("id, hospital_id, encounter_id, status, total_kobo, amount_paid_kobo")
      .eq("id", data.invoiceId)
      .maybeSingle();
    if (!invoice) throw new Error("Invoice not found.");
    if (invoice.status === "paid" || invoice.status === "cancelled") throw new Error("This bill is not payable.");
    if (invoice.amount_paid_kobo > 0) throw new Error("Please settle the remaining part-payment at the hospital desk.");

    const { data: encounter } = await supabaseAdmin
      .from("hospital_encounters")
      .select("hospital_patient_id")
      .eq("id", invoice.encounter_id)
      .eq("hospital_id", invoice.hospital_id)
      .maybeSingle();
    if (!encounter || !rows.some((r) => r.id === encounter.hospital_patient_id && r.hospital_id === invoice.hospital_id)) {
      throw new Error("This bill does not belong to you.");
    }

    const { data: items } = await supabaseAdmin
      .from("hospital_invoice_items")
      .select("quantity, unit_price_kobo")
      .eq("invoice_id", invoice.id).eq("hospital_id", invoice.hospital_id);
    const itemTotal = (items ?? []).reduce(
      (sum, i) => sum + Number(i.quantity ?? 1) * Number(i.unit_price_kobo ?? 0), 0,
    );
    const total = Number(invoice.total_kobo);
    if (items?.length && itemTotal !== total) throw new Error("Please ask the billing desk to reconcile this invoice.");
    if (total < 100) throw new Error("There is nothing to pay on this bill yet.");

    const { data: hospital } = await supabaseAdmin
      .from("hospitals")
      .select("name, paystack_subaccount_code, payouts_ready")
      .eq("id", invoice.hospital_id)
      .maybeSingle();
    if (!hospital?.paystack_subaccount_code || !hospital.payouts_ready) {
      throw new Error("This hospital cannot take online payments yet. Please pay at the desk.");
    }

    const reference = `DCH-${Date.now()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: `Bearer ${secret}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: data.email,
        amount: total,
        reference,
        callback_url: safeCallbackUrl(data.callbackUrl),
        subaccount: hospital.paystack_subaccount_code,
        bearer: "subaccount",
        metadata: { hospital_invoice_id: invoice.id, hospital_name: hospital.name },
      }),
    });
    const json = (await res.json().catch(() => ({}))) as {
      status?: boolean; message?: string; data?: { authorization_url?: string };
    };
    if (!res.ok || !json?.status || !json.data?.authorization_url) {
      throw new Error(json?.message || "We could not start that payment. Please try again.");
    }

    const { error: saveError } = await supabaseAdmin
      .from("hospital_invoices")
      .update({ total_kobo: total, paystack_reference: reference, payer_email: data.email, payment_method: "online" })
      .eq("id", invoice.id).eq("hospital_id", invoice.hospital_id);
    if (saveError) throw new Error("Could not record your payment reference. Please retry before paying.");

    return { authorizationUrl: json.data.authorization_url, reference, totalKobo: total };
  });
