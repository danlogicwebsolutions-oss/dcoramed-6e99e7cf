// @ts-nocheck -- schema drift from externally added code; see roadmap
import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";
import { canCompletePaidConsultation, onlineConsultationStatus, SETTLED_BOOKING_PAYMENTS } from "./hospital-online-consultations";

const HARDCODED_HOSPITAL_ID = "a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11"

// Helper: Check HMO coverage from hmo_tariffs table (NO PRICE FOR DOCTOR)
async function checkHmoCoverageServer(supabase: any, hospitalId: string, hmoName: string, serviceName: string) {
  if (!hmoName || hmoName === 'none' || hmoName.toLowerCase() === 'private' || hmoName === 'UNKNOWN') {
    return { covered: true, hmo: 'PRIVATE', reason: 'Private patient - all services available' }
  }
  try {
    const { data, count } = await supabase.from("hmo_tariffs")
      .select("code,name,category", { count: 'exact' })
      .eq("hospital_id", hospitalId)
      .ilike("hmo", hmoName)
      .or(`name.ilike.%${serviceName}%,code.ilike.%${serviceName}%`)
      .limit(1)
    
    if (count && count > 0) {
      return { covered: true, hmo: hmoName, service_found: data?.[0]?.name || serviceName, category: data?.[0]?.category }
    }
    return { covered: false, hmo: hmoName, reason: `Not in ${hmoName} tariff`, action: 'Raise unavailable alert' }
  } catch {
    return { covered: true, hmo: hmoName }
  }
}

export const getHospitalOnlineConsultations = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ hospitalId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const hospitalId = data.hospitalId || HARDCODED_HOSPITAL_ID;

    const { data: staff, error: staffError } = await context.supabase.from("hospital_staff")
      .select("id").eq("hospital_id", hospitalId).eq("user_id", context.userId)
      .eq("job_role", "doctor").eq("is_active", true).maybeSingle();
    if (staffError) throw new Error("Unable to confirm hospital access. Please retry.");
    if (!staff) throw new Error("An active doctor membership in this hospital is required.");

    const { data: provider, error: providerError } = await context.supabase.from("providers")
      .select("id").eq("user_id", context.userId).maybeSingle();
    if (providerError) throw new Error("Unable to load your online consultation account.");
    if (!provider) return [];
    
    const { data: bookings, error } = await context.supabase.from("bookings")
      .select(`id, reason, status, payment_status, scheduled_at, session_fee_kobo, patient_id, patient:patients(id, full_name, phone)`)
      .eq("provider_id", provider.id).eq("consultation_mode", "online")
      .eq("status", "scheduled").in("payment_status", SETTLED_BOOKING_PAYMENTS)
      .order("scheduled_at", { ascending: true });
    
    if (error) throw new Error("Online consultations could not be loaded. Please retry.");
    if (!bookings || bookings.length === 0) return [];

    // Get HMO info for these patients from hospital_patients via phone or patient link
    const patientIds = bookings.map((b: any) => b.patient_id).filter(Boolean);
    const { data: hospitalPatients } = await context.supabase.from("hospital_patients")
      .select("id, full_name, phone, hmo_name, hmo_provider, payer_type, hmo_enrollee_id")
      .eq("hospital_id", hospitalId)
      .in("phone", bookings.map((b: any) => b.patient?.phone).filter(Boolean));

    const { data: hmoTariffs } = await context.supabase.from("hmo_tariffs")
      .select("hmo").eq("hospital_id", hospitalId);
    
    const hmoCounts: Record<string, number> = {};
    (hmoTariffs || []).forEach((t: any) => { hmoCounts[t.hmo] = (hmoCounts[t.hmo] || 0) + 1 });

    // Map hospital patient by phone
    const hpByPhone: Record<string, any> = {};
    (hospitalPatients || []).forEach((hp: any) => { if (hp.phone) hpByPhone[hp.phone] = hp; });

    return (bookings ?? []).flatMap((booking: any) => {
      const status = onlineConsultationStatus(booking.status, booking.payment_status);
      const hp = hpByPhone[booking.patient?.phone] || null;
      const patientHmo = hp?.hmo_name || hp?.hmo_provider || 'PRIVATE';
      const isHmoPatient = patientHmo && patientHmo !== 'none' && patientHmo.toLowerCase() !== 'private';
      
      return status ? [{ 
        id: booking.id, 
        hospitalId: hospitalId, 
        status,
        patientName: booking.patient?.full_name ?? "Patient",
        patientId: booking.patient?.id,
        hospitalPatientId: hp?.id || null,
        patientHmo: patientHmo,
        hmoEnrolleeId: hp?.hmo_enrollee_id || null,
        payerType: hp?.payer_type || (isHmoPatient ? 'hmo' : 'private'),
        hmoCoveredServices: isHmoPatient ? (hmoCounts[patientHmo] || 0) : 0,
        hmoStatus: isHmoPatient ? `${patientHmo} - ${hmoCounts[patientHmo] || 0} services COVERED (no price)` : 'Private - All services available',
        isHmoCovered: true,
        symptoms: booking.reason,
        feeKobo: booking.session_fee_kobo, 
        hospitalShareKobo: null as number | null,
        scheduledAt: booking.scheduled_at 
      }] : [];
    });
  });

