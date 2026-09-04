import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const logSchema = z.object({
  resource: z.enum([
    "medical_records",
    "prescriptions",
    "lab_orders",
    "consultation_notes",
    "consult_chat",
    "records_export",
    "patient_profile",
    "hospital_chart",
  ]),
  resourceId: z.string().uuid().optional(),
  patientUserId: z.string().uuid().optional(),
  patientId: z.string().uuid().optional(),
  /** Hospital record (MRN) whose chart was opened, when it is a hospital view. */
  hospitalPatientId: z.string().uuid().optional(),
  bookingId: z.string().uuid().optional(),
  purpose: z.string().max(300).optional(),
});


/**
 * Append-only medical-history access log (NDPA 2023 accountability).
 * Every read of another person's clinical data — and every export of your own —
 * lands here. Rows are insert-only: no UPDATE/DELETE policy or grant exists.
 */
export const logMedicalAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => logSchema.parse(d))
  .handler(async ({ data, context }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");

    const { data: roleRow } = await supabaseAdmin
      .from("user_roles").select("role").eq("user_id", context.userId).limit(1).maybeSingle();

    let patientUserId = data.patientUserId ?? null;
    let patientId = data.patientId ?? null;
    if (!patientUserId && patientId) {
      const { data: p } = await supabaseAdmin
        .from("patients").select("user_id").eq("id", patientId).maybeSingle();
      patientUserId = p?.user_id ?? null;
    }
    if (data.hospitalPatientId) {
      const { data: hp } = await supabaseAdmin
        .from("hospital_patients")
        .select("user_id, platform_patient_id")
        .eq("id", data.hospitalPatientId)
        .maybeSingle();
      patientUserId = patientUserId ?? hp?.user_id ?? null;
      patientId = patientId ?? hp?.platform_patient_id ?? null;
    }
    if (!patientUserId && !patientId && !data.hospitalPatientId) patientUserId = context.userId;


    await supabaseAdmin.from("medical_access_logs").insert({
      patient_user_id: patientUserId,
      patient_id: patientId,
      accessor_user_id: context.userId,
      accessor_role: roleRow?.role ?? null,
      resource: data.resource,
      resource_id: data.resourceId ?? null,
      booking_id: data.bookingId ?? null,
      purpose: data.purpose ?? null,
    });

    return { ok: true };
  });

const listSchema = z.object({ limit: z.number().int().min(1).max(500).default(100) });

/** Patients see who opened their file; admins see the whole platform trail. */
export const listMedicalAccess = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => listSchema.parse(d ?? {}))
  .handler(async ({ data, context }) => {
    const { data: rows, error } = await context.supabase
      .from("medical_access_logs")
      .select("id, resource, resource_id, accessor_role, accessor_user_id, patient_user_id, booking_id, purpose, created_at")
      .order("created_at", { ascending: false })
      .limit(data.limit);
    if (error) throw new Error(error.message);
    return rows ?? [];
  });