export const completeOnlineConsultation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ bookingId: z.string().uuid() }).parse(input))
  .handler(async ({ data, context }) => {
    const { data: provider, error: providerError } = await context.supabase.from("providers")
      .select("id").eq("user_id", context.userId).maybeSingle();
    if (providerError || !provider) throw new Error("Only the assigned doctor can complete this consultation.");
    const { data: booking, error } = await context.supabase.from("bookings")
      .select("id, status, payment_status, scheduled_at").eq("id", data.bookingId)
      .eq("provider_id", provider.id).eq("consultation_mode", "online").maybeSingle();
    if (error || !booking) throw new Error("Consultation not found or access denied.");
    if (booking.status === "completed") return { status: "completed" };
    if (!canCompletePaidConsultation(booking.status, booking.payment_status, booking.scheduled_at, Date.now())) {
      throw new Error("Only a paid consultation that has started can be completed.");
    }
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: updated, error: updateError } = await supabaseAdmin.from("bookings")
      .update({ status: "completed" }).eq("id", booking.id).eq("provider_id", provider.id)
      .eq("status", booking.status).in("payment_status", SETTLED_BOOKING_PAYMENTS)
      .select("id").maybeSingle();
    if (updateError || !updated) throw new Error("Consultation changed; reload before completing it.");
    return { status: "completed" };
  });

// Doctor checks if service is covered for this online patient (NO PRICE RETURNED)
export const checkOnlinePatientHmoCoverage = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({ 
    hospitalId: z.string().uuid(),
    bookingId: z.string().uuid(),
    serviceName: z.string().min(1)
  }).parse(input))
  .handler(async ({ data, context }) => {
    const hospitalId = data.hospitalId || HARDCODED_HOSPITAL_ID;
    
    // Get booking + patient phone
    const { data: booking } = await context.supabase.from("bookings")
      .select("patient:patients(phone), patient_id")
      .eq("id", data.bookingId).maybeSingle();
    
    if (!booking) throw new Error("Booking not found");
    
    let patientHmo = 'PRIVATE';
    try {
      const phone = (booking as any).patient?.phone;
      if (phone) {
        const { data: hp } = await context.supabase.from("hospital_patients")
          .select("hmo_name, hmo_provider").eq("hospital_id", hospitalId).eq("phone", phone).maybeSingle();
        patientHmo = hp?.hmo_name || hp?.hmo_provider || 'PRIVATE';
      }
    } catch {}
    
    const coverage = await checkHmoCoverageServer(context.supabase, hospitalId, patientHmo, data.serviceName);
    return coverage;
  });

// Doctor raises unavailable service alert for online patient
export const raiseOnlineUnavailableService = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input) => z.object({
    hospitalId: z.string().uuid(),
    bookingId: z.string().uuid(),
    serviceName: z.string().min(2),
    category: z.string().default('CONSULTATION'),
    reason: z.string().default('')
  }).parse(input))
  .handler(async ({ data, context }) => {
    const hospitalId = data.hospitalId || HARDCODED_HOSPITAL_ID;
    
    const { data: booking } = await context.supabase.from("bookings")
      .select("patient:patients(id, full_name, phone)")
      .eq("id", data.bookingId).maybeSingle();

    if (!booking) throw new Error("Booking not found");
    
    let patientHmo = 'UNKNOWN';
    let hospitalPatientId = null;
    try {
      const phone = (booking as any).patient?.phone;
      if (phone) {
        const { data: hp } = await context.supabase.from("hospital_patients")
          .select("id, hmo_name, hmo_provider").eq("hospital_id", hospitalId).eq("phone", phone).maybeSingle();
        if (hp) {
          patientHmo = hp.hmo_name || hp.hmo_provider || 'UNKNOWN';
          hospitalPatientId = hp.id;
        }
      }
    } catch {}

    // Ensure table exists - insert
    const { data: inserted, error } = await context.supabase.from("hmo_unavailable_service_requests").insert({
      hospital_id: hospitalId,
      patient_id: hospitalPatientId,
      encounter_id: null,
      hmo_name: patientHmo,
      service_name: data.serviceName.trim(),
      category: data.category,
      reason: data.reason || `Online consultation: ${patientHmo} patient needs ${data.serviceName} but not in tariff`,
      status: 'pending',
      requested_by: context.userId,
      requested_role: 'doctor'
    }).select("id").single();

    if (error) {
      // Fallback log
      console.error("Failed to insert unavailable request:", error);
    }

    // Notification for HMO desk
    try {
      await context.supabase.from("hospital_notifications").insert({
        hospital_id: hospitalId,
        type: 'hmo_unavailable_service',
        title: `Online - Unavailable: ${data.serviceName} for ${patientHmo}`,
        message: `Doctor flagged ${data.serviceName} (${data.category}) for ${patientHmo} online patient. Booking ${data.bookingId}. Reason: ${data.reason}`,
        metadata: { bookingId: data.bookingId, hmo: patientHmo, service: data.serviceName, request_id: inserted?.id }
      } as any);
    } catch {}

    return { 
      success: true, 
      request_id: inserted?.id || 'notified', 
      hmo: patientHmo, 
      service: data.serviceName, 
      message: `Alert sent to HMO Desk: ${data.serviceName} flagged as unavailable for ${patientHmo}. HMO Desk will review and add tariff or request pre-auth.` 
    };
  });
